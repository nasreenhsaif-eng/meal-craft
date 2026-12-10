#!/usr/bin/env python3
"""Read-only nutrition and kitchen-ratio audit of database/database.sqlite.

Opens the database with SQLite's query_only pragma and URI mode=ro.
Issues only SELECT statements and never calls commit().
"""

from __future__ import annotations

import json
import sqlite3
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "database" / "database.sqlite"
REPORT_PATH = ROOT / "nutrition_audit_report.md"

# Atwater factors used by RecipeMacroRounding (4 / 4 / 9).
ATWATER_DRIFT_FRACTION = 0.15
MACRO_MASS_LIMIT_G = 100.0

# Meal stored totals are finalized after summing unrounded gram contributions.
# Flag only when the gap is larger than rounding noise.
CALORIE_ABS_TOLERANCE = 5.0
CALORIE_REL_TOLERANCE = 0.02
MACRO_ABS_TOLERANCE = 0.5
MACRO_REL_TOLERANCE = 0.02

HALF_GRAM_TOLERANCE = 0.02
TINY_GRAMS = 2.0
OIL_FAT_PER_SERVING_G = 30.0
SALT_PER_SERVING_G = 5.0
PURE_FAT_PER_100G = 80.0

# Columns plus micronutrients JSON keys tracked on the ingredient library.
KEY_MICRO_COLUMNS = ("b6", "b9_folate", "b12", "iron", "magnesium")
KEY_MICRO_JSON = (
    "fiber",
    "calcium",
    "potassium",
    "sodium",
    "zinc",
    "vitamin_c",
    "vitamin_a",
    "vitamin_e",
    "vitamin_d",
    "vitamin_k2",
)


@dataclass(frozen=True)
class Ingredient:
    id: int
    name: str
    category: str
    calories: float
    protein: float
    carbs: float
    fat: float
    micros: dict[str, float]
    micros_json_present: bool


@dataclass(frozen=True)
class Link:
    meal_id: int
    meal_name: str
    deleted: bool
    is_bulk: bool
    servings: float | None
    ingredient_id: int
    ingredient_name: str
    category: str
    grams: float
    calories_per_100: float
    protein_per_100: float
    carbs_per_100: float
    fat_per_100: float


def connect() -> sqlite3.Connection:
    uri = f"file:{DB_PATH}?mode=ro"
    conn = sqlite3.connect(uri, uri=True)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA query_only = ON")
    return conn


def as_float(value: object) -> float:
    if value is None or value == "":
        return 0.0
    return float(value)


def parse_micros(raw: object) -> tuple[dict[str, float], bool]:
    if raw is None or raw == "":
        return {}, False
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        return {}, False
    if not isinstance(parsed, dict):
        return {}, False
    out: dict[str, float] = {}
    for key, value in parsed.items():
        if isinstance(value, (int, float)) and not isinstance(value, bool):
            out[str(key)] = float(value)
    return out, True


def load_ingredients(conn: sqlite3.Connection) -> list[Ingredient]:
    rows = conn.execute(
        """
        SELECT id, name, usda_food_category, calories, protein, carbs, fat,
               b6, b9_folate, b12, iron, magnesium, micronutrients
        FROM ingredients
        ORDER BY id
        """
    ).fetchall()
    ingredients: list[Ingredient] = []
    for row in rows:
        micros, present = parse_micros(row["micronutrients"])
        for column in KEY_MICRO_COLUMNS:
            micros[column] = as_float(row[column])
        ingredients.append(
            Ingredient(
                id=int(row["id"]),
                name=str(row["name"]),
                category=str(row["usda_food_category"] or ""),
                calories=as_float(row["calories"]),
                protein=as_float(row["protein"]),
                carbs=as_float(row["carbs"]),
                fat=as_float(row["fat"]),
                micros=micros,
                micros_json_present=present,
            )
        )
    return ingredients


def load_links(conn: sqlite3.Connection) -> tuple[list[sqlite3.Row], list[Link]]:
    meals = conn.execute(
        """
        SELECT id, name, deleted_at, is_bulk, servings_count,
               total_calories, total_protein, total_carbs, total_fat
        FROM meals
        ORDER BY id
        """
    ).fetchall()
    pivots = conn.execute(
        """
        SELECT im.meal_id, im.ingredient_id, im.amount_grams,
               i.name AS ingredient_name,
               i.usda_food_category AS category,
               i.calories, i.protein, i.carbs, i.fat
        FROM ingredient_meal AS im
        JOIN ingredients AS i ON i.id = im.ingredient_id
        ORDER BY im.meal_id, i.name, im.ingredient_id
        """
    ).fetchall()
    by_meal: dict[int, list[sqlite3.Row]] = {}
    for pivot in pivots:
        by_meal.setdefault(int(pivot["meal_id"]), []).append(pivot)

    links: list[Link] = []
    for meal in meals:
        meal_id = int(meal["id"])
        servings_raw = meal["servings_count"]
        servings = float(servings_raw) if servings_raw not in (None, "") else None
        for pivot in by_meal.get(meal_id, []):
            links.append(
                Link(
                    meal_id=meal_id,
                    meal_name=str(meal["name"]),
                    deleted=meal["deleted_at"] is not None,
                    is_bulk=bool(meal["is_bulk"]),
                    servings=servings,
                    ingredient_id=int(pivot["ingredient_id"]),
                    ingredient_name=str(pivot["ingredient_name"]),
                    category=str(pivot["category"] or ""),
                    grams=as_float(pivot["amount_grams"]),
                    calories_per_100=as_float(pivot["calories"]),
                    protein_per_100=as_float(pivot["protein"]),
                    carbs_per_100=as_float(pivot["carbs"]),
                    fat_per_100=as_float(pivot["fat"]),
                )
            )
    return meals, links


def atwater(protein: float, carbs: float, fat: float) -> float:
    return (protein * 4.0) + (carbs * 4.0) + (fat * 9.0)


def exceeds(diff: float, baseline: float, absolute: float, relative: float) -> bool:
    return diff > max(absolute, relative * baseline)


def is_half_gram_step(grams: float) -> bool:
    doubled = grams * 2.0
    return abs(doubled - round(doubled)) <= HALF_GRAM_TOLERANCE


def is_spice_or_salt(name: str, category: str) -> bool:
    category_key = category.lower()
    if "spice" in category_key or "herb" in category_key:
        return True
    lowered = name.lower()
    if "unsalted" in lowered:
        return False
    return "salt" in lowered.split()


def is_cooking_fat(name: str, fat_per_100: float) -> bool:
    lowered = name.lower()
    if "butter bean" in lowered:
        return False
    return fat_per_100 >= PURE_FAT_PER_100G


def is_salt_ingredient(name: str) -> bool:
    lowered = name.lower()
    if "unsalted" in lowered:
        return False
    tokens = lowered.replace("(", " ").replace(")", " ").replace("-", " ").split()
    return "salt" in tokens


def per_serving_grams(link: Link) -> float:
    if link.is_bulk and link.servings is not None and link.servings > 0:
        return link.grams / link.servings
    return link.grams


def fmt(value: float, digits: int = 2) -> str:
    return f"{value:.{digits}f}"


def esc(value: object) -> str:
    return str(value).replace("|", "\\|").replace("\n", " ")


def markdown_table(headers: list[str], rows: list[list[str]]) -> str:
    if not rows:
        return "_None._\n"
    head = "| " + " | ".join(headers) + " |"
    rule = "| " + " | ".join("---" for _ in headers) + " |"
    body = "\n".join("| " + " | ".join(row) + " |" for row in rows)
    return f"{head}\n{rule}\n{body}\n"


def ingredient_math(ingredients: list[Ingredient]) -> dict[str, list[list[str]]]:
    drift_rows: list[tuple[float, list[str]]] = []
    mass_rows: list[tuple[float, list[str]]] = []
    micro_rows: list[list[str]] = []

    for item in ingredients:
        calculated = atwater(item.protein, item.carbs, item.fat)
        mass = item.protein + item.carbs + item.fat
        if item.calories > 0:
            fraction = abs(calculated - item.calories) / item.calories
        elif calculated > 0:
            fraction = 1.0
        else:
            fraction = 0.0

        if fraction > ATWATER_DRIFT_FRACTION:
            drift_rows.append(
                (
                    fraction,
                    [
                        str(item.id),
                        esc(item.name),
                        esc(item.category or "—"),
                        fmt(item.calories, 1),
                        fmt(item.protein, 2),
                        fmt(item.carbs, 2),
                        fmt(item.fat, 2),
                        fmt(calculated, 1),
                        f"{fraction * 100:.1f}%",
                    ],
                )
            )

        if mass > MACRO_MASS_LIMIT_G:
            mass_rows.append(
                (
                    mass,
                    [
                        str(item.id),
                        esc(item.name),
                        esc(item.category or "—"),
                        fmt(item.protein, 2),
                        fmt(item.carbs, 2),
                        fmt(item.fat, 2),
                        fmt(mass, 2),
                    ],
                )
            )

        missing = []
        for key in (*KEY_MICRO_COLUMNS, *KEY_MICRO_JSON):
            if abs(item.micros.get(key, 0.0)) <= 0.0:
                missing.append(key)
        if len(missing) == len(KEY_MICRO_COLUMNS) + len(KEY_MICRO_JSON):
            blob = "json missing" if not item.micros_json_present else "json all zero"
            micro_rows.append(
                [
                    str(item.id),
                    esc(item.name),
                    esc(item.category or "—"),
                    blob,
                    ", ".join(missing),
                ]
            )

    drift_rows.sort(key=lambda pair: pair[0], reverse=True)
    mass_rows.sort(key=lambda pair: pair[0], reverse=True)
    return {
        "drift": [row for _, row in drift_rows],
        "mass": [row for _, row in mass_rows],
        "micro": micro_rows,
    }


def meal_rollup(meals: list[sqlite3.Row], links: list[Link]) -> list[list[str]]:
    grouped: dict[int, list[Link]] = {}
    for link in links:
        grouped.setdefault(link.meal_id, []).append(link)

    flagged: list[tuple[float, list[str]]] = []
    for meal in meals:
        meal_id = int(meal["id"])
        meal_links = grouped.get(meal_id, [])
        batch = {"calories": 0.0, "protein": 0.0, "carbs": 0.0, "fat": 0.0}
        for link in meal_links:
            factor = link.grams / 100.0
            batch["calories"] += factor * link.calories_per_100
            batch["protein"] += factor * link.protein_per_100
            batch["carbs"] += factor * link.carbs_per_100
            batch["fat"] += factor * link.fat_per_100

        is_bulk = bool(meal["is_bulk"])
        servings_raw = meal["servings_count"]
        servings = float(servings_raw) if servings_raw not in (None, "") else None
        if is_bulk and servings is not None and servings > 0:
            expected = {key: value / servings for key, value in batch.items()}
            basis = f"batch / {fmt(servings, 2)} servings"
        else:
            expected = batch
            basis = "full batch (sum of gram contributions)"
            if is_bulk:
                basis = "full batch (bulk meal has no servings_count)"

        stored = {
            "calories": as_float(meal["total_calories"]),
            "protein": as_float(meal["total_protein"]),
            "carbs": as_float(meal["total_carbs"]),
            "fat": as_float(meal["total_fat"]),
        }
        calorie_gap = abs(stored["calories"] - expected["calories"])
        protein_gap = abs(stored["protein"] - expected["protein"])
        carbs_gap = abs(stored["carbs"] - expected["carbs"])
        fat_gap = abs(stored["fat"] - expected["fat"])
        calorie_bad = exceeds(
            calorie_gap,
            max(stored["calories"], expected["calories"]),
            CALORIE_ABS_TOLERANCE,
            CALORIE_REL_TOLERANCE,
        )
        macro_bad = any(
            exceeds(gap, max(stored[key], expected[key]), MACRO_ABS_TOLERANCE, MACRO_REL_TOLERANCE)
            for key, gap in (
                ("protein", protein_gap),
                ("carbs", carbs_gap),
                ("fat", fat_gap),
            )
        )
        if not meal_links and all(value == 0.0 for value in stored.values()):
            continue
        if not (calorie_bad or macro_bad):
            continue

        status = "deleted" if meal["deleted_at"] is not None else "active"
        if not meal_links:
            basis = "no ingredient_meal rows"
        flagged.append(
            (
                calorie_gap,
                [
                    str(meal_id),
                    esc(meal["name"]),
                    status,
                    "yes" if is_bulk else "no",
                    basis,
                    str(len(meal_links)),
                    f"{fmt(stored['calories'], 1)} vs {fmt(expected['calories'], 1)} (batch {fmt(batch['calories'], 1)})",
                    f"{fmt(stored['protein'], 2)} vs {fmt(expected['protein'], 2)}",
                    f"{fmt(stored['carbs'], 2)} vs {fmt(expected['carbs'], 2)}",
                    f"{fmt(stored['fat'], 2)} vs {fmt(expected['fat'], 2)}",
                ],
            )
        )

    flagged.sort(key=lambda pair: pair[0], reverse=True)
    return [row for _, row in flagged]


def kitchen_checks(links: list[Link]) -> dict[str, list[list[str]]]:
    messy: list[list[str]] = []
    tiny: list[list[str]] = []
    oil: list[list[str]] = []
    salt: list[list[str]] = []

    for link in links:
        if link.grams <= 0:
            continue
        serving_grams = per_serving_grams(link)
        serving_label = fmt(serving_grams, 2)
        deleted = "deleted" if link.deleted else "active"
        bulk = "yes" if link.is_bulk else "no"

        if not is_half_gram_step(link.grams):
            nearest = round(link.grams * 2.0) / 2.0
            messy.append(
                [
                    str(link.meal_id),
                    esc(link.meal_name),
                    deleted,
                    str(link.ingredient_id),
                    esc(link.ingredient_name),
                    fmt(link.grams, 4),
                    fmt(nearest, 1),
                    serving_label,
                    bulk,
                ]
            )

        if link.grams < TINY_GRAMS and not is_spice_or_salt(link.ingredient_name, link.category):
            tiny.append(
                [
                    str(link.meal_id),
                    esc(link.meal_name),
                    deleted,
                    str(link.ingredient_id),
                    esc(link.ingredient_name),
                    esc(link.category or "—"),
                    fmt(link.grams, 4),
                    serving_label,
                ]
            )

        if is_cooking_fat(link.ingredient_name, link.fat_per_100) and serving_grams > OIL_FAT_PER_SERVING_G:
            oil.append(
                [
                    str(link.meal_id),
                    esc(link.meal_name),
                    deleted,
                    esc(link.ingredient_name),
                    fmt(link.grams, 2),
                    serving_label,
                    fmt(link.fat_per_100, 1),
                    bulk,
                ]
            )

        if is_salt_ingredient(link.ingredient_name) and serving_grams > SALT_PER_SERVING_G:
            salt.append(
                [
                    str(link.meal_id),
                    esc(link.meal_name),
                    deleted,
                    esc(link.ingredient_name),
                    fmt(link.grams, 2),
                    serving_label,
                    bulk,
                ]
            )

    return {"messy": messy, "tiny": tiny, "oil": oil, "salt": salt}


def build_report(
    ingredient_count: int,
    meal_count: int,
    link_count: int,
    math: dict[str, list[list[str]]],
    rollup: list[list[str]],
    kitchen: dict[str, list[list[str]]],
) -> str:
    key_list = ", ".join((*KEY_MICRO_COLUMNS, *KEY_MICRO_JSON))
    sections = [
        "# Nutrition audit report",
        "",
        "Read-only audit of `database/database.sqlite`. The script selects rows only (`PRAGMA query_only`, URI `mode=ro`) and does not write to the database.",
        "",
        "## Rules",
        "",
        "- **Ingredient calories** are per 100 g. Atwater energy is `(protein × 4) + (carbs × 4) + (fat × 9)`. A row is flagged when that differs from stored `calories` by more than 15% (or stored calories are 0 while Atwater energy is not).",
        "- **Macro mass** is flagged when `protein + carbs + fat` is over 100 g per 100 g.",
        f"- **Key micronutrients** are flagged only when every tracked value is missing or zero: {key_list}. Column values are `b6`, `b9_folate`, `b12`, `iron`, and `magnesium`. The rest are read from the `micronutrients` JSON.",
        "- **Meal rollup** sums `amount_grams × (nutrient per 100 g) / 100` across `ingredient_meal`. Non-bulk meals are compared to that batch sum. Bulk meals store per-serving totals, so the batch sum is divided by `servings_count` before comparison. A meal is flagged when calories differ by more than the larger of 5 kcal and 2%, or a macro differs by more than the larger of 0.5 g and 2%.",
        "- **Quantities** use `ingredient_meal.amount_grams`. A clean amount is a whole gram or a 0.5 g step. Amounts under 2 g are flagged unless the ingredient category contains spice/herb, or the name is a salt. Cooking fat is an ingredient with at least 80 g fat per 100 g. Oil/fat over 30 g and salt over 5 g are judged per serving (batch grams divided by `servings_count` on bulk meals).",
        "",
        "## Summary",
        "",
        f"- Ingredients scanned: **{ingredient_count}**",
        f"- Meals scanned: **{meal_count}**",
        f"- Recipe ingredient links scanned: **{link_count}**",
        f"- Atwater drift over 15%: **{len(math['drift'])}**",
        f"- Macro mass over 100 g / 100 g: **{len(math['mass'])}**",
        f"- Key micronutrients entirely missing: **{len(math['micro'])}**",
        f"- Meal macro rollup mismatches: **{len(rollup)}**",
        f"- Messy gram decimals: **{len(kitchen['messy'])}**",
        f"- Tiny amounts under 2 g: **{len(kitchen['tiny'])}**",
        f"- Cooking fat over 30 g per serving: **{len(kitchen['oil'])}**",
        f"- Salt over 5 g per serving: **{len(kitchen['salt'])}**",
        "",
        "## 1. USDA ingredient math",
        "",
        "### Atwater drift over 15%",
        "",
        markdown_table(
            ["ID", "Ingredient", "Category", "Stored kcal", "P", "C", "F", "Atwater kcal", "Drift"],
            math["drift"],
        ),
        "### Protein + carbs + fat over 100 g per 100 g",
        "",
        markdown_table(
            ["ID", "Ingredient", "Category", "Protein", "Carbs", "Fat", "Sum"],
            math["mass"],
        ),
        "### Key micronutrients completely missing or zero",
        "",
        markdown_table(
            ["ID", "Ingredient", "Category", "JSON", "Missing keys"],
            math["micro"],
        ),
        "## 2. Meal macro rollup",
        "",
        "Each macro cell is `stored vs expected`. Expected is the per-serving figure for bulk meals and the full batch otherwise. The calorie cell also shows the unsplit batch sum.",
        "",
        markdown_table(
            [
                "ID",
                "Meal",
                "Status",
                "Bulk",
                "Compared against",
                "Links",
                "Calories",
                "Protein",
                "Carbs",
                "Fat",
            ],
            rollup,
        ),
        "## 3. Kitchen practicality and fractions",
        "",
        "### Messy decimals (not a whole gram or a 0.5 g step)",
        "",
        markdown_table(
            [
                "Meal ID",
                "Meal",
                "Status",
                "Ingredient ID",
                "Ingredient",
                "Grams",
                "Nearest 0.5 g",
                "Per serving",
                "Bulk",
            ],
            kitchen["messy"],
        ),
        "### Under 2 g (spices, herbs, and salt excluded)",
        "",
        markdown_table(
            [
                "Meal ID",
                "Meal",
                "Status",
                "Ingredient ID",
                "Ingredient",
                "Category",
                "Grams",
                "Per serving",
            ],
            kitchen["tiny"],
        ),
        "### Cooking fat over 30 g per serving",
        "",
        markdown_table(
            [
                "Meal ID",
                "Meal",
                "Status",
                "Ingredient",
                "Batch grams",
                "Per serving",
                "Fat / 100 g",
                "Bulk",
            ],
            kitchen["oil"],
        ),
        "### Salt over 5 g per serving",
        "",
        markdown_table(
            ["Meal ID", "Meal", "Status", "Ingredient", "Batch grams", "Per serving", "Bulk"],
            kitchen["salt"],
        ),
    ]
    return "\n".join(sections)


def main() -> None:
    conn = connect()
    try:
        ingredients = load_ingredients(conn)
        meals, links = load_links(conn)
        math = ingredient_math(ingredients)
        rollup = meal_rollup(meals, links)
        kitchen = kitchen_checks(links)
        report = build_report(len(ingredients), len(meals), len(links), math, rollup, kitchen)
    finally:
        conn.close()

    REPORT_PATH.write_text(report, encoding="utf-8")
    print(report)
    print(f"\nWrote {REPORT_PATH}")


if __name__ == "__main__":
    main()

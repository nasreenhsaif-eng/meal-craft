# Nutrition audit report

Read-only audit of `database/database.sqlite`. The script selects rows only (`PRAGMA query_only`, URI `mode=ro`) and does not write to the database.

## Rules

- **Ingredient calories** are per 100 g. Atwater energy is `(protein × 4) + (carbs × 4) + (fat × 9)`. A row is flagged when that differs from stored `calories` by more than 15% (or stored calories are 0 while Atwater energy is not).
- **Macro mass** is flagged when `protein + carbs + fat` is over 100 g per 100 g.
- **Key micronutrients** are flagged only when every tracked value is missing or zero: b6, b9_folate, b12, iron, magnesium, fiber, calcium, potassium, sodium, zinc, vitamin_c, vitamin_a, vitamin_e, vitamin_d, vitamin_k2. Column values are `b6`, `b9_folate`, `b12`, `iron`, and `magnesium`. The rest are read from the `micronutrients` JSON.
- **Meal rollup** sums `amount_grams × (nutrient per 100 g) / 100` across `ingredient_meal`. Non-bulk meals are compared to that batch sum. Bulk meals store per-serving totals, so the batch sum is divided by `servings_count` before comparison. A meal is flagged when calories differ by more than the larger of 5 kcal and 2%, or a macro differs by more than the larger of 0.5 g and 2%.
- **Quantities** use `ingredient_meal.amount_grams`. A clean amount is a whole gram or a 0.5 g step. Amounts under 2 g are flagged unless the ingredient category contains spice/herb, or the name is a salt. Cooking fat is an ingredient with at least 80 g fat per 100 g. Oil/fat over 30 g and salt over 5 g are judged per serving (batch grams divided by `servings_count` on bulk meals).

## Summary

- Ingredients scanned: **599**
- Meals scanned: **280**
- Recipe ingredient links scanned: **2323**
- Atwater drift over 15%: **191**
- Macro mass over 100 g / 100 g: **3**
- Key micronutrients entirely missing: **4**
- Meal macro rollup mismatches: **80**
- Messy gram decimals: **50**
- Tiny amounts under 2 g: **3**
- Cooking fat over 30 g per serving: **0**
- Salt over 5 g per serving: **2**

## 1. USDA ingredient math

### Atwater drift over 15%

| ID | Ingredient | Category | Stored kcal | P | C | F | Atwater kcal | Drift |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 395 | Test Export | Proteins | 345.7 | 43.53 | 106.43 | 53.55 | 1081.8 | 212.9% |
| 31 | Base Soup | Fats | 188.0 | 26.88 | 30.44 | 37.65 | 568.1 | 202.2% |
| 584 | Scaled Rice | Vegetables | 330.5 | 28.53 | 101.90 | 26.63 | 761.4 | 130.4% |
| 26 | Baking Powder | Pantry | 53.0 | 0.00 | 27.70 | 0.00 | 110.8 | 109.1% |
| 77 | Cacao Powder | Pantry | 228.0 | 19.60 | 57.90 | 13.70 | 433.3 | 90.0% |
| 117 | Cocoa Powder | Pantry | 228.0 | 19.60 | 57.90 | 13.70 | 433.3 | 90.0% |
| 14 | Apple Cider Vinegar | Pantry | 21.0 | 0.00 | 0.90 | 0.00 | 3.6 | 82.9% |
| 411 | Vanilla Pods | Spices | 288.0 | 0.06 | 12.65 | 0.06 | 51.4 | 82.2% |
| 410 | Vanilla Extract | Pantry | 288.0 | 0.10 | 12.70 | 0.10 | 52.1 | 81.9% |
| 328 | Red Wine Vinegar | Pantry | 6.0 | 0.00 | 0.30 | 0.00 | 1.2 | 80.0% |
| 82 | Capers | Pantry | 23.0 | 2.40 | 4.90 | 0.90 | 37.3 | 62.2% |
| 128 | Coffee (Black) | Liquids | 1.0 | 0.10 | 0.00 | 0.00 | 0.4 | 60.0% |
| 241 | Lemon Zest | Fruit | 30.0 | 0.70 | 10.50 | 0.20 | 46.6 | 55.3% |
| 248 | Lime Zest | Fruit | 30.0 | 0.70 | 10.50 | 0.20 | 46.6 | 55.3% |
| 250 | Loomi (Black Lime) | Spices | 30.0 | 0.70 | 10.50 | 0.20 | 46.6 | 55.3% |
| 586 | Lemon Slices | Fruits | 29.0 | 1.10 | 9.30 | 0.30 | 44.3 | 52.8% |
| 83 | Carom Seeds | Spices | 305.0 | 16.00 | 43.00 | 25.00 | 461.0 | 51.1% |
| 5 | Allspice | Spices | 263.0 | 6.10 | 72.10 | 8.70 | 391.1 | 48.7% |
| 116 | Clove | Spices | 274.0 | 6.00 | 65.50 | 13.00 | 403.0 | 47.1% |
| 135 | Coriander Seeds | Spices | 298.0 | 12.40 | 55.00 | 17.80 | 429.8 | 44.2% |
| 431 | coriander powder | Spices / Pantry | 298.0 | 12.40 | 55.00 | 17.80 | 429.8 | 44.2% |
| 114 | Cinnamon | Spices | 247.0 | 4.00 | 80.60 | 1.20 | 349.2 | 41.4% |
| 246 | Lime Juice | Liquids | 25.0 | 0.40 | 8.20 | 0.10 | 35.3 | 41.2% |
| 239 | Lemon Juice | Liquids | 22.0 | 0.40 | 6.90 | 0.20 | 31.0 | 40.9% |
| 286 | Paprika | Spices | 282.0 | 14.10 | 54.00 | 13.00 | 389.4 | 38.1% |
| 360 | Smoked Paprika | Spices | 282.0 | 14.10 | 54.00 | 13.00 | 389.4 | 38.1% |
| 109 | Chili Powder | Spices | 282.0 | 13.50 | 49.70 | 14.30 | 381.5 | 35.3% |
| 110 | Chilli Powder | Spices / Pantry | 282.0 | 13.50 | 49.70 | 14.30 | 381.5 | 35.3% |
| 92 | Cayenne Pepper | Spices | 318.0 | 12.00 | 56.60 | 17.30 | 430.1 | 35.3% |
| 399 | Thyme (Fresh) | Vegetables / Herbs | 101.0 | 5.60 | 24.50 | 1.70 | 135.7 | 34.4% |
| 351 | Seaweed (Nori) | Vegetables | 35.0 | 5.80 | 5.10 | 0.30 | 46.3 | 32.3% |
| 190 | Gochugaru | Spices | 282.0 | 14.00 | 50.00 | 13.00 | 373.0 | 32.3% |
| 191 | Gochugaru (Chili) | Spices | 282.0 | 14.00 | 50.00 | 13.00 | 373.0 | 32.3% |
| 175 | Fresh Oregano | Herbs | 265.0 | 9.00 | 68.90 | 4.30 | 350.3 | 32.2% |
| 283 | Oregano | Herbs | 265.0 | 9.00 | 68.90 | 4.30 | 350.3 | 32.2% |
| 56 | Black Pepper | Spices | 251.0 | 10.40 | 64.00 | 3.30 | 327.3 | 30.4% |
| 591 | Shawarma Spice Blend (Base) | Base Ingredient | 298.2 | 12.75 | 54.86 | 13.14 | 388.7 | 30.4% |
| 398 | Thyme | Herbs | 276.0 | 9.10 | 63.90 | 7.40 | 358.6 | 29.9% |
| 38 | Bay Leaves | Spices | 313.0 | 7.60 | 75.00 | 8.40 | 406.0 | 29.7% |
| 366 | Spinach | Vegetables and Vegetable Products | 23.0 | 2.90 | 3.60 | 0.40 | 29.6 | 28.7% |
| 367 | Spinach (Fresh) | Vegetables | 23.0 | 2.90 | 3.60 | 0.40 | 29.6 | 28.7% |
| 268 | Mushrooms | Vegetables | 22.0 | 3.10 | 3.30 | 0.30 | 28.3 | 28.6% |
| 61 | Bok Choy | Vegetables | 13.0 | 1.50 | 2.20 | 0.20 | 16.6 | 27.7% |
| 344 | Sage (Dried) | Spices | 315.0 | 10.60 | 60.70 | 12.70 | 399.5 | 26.8% |
| 22 | Asparagus | Vegetables | 20.0 | 2.20 | 3.90 | 0.10 | 25.3 | 26.5% |
| 36 | Basmati Rice (White) | Grains | 121.0 | 3.10 | 34.70 | 0.20 | 153.0 | 26.4% |
| 134 | Cooked White Basmati Rice (Base) | Base Ingredient | 48.4 | 1.24 | 13.88 | 0.08 | 61.2 | 26.4% |
| 172 | Fresh Basil | Herbs | 23.0 | 3.20 | 2.70 | 0.60 | 29.0 | 26.1% |
| 397 | Thai basil | Herbs | 23.0 | 3.20 | 2.70 | 0.60 | 29.0 | 26.1% |
| 21 | Arugula | Vegetables | 25.0 | 2.60 | 3.70 | 0.70 | 31.5 | 26.0% |
| 311 | Purslane | Vegetables | 20.0 | 2.00 | 3.40 | 0.40 | 25.2 | 26.0% |
| 336 | Rocca | Vegetables | 25.0 | 2.60 | 3.70 | 0.70 | 31.5 | 26.0% |
| 39 | Bean Sprouts | Vegetables | 30.0 | 3.00 | 6.00 | 0.20 | 37.8 | 26.0% |
| 32 | Basil | Herbs | 23.0 | 3.15 | 2.65 | 0.64 | 29.0 | 25.9% |
| 442 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 447 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 451 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 455 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 459 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 464 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 469 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 474 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 479 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 484 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 489 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 494 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 499 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 504 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 509 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 514 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 519 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 524 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 529 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 534 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 539 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 544 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 549 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 554 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 559 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 564 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 569 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 574 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 579 | Broccoli Raw | Vegetables | 34.0 | 2.80 | 7.00 | 0.40 | 42.8 | 25.9% |
| 146 | Curry Powder | Spices | 325.0 | 12.70 | 58.20 | 13.80 | 407.8 | 25.5% |
| 95 | Chard | Vegetables | 19.0 | 1.80 | 3.70 | 0.20 | 23.8 | 25.3% |
| 79 | Cajun Spice (Base) | Base Ingredient | 283.6 | 12.08 | 57.83 | 8.28 | 354.2 | 24.9% |
| 46 | Beef Rib Bones (Trimmed) | Proteins | 55.0 | 2.50 | 0.00 | 3.50 | 41.5 | 24.5% |
| 108 | Chili Flakes | Spices | 324.0 | 12.00 | 50.00 | 17.00 | 401.0 | 23.8% |
| 227 | Kashmiri Chili Powder | Spices | 324.0 | 12.00 | 50.00 | 17.00 | 401.0 | 23.8% |
| 176 | Fresh Parsley | Herbs | 36.0 | 3.00 | 6.30 | 0.80 | 44.4 | 23.3% |
| 230 | Kimchi | Pantry | 15.0 | 1.10 | 2.40 | 0.50 | 18.5 | 23.3% |
| 288 | Parsley | Herbs | 36.0 | 2.97 | 6.33 | 0.79 | 44.3 | 23.1% |
| 12 | Anise Seeds | Spices | 337.0 | 17.60 | 50.00 | 15.90 | 413.5 | 22.7% |
| 371 | Star Anise | Spices | 337.0 | 17.60 | 50.00 | 15.90 | 413.5 | 22.7% |
| 59 | Blackened Seasoning (Base) | Base Ingredient | 272.3 | 11.10 | 60.62 | 5.05 | 332.3 | 22.1% |
| 226 | Kale | Vegetables | 35.0 | 2.90 | 4.40 | 1.50 | 42.7 | 22.0% |
| 337 | Romaine | Vegetable | 17.0 | 1.20 | 3.30 | 0.30 | 20.7 | 21.8% |
| 338 | Romaine Lettuce | Vegetable | 17.0 | 1.20 | 3.30 | 0.30 | 20.7 | 21.8% |
| 112 | Cilantro (Dried) | Spices | 279.0 | 21.90 | 52.10 | 4.80 | 339.2 | 21.6% |
| 426 | Yeast (Dry) | Pantry | 325.0 | 40.40 | 41.20 | 7.60 | 394.8 | 21.5% |
| 65 | Broccolini | Vegetable | 35.0 | 3.50 | 6.00 | 0.50 | 42.5 | 21.4% |
| 66 | Brown Cardamom | Spices | 311.0 | 10.80 | 68.50 | 6.70 | 377.5 | 21.4% |
| 201 | Green Cardamom | Spices | 311.0 | 10.80 | 68.50 | 6.70 | 377.5 | 21.4% |
| 20 | Artichokes | Vegetables | 47.0 | 3.30 | 10.50 | 0.20 | 57.0 | 21.3% |
| 272 | Napa Cabbage | Vegetables | 16.0 | 1.20 | 3.20 | 0.20 | 19.4 | 21.3% |
| 90 | Cauliflower | Vegetables | 25.0 | 1.90 | 5.00 | 0.30 | 30.3 | 21.2% |
| 91 | Cauliflower Florets | Vegetables | 25.0 | 1.90 | 5.00 | 0.30 | 30.3 | 21.2% |
| 64 | Broccoli | Vegetables | 34.0 | 2.80 | 6.60 | 0.40 | 41.2 | 21.2% |
| 143 | Cucumber Pickle (Base) | Base Ingredient | 12.8 | 0.60 | 3.08 | 0.09 | 15.5 | 21.1% |
| 593 | Homemade Tomato Sauce (Base) | Base Ingredient | 38.5 | 1.40 | 6.20 | 1.80 | 46.6 | 21.0% |
| 392 | Tarragon | Spices | 295.0 | 22.80 | 50.20 | 7.20 | 356.8 | 20.9% |
| 156 | Dill (Fresh) | Spices | 43.0 | 3.50 | 7.00 | 1.10 | 51.9 | 20.7% |
| 142 | Cucumber | Vegetable | 15.0 | 0.70 | 3.60 | 0.10 | 18.1 | 20.7% |
| 28 | Balsamic Vinegar | Pantry | 88.0 | 0.50 | 17.00 | 0.00 | 70.0 | 20.5% |
| 173 | Fresh Coriander | Herbs | 23.0 | 2.10 | 3.70 | 0.50 | 27.7 | 20.4% |
| 233 | Kohlrabi | Vegetables | 27.0 | 1.70 | 6.20 | 0.10 | 32.5 | 20.4% |
| 111 | Chives (Dried) | Spices | 311.0 | 21.20 | 64.30 | 3.50 | 373.5 | 20.1% |
| 382 | Tamari | Condiment | 60.0 | 10.00 | 2.00 | 0.00 | 48.0 | 20.0% |
| 393 | Tea (Green/Black) | Liquids | 1.0 | 0.20 | 0.00 | 0.00 | 0.8 | 20.0% |
| 369 | Spring Onion | Vegetables | 32.0 | 1.83 | 7.34 | 0.19 | 38.4 | 20.0% |
| 390 | Tandoori Spice Mix (Base) | Base Ingredient | 226.2 | 7.48 | 44.67 | 6.91 | 270.8 | 19.7% |
| 144 | Cumin Seeds | Spices | 375.0 | 17.80 | 44.20 | 22.30 | 448.7 | 19.7% |
| 432 | cumin powder | Spices / Pantry | 375.0 | 17.80 | 44.20 | 22.30 | 448.7 | 19.7% |
| 202 | Green Chiles | Vegetables | 40.0 | 2.00 | 9.50 | 0.20 | 47.8 | 19.5% |
| 276 | Okra | Vegetables | 33.0 | 1.90 | 7.50 | 0.20 | 39.4 | 19.4% |
| 75 | Cabbage (Purple) | Vegetables | 31.0 | 1.40 | 7.40 | 0.20 | 37.0 | 19.4% |
| 200 | Green Beans | Vegetables | 31.0 | 1.80 | 7.00 | 0.20 | 37.0 | 19.4% |
| 443 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 460 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 465 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 470 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 475 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 480 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 485 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 490 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 495 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 500 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 505 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 510 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 515 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 520 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 525 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 530 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 535 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 540 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 545 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 550 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 555 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 560 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 565 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 570 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 575 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 580 | Cumin Ground | Spices and Herbs | 375.0 | 18.00 | 44.00 | 22.00 | 446.0 | 18.9% |
| 320 | Ras El Hanout (Base) | Base Ingredient | 488.6 | 12.20 | 90.23 | 19.03 | 581.0 | 18.9% |
| 4 | Aleppo Pepper | Spices | 306.0 | 12.00 | 49.70 | 13.00 | 363.8 | 18.9% |
| 308 | Pumpkin | Vegetables | 26.0 | 1.00 | 6.50 | 0.10 | 30.9 | 18.8% |
| 376 | Sun-dried Tomato | Vegetables | 258.0 | 14.10 | 55.80 | 3.00 | 306.6 | 18.8% |
| 194 | Grape Leaves | Vegetables | 93.0 | 5.60 | 17.30 | 2.10 | 110.5 | 18.8% |
| 94 | Celery Seeds | Spices | 392.0 | 18.10 | 41.40 | 25.30 | 465.7 | 18.8% |
| 402 | Tomato Paste | Pantry | 82.0 | 4.30 | 18.90 | 0.50 | 97.3 | 18.7% |
| 155 | Dijon Mustard | Pantry | 66.0 | 4.40 | 6.40 | 3.90 | 78.3 | 18.6% |
| 174 | Fresh Mint | Herbs | 70.0 | 3.75 | 14.89 | 0.94 | 83.0 | 18.6% |
| 93 | Celery | Vegetables | 14.0 | 0.70 | 3.00 | 0.20 | 16.6 | 18.6% |
| 147 | Curry Spice Mix | Spices | 325.0 | 12.00 | 55.00 | 13.00 | 385.0 | 18.5% |
| 185 | Garlicky Green Beans (Base) | Base Ingredient | 35.8 | 1.93 | 8.14 | 0.21 | 42.2 | 18.0% |
| 220 | Iceberg Lettuce | Vegetables | 14.0 | 0.90 | 3.00 | 0.10 | 16.5 | 17.9% |
| 165 | Fennel Seeds | Spices | 345.0 | 15.80 | 52.30 | 14.90 | 406.5 | 17.8% |
| 78 | Cajun Powder | Spices | 282.0 | 11.00 | 45.00 | 12.00 | 332.0 | 17.7% |
| 161 | Eggplant | Vegetables | 25.0 | 1.00 | 5.90 | 0.20 | 29.4 | 17.6% |
| 237 | Lavender (Ground) | Spices | 329.0 | 4.00 | 61.00 | 14.00 | 386.0 | 17.3% |
| 217 | Horseradish | Spices | 48.0 | 1.20 | 11.30 | 0.70 | 56.3 | 17.3% |
| 234 | Koosa (Squash) | Vegetables | 17.0 | 1.20 | 3.10 | 0.30 | 19.9 | 17.1% |
| 429 | Zucchini | Vegetables | 17.0 | 1.20 | 3.10 | 0.30 | 19.9 | 17.1% |
| 168 | Fire Roasted Tomatoes (Base) | Base Ingredient | 18.1 | 0.89 | 3.94 | 0.20 | 21.1 | 17.0% |
| 136 | Corn (Kernels) | Vegetables | 86.0 | 3.30 | 18.70 | 1.40 | 100.6 | 17.0% |
| 57 | Black Seeds | Spices | 375.0 | 16.00 | 44.00 | 22.00 | 438.0 | 16.8% |
| 97 | Cherry Tomato | Vegetable | 18.0 | 0.90 | 3.90 | 0.20 | 21.0 | 16.7% |
| 98 | Cherry Tomatoes | Vegetable | 18.0 | 0.90 | 3.90 | 0.20 | 21.0 | 16.7% |
| 247 | Lime Leaves | Herbs | 75.0 | 2.50 | 12.00 | 0.50 | 62.5 | 16.7% |
| 355 | Shawarma Spice Blend | Spices | 300.0 | 10.00 | 55.00 | 10.00 | 350.0 | 16.7% |
| 401 | Tomato (Raw) | Vegetables | 18.0 | 0.90 | 3.90 | 0.20 | 21.0 | 16.7% |
| 341 | Saffron | Spices | 310.0 | 11.40 | 65.40 | 5.90 | 360.3 | 16.2% |
| 343 | Saffron Threads | Spices | 310.0 | 11.40 | 65.40 | 5.90 | 360.3 | 16.2% |
| 323 | Red Chili | Vegetables | 40.0 | 1.90 | 8.80 | 0.40 | 46.4 | 16.0% |
| 326 | Red Thai Chillies | Vegetables | 40.0 | 1.90 | 8.80 | 0.40 | 46.4 | 16.0% |
| 389 | Tandoori Spice Mix | Spices | 318.0 | 11.00 | 54.00 | 12.00 | 368.0 | 15.7% |
| 221 | Italian Herb Blend | Spices | 270.0 | 10.00 | 50.00 | 8.00 | 312.0 | 15.6% |
| 164 | Fennel Bulb | Vegetables | 31.0 | 1.20 | 7.30 | 0.20 | 35.8 | 15.5% |
| 296 | Pickled Red Onion (Base) | Base Ingredient | 32.2 | 0.67 | 6.00 | 0.06 | 27.2 | 15.5% |
| 419 | Watermelon | Fruits | 30.0 | 0.60 | 7.60 | 0.20 | 34.6 | 15.3% |
| 403 | Tomato Sauce | Pantry | 29.0 | 1.30 | 6.60 | 0.20 | 33.4 | 15.2% |

### Protein + carbs + fat over 100 g per 100 g

| ID | Ingredient | Category | Protein | Carbs | Fat | Sum |
| --- | --- | --- | --- | --- | --- | --- |
| 395 | Test Export | Proteins | 43.53 | 106.43 | 53.55 | 203.51 |
| 584 | Scaled Rice | Vegetables | 28.53 | 101.90 | 26.63 | 157.06 |
| 320 | Ras El Hanout (Base) | Base Ingredient | 12.20 | 90.23 | 19.03 | 121.46 |

### Key micronutrients completely missing or zero

| ID | Ingredient | Category | JSON | Missing keys |
| --- | --- | --- | --- | --- |
| 94 | Celery Seeds | Spices | json all zero | b6, b9_folate, b12, iron, magnesium, fiber, calcium, potassium, sodium, zinc, vitamin_c, vitamin_a, vitamin_e, vitamin_d, vitamin_k2 |
| 120 | Coconut Chicken Curry | — | json all zero | b6, b9_folate, b12, iron, magnesium, fiber, calcium, potassium, sodium, zinc, vitamin_c, vitamin_a, vitamin_e, vitamin_d, vitamin_k2 |
| 306 | Protein Powder (Isolate) | Supplements | json all zero | b6, b9_folate, b12, iron, magnesium, fiber, calcium, potassium, sodium, zinc, vitamin_c, vitamin_a, vitamin_e, vitamin_d, vitamin_k2 |
| 329 | Rice | — | json all zero | b6, b9_folate, b12, iron, magnesium, fiber, calcium, potassium, sodium, zinc, vitamin_c, vitamin_a, vitamin_e, vitamin_d, vitamin_k2 |

## 2. Meal macro rollup

Each macro cell is `stored vs expected`. Expected is the per-serving figure for bulk meals and the full batch otherwise. The calorie cell also shows the unsplit batch sum.

| ID | Meal | Status | Bulk | Compared against | Links | Calories | Protein | Carbs | Fat |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 414 | Carrot Cumin Soup | deleted | yes | no ingredient_meal rows | 0 | 2846.6 vs 0.0 (batch 0.0) | 92.66 vs 0.00 | 497.66 vs 0.00 | 67.19 vs 0.00 |
| 372 | Spiced Crunch Chia Pudding | deleted | no | no ingredient_meal rows | 0 | 407.3 vs 0.0 (batch 0.0) | 7.54 vs 0.00 | 26.54 vs 0.00 | 33.49 vs 0.00 |
| 359 | Raspberry Cacao Chia Pudding | deleted | no | no ingredient_meal rows | 0 | 405.3 vs 0.0 (batch 0.0) | 8.24 vs 0.00 | 26.55 vs 0.00 | 33.59 vs 0.00 |
| 297 | Blueberry Walnut Chia Pudding | deleted | no | no ingredient_meal rows | 0 | 389.3 vs 0.0 (batch 0.0) | 6.98 vs 0.00 | 24.04 vs 0.00 | 32.80 vs 0.00 |
| 310 | Cacao & Almond Chia | deleted | no | no ingredient_meal rows | 0 | 388.8 vs 0.0 (batch 0.0) | 7.77 vs 0.00 | 22.48 vs 0.00 | 33.66 vs 0.00 |
| 358 | Peach Pecan Chia Pudding | deleted | no | no ingredient_meal rows | 0 | 371.9 vs 0.0 (batch 0.0) | 5.68 vs 0.00 | 23.13 vs 0.00 | 31.47 vs 0.00 |
| 325 | Mango Pumpkin Seed Chia Pudding | deleted | no | no ingredient_meal rows | 0 | 366.7 vs 0.0 (batch 0.0) | 6.47 vs 0.00 | 23.34 vs 0.00 | 30.30 vs 0.00 |
| 357 | Strawberry Almond Chia Pudding | deleted | no | no ingredient_meal rows | 0 | 359.5 vs 0.0 (batch 0.0) | 6.02 vs 0.00 | 21.72 vs 0.00 | 30.32 vs 0.00 |
| 350 | Chia Pudding Smoothie | deleted | no | no ingredient_meal rows | 0 | 349.6 vs 0.0 (batch 0.0) | 5.17 vs 0.00 | 25.57 vs 0.00 | 27.87 vs 0.00 |
| 377 | Vegan Curry Lentil Salad | deleted | no | no ingredient_meal rows | 0 | 340.0 vs 0.0 (batch 0.0) | 13.79 vs 0.00 | 31.97 vs 0.00 | 20.02 vs 0.00 |
| 330 | High Protein Miso Crunch Salad | deleted | no | no ingredient_meal rows | 0 | 314.9 vs 0.0 (batch 0.0) | 42.20 vs 0.00 | 13.64 vs 0.00 | 10.70 vs 0.00 |
| 381 | Sweet Potato Fennel Soup | deleted | yes | no ingredient_meal rows | 0 | 280.9 vs 0.0 (batch 0.0) | 4.18 vs 0.00 | 52.48 vs 0.00 | 6.86 vs 0.00 |
| 360 | Shaved Fennel Rocca Salad | deleted | no | no ingredient_meal rows | 0 | 271.9 vs 0.0 (batch 0.0) | 8.46 vs 0.00 | 17.65 vs 0.00 | 20.48 vs 0.00 |
| 313 | Vegan Smoky Cauliflower & Lentil Stew w Quinoa Bread & Tahini | active | no | full batch (sum of gram contributions) | 17 | 611.7 vs 407.9 (batch 407.9) | 30.21 vs 19.52 | 86.00 vs 61.04 | 20.51 vs 12.13 |
| 84 | Lemon Chicken Eggplant | active | no | full batch (sum of gram contributions) | 12 | 285.2 vs 470.0 (batch 470.0) | 37.38 vs 40.62 | 13.96 vs 26.85 | 9.49 vs 24.51 |
| 364 | Lemon Chicken Eggplant | active | no | full batch (sum of gram contributions) | 12 | 285.2 vs 470.0 (batch 470.0) | 37.38 vs 40.62 | 13.96 vs 26.85 | 9.49 vs 24.51 |
| 86 | Okra Beef Curry | active | no | full batch (sum of gram contributions) | 4 | 491.0 vs 315.4 (batch 315.4) | 35.90 vs 18.92 | 38.00 vs 37.05 | 22.70 vs 11.78 |
| 318 | Grilled Beef Steak Ratatouille & Saffron rice | active | no | full batch (sum of gram contributions) | 13 | 615.5 vs 481.4 (batch 481.4) | 45.61 vs 45.40 | 35.11 vs 32.67 | 33.31 vs 19.79 |
| 136 | Carrot Cumin Soup | active | yes | batch / 10.00 servings | 12 | 406.0 vs 284.6 (batch 2846.5) | 18.70 vs 9.27 | 70.90 vs 49.76 | 7.10 vs 6.72 |
| 423 | Chocolate Orange Brownie | active | yes | batch / 16.00 servings | 2 | 169.0 vs 47.8 (batch 764.5) | 25.00 vs 2.37 | 30.00 vs 1.40 | 12.00 vs 3.81 |
| 365 | Moroccan Meatballs | active | no | full batch (sum of gram contributions) | 10 | 405.9 vs 527.1 (batch 527.1) | 41.47 vs 44.65 | 15.16 vs 33.30 | 20.13 vs 23.92 |
| 406 | Beef & Liver Stuffed Zucchini w Marinara & Basil | active | no | full batch (sum of gram contributions) | 14 | 413.8 vs 507.9 (batch 507.9) | 44.21 vs 46.86 | 17.31 vs 23.16 | 18.98 vs 26.43 |
| 366 | Okra Beef Curry | active | no | full batch (sum of gram contributions) | 4 | 402.1 vs 315.4 (batch 315.4) | 33.96 vs 18.92 | 18.74 vs 37.05 | 22.08 vs 11.78 |
| 333 | Pan Seared Hamour | active | no | full batch (sum of gram contributions) | 7 | 258.1 vs 340.9 (batch 340.9) | 30.72 vs 32.37 | 9.68 vs 27.95 | 10.78 vs 10.94 |
| 342 | Beef Shawarma Platter | active | no | full batch (sum of gram contributions) | 7 | 366.1 vs 446.5 (batch 446.5) | 33.26 vs 34.91 | 11.60 vs 14.74 | 21.03 vs 28.22 |
| 87 | Pesto Chicken Koosa Noodles | active | no | full batch (sum of gram contributions) | 7 | 302.1 vs 374.6 (batch 374.6) | 37.34 vs 37.95 | 7.74 vs 19.35 | 13.72 vs 17.37 |
| 367 | Pesto Chicken Koosa Noodles | active | no | full batch (sum of gram contributions) | 7 | 302.1 vs 374.6 (batch 374.6) | 37.34 vs 37.95 | 7.74 vs 19.35 | 13.72 vs 17.37 |
| 362 | Craft Shrimp Avocado Bowl | active | no | full batch (sum of gram contributions) | 9 | 274.5 vs 341.4 (batch 341.4) | 33.44 vs 35.56 | 12.87 vs 24.57 | 10.97 vs 12.11 |
| 28 | Grilled Chicken Tikka Salad w Quinoa & Cilantro Lime Dressing | active | no | full batch (sum of gram contributions) | 14 | 479.4 vs 544.9 (batch 544.9) | 37.01 vs 39.08 | 31.40 vs 42.78 | 24.54 vs 25.66 |
| 284 | Grilled Chicken Tikka Salad w Quinoa & Cilantro Lime Dressing | active | no | full batch (sum of gram contributions) | 14 | 479.4 vs 544.9 (batch 544.9) | 37.01 vs 39.08 | 31.40 vs 42.78 | 24.54 vs 25.66 |
| 341 | Beef Bibimbap | active | no | full batch (sum of gram contributions) | 10 | 457.1 vs 521.9 (batch 521.9) | 51.16 vs 53.21 | 17.76 vs 29.01 | 19.94 vs 21.05 |
| 324 | Blackened Chicken, Grilled Peppers & Onion Salad w Quinoa, Kale & Mustard Dressing | active | no | full batch (sum of gram contributions) | 7 | 351.9 vs 416.7 (batch 416.7) | 38.24 vs 38.78 | 17.97 vs 29.22 | 14.31 vs 16.02 |
| 289 | Salmon Quinoa Bowl | deleted | no | full batch (sum of gram contributions) | 2 | 283.9 vs 345.6 (batch 345.6) | 25.74 vs 27.20 | 6.09 vs 16.80 | 16.62 vs 17.20 |
| 352 | Chili Beef Stuffed Peppers | active | no | full batch (sum of gram contributions) | 14 | 490.0 vs 551.7 (batch 551.7) | 47.87 vs 49.81 | 30.32 vs 41.03 | 20.31 vs 21.37 |
| 411 | Grilled Mackerel w Lemon Herb Quinoa | deleted | no | full batch (sum of gram contributions) | 5 | 415.5 vs 477.2 (batch 477.2) | 27.63 vs 29.58 | 7.41 vs 18.12 | 30.10 vs 31.16 |
| 421 | Salmon Quinoa Bowl | deleted | no | full batch (sum of gram contributions) | 2 | 283.9 vs 345.6 (batch 345.6) | 25.74 vs 27.20 | 6.09 vs 16.80 | 16.62 vs 17.20 |
| 60 | Baked Eggplant Lentils Hummus | active | no | full batch (sum of gram contributions) | 9 | 305.0 vs 244.3 (batch 244.3) | 14.90 vs 10.17 | 46.80 vs 36.23 | 8.70 vs 8.46 |
| 340 | Baked Eggplant Lentils Hummus | active | no | full batch (sum of gram contributions) | 9 | 305.0 vs 244.3 (batch 244.3) | 14.90 vs 10.17 | 46.80 vs 36.23 | 8.70 vs 8.46 |
| 30 | Harissa Chicken Balls w Quinoa Cucumber Herb Salad & Eggplant Dip | active | no | full batch (sum of gram contributions) | 15 | 373.2 vs 431.1 (batch 431.1) | 38.83 vs 39.15 | 20.60 vs 30.64 | 15.74 vs 17.33 |
| 285 | Harissa Chicken Balls w Quinoa Cucumber Herb Salad & Eggplant Dip | active | no | full batch (sum of gram contributions) | 15 | 373.2 vs 431.1 (batch 431.1) | 38.83 vs 39.15 | 20.60 vs 30.64 | 15.74 vs 17.33 |
| 412 | Seared Beef Liver w Roasted Beetroot, Chard & Chimichurri | active | no | full batch (sum of gram contributions) | 13 | 583.6 vs 641.4 (batch 641.4) | 50.78 vs 52.60 | 45.72 vs 55.76 | 22.28 vs 23.27 |
| 306 | Salmon Plate | deleted | no | full batch (sum of gram contributions) | 1 | 360.0 vs 312.0 (batch 312.0) | 25.00 vs 30.00 | 30.00 vs 0.00 | 12.00 vs 19.50 |
| 419 | Salmon Plate | deleted | no | full batch (sum of gram contributions) | 1 | 360.0 vs 312.0 (batch 312.0) | 25.00 vs 30.00 | 30.00 vs 0.00 | 12.00 vs 19.50 |
| 83 | Hummus Belaham wit Beet Salad | active | no | full batch (sum of gram contributions) | 7 | 577.6 vs 624.7 (batch 624.7) | 39.32 vs 41.22 | 29.05 vs 37.28 | 35.50 vs 36.26 |
| 363 | Hummus Belaham wit Beet Salad | active | no | full batch (sum of gram contributions) | 7 | 577.6 vs 624.7 (batch 624.7) | 39.32 vs 41.22 | 29.05 vs 37.28 | 35.50 vs 36.26 |
| 308 | Chia Dessert | deleted | no | full batch (sum of gram contributions) | 1 | 25.7 vs 72.0 (batch 72.0) | 0.94 vs 2.40 | 4.57 vs 12.60 | 0.41 vs 1.20 |
| 69 | Butternut Squash Frittata | active | no | full batch (sum of gram contributions) | 10 | 747.6 vs 702.6 (batch 702.6) | 46.91 vs 45.91 | 44.51 vs 32.81 | 43.64 vs 43.54 |
| 349 | Butternut Squash Frittata | active | no | full batch (sum of gram contributions) | 10 | 747.6 vs 702.6 (batch 702.6) | 46.91 vs 45.91 | 44.51 vs 32.81 | 43.64 vs 43.54 |
| 290 | Hummus Egg Stack | active | no | full batch (sum of gram contributions) | 6 | 354.7 vs 310.5 (batch 310.5) | 19.59 vs 19.59 | 18.27 vs 18.27 | 23.75 vs 18.75 |
| 100 | Lentil Carrot Soup | active | yes | batch / 10.00 servings | 13 | 159.0 vs 121.2 (batch 1211.6) | 7.20 vs 4.25 | 29.70 vs 23.08 | 2.50 vs 2.34 |
| 380 | Lentil Carrot Soup | active | yes | batch / 10.00 servings | 13 | 159.0 vs 121.2 (batch 1211.6) | 7.20 vs 4.25 | 29.70 vs 23.08 | 2.50 vs 2.34 |
| 413 | Sautéed Chicken Liver w Garlicky Cabbage & Peppers | active | no | full batch (sum of gram contributions) | 13 | 432.5 vs 464.0 (batch 464.0) | 30.92 vs 32.34 | 36.37 vs 42.64 | 18.45 vs 18.60 |
| 107 | Power Breakfast Bowl | active | no | full batch (sum of gram contributions) | 6 | 359.0 vs 384.8 (batch 384.8) | 22.32 vs 23.06 | 15.61 vs 20.27 | 23.59 vs 23.81 |
| 386 | Power Breakfast Bowl | active | no | full batch (sum of gram contributions) | 6 | 359.0 vs 384.8 (batch 384.8) | 22.32 vs 23.06 | 15.61 vs 20.27 | 23.59 vs 23.81 |
| 332 | Mediterranean Crunch Salad | active | no | full batch (sum of gram contributions) | 12 | 583.3 vs 560.0 (batch 560.0) | 50.08 vs 55.48 | 18.20 vs 18.23 | 36.32 vs 31.10 |
| 337 | Rosemary Chicken Rocca Salad | active | no | full batch (sum of gram contributions) | 9 | 484.6 vs 461.4 (batch 461.4) | 46.48 vs 51.88 | 15.59 vs 15.62 | 27.44 vs 22.21 |
| 133 | Rosemary Garlic Chicken w Mushroom, Spinach & Roasted Sweet Potato | active | no | full batch (sum of gram contributions) | 8 | 508.7 vs 485.4 (batch 485.4) | 47.61 vs 53.01 | 29.67 vs 29.70 | 23.25 vs 18.03 |
| 287 | Rosemary Garlic Chicken w Pomegranate Glaze, Beetroot & Rocca | active | no | full batch (sum of gram contributions) | 13 | 590.1 vs 607.1 (batch 607.1) | 49.02 vs 56.08 | 41.10 vs 48.46 | 26.59 vs 21.92 |
| 110 | Sautéed Chicken Liver w Pomegranate Molasses, Quinoa Flatbread & Rocca | active | no | full batch (sum of gram contributions) | 13 | 505.7 vs 493.8 (batch 493.8) | 32.33 vs 32.60 | 38.74 vs 39.67 | 24.92 vs 23.08 |
| 389 | Sautéed Chicken Liver w Pomegranate Molasses, Quinoa Flatbread & Rocca | active | no | full batch (sum of gram contributions) | 13 | 505.7 vs 493.8 (batch 493.8) | 32.33 vs 32.60 | 38.74 vs 39.67 | 24.92 vs 23.08 |
| 34 | Eggplant & Ground Beef Stew w Quinoa Bread | active | no | full batch (sum of gram contributions) | 14 | 638.0 vs 627.6 (batch 627.6) | 54.40 vs 54.86 | 34.70 vs 35.99 | 31.50 vs 29.59 |
| 316 | Eggplant & Ground Beef Stew w Quinoa Bread | active | no | full batch (sum of gram contributions) | 14 | 637.8 vs 627.6 (batch 627.6) | 48.37 vs 48.82 | 37.58 vs 38.83 | 33.57 vs 31.63 |
| 94 | Tandoori Chicken Salad | active | no | full batch (sum of gram contributions) | 11 | 381.6 vs 387.0 (batch 387.0) | 35.43 vs 35.69 | 19.66 vs 20.86 | 19.46 vs 19.51 |
| 374 | Tandoori Chicken Salad | active | no | full batch (sum of gram contributions) | 11 | 381.6 vs 387.0 (batch 387.0) | 35.43 vs 35.69 | 19.66 vs 20.86 | 19.46 vs 19.51 |
| 66 | Eggplant Beef Stew Quinoa Bread | active | no | full batch (sum of gram contributions) | 7 | 522.4 vs 526.5 (batch 526.5) | 36.11 vs 36.92 | 32.19 vs 35.19 | 28.20 vs 26.94 |
| 346 | Eggplant Beef Stew Quinoa Bread | active | no | full batch (sum of gram contributions) | 7 | 522.4 vs 526.5 (batch 526.5) | 36.11 vs 36.92 | 32.19 vs 35.19 | 28.20 vs 26.94 |
| 71 | Chicken Thai Mango Salad | active | no | full batch (sum of gram contributions) | 9 | 415.9 vs 419.2 (batch 419.2) | 42.18 vs 40.13 | 27.56 vs 30.08 | 16.60 vs 16.69 |
| 351 | Chicken Thai Mango Salad | active | no | full batch (sum of gram contributions) | 9 | 415.9 vs 419.2 (batch 419.2) | 42.18 vs 40.13 | 27.56 vs 30.08 | 16.60 vs 16.69 |
| 334 | Persian Herb Beef Stew | active | no | full batch (sum of gram contributions) | 3 | 492.2 vs 493.3 (batch 493.3) | 40.22 vs 36.96 | 42.16 vs 32.43 | 17.87 vs 23.93 |
| 283 | Tamarind Honey & Sesame Chicken w Garlicky Green Beans | active | no | full batch (sum of gram contributions) | 14 | 419.0 vs 419.0 (batch 419.0) | 41.14 vs 39.64 | 29.09 vs 29.09 | 17.15 vs 17.75 |
| 339 | Turmeric Chicken Kale Salad | active | no | full batch (sum of gram contributions) | 7 | 427.4 vs 427.4 (batch 427.4) | 41.90 vs 40.40 | 12.63 vs 12.63 | 24.93 vs 25.53 |
| 38 | Grilled Sumac Chicken Skewers w Zereshk & Turmeric Rice & Roasted Mixed Vegetables | active | no | full batch (sum of gram contributions) | 8 | 472.8 vs 472.7 (batch 472.7) | 38.79 vs 37.29 | 40.00 vs 40.00 | 17.29 vs 17.89 |
| 286 | Grilled Sumac Chicken Skewers w Zereshk & Turmeric Rice & Roasted Mixed Vegetables | active | no | full batch (sum of gram contributions) | 8 | 472.8 vs 472.7 (batch 472.7) | 38.79 vs 37.29 | 40.00 vs 40.00 | 17.29 vs 17.89 |
| 323 | Pepper Chicken in Creamy Cajun Sauce w Roasted Potato | active | no | full batch (sum of gram contributions) | 13 | 357.9 vs 357.9 (batch 357.9) | 38.29 vs 36.79 | 26.56 vs 26.56 | 11.32 vs 11.92 |
| 288 | Spicy Harissa Grilled Chicken w Roasted Sweet Potato & Zucchini | active | no | full batch (sum of gram contributions) | 10 | 346.6 vs 346.6 (batch 346.6) | 38.70 vs 37.20 | 26.58 vs 26.58 | 9.88 vs 10.48 |
| 102 | Thai Red Curry Chicken w Roasted Pumpkin | active | no | full batch (sum of gram contributions) | 6 | 357.4 vs 357.4 (batch 357.4) | 37.56 vs 36.06 | 19.07 vs 19.07 | 15.54 vs 16.14 |
| 382 | Thai Red Curry Chicken w Roasted Pumpkin | active | no | full batch (sum of gram contributions) | 6 | 357.4 vs 357.4 (batch 357.4) | 37.56 vs 36.06 | 19.07 vs 19.07 | 15.54 vs 16.14 |
| 327 | Grilled Chicken Chimichurri | active | no | full batch (sum of gram contributions) | 9 | 391.0 vs 391.0 (batch 391.0) | 38.68 vs 37.18 | 25.47 vs 25.47 | 15.34 vs 15.94 |
| 307 | Salmon Plate B | deleted | no | full batch (sum of gram contributions) | 1 | 312.0 vs 312.0 (batch 312.0) | 30.60 vs 30.00 | 0.00 vs 0.00 | 20.10 vs 19.50 |
| 420 | Salmon Plate B | deleted | no | full batch (sum of gram contributions) | 1 | 312.0 vs 312.0 (batch 312.0) | 30.60 vs 30.00 | 0.00 vs 0.00 | 20.10 vs 19.50 |

## 3. Kitchen practicality and fractions

### Messy decimals (not a whole gram or a 0.5 g step)

| Meal ID | Meal | Status | Ingredient ID | Ingredient | Grams | Nearest 0.5 g | Per serving | Bulk |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | Mediterranean Omelet | active | 23 | Avocado | 6.7500 | 7.0 | 6.75 | no |
| 10 | Baked Salmon with Fermented Chimichurri & Roasted Vegetables | active | 310 | Pumpkin Seeds | 7.0233 | 7.0 | 7.02 | no |
| 20 | Tamarind Honey & Sesame Chicken w Garlicky Green Beans | active | 352 | Sesame Oil | 9.2944 | 9.5 | 9.29 | no |
| 24 | Blueberry Walnut Chia Pudding | active | 60 | Blueberries | 7.0876 | 7.0 | 7.09 | no |
| 26 | Cacao & Almond Chia | active | 6 | Almond Butter | 2.2476 | 2.0 | 2.25 | no |
| 34 | Eggplant & Ground Beef Stew w Quinoa Bread | active | 95 | Chard | 68.7367 | 68.5 | 68.74 | no |
| 34 | Eggplant & Ground Beef Stew w Quinoa Bread | active | 278 | Olive Oil (Extra Virgin) | 7.9372 | 8.0 | 7.94 | no |
| 34 | Eggplant & Ground Beef Stew w Quinoa Bread | active | 353 | Sesame Seeds | 7.8776 | 8.0 | 7.88 | no |
| 34 | Eggplant & Ground Beef Stew w Quinoa Bread | active | 401 | Tomato (Raw) | 7.1116 | 7.0 | 7.11 | no |
| 34 | Eggplant & Ground Beef Stew w Quinoa Bread | active | 421 | White Onion | 4.8000 | 5.0 | 4.80 | no |
| 37 | Grilled Beef Steak Ratatouille & Saffron rice | active | 52 | Bell Pepper (Red) | 5.8065 | 6.0 | 5.81 | no |
| 37 | Grilled Beef Steak Ratatouille & Saffron rice | active | 95 | Chard | 126.4210 | 126.5 | 126.42 | no |
| 37 | Grilled Beef Steak Ratatouille & Saffron rice | active | 239 | Lemon Juice | 3.0909 | 3.0 | 3.09 | no |
| 37 | Grilled Beef Steak Ratatouille & Saffron rice | active | 278 | Olive Oil (Extra Virgin) | 7.9372 | 8.0 | 7.94 | no |
| 37 | Grilled Beef Steak Ratatouille & Saffron rice | active | 288 | Parsley | 5.7778 | 6.0 | 5.78 | no |
| 37 | Grilled Beef Steak Ratatouille & Saffron rice | active | 401 | Tomato (Raw) | 7.7780 | 8.0 | 7.78 | no |
| 40 | Tomato Parsely Salad w Sumac Za’ater Dressing | active | 142 | Cucumber | 13.3334 | 13.5 | 13.33 | no |
| 40 | Tomato Parsely Salad w Sumac Za’ater Dressing | active | 301 | Pomegranate Seeds | 7.5904 | 7.5 | 7.59 | no |
| 40 | Tomato Parsely Salad w Sumac Za’ater Dressing | active | 401 | Tomato (Raw) | 5.5557 | 5.5 | 5.56 | no |
| 43 | Pepper Chicken in Creamy Cajun Sauce w Roasted Potato | active | 98 | Cherry Tomatoes | 2.4444 | 2.5 | 2.44 | no |
| 43 | Pepper Chicken in Creamy Cajun Sauce w Roasted Potato | active | 214 | Homemade Coconut Milk | 7.4860 | 7.5 | 7.49 | no |
| 43 | Pepper Chicken in Creamy Cajun Sauce w Roasted Potato | active | 303 | Potato | 6.2592 | 6.5 | 6.26 | no |
| 43 | Pepper Chicken in Creamy Cajun Sauce w Roasted Potato | active | 324 | Red Onion | 2.6000 | 2.5 | 2.60 | no |
| 44 | Blackened Chicken, Grilled Peppers & Onion Salad w Quinoa, Kale & Mustard Dressing | active | 52 | Bell Pepper (Red) | 3.8708 | 4.0 | 3.87 | no |
| 45 | Mango Pumpkin Seed Chia Pudding | active | 253 | Mango | 13.1333 | 13.0 | 13.13 | no |
| 46 | Citrus Herb Salmon with Asparagus & Sweet Potato | active | 22 | Asparagus | 20.6000 | 20.5 | 20.60 | no |
| 48 | Grilled Salmon Mango Salsa | active | 23 | Avocado | 27.1000 | 27.0 | 27.10 | no |
| 48 | Grilled Salmon Mango Salsa | active | 52 | Bell Pepper (Red) | 4.1935 | 4.0 | 4.19 | no |
| 48 | Grilled Salmon Mango Salsa | active | 88 | Cashew Nuts | 7.9749 | 8.0 | 7.97 | no |
| 48 | Grilled Salmon Mango Salsa | active | 253 | Mango | 7.5995 | 7.5 | 7.60 | no |
| 59 | Turmeric Chicken Kale Salad | active | 23 | Avocado | 6.7500 | 7.0 | 6.75 | no |
| 59 | Turmeric Chicken Kale Salad | active | 226 | Kale | 159.2286 | 159.0 | 159.23 | no |
| 65 | Deconstructed Shakshuka Skillet | active | 401 | Tomato (Raw) | 39.7776 | 40.0 | 39.78 | no |
| 65 | Deconstructed Shakshuka Skillet | active | 421 | White Onion | 5.2000 | 5.0 | 5.20 | no |
| 78 | Peach Pecan Chia Pudding | active | 289 | Peach | 6.6926 | 6.5 | 6.69 | no |
| 79 | Raspberry Cacao Chia Pudding | active | 321 | Raspberries | 6.6920 | 6.5 | 6.69 | no |
| 80 | Shaved Fennel Rocca Salad | active | 164 | Fennel Bulb | 6.9356 | 7.0 | 6.94 | no |
| 80 | Shaved Fennel Rocca Salad | active | 167 | Feta | 7.5752 | 7.5 | 7.58 | no |
| 80 | Shaved Fennel Rocca Salad | active | 281 | Orange Sections | 5.9576 | 6.0 | 5.96 | no |
| 80 | Shaved Fennel Rocca Salad | active | 301 | Pomegranate Seeds | 7.1808 | 7.0 | 7.18 | no |
| 88 | Saffron Pumpkin Muffin | active | 343 | Saffron Threads | 0.7500 | 1.0 | 0.07 | yes |
| 103 | Rosemary Garlic Chicken w Pomegranate Glaze, Beetroot & Rocca | active | 273 | Nutmeg | 0.2000 | 0.0 | 0.20 | no |
| 126 | Spiced Beef & Liver Meatballs w Roasted Tomato Couscous | active | 353 | Sesame Seeds | 7.3333 | 7.5 | 7.33 | no |
| 135 | Sautéed Chicken Liver w Garlicky Cabbage & Peppers | active | 273 | Nutmeg | 0.2000 | 0.0 | 0.20 | no |
| 138 | Butternut Squash & Eggs | deleted | 74 | Butternut Squash | 19.5778 | 19.5 | 19.58 | no |
| 139 | Peri Peri Chicken Liver w Zucchini Bread | active | 239 | Lemon Juice | 8.7273 | 8.5 | 8.73 | no |
| 139 | Peri Peri Chicken Liver w Zucchini Bread | active | 421 | White Onion | 2.4000 | 2.5 | 2.40 | no |
| 287 | Rosemary Garlic Chicken w Pomegranate Glaze, Beetroot & Rocca | active | 273 | Nutmeg | 0.2000 | 0.0 | 0.20 | no |
| 368 | Saffron Pumpkin Muffin | active | 343 | Saffron Threads | 0.7500 | 1.0 | 0.07 | yes |
| 413 | Sautéed Chicken Liver w Garlicky Cabbage & Peppers | active | 273 | Nutmeg | 0.2000 | 0.0 | 0.20 | no |

### Under 2 g (spices, herbs, and salt excluded)

| Meal ID | Meal | Status | Ingredient ID | Ingredient | Category | Grams | Per serving |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 14 | Chocolate Orange Brownie | active | 26 | Baking Powder | Pantry | 1.0000 | 0.06 |
| 302 | Chocolate Orange Brownie | active | 26 | Baking Powder | Pantry | 1.0000 | 0.06 |
| 424 | Chocolate Orange Brownie | active | 26 | Baking Powder | Pantry | 1.0000 | 0.06 |

### Cooking fat over 30 g per serving

_None._

### Salt over 5 g per serving

| Meal ID | Meal | Status | Ingredient | Batch grams | Per serving | Bulk |
| --- | --- | --- | --- | --- | --- | --- |
| 90 | Slow Cooked Beef and Mint Basil Koosa | active | Sea Salt | 9.00 | 9.00 | no |
| 370 | Slow Cooked Beef and Mint Basil Koosa | active | Sea Salt | 9.00 | 9.00 | no |

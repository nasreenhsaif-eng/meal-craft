import { useEffect, useMemo, useState } from 'react';
import Button from '../Atoms/Button.jsx';
import SquareCheckbox from '../Atoms/Icons/SquareCheckbox.jsx';
import Modal from '../Molecules/Modal/Modal.jsx';
import { formatShoppingEggAmount } from '../../meal-library/formatWholeEggQuantity.js';

/**
 * @typedef {import('../../Pages/MealPlanLibrary/dayShoppingList.js').DayShoppingIngredient} DayShoppingIngredient
 */

/**
 * @param {number} amount
 * @param {string} unit
 * @param {string} [name]
 */
function formatAmount(amount, unit, name = '') {
    const rounded = Number.isInteger(amount) ? String(amount) : amount.toFixed(1).replace(/\.0$/, '');

    return formatShoppingEggAmount(name, amount, unit, `${rounded} ${unit}`);
}

/** Avoid flex-1 + max-h parent (collapses to header/footer). Body sizes to content up to this cap. */
const BODY_SCROLL_STYLE = { maxHeight: 'min(60dvh, 480px)' };

/**
 * Modal listing a day's ingredients with checkboxes and an add-to-shopping-list action.
 *
 * @param {{
 *   open: boolean;
 *   dayLabel: string;
 *   ingredients: DayShoppingIngredient[];
 *   onClose: () => void;
 *   onAddToShoppingList: (selected: DayShoppingIngredient[]) => void;
 * }} props
 */
export default function DayShoppingListModal({
    open,
    dayLabel,
    ingredients,
    onClose,
    onAddToShoppingList,
}) {
    const allKeys = useMemo(() => ingredients.map((row) => row.key), [ingredients]);
    const [checkedKeys, setCheckedKeys] = useState(() => new Set(allKeys));
    const [addedMessage, setAddedMessage] = useState(/** @type {string | null} */ (null));

    useEffect(() => {
        if (!open) {
            return;
        }

        setCheckedKeys(new Set(ingredients.map((row) => row.key)));
        setAddedMessage(null);
    }, [open, ingredients]);

    const selectedCount = checkedKeys.size;
    const allSelected = ingredients.length > 0 && selectedCount === ingredients.length;

    const toggleKey = (key) => {
        setCheckedKeys((prev) => {
            const next = new Set(prev);

            if (next.has(key)) {
                next.delete(key);
            } else {
                next.add(key);
            }

            return next;
        });
        setAddedMessage(null);
    };

    const toggleAll = () => {
        setCheckedKeys(allSelected ? new Set() : new Set(allKeys));
        setAddedMessage(null);
    };

    const handleAdd = () => {
        const selected = ingredients.filter((row) => checkedKeys.has(row.key));

        if (selected.length === 0) {
            setAddedMessage('Select at least one ingredient.');

            return;
        }

        onAddToShoppingList(selected);
        setAddedMessage(
            selected.length === 1
                ? '1 ingredient added to shopping list.'
                : `${selected.length} ingredients added to shopping list.`,
        );
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Ingredient list"
            titleId="day-shopping-list-modal-title"
            description={`Ingredients for ${dayLabel} selected meals`}
            closeLabel="Close ingredient list"
            placement="sheet"
            size="xl"
            zIndexClass="z-[120]"
            footer={
                <>
                    {addedMessage ? (
                        <p
                            className={`mb-3 font-body text-sm ${addedMessage.includes('at least') ? 'text-status-error' : 'text-brand-primary-aa'}`}
                            role="status"
                        >
                            {addedMessage}
                        </p>
                    ) : null}
                    <Button
                        type="button"
                        label="Add to shopping list"
                        variant="primary"
                        size="sm"
                        className="w-full"
                        disabled={ingredients.length === 0}
                        onClick={handleAdd}
                    />
                </>
            }
        >
            <div className="overflow-y-auto overscroll-contain" style={BODY_SCROLL_STYLE}>
                {ingredients.length === 0 ? (
                    <p className="font-body text-sm text-body">
                        No ingredients yet. Select meals for this day to build an ingredient list.
                    </p>
                ) : (
                    <>
                        <button
                            type="button"
                            onClick={toggleAll}
                            className="mb-3 font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-brand-primary-aa hover:underline"
                        >
                            {allSelected ? 'Deselect all' : 'Select all'}
                        </button>
                        <ul className="space-y-1" role="list">
                            {ingredients.map((row) => {
                                const checked = checkedKeys.has(row.key);
                                const checkboxId = `day-shop-${row.key}`;

                                return (
                                    <li key={row.key}>
                                        <label
                                            htmlFor={checkboxId}
                                            className="group/item flex cursor-pointer items-center gap-3 rounded-[10px] px-2 py-2.5 hover:bg-surface-soft"
                                        >
                                            <input
                                                id={checkboxId}
                                                type="checkbox"
                                                className="sr-only"
                                                checked={checked}
                                                onChange={() => toggleKey(row.key)}
                                            />
                                            <SquareCheckbox checked={checked} presentational />
                                            <span className="min-w-0 flex-1 font-body text-sm text-heading">
                                                {row.name}
                                            </span>
                                            <span className="shrink-0 font-montserrat text-sm font-semibold tabular-nums text-body">
                                                {formatAmount(row.amount, row.unit, row.name)}
                                            </span>
                                        </label>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                )}
            </div>
        </Modal>
    );
}

/**
 * Read-only view of the accumulated shopping list for this meal plan.
 *
 * @param {{
 *   open: boolean;
 *   ingredients: DayShoppingIngredient[];
 *   onClose: () => void;
 *   onClear: () => void;
 * }} props
 */
export function SavedShoppingListModal({ open, ingredients, onClose, onClear }) {
    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Saved shopping list"
            titleId="saved-shopping-list-modal-title"
            description="Ingredients added from this meal plan’s days"
            closeLabel="Close saved shopping list"
            placement="sheet"
            size="xl"
            zIndexClass="z-[120]"
            footer={
                <Button
                    type="button"
                    label="Clear shopping list"
                    variant="ghost"
                    size="sm"
                    className="w-full border border-status-error text-status-error"
                    disabled={ingredients.length === 0}
                    onClick={onClear}
                />
            }
        >
            <div className="overflow-y-auto overscroll-contain" style={BODY_SCROLL_STYLE}>
                {ingredients.length === 0 ? (
                    <p className="font-body text-sm text-body">Your shopping list is empty.</p>
                ) : (
                    <ul className="space-y-1" role="list">
                        {ingredients.map((row) => (
                            <li
                                key={row.key}
                                className="flex items-center justify-between gap-3 border-b border-border-light px-2 py-2.5 last:border-b-0"
                            >
                                <span className="min-w-0 flex-1 font-body text-sm text-heading">{row.name}</span>
                                <span className="shrink-0 font-montserrat text-sm font-semibold tabular-nums text-body">
                                    {formatAmount(row.amount, row.unit, row.name)}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </Modal>
    );
}

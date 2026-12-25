import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

const FOCUSABLE =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const SIZE = {
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
};

/**
 * Accessible overlay shell: dialog role, backdrop dismiss, Escape, focus restore, and a visible close control.
 *
 * @param {{
 *   open: boolean;
 *   onClose: () => void;
 *   title?: string;
 *   titleId?: string;
 *   description?: string;
 *   labelledBy?: string;
 *   closeLabel?: string;
 *   showCloseButton?: boolean;
 *   placement?: 'center' | 'sheet';
 *   size?: 'md' | 'lg' | 'xl';
 *   zIndexClass?: string;
 *   className?: string;
 *   header?: import('react').ReactNode;
 *   footer?: import('react').ReactNode;
 *   children?: import('react').ReactNode;
 * }} props
 */
export default function Modal({
    open,
    onClose,
    title,
    titleId: titleIdProp,
    description,
    labelledBy,
    closeLabel = 'Close',
    showCloseButton = true,
    placement = 'center',
    size = 'xl',
    zIndexClass = 'z-50',
    className = '',
    header,
    footer,
    children,
}) {
    const generatedTitleId = useId();
    const titleId = titleIdProp ?? generatedTitleId;
    const dialogRef = useRef(/** @type {HTMLDivElement | null} */ (null));
    const closeRef = useRef(/** @type {HTMLButtonElement | null} */ (null));
    const previouslyFocused = useRef(/** @type {HTMLElement | null} */ (null));

    useEffect(() => {
        if (!open || typeof document === 'undefined') {
            return undefined;
        }

        previouslyFocused.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;

        const dialog = dialogRef.current;
        const initial = closeRef.current ?? dialog?.querySelector(FOCUSABLE) ?? dialog;
        initial?.focus();

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                onClose();
                return;
            }

            if (event.key !== 'Tab' || !dialog) {
                return;
            }

            const nodes = [...dialog.querySelectorAll(FOCUSABLE)].filter(
                (node) => node instanceof HTMLElement && !node.hasAttribute('disabled'),
            );

            if (nodes.length === 0) {
                event.preventDefault();
                dialog.focus();
                return;
            }

            const first = nodes[0];
            const last = nodes[nodes.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = previousOverflow;
            previouslyFocused.current?.focus();
        };
    }, [open, onClose]);

    if (!open || typeof document === 'undefined') {
        return null;
    }

    const labelledById = labelledBy ?? (title ? titleId : undefined);
    const placementClass =
        placement === 'sheet'
            ? 'items-end justify-center p-0 sm:items-center sm:p-4'
            : 'items-center justify-center p-4';
    const panelRadiusClass =
        placement === 'sheet' ? 'rounded-t-card sm:rounded-card' : 'rounded-card';

    return createPortal(
        <div className={`fixed inset-0 ${zIndexClass} flex ${placementClass}`}>
            <button
                type="button"
                className="absolute inset-0 bg-black/40"
                aria-label={closeLabel}
                onClick={onClose}
            />
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledById}
                tabIndex={-1}
                className={[
                    'relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden bg-white shadow-2xl',
                    SIZE[size] ?? SIZE.xl,
                    panelRadiusClass,
                    className,
                ]
                    .filter(Boolean)
                    .join(' ')}
            >
                {header || title || showCloseButton ? (
                    <div className="flex shrink-0 items-start justify-between gap-ds-md border-b border-border-light px-ds-lg py-ds-md">
                        <div className="min-w-0 flex-1">
                            {header ?? (
                                <>
                                    {title ? (
                                        <h2
                                            id={titleId}
                                            className="font-montserrat text-lg font-bold text-heading"
                                        >
                                            {title}
                                        </h2>
                                    ) : null}
                                    {description ? (
                                        <p className="mt-1 font-body text-sm text-body">{description}</p>
                                    ) : null}
                                </>
                            )}
                        </div>
                        {showCloseButton ? (
                            <button
                                ref={closeRef}
                                type="button"
                                onClick={onClose}
                                className="inline-flex h-9 shrink-0 items-center justify-center rounded-card px-3 font-montserrat text-sm font-semibold text-body hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-aa focus-visible:ring-offset-2"
                            >
                                Close
                            </button>
                        ) : null}
                    </div>
                ) : null}
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-ds-lg py-ds-md">{children}</div>
                {footer ? (
                    <div className="shrink-0 border-t border-border-light px-ds-lg py-ds-md">{footer}</div>
                ) : null}
            </div>
        </div>,
        document.body,
    );
}

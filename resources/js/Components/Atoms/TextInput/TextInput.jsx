import { useId, useState } from 'react';
import { IconEye, IconEyeOff } from '../SvgIcons.jsx';
import { TEXT_INPUT_ROOT } from './fieldLayout.js';

/**
 * Single-line text field — fixed `h-[49px]` box with optional `prefixIcon` / `suffixIcon`
 * absolutely positioned at `left-[20px]` / `right-[20px]`; input padding clears the icons.
 *
 * @param {{
 *   label: string;
 *   placeholder?: string;
 *   type?: string;
 *   value: string;
 *   onChange: (event: import('react').ChangeEvent<HTMLInputElement>) => void;
 *   error?: string;
 *   prefixIcon?: import('react').ReactNode;
 *   suffixIcon?: import('react').ReactNode;
 *   suffixButton?: {
 *     icon: import('react').ReactNode;
 *     ariaLabel: string;
 *     onClick: () => void;
 *     ariaExpanded?: boolean;
 *     ariaHaspopup?: boolean | 'dialog' | 'listbox' | 'menu' | 'tree' | 'grid';
 *     ariaControls?: string;
 *   };
 *   revealPassword?: boolean;
 *   className?: string;
 *   id?: string;
 * }} props
 */
function TextInput({
    label,
    placeholder,
    type = 'text',
    value,
    onChange,
    error,
    prefixIcon,
    suffixIcon,
    suffixButton,
    revealPassword = false,
    className = '',
    id: idProp,
    ...props
}) {
    const generatedId = useId();
    const inputId = idProp ?? generatedId;
    const errorId = `${inputId}-error`;

    /** `overflow-hidden` + matching radius keeps the inner input’s focus paint inside the pill (no square corners). */
    const boxNormal =
        'relative box-border flex h-[49px] w-full min-w-0 max-w-full items-center overflow-hidden bg-white ' +
        'rounded-[12px] border border-border-light shadow-sm ' +
        'transition-[border-color,box-shadow] duration-200 ' +
        'focus-within:border-brand-primary-aa ' +
        'focus-within:ring-2 focus-within:ring-inset focus-within:ring-brand-primary-aa ' +
        'focus-within:shadow-[0_1px_2px_rgba(0,0,0,0.05)]';

    const boxError =
        'relative box-border flex h-[49px] w-full min-w-0 max-w-full items-center overflow-hidden bg-white ' +
        'rounded-[12px] border border-status-error shadow-sm ' +
        'transition-[border-color,box-shadow] duration-200 ' +
        'focus-within:border-status-error ' +
        'focus-within:ring-2 focus-within:ring-inset focus-within:ring-status-error ' +
        'focus-within:shadow-[0_1px_2px_rgba(0,0,0,0.05)]';

    const boxClassName = error ? boxError : boxNormal;

    const shouldReveal = revealPassword && type === 'password';
    const [isVisible, setIsVisible] = useState(false);

    const computedType = shouldReveal ? (isVisible ? 'text' : 'password') : type;

    const effectiveSuffixButton =
        suffixButton ??
        (shouldReveal
            ? {
                  // Explicit mapping:
                  // - isVisible === false => password + open eye (click to show)
                  // - isVisible === true  => text + slashed eye (click to hide)
                  icon: isVisible ? <IconEyeOff /> : <IconEye />,
                  ariaLabel: isVisible ? 'Hide password' : 'Show password',
                  onClick: () => setIsVisible((v) => !v),
              }
            : null);

    let inputPad = 'px-4 sm:px-5';

    if (prefixIcon && (suffixIcon || effectiveSuffixButton)) {
        inputPad = 'pl-12 pr-12 sm:pl-[50px] sm:pr-[50px]';
    } else if (prefixIcon) {
        inputPad = 'pl-12 pr-4 sm:pl-[50px] sm:pr-5';
    } else if (suffixIcon || effectiveSuffixButton) {
        inputPad = 'pl-4 pr-12 sm:pl-5 sm:pr-[50px]';
    }

    const inputClassName = [
        'box-border h-full w-full min-w-0 max-w-full flex-1 appearance-none border-none bg-white font-body text-[16px] tracking-tight',
        /**
         * Literal colors, not `text-body`. Safari keeps `color-scheme: dark` on
         * tel/email controls and will not paint a CSS-variable color until focus,
         * so the typed value stays invisible on the white field until it is tapped.
         */
        'text-[#555555] placeholder:text-form-label placeholder:[-webkit-text-fill-color:#616a75]',
        '[color-scheme:light] [-webkit-text-fill-color:#555555]',
        '[&::-webkit-datetime-edit]:min-w-0 [&::-webkit-date-and-time-value]:min-w-0',
        /** Match pill radius so focus/autofill never draws a square over the wrapper */
        'rounded-[12px] outline-none ring-0',
        'focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0',
        'disabled:cursor-not-allowed disabled:text-[#555555]/40 disabled:placeholder:text-[#555555]/25',
        'disabled:[-webkit-text-fill-color:#55555566]',
        /** Neutralize Chrome/Safari autofill (default + focus — avoids gray tile on tab/focus) */
        '[&:-webkit-autofill]:[-webkit-box-shadow:0_0_0px_1000px_white_inset]',
        '[&:-webkit-autofill]:[-webkit-text-fill-color:#555555]',
        '[&:-webkit-autofill:hover]:[-webkit-box-shadow:0_0_0px_1000px_white_inset]',
        '[&:-webkit-autofill:hover]:[-webkit-text-fill-color:#555555]',
        '[&:-webkit-autofill:focus]:[-webkit-box-shadow:0_0_0px_1000px_white_inset]',
        '[&:-webkit-autofill:focus]:[-webkit-text-fill-color:#555555]',
        inputPad,
    ].join(' ');

    const iconWrap =
        'pointer-events-none absolute top-1/2 z-10 -translate-y-1/2 text-body [&_svg]:block [&_svg]:shrink-0';

    return (
        <div className={`${TEXT_INPUT_ROOT} ${className}`.trim()}>
            <label
                htmlFor={inputId}
                className="mb-2 block font-montserrat text-sm font-bold leading-snug tracking-tight text-form-label dark:text-zinc-300"
            >
                {label}
            </label>
            <div className={boxClassName}>
                {prefixIcon ? (
                    <span className={`${iconWrap} left-4 sm:left-5`} aria-hidden="true">
                        {prefixIcon}
                    </span>
                ) : null}
                <input
                    id={inputId}
                    type={computedType}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    aria-invalid={error ? 'true' : 'false'}
                    aria-describedby={error ? errorId : undefined}
                    className={inputClassName}
                    {...props}
                />
                {suffixIcon ? (
                    <span className={`${iconWrap} right-4 sm:right-5`} aria-hidden="true">
                        {suffixIcon}
                    </span>
                ) : null}
                {effectiveSuffixButton ? (
                    <button
                        type="button"
                        onClick={effectiveSuffixButton.onClick}
                        aria-label={effectiveSuffixButton.ariaLabel}
                        aria-expanded={
                            typeof effectiveSuffixButton.ariaExpanded === 'boolean'
                                ? effectiveSuffixButton.ariaExpanded
                                : undefined
                        }
                        aria-haspopup={effectiveSuffixButton.ariaHaspopup}
                        aria-controls={effectiveSuffixButton.ariaControls}
                        className="absolute right-[12px] top-1/2 z-20 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[12px] text-[#5A6B44] transition-colors hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6B44] focus-visible:ring-offset-2"
                    >
                        <span className="[&_svg]:h-4 [&_svg]:w-4">{effectiveSuffixButton.icon}</span>
                    </button>
                ) : null}
            </div>
            {error ? (
                <p id={errorId} className="mt-1.5 text-sm text-status-error" role="alert">
                    {error}
                </p>
            ) : null}
        </div>
    );
}

export default TextInput;

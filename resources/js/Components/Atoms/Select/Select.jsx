import { useId } from 'react';
import { TEXT_INPUT_ROOT } from '../TextInput/fieldLayout.js';

/**
 * Native `<select>` with the same label / error / focus treatment as {@link TextInput}.
 *
 * @param {{
 *   label: string;
 *   value?: string;
 *   onChange?: (event: import('react').ChangeEvent<HTMLSelectElement>) => void;
 *   error?: string;
 *   disabled?: boolean;
 *   className?: string;
 *   id?: string;
 *   children?: import('react').ReactNode;
 *   options?: Array<{ value: string; label: string; disabled?: boolean }>;
 *   placeholder?: string;
 * }} props
 */
export default function Select({
    label,
    value,
    onChange,
    error,
    disabled = false,
    className = '',
    id: idProp,
    children,
    options,
    placeholder,
    ...props
}) {
    const generatedId = useId();
    const selectId = idProp ?? generatedId;
    const errorId = `${selectId}-error`;

    const boxClassName = error
        ? 'relative box-border flex h-[49px] w-full min-w-0 max-w-full items-center overflow-hidden rounded-card border border-status-error bg-white shadow-sm transition-[border-color,box-shadow] duration-200 focus-within:border-status-error focus-within:ring-2 focus-within:ring-inset focus-within:ring-status-error'
        : 'relative box-border flex h-[49px] w-full min-w-0 max-w-full items-center overflow-hidden rounded-card border border-border-light bg-white shadow-sm transition-[border-color,box-shadow] duration-200 focus-within:border-brand-primary-aa focus-within:ring-2 focus-within:ring-inset focus-within:ring-brand-primary-aa';

    return (
        <div className={`${TEXT_INPUT_ROOT} ${className}`.trim()}>
            <label
                htmlFor={selectId}
                className="mb-2 block font-montserrat text-sm font-bold leading-snug tracking-tight text-form-label"
            >
                {label}
            </label>
            <div className={boxClassName}>
                <select
                    id={selectId}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    aria-invalid={error ? 'true' : 'false'}
                    aria-describedby={error ? errorId : undefined}
                    className={[
                        'box-border h-full w-full min-w-0 appearance-none bg-white py-0 pl-4 pr-10 font-body text-[16px] tracking-tight text-[#555555] sm:pl-5',
                        'rounded-card outline-none',
                        'focus:outline-none focus-visible:outline-none',
                        'disabled:cursor-not-allowed disabled:text-[#555555]/40',
                    ].join(' ')}
                    {...props}
                >
                    {placeholder ? (
                        <option value="" disabled>
                            {placeholder}
                        </option>
                    ) : null}
                    {options
                        ? options.map((option) => (
                              <option key={option.value} value={option.value} disabled={option.disabled}>
                                  {option.label}
                              </option>
                          ))
                        : children}
                </select>
                <span
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-form-label"
                    aria-hidden="true"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path
                            d="M6 9l6 6 6-6"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </span>
            </div>
            {error ? (
                <p id={errorId} className="mt-1.5 text-sm text-status-error" role="alert">
                    {error}
                </p>
            ) : null}
        </div>
    );
}

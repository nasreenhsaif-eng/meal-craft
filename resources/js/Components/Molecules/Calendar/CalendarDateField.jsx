import { useEffect, useId, useRef, useState } from 'react';
import TextInput from '../../Atoms/TextInput/TextInput.jsx';
import Calendar from './Calendar.jsx';
import { parseIsoDate } from './calendarDateUtils.js';

/**
 * @param {string | null | undefined} iso
 * @returns {string}
 */
function formatDisplayDate(iso) {
    const date = parseIsoDate(iso);

    if (!date) {
        return '';
    }

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');

    return `${day}/${month}/${date.getFullYear()}`;
}

function IconCalendar() {
    return (
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" aria-hidden>
            <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
            <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

/**
 * Text field that opens the design-system Calendar (Molecules / Form and pickers / Calendar).
 * Stores ISO `YYYY-MM-DD`; displays `dd/mm/yyyy`.
 *
 * @param {{
 *   label: string;
 *   value?: string | null;
 *   onChange: (iso: string) => void;
 *   error?: string;
 *   placeholder?: string;
 *   minDate?: string | null;
 *   maxDate?: string | null;
 *   className?: string;
 * }} props
 */
export default function CalendarDateField({
    label,
    value = '',
    onChange,
    error,
    placeholder = 'dd/mm/yyyy',
    minDate = null,
    maxDate = null,
    className = '',
}) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const calendarId = useId();
    const isoValue = value || '';

    useEffect(() => {
        if (!open) {
            return undefined;
        }

        const handlePointerDown = (event) => {
            if (rootRef.current && !rootRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    const defaultMonth = parseIsoDate(isoValue) ?? new Date();

    return (
        <div ref={rootRef} className={`relative ${className}`.trim()}>
            <TextInput
                label={label}
                type="text"
                readOnly
                value={formatDisplayDate(isoValue)}
                placeholder={placeholder}
                error={error}
                onChange={() => {}}
                onClick={() => setOpen(true)}
                onFocus={() => setOpen(true)}
                suffixButton={{
                    icon: <IconCalendar />,
                    ariaLabel: open ? 'Close calendar' : 'Open calendar',
                    onClick: () => setOpen((current) => !current),
                    ariaExpanded: open,
                    ariaHaspopup: 'dialog',
                    ariaControls: open ? calendarId : undefined,
                }}
                className="w-full !max-w-full"
            />
            {open ? (
                <div
                    id={calendarId}
                    role="dialog"
                    aria-label={label}
                    className="absolute left-0 z-40 mt-2 w-[min(100vw-2rem,400px)] max-w-[calc(100vw-2rem)]"
                >
                    <Calendar
                        mode="single"
                        value={isoValue || null}
                        onChange={(iso) => {
                            onChange(iso ?? '');
                            setOpen(false);
                        }}
                        defaultMonth={defaultMonth}
                        minDate={minDate}
                        maxDate={maxDate}
                        aria-label={label}
                        className="w-full max-w-none shadow-lg"
                    />
                </div>
            ) : null}
        </div>
    );
}

/**
 * Inline SVG icon primitives (edit, delete, layout toggles, etc.).
 * Kept separate from the `Icons/` atom folder (RoundIconButton, SquareCheckbox) to avoid path/name clashes.
 */
export function IconEdit({ className }) {
    return (
        <svg className={className} width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M12 20h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path
                d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** Compact filled green dot for ovulation day inside calendar cells. */
export function IconOvulation({ className }) {
    return (
        <span
            className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#6E8C47] ${className ?? ''}`.trim()}
            aria-hidden
        />
    );
}

export function IconDelete({ className }) {
    return (
        <svg className={className} width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M3 6h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path
                d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <path
                d="M6 6l1 16a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

export function IconClock({ className }) {
    return (
        <svg className={className} width={16} height={16} viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
            <path d="M12 7v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export function IconEye({ className }) {
    return (
        <svg className={className} width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
                d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
        </svg>
    );
}

export function IconEyeOff({ className }) {
    return (
        <svg className={className} width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
                d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
            <path d="M3.5 3.5l17 17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path
                d="M9.2 9.2a3 3 0 0 1 5.6 1.6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function IconChevronDown({ className }) {
    return (
        <svg className={className} width={16} height={16} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

/** Grid layout (e.g. meal library view toggle). */
export function IconLayoutGrid({ className }) {
    return (
        <svg className={className} width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 0h7v7h-7v-7z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** List layout (e.g. meal library view toggle). */
export function IconLayoutList({ className }) {
    return (
        <svg className={className} width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M8 6h13M8 12h13M8 18h13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path
                d="M4 6h.01M4 12h.01M4 18h.01"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** Hamburger / mobile nav. */
export function IconMenu({ className }) {
    return (
        <svg className={className} width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

/** Close / dismiss (X). */
export function IconClose({ className }) {
    return (
        <svg className={className} width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

/** Search magnifier. */
export function IconSearch({ className }) {
    return (
        <svg className={className} width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

/** Landing account / person silhouette. */
export function IconPerson({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="8" r="3.25" stroke="currentColor" strokeWidth="1.8" />
            <path
                d="M5.5 19.25c1.4-3.1 3.7-4.75 6.5-4.75s5.1 1.65 6.5 4.75"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
            />
        </svg>
    );
}

/** Check inside a circle (landing plan bullets). */
export function IconCheckCircle({ className }) {
    return (
        <svg className={className} width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.4" />
            <path
                d="M4.7 8.2 6.8 10.2 11.3 5.8"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** Customer app tab — home. */
export function IconHome({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M4 11.5 12 4l8 7.5V20a2 2 0 0 1-2 2h-4v-6H10v6H6a2 2 0 0 1-2-2v-8.5Z"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** Customer app tab — meal plan (fork/knife). */
export function IconMeals({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h2l1 5M15 15h4"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** Customer app tab — favourites (heart). */
export function IconFavourites({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M19.5 12.572 12 20l-7.5-7.428A5 5 0 1 1 12 6.013a5 5 0 1 1 7.5 6.559Z"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** Customer app tab — shop bag. */
export function IconShop({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M6 7h12l-1 13H7L6 7ZM9 7V5a3 3 0 0 1 6 0v2"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** Customer app tab — tools / wrench. */
export function IconTools({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.1-2.1 2.6-2.4Z"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** Customer app tab — profile. */
export function IconProfile({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** Cart (customer header). */
export function IconCart({ className }) {
    return (
        <svg className={className} width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M6 6h15l-1.5 9h-12L6 6Zm0 0L5 3H2"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="9" cy="20" r="1.25" fill="currentColor" />
            <circle cx="18" cy="20" r="1.25" fill="currentColor" />
        </svg>
    );
}

/** Six-dot drag handle. */
export function IconDragHandle({ className }) {
    return (
        <svg
            className={className}
            width={16}
            height={16}
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
        >
            <circle cx="5" cy="4" r="1.25" />
            <circle cx="11" cy="4" r="1.25" />
            <circle cx="5" cy="8" r="1.25" />
            <circle cx="11" cy="8" r="1.25" />
            <circle cx="5" cy="12" r="1.25" />
            <circle cx="11" cy="12" r="1.25" />
        </svg>
    );
}

/** Info circle (onboarding inline copy). */
export function IconInfo({ className }) {
    return (
        <svg className={className} width={15} height={15} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
            <path d="M12 11v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="12" cy="8" r="0.75" fill="currentColor" />
        </svg>
    );
}

/** Gender — male. */
export function IconMale({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="10" cy="14" r="4" stroke="currentColor" strokeWidth="1.75" />
            <path d="M14 10l6-6M16 4h4v4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
    );
}

/** Gender — female. */
export function IconFemale({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="9" r="4" stroke="currentColor" strokeWidth="1.75" />
            <path d="M12 13v7M9 17h6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
    );
}

/** Landing / marketing — calendar. */
export function IconCalendar({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="4" y="5.5" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
            <path d="M4 10h16M8 3.5v4M16 3.5v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
    );
}

/** Landing / marketing — shield. */
export function IconShield({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M12 3.5 19 6.2v5.4c0 4.1-2.8 6.8-7 8.1-4.2-1.3-7-4-7-8.1V6.2L12 3.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
            />
        </svg>
    );
}

/** Landing / marketing — heart. */
export function IconHeart({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M12 19.5s-6.2-3.8-6.2-8.2a3.6 3.6 0 0 1 6.2-2.4 3.6 3.6 0 0 1 6.2 2.4c0 4.4-6.2 8.2-6.2 8.2Z"
                stroke="currentColor"
                strokeWidth="1.8"
            />
        </svg>
    );
}

/** Landing / marketing — tag. */
export function IconTag({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M4 12.5 11.2 5.3a2 2 0 0 1 1.4-.6H19v6.4a2 2 0 0 1-.6 1.4L11.2 19.7a2 2 0 0 1-2.8 0L4 15.3a2 2 0 0 1 0-2.8Z"
                stroke="currentColor"
                strokeWidth="1.8"
            />
            <circle cx="16" cy="8" r="1.2" fill="currentColor" />
        </svg>
    );
}

/** Region / locale globe for compact shop selectors. */
export function IconGlobe({ className }) {
    return (
        <svg className={className} width={14} height={14} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.7" />
            <path d="M3.75 12h16.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path
                d="M12 3.75c2.2 2.3 3.3 5.05 3.3 8.25s-1.1 5.95-3.3 8.25c-2.2-2.3-3.3-5.05-3.3-8.25s1.1-5.95 3.3-8.25Z"
                stroke="currentColor"
                strokeWidth="1.7"
            />
        </svg>
    );
}

/** Camera glyph for the idle scanner viewfinder. */
export function IconCamera({ className }) {
    return (
        <svg className={className} width={28} height={28} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M4.5 8.5h2.2l1.1-1.8A1.5 1.5 0 0 1 9.1 6h5.8a1.5 1.5 0 0 1 1.3.7l1.1 1.8h2.2A1.5 1.5 0 0 1 21 10v7.5A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5V10a1.5 1.5 0 0 1 1.5-1.5Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
            />
            <circle cx="12" cy="13.2" r="3.1" stroke="currentColor" strokeWidth="1.7" />
        </svg>
    );
}

/** Ingredient scanner — corner scan brackets framing barcode bars. */
export function IconScanBarcode({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M4 8V6.5A2.5 2.5 0 0 1 6.5 4H8M16 4h1.5A2.5 2.5 0 0 1 20 6.5V8M20 16v1.5A2.5 2.5 0 0 1 17.5 20H16M8 20H6.5A2.5 2.5 0 0 1 4 17.5V16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path d="M8.25 9.25v5.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M10.85 9.25v5.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M13.45 9.25v5.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M16.05 9.25v5.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
    );
}

/** Health tracking — pulse / activity line. */
export function IconActivity({ className }) {
    return (
        <svg className={className} width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M3.5 12h3.2l1.8-5.2 3.4 10.4 2.1-5.2H20.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** Period Tracker tab — Figma Initial Prototype Analysis icon. */
export function IconPeriodAnalysis({ className }) {
    return (
        <svg
            className={className}
            width={24}
            height={24}
            viewBox="0 0 30 30"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M7.5 9.375H15V11.25H7.5V9.375ZM7.5 5.625H18.75V7.5H7.5V5.625ZM7.5 1.875H18.75V3.75H7.5V1.875Z"
                fill="currentColor"
            />
            <path
                d="M4.41656 26.25L9.69562 16.8787L16.665 22.9631C16.8757 23.1506 17.1259 23.2881 17.3971 23.3655C17.6683 23.4428 17.9535 23.458 18.2313 23.4099C18.5092 23.3618 18.7726 23.2516 19.002 23.0876C19.2314 22.9236 19.4209 22.7099 19.5563 22.4625L26.0906 12.7097L24.5334 11.6653L17.9709 21.4603L17.9053 21.5569L10.935 15.4725C10.7244 15.2861 10.4746 15.1494 10.2041 15.0725C9.93355 14.9955 9.6492 14.9804 9.37202 15.0281C9.09484 15.0758 8.83192 15.1851 8.60267 15.348C8.37342 15.511 8.18369 15.7233 8.0475 15.9694L3.75 23.6091V1.875H1.875V26.25C1.875 26.7473 2.07254 27.2242 2.42417 27.5758C2.77581 27.9275 3.25272 28.125 3.75 28.125H28.125V26.25H4.41656Z"
                fill="currentColor"
            />
        </svg>
    );
}

/** Period Tracker tab — Figma Initial Prototype Food (rice bowl) icon. */
export function IconPeriodFood({ className }) {
    return (
        <svg
            className={className}
            width={24}
            height={23}
            viewBox="0 0 32.25 31"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M31.0095 12.3943H29.7117C29.4001 9.00632 27.8339 5.85702 25.3203 3.56407C22.8068 1.27113 19.5272 0 16.1249 0C12.7226 0 9.44311 1.27113 6.92955 3.56407C4.416 5.85702 2.84979 9.00632 2.53813 12.3943H1.24038C0.91141 12.3943 0.595915 12.525 0.363299 12.7576C0.130682 12.9902 0 13.3057 0 13.6347C0.00544993 16.5845 0.817244 19.4767 2.34759 21.9985C3.87794 24.5203 6.06859 26.5757 8.68266 27.9425V28.5192C8.68266 29.1772 8.94402 29.8082 9.40926 30.2734C9.87449 30.7386 10.5055 31 11.1634 31H21.0865C21.7444 31 22.3754 30.7386 22.8406 30.2734C23.3058 29.8082 23.5672 29.1772 23.5672 28.5192V27.9425C26.1813 26.5757 28.3719 24.5203 29.9023 21.9985C31.4326 19.4767 32.2444 16.5845 32.2499 13.6347C32.2499 13.3057 32.1192 12.9902 31.8866 12.7576C31.654 12.525 31.3385 12.3943 31.0095 12.3943ZM27.217 12.3943H19.2445C20.7483 10.1382 23.0234 8.50806 25.6433 7.80955C26.4999 9.20289 27.0373 10.7686 27.217 12.3943ZM23.1765 4.98769C23.4607 5.22026 23.7331 5.46575 23.9936 5.72416C20.6916 6.88571 17.963 9.27289 16.373 12.3912H11.7991C12.5744 10.2181 14.0016 8.33734 15.8859 7.00586C17.7702 5.67437 20.0196 4.9571 22.3268 4.95203C22.6106 4.95203 22.8943 4.96598 23.1765 4.98769ZM16.1249 2.47127C17.1203 2.47217 18.111 2.60618 19.0708 2.86974C16.7334 3.44958 14.5901 4.63533 12.857 6.30749C11.1238 7.97964 9.86211 10.0791 9.19897 12.3943H5.03284C5.34052 9.66681 6.64118 7.14792 8.68686 5.31785C10.7325 3.48778 13.3801 2.47453 16.1249 2.47127ZM21.809 26.0385C21.5926 26.1379 21.4094 26.2975 21.2813 26.4982C21.1532 26.6989 21.0855 26.9322 21.0865 27.1703V28.5192H11.1634V27.1703C11.1643 26.9322 11.0967 26.6989 10.9686 26.4982C10.8404 26.2975 10.6573 26.1379 10.4409 26.0385C8.25956 25.0347 6.38063 23.4748 4.99269 21.5154C3.60475 19.5559 2.75664 17.2659 2.53348 14.8751H29.7117C29.489 17.2654 28.6416 19.5551 27.2545 21.5145C25.8674 23.4739 23.9894 25.0341 21.809 26.0385Z"
                fill="currentColor"
            />
        </svg>
    );
}

/** Period Tracker tab — Figma Initial Prototype Exercise (stick figure) icon. */
export function IconPeriodExercise({ className }) {
    return (
        <svg
            className={className}
            width={16}
            height={26}
            viewBox="0 0 19.666 33.0001"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M16.5 5.66668C16.5 6.32972 16.2366 6.96561 15.7678 7.43445C15.299 7.90329 14.6631 8.16668 14 8.16668C13.337 8.16668 12.7011 7.90329 12.2323 7.43445C11.7634 6.96561 11.5 6.32972 11.5 5.66668C11.5 5.00364 11.7634 4.36775 12.2323 3.89891C12.7011 3.43007 13.337 3.16668 14 3.16668C14.6631 3.16668 15.299 3.43007 15.7678 3.89891C16.2366 4.36775 16.5 5.00364 16.5 5.66668Z"
                stroke="currentColor"
                strokeWidth="3"
            />
            <path
                d="M13.7667 21.5001L15.34 20.5901C17.1317 19.5534 18.0267 19.0351 18.1467 18.2967C18.1644 18.1815 18.17 18.0648 18.1633 17.9484C18.1033 17.2051 17.2533 16.6317 15.555 15.4851L7.70999 10.1901C4.62832 8.11007 3.91999 4.31674 6.08332 1.50008"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M7.71 10.1901C3.54333 14.3567 1.5 25.8867 1.5 31.5001M12.12 13.1667L7.71 10.1901C4.62833 8.11007 3.92 4.31674 6.08333 1.50008M13.7667 21.5001L15.34 20.5901C17.1317 19.5534 18.0267 19.0351 18.1467 18.2967C18.1644 18.1815 18.17 18.0648 18.1633 17.9484C18.1033 17.2051 17.2533 16.6317 15.555 15.4851L12.1217 13.1667C10.9659 14.6625 9.97674 16.2798 9.17167 17.9901C8.43833 19.5351 8.07333 20.3067 8.14167 21.1901L3.16667 19.8334M14.8333 31.5001C13.2117 29.6084 11.5433 27.0001 9.91667 24.5967C8.77833 22.9134 8.20833 22.0701 8.14167 21.1884"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** Period Tracker tab — Figma Initial Prototype Brain (head + spark) icon. */
export function IconPeriodBrain({ className }) {
    return (
        <svg
            className={className}
            width={22}
            height={24}
            viewBox="0 0 28.3602 31.1667"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M15.6102 2.83333C21.1069 2.83333 25.5269 7.28167 25.5269 12.75C25.5269 16.7167 23.2177 20.1025 19.8602 21.6892V28.3333H9.94353V24.0833H8.52686C6.95436 24.0833 5.69353 22.8225 5.69353 21.25V17H3.56853C2.97353 17 2.63353 16.2917 2.97353 15.8525L5.69353 12.2683C5.81835 9.723 6.91785 7.32331 8.76412 5.56672C10.6104 3.81013 13.0618 2.83137 15.6102 2.83333ZM15.6102 0C9.10769 0 3.72436 4.845 2.94519 11.1917L0.735195 14.1667H0.692695L0.664362 14.2092C-0.114805 15.2858 -0.213972 16.7025 0.395195 17.8783C0.905195 18.8558 1.81186 19.5358 2.86019 19.7483V21.25C2.86019 23.8708 4.67353 26.095 7.1102 26.7325V31.1667H22.6935V23.375C26.2352 21.0092 28.3602 17.085 28.3602 12.75C28.3602 5.70917 22.6369 0 15.6102 0ZM21.7444 11.7583L18.9677 12.4808L21.0077 14.5492C21.5035 15.0308 21.5035 15.8525 21.0077 16.3483C20.5119 16.8442 19.6902 16.8442 19.2085 16.3483L17.1544 14.3083L16.4177 17.085C16.2477 17.7792 15.5535 18.1617 14.9019 17.9917C14.7369 17.9503 14.5818 17.8768 14.4454 17.7752C14.309 17.6737 14.194 17.5462 14.1071 17.4C14.0202 17.2538 13.963 17.0919 13.939 16.9236C13.9149 16.7553 13.9244 16.5838 13.9669 16.4192L14.7177 13.6425L11.941 14.3933C11.7764 14.4358 11.6049 14.4453 11.4366 14.4212C11.2683 14.3971 11.1063 14.34 10.9602 14.2531C10.814 14.1662 10.6865 14.0512 10.585 13.9148C10.4834 13.7784 10.4099 13.6233 10.3685 13.4583C10.1985 12.8208 10.5952 12.1125 11.2752 11.9425L14.0519 11.2058L12.0119 9.15167C11.7987 8.90825 11.6861 8.5929 11.6968 8.26954C11.7075 7.94618 11.8408 7.04818 12.9289 7.03747C13.2523 7.02675 13.5676 7.13937 13.811 7.3525L15.8794 9.3925L16.6019 6.61583C16.7719 5.92167 17.4802 5.525 18.146 5.70917C18.8402 5.89333 19.2369 6.5875 19.0527 7.2675L18.3019 10.0583L21.0927 9.3075C21.7727 9.12333 22.4669 9.52 22.651 10.2142C22.8352 10.88 22.4385 11.5883 21.7444 11.7583Z"
                fill="currentColor"
            />
        </svg>
    );
}

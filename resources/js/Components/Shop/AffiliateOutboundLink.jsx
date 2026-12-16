/**
 * @param {object} props
 * @param {string} props.href
 * @param {string} props.label
 * @param {string} [props.className]
 */
export default function AffiliateOutboundLink({ href, label, className = '' }) {
    if (!href) {
        return null;
    }

    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={
                className ||
                'inline-flex min-h-11 items-center justify-center rounded-[12px] bg-[#6E8C47] px-4 py-2 font-montserrat text-sm font-bold uppercase tracking-wider text-white hover:bg-[#5d783c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E8C47] focus-visible:ring-offset-2'
            }
        >
            {label}
        </a>
    );
}

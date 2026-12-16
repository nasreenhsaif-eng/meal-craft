import { Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import {
    KITCHEN_AUDIT_INTRO,
    KITCHEN_AUDIT_QUESTIONS,
    buildKitchenAuditResult,
    kitchenwareShopHref,
    matchKitchenSwapProduct,
} from './kitchenAuditQuiz.js';

const HIGHLIGHT_TERMS = ['PFAS', 'Phthalates', 'Lead'];
const OPTION_LETTERS = ['A', 'B', 'C'];

/**
 * @param {string} body
 */
function CalloutBody({ body }) {
    const parts = body.split(/(PFAS|Phthalates|Lead)/g);

    return (
        <>
            {parts.map((part, index) =>
                HIGHLIGHT_TERMS.includes(part) ? (
                    <span key={`${part}-${index}`} className="font-semibold text-[#D94848]">
                        {part}
                    </span>
                ) : (
                    <span key={`${part}-${index}`}>{part}</span>
                ),
            )}
        </>
    );
}

/**
 * @param {object} props
 * @param {Array<object>} [props.products]
 * @param {string} [props.region]
 */
export default function KitchenAuditQuiz({ products = [] }) {
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState(/** @type {Record<string, 'a' | 'b' | 'c'>} */ ({}));
    const [finished, setFinished] = useState(false);

    const question = KITCHEN_AUDIT_QUESTIONS[step];
    const progressStep = finished ? KITCHEN_AUDIT_QUESTIONS.length : step + 1;
    const result = useMemo(() => (finished ? buildKitchenAuditResult(answers) : null), [answers, finished]);

    function chooseOption(optionId) {
        const nextAnswers = { ...answers, [question.id]: optionId };
        setAnswers(nextAnswers);

        if (step < KITCHEN_AUDIT_QUESTIONS.length - 1) {
            setStep(step + 1);
            return;
        }

        setFinished(true);
    }

    function retake() {
        setAnswers({});
        setStep(0);
        setFinished(false);
    }

    return (
        <div className="flex flex-col gap-8">
            <header className="flex flex-col gap-3">
                <h2 className="font-montserrat text-xl font-bold tracking-wide text-heading sm:text-2xl">
                    {KITCHEN_AUDIT_INTRO.title}
                </h2>
                <p className="font-body text-base leading-relaxed text-body">{KITCHEN_AUDIT_INTRO.subtitle}</p>
                <aside className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h3 className="font-montserrat text-base font-bold text-heading">
                        {KITCHEN_AUDIT_INTRO.calloutHeading}
                    </h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-body">
                        <CalloutBody body={KITCHEN_AUDIT_INTRO.calloutBody} />
                    </p>
                </aside>
            </header>

            <section aria-labelledby="kitchen-audit-heading" className="flex flex-col gap-4">
                <div>
                    <h3 id="kitchen-audit-heading" className="font-montserrat text-lg font-bold text-heading">
                        {KITCHEN_AUDIT_INTRO.quizHeading}
                    </h3>
                    <p className="mt-1 font-body text-sm text-body">{KITCHEN_AUDIT_INTRO.quizSubtext}</p>
                    <div
                        className="mt-4 h-2 overflow-hidden rounded-full bg-[#688744]/15"
                        role="progressbar"
                        aria-valuemin={1}
                        aria-valuemax={KITCHEN_AUDIT_QUESTIONS.length}
                        aria-valuenow={progressStep}
                        aria-label={`Question ${progressStep} of ${KITCHEN_AUDIT_QUESTIONS.length}`}
                    >
                        <div
                            className="h-full rounded-full bg-[#688744] transition-[width]"
                            style={{ width: `${(progressStep / KITCHEN_AUDIT_QUESTIONS.length) * 100}%` }}
                        />
                    </div>
                    <p className="mt-2 font-montserrat text-xs font-semibold text-[#688744]">
                        {progressStep} / {KITCHEN_AUDIT_QUESTIONS.length}
                    </p>
                </div>

                {result ? (
                    <QuizResult result={result} products={products} onRetake={retake} />
                ) : (
                    <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                        <p className="inline-flex rounded-full bg-[#688744]/10 px-3 py-1 font-montserrat text-xs font-semibold text-[#688744]">
                            {question.step} / {KITCHEN_AUDIT_QUESTIONS.length}
                        </p>
                        <p className="mt-3 font-montserrat text-xs font-bold tracking-[0.14em] text-[#688744] uppercase">
                            {question.topic}
                        </p>
                        <img
                            src={question.image}
                            alt={question.imageAlt}
                            className="mt-4 h-44 w-full rounded-xl object-cover sm:h-56"
                        />
                        <h4 className="mt-5 font-montserrat text-lg font-bold text-heading">{question.question}</h4>
                        <div className="mt-4 flex flex-col gap-3">
                            {question.options.map((option, index) => (
                                <button
                                    key={option.id}
                                    type="button"
                                    onClick={() => chooseOption(option.id)}
                                    className="flex min-h-11 items-start gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-left font-body text-sm text-heading transition-colors hover:border-[#688744] hover:bg-[#688744]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#688744] focus-visible:ring-offset-2"
                                >
                                    <span className="font-montserrat font-bold text-[#688744]">
                                        {OPTION_LETTERS[index]}.
                                    </span>
                                    <span>{option.label}</span>
                                </button>
                            ))}
                        </div>
                    </article>
                )}
            </section>
        </div>
    );
}

/**
 * @param {object} props
 * @param {ReturnType<typeof buildKitchenAuditResult>} props.result
 * @param {Array<object>} props.products
 * @param {() => void} props.onRetake
 */
function QuizResult({ result, products, onRetake }) {
    const { band } = result;

    return (
        <div className="flex flex-col gap-5">
            <section
                className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6"
                style={{ borderColor: band.color, backgroundColor: `${band.color}14` }}
            >
                <p className="font-montserrat text-xs font-bold tracking-[0.14em] uppercase" style={{ color: band.color }}>
                    {result.score}/{result.maxScore}
                </p>
                <h4 className="mt-2 font-montserrat text-2xl font-bold" style={{ color: band.color }}>
                    {band.name}
                </h4>
                <p className="mt-2 font-body text-sm leading-relaxed text-heading">{band.message}</p>
                <button
                    type="button"
                    onClick={onRetake}
                    className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border bg-white px-5 py-2 font-montserrat text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                    style={{ borderColor: band.color, color: band.color }}
                >
                    Retake Quiz
                </button>
            </section>

            <section aria-labelledby="kitchen-swaps-heading">
                <h4 id="kitchen-swaps-heading" className="font-montserrat text-lg font-bold text-heading">
                    {result.heading}
                </h4>
                <ol className="mt-4 flex flex-col gap-3">
                    {result.swaps.map((swap, index) => (
                        <SwapCard key={swap.swapKey} swap={swap} index={index} products={products} />
                    ))}
                </ol>
            </section>
        </div>
    );
}

/**
 * @param {object} props
 * @param {import('./kitchenAuditQuiz.js').KitchenAuditSwap} props.swap
 * @param {number} props.index
 * @param {Array<object>} props.products
 */
function SwapCard({ swap, index, products }) {
    const product = matchKitchenSwapProduct(swap, products);

    return (
        <li className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <img src={swap.image} alt={swap.imageAlt} className="h-40 w-full object-cover" />
            <div className="p-5">
                <p className="font-montserrat text-xs font-semibold text-[#688744]">{index + 1}</p>
                <h5 className="mt-1 font-montserrat text-base font-bold text-heading">{swap.name}</h5>
                <p className="mt-2 font-body text-sm leading-relaxed text-body">{swap.detail}</p>
                {product ? (
                    <p className="mt-2 font-montserrat text-xs font-semibold tracking-[0.08em] text-[#8F55A8] uppercase">
                        {product.brand_name} · {product.name}
                    </p>
                ) : null}
                <div className="mt-4">
                    <Link
                        href={kitchenwareShopHref(product?.slug)}
                        className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#688744] px-5 py-2 font-montserrat text-sm font-semibold text-white hover:bg-[#567338] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#688744] focus-visible:ring-offset-2"
                    >
                        Shop Now ↗
                    </Link>
                </div>
            </div>
        </li>
    );
}

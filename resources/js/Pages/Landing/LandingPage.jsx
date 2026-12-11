import { useEffect, useState } from 'react';
import Button from '../../Components/Atoms/Button/Button.jsx';
import MealCraftLogo from '../../Components/Atoms/Logo/MealCraftLogo.jsx';
import LandingIntro from './LandingIntro.jsx';
import {
    IconCalendar,
    IconCheckCircle,
    IconClose,
    IconHeart,
    IconMenu,
    IconPerson,
    IconShield,
    IconTag,
} from '../../Components/Atoms/SvgIcons.jsx';
import {
    IconBalanced,
    IconCycleSync,
    IconKetobiotic,
    IconSickleCellWarrior,
} from '../../Components/Molecules/Onboarding/DietProtocolIcons.jsx';

const NAV = [
    { href: '#top', label: 'Home' },
    { href: '#meal-plans', label: 'Meal Plans' },
    { href: '#journey', label: 'My Journey' },
    { href: '#blog', label: 'Blog' },
    { href: '#philosophy', label: 'Philosophy' },
    { href: '#contact', label: 'Contact' },
];

const SMART_KITCHEN = [
    {
        title: 'Personalized Meal Plans',
        body: 'AI-powered meal planning tailored to your specific health goals and dietary needs.',
        glyph: 'calendar',
    },
    {
        title: 'Non-Toxic Kitchen Guide',
        body: 'Audit your kitchen tools and discover which items may be leaching harmful chemicals into your food.',
        glyph: 'shield',
        link: 'Take the Quiz',
    },
    {
        title: 'Ingredient Scanner',
        body: 'Instantly identify harmful additives and verify food quality with our smart scanner.',
        glyph: 'tag',
    },
    {
        title: 'Sickle Cell Anemia Guide',
        body: 'Learn how whole-food nutrition supports blood health, hydration, and inflammation control for sickle cell warriors.',
        glyph: 'heart',
    },
];

const PLANS = [
    {
        name: 'Balanced',
        bar: 'bg-[#6E8C47]',
        icon: 'bg-[#6E8C47]',
        check: 'text-[#6E8C47]',
        description:
            'A well-rounded approach to anti-inflammatory eating for overall wellness and vitality.',
        points: ['Nutrient-dense meals', 'Sustainable energy', 'Whole food focus'],
        Icon: IconBalanced,
    },
    {
        name: 'Ketobiotic',
        bar: 'bg-[#D8A933]',
        icon: 'bg-[#D8A933]',
        check: 'text-[#D8A933]',
        description: 'Low-carb, high-fat meals supporting ketosis and gut health for metabolic wellness.',
        points: ['Ketogenic principles', 'Gut microbiome support', 'Metabolic optimization'],
        Icon: IconKetobiotic,
    },
    {
        name: 'Cycle Sync',
        bar: 'bg-[#8F55A8]',
        icon: 'bg-[#8F55A8]',
        check: 'text-[#8F55A8]',
        description:
            "Hormone-balancing nutrition tailored to women's monthly cycles for optimal well-being.",
        points: ['Hormonal balance', 'Phase-specific meals', 'Energy optimization'],
        Icon: IconCycleSync,
    },
    {
        name: 'Sickle Cell Warrior',
        bar: 'bg-[#C44F5D]',
        icon: 'bg-[#C44F5D]',
        check: 'text-[#C44F5D]',
        description:
            'Specialized nutrition supporting blood health and reducing inflammation for sickle cell warriors.',
        points: ['Blood health support', 'Crisis prevention', 'Targeted nutrients'],
        Icon: IconSickleCellWarrior,
    },
];

const SECTION_PAD = 'px-4 py-12 sm:px-6 sm:py-20 lg:px-10 lg:py-28';
const SHELL = 'mx-auto w-full min-w-0 max-w-[1100px]';
const HERO_CTA_CLASS = 'mx-auto w-full min-w-0 max-w-[min(20rem,100%)]';
const CONTACT_CTA_CLASS =
    'h-auto min-h-[50px] w-full max-w-full whitespace-normal px-4 py-3 text-[13px] leading-snug tracking-wide sm:w-auto sm:max-w-none sm:px-6 sm:text-[16px] sm:tracking-wider';

/**
 * Blog shares the My Journey story block until a dedicated blog page exists.
 *
 * @param {string} href
 */
function resolveScrollHref(href) {
    return href === '#blog' ? '#journey' : href;
}

/**
 * Scroll so the section top clears the sticky landing header.
 *
 * @param {string} href
 */
function scrollToSection(href) {
    const scrollHref = resolveScrollHref(href);

    if (scrollHref === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });

        return;
    }

    const target = document.querySelector(scrollHref);

    if (!(target instanceof HTMLElement)) {
        return;
    }

    const header = document.querySelector('[data-landing-header]');
    const headerHeight =
        header instanceof HTMLElement ? header.getBoundingClientRect().height : 72;
    const gap = 16;
    const top = window.scrollY + target.getBoundingClientRect().top - headerHeight - gap;

    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

const SMART_KITCHEN_GLYPHS = {
    calendar: IconCalendar,
    heart: IconHeart,
    tag: IconTag,
    shield: IconShield,
};

/**
 * @param {{ name: keyof typeof SMART_KITCHEN_GLYPHS }} props
 */
function SmartKitchenGlyph({ name }) {
    const Glyph = SMART_KITCHEN_GLYPHS[name] ?? IconCalendar;

    return <Glyph className="text-white" />;
}

/**
 * Public marketing landing, matched to the Figma landing page.
 *
 * @param {{
 *   loginHref?: string;
 *   joinHref?: string;
 *   onStartNow?: () => void;
 *   introStage?: 'video' | 'logo' | 'hero';
 * }} props
 */
export default function LandingPage({
    loginHref = '/login',
    joinHref = '/join',
    onStartNow,
    introStage = 'video',
}) {
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [activeHref, setActiveHref] = useState('#top');
    const [introDone, setIntroDone] = useState(introStage === 'hero');

    useEffect(() => {
        if (!mobileNavOpen) {
            return undefined;
        }

        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMobileNavOpen(false);
            }
        };

        const onResize = () => {
            if (window.matchMedia('(min-width: 768px)').matches) {
                setMobileNavOpen(false);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('resize', onResize);

        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('resize', onResize);
        };
    }, [mobileNavOpen]);

    /**
     * @param {string} href
     */
    function goToSection(href) {
        setActiveHref(href);
        setMobileNavOpen(false);
        // Wait for the hamburger panel to collapse so header height is correct.
        window.requestAnimationFrame(() => {
            window.setTimeout(() => scrollToSection(href), 50);
        });
    }

    /**
     * @param {string} href
     * @param {'desktop' | 'mobile'} layout
     */
    function navItemClassName(href, layout) {
        const isActive = activeHref === href;

        if (layout === 'mobile') {
            return [
                'w-full py-3 text-left font-montserrat text-base transition-colors',
                isActive ? 'font-semibold text-[#6E8C47]' : 'font-medium text-body hover:text-heading',
            ].join(' ');
        }

        return [
            'font-montserrat text-sm transition-colors',
            isActive ? 'font-semibold text-[#6E8C47]' : 'font-normal text-body hover:text-heading',
        ].join(' ');
    }

    return (
        <div id="top" className="min-h-screen w-full min-w-0 max-w-full overflow-x-clip bg-white font-body text-heading">
            {introDone ? null : (
                <LandingIntro initialStage={introStage} onComplete={() => setIntroDone(true)} />
            )}
            <header
                data-landing-header
                className="sticky top-0 z-20 overflow-x-clip border-b border-border-light bg-white/95 backdrop-blur-sm"
            >
                <div className={`${SHELL} flex items-center justify-between gap-2 px-4 py-2 sm:gap-4 sm:px-5 sm:py-2.5`}>
                    <a
                        href="#top"
                        className="inline-flex min-w-0 max-w-[min(10.5rem,calc(100vw-9rem))] items-center"
                        aria-label="Meal Craft home"
                        onClick={(event) => {
                            event.preventDefault();
                            goToSection('#top');
                        }}
                    >
                        <MealCraftLogo variant="minimal" width="100%" alt="" className="h-auto w-full" />
                    </a>
                    <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                        <nav
                            aria-label="Landing"
                            className="hidden items-center gap-6 md:flex"
                        >
                            {NAV.map((item) => (
                                <button
                                    key={item.href}
                                    type="button"
                                    onClick={() => goToSection(item.href)}
                                    aria-current={activeHref === item.href ? 'true' : undefined}
                                    className={navItemClassName(item.href, 'desktop')}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </nav>
                        <a
                            href={loginHref}
                            aria-label="Log in"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-body transition-colors hover:bg-[#6E8C47]/10 hover:text-[#6E8C47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E8C47] focus-visible:ring-offset-2"
                        >
                            <IconPerson />
                        </a>
                        <button
                            type="button"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-body transition-colors hover:bg-[#6E8C47]/10 hover:text-[#6E8C47] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E8C47] focus-visible:ring-offset-2 md:hidden"
                            aria-expanded={mobileNavOpen}
                            aria-controls="landing-mobile-nav"
                            onClick={() => setMobileNavOpen((open) => !open)}
                        >
                            {mobileNavOpen ? <IconClose /> : <IconMenu />}
                            <span className="sr-only">{mobileNavOpen ? 'Close menu' : 'Open menu'}</span>
                        </button>
                    </div>
                </div>

                {mobileNavOpen ? (
                    <nav
                        id="landing-mobile-nav"
                        aria-label="Landing mobile"
                        className="border-t border-border-light bg-white md:hidden"
                    >
                        <ul className={`${SHELL} flex flex-col px-4 py-2 sm:px-5`}>
                            {NAV.map((item) => (
                                <li key={item.href}>
                                    <button
                                        type="button"
                                        onClick={() => goToSection(item.href)}
                                        aria-current={activeHref === item.href ? 'true' : undefined}
                                        className={navItemClassName(item.href, 'mobile')}
                                    >
                                        {item.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </nav>
                ) : null}
            </header>

            <section
                aria-label="Hero"
                className="flex min-h-[calc(100svh-4.75rem)] w-full min-w-0 items-center justify-center overflow-x-clip bg-[linear-gradient(148deg,rgba(110,140,71,0.12)_0%,#ffffff_72%)]"
            >
                <div className={`${SHELL} box-border flex w-full min-w-0 flex-col items-center justify-center px-4 py-12 text-center sm:px-6 sm:py-20 lg:px-10 lg:py-28`}>
                    <h1 className="mx-auto w-full max-w-full text-center font-montserrat text-[clamp(1.75rem,7vw,4.5rem)] font-bold leading-[1.1] tracking-tight break-words">
                        <span className="block w-full text-center text-heading">Healing Through</span>
                        <span className="mt-1 block w-full text-center text-[#6E8C47]">Whole Foods</span>
                    </h1>
                    <p className="mx-auto mt-5 w-full max-w-xl text-center text-base leading-relaxed text-body sm:mt-6 sm:text-lg lg:text-xl">
                        Create personalized anti-inflammatory meal plans from whole foods with our clean food
                        philosophy and zero tolerance for harmful additives.
                    </p>
                    <div className="mt-8 flex w-full min-w-0 max-w-full items-center justify-center sm:mt-10">
                        <Button
                            label="Get Started"
                            variant="primary"
                            size="md"
                            className={HERO_CTA_CLASS}
                            onClick={() => {
                                if (onStartNow) {
                                    onStartNow();
                                    return;
                                }
                                window.location.assign(joinHref);
                            }}
                        />
                    </div>
                    <div className="mt-10 flex w-full min-w-0 max-w-full justify-center sm:mt-12">
                        <div className="mx-auto w-full min-w-0 max-w-[min(25rem,100%)]">
                            <MealCraftLogo
                                variant="vertical-marketing"
                                width="100%"
                                className="mx-auto h-auto w-full max-w-full"
                                alt="Meal Craft"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section
                id="meal-plans"
                className={`scroll-mt-24 bg-surface-soft sm:scroll-mt-28 ${SECTION_PAD}`}
            >
                <div className={SHELL}>
                    <h2 className="text-center font-montserrat text-[clamp(1.5rem,6vw,3rem)] font-bold tracking-tight text-heading break-words">
                        Four Specialized Meal Plans
                    </h2>
                    <p className="mx-auto mt-4 max-w-2xl text-center text-base text-body sm:mt-5 sm:text-lg">
                        Each plan is carefully crafted to address specific health needs while maintaining our
                        zero-tolerance standard for harmful additives.
                    </p>
                    <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-14 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4 xl:gap-8">
                        {PLANS.map((plan) => {
                            const PlanIcon = plan.Icon;

                            return (
                                <article
                                    key={plan.name}
                                    className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-[0_12px_30px_-18px_rgba(16,24,40,0.45)]"
                                >
                                    <div className={['h-1.5', plan.bar].join(' ')} />
                                    <div className="flex flex-1 flex-col p-5 sm:p-7 lg:p-8">
                                        <div
                                            className={[
                                                'flex h-14 w-14 items-center justify-center rounded-xl text-white [&>svg]:h-8 [&>svg]:w-8',
                                                plan.icon,
                                            ].join(' ')}
                                        >
                                            <PlanIcon className="text-white" />
                                        </div>
                                        <h3 className="mt-5 font-montserrat text-lg font-bold sm:mt-6 sm:text-xl lg:text-2xl">
                                            {plan.name}
                                        </h3>
                                        <p className="mt-3 text-sm leading-relaxed text-body lg:text-base">{plan.description}</p>
                                        <ul className="mt-4 flex flex-col gap-2.5 sm:mt-5 lg:mt-6">
                                            {plan.points.map((point) => (
                                                <li key={point} className="flex items-start gap-2 text-sm text-body">
                                                    <IconCheckCircle className={['mt-0.5 shrink-0', plan.check].join(' ')} />
                                                    <span>{point}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section
                id="journey"
                className={`scroll-mt-24 bg-white sm:scroll-mt-28 ${SECTION_PAD}`}
            >
                <div className={`${SHELL} grid items-center gap-10 sm:gap-12 lg:grid-cols-2`}>
                    <div className="relative min-w-0 pb-10 sm:pb-8">
                        <img
                            src="/images/landing/founder-kitchen.jpg"
                            alt="Meal Craft founder preparing fresh whole foods in the kitchen"
                            className="aspect-[5/4] h-auto w-full max-w-full rounded-2xl object-cover object-center shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] sm:rounded-3xl"
                        />
                        <img
                            src="/images/landing/journey-meal.jpg"
                            alt="Colorful whole food meal"
                            className="absolute -bottom-4 right-3 h-20 w-20 max-w-[30%] rounded-2xl border-4 border-white object-cover shadow-lg sm:-bottom-6 sm:right-6 sm:h-32 sm:w-32 sm:max-w-none"
                        />
                    </div>
                    <div className="min-w-0">
                        <p className="inline-flex rounded-full bg-[#F8E8EA] px-3 py-1 font-montserrat text-sm font-semibold text-[#C44F5D]">
                            My Journey
                        </p>
                        <h2 className="mt-4 font-montserrat text-[clamp(1.75rem,7vw,3rem)] font-bold leading-tight tracking-tight break-words sm:mt-5">
                            From Pain to Empowerment: My life-long Journey
                        </h2>
                        <p className="mt-5 text-sm leading-relaxed text-body sm:mt-6 sm:text-base">
                            For those living with Sickle Cell, a &quot;normal life&quot; often feels out of reach. I
                            know because I lived it. Today, I share a different reality:{' '}
                            <strong className="font-semibold text-[#6E8C47]">
                                I have been free of sickle cell crises for over 19 years.
                            </strong>
                        </p>
                        <p className="mt-4 text-sm leading-relaxed text-body sm:text-base">
                            My secret wasn&apos;t found in a pharmacy. It was found in the balance of nature. Meal
                            Craft was born from my fight to reclaim my health through functional nutrition and mindful
                            movement. I discovered that many modern ailments, from metabolic struggles and obesity to
                            hormonal imbalances, are often{' '}
                            <strong className="font-semibold text-[#D8A933]">&quot;diseases of deficiency.&quot;</strong>
                        </p>
                        <p className="mt-4 text-sm leading-relaxed text-body sm:text-base">
                            This isn&apos;t just an app; it is your guide to a clean, vibrant life that honors the
                            human body.
                        </p>
                    </div>
                </div>
            </section>

            <section id="philosophy" className={`scroll-mt-24 bg-surface-soft sm:scroll-mt-28 ${SECTION_PAD}`}>
                <div className={`${SHELL} grid items-center gap-8 sm:gap-10 lg:grid-cols-2`}>
                    <div className="min-w-0">
                        <h2 className="font-montserrat text-[clamp(1.75rem,7vw,3rem)] font-bold leading-tight tracking-tight break-words">
                            Food the way it was 100 years ago.
                        </h2>
                        <p className="mt-5 w-full text-base leading-relaxed text-body sm:mt-6 sm:text-xl">
                            Returning to our roots with simple ingredients, traditional wisdom, and real nourishment
                            from grandmother&apos;s kitchen and time-tested recipes.
                        </p>
                    </div>
                    <div className="min-w-0">
                        <img
                            src="/images/landing/heritage-stew.jpg"
                            alt="Traditional hearty stew with whole ingredients"
                            className="aspect-[4/3] h-auto w-full max-w-full rounded-2xl object-cover shadow-lg"
                        />
                    </div>
                </div>
            </section>

            <section className={`bg-brand-primary/10 text-heading ${SECTION_PAD}`} aria-label="Zero tolerance standard">
                <div className={SHELL}>
                    <h2 className="text-center font-montserrat text-[clamp(1.5rem,6vw,2.25rem)] font-bold break-words">
                        Our Zero Tolerance Standard
                        <span className="mx-auto mt-3 block h-1 w-16 rounded-full bg-[#D8A933]" />
                    </h2>
                    <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            ['ZERO', 'Trans-fats', 'text-[#C44F5D]', 'bg-[#C44F5D]'],
                            ['ZERO', 'Refined Sugar', 'text-[#C44F5D]', 'bg-[#C44F5D]'],
                            ['ZERO', 'Processed Ingredients', 'text-[#C44F5D]', 'bg-[#C44F5D]'],
                            ['100%', 'Bioavailable Nutrition', 'text-[#6E8C47]', 'bg-[#6E8C47]'],
                        ].map(([value, label, color, line]) => (
                            <div key={label} className="min-w-0 rounded-2xl border border-brand-primary/15 bg-white px-4 py-8 text-center shadow-sm">
                                <p className={['font-montserrat text-3xl font-bold sm:text-4xl', color].join(' ')}>{value}</p>
                                <p className="mt-2 text-sm text-body">{label}</p>
                                <span className={['mx-auto mt-4 block h-1 w-12 rounded-full', line].join(' ')} />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section id="contact" className="scroll-mt-24 sm:scroll-mt-28">
                <div className="flex min-h-[min(28rem,70svh)] items-center justify-center bg-brand-primary px-4 py-12 text-center text-white sm:px-6 sm:py-20">
                    <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-col items-center">
                        <h2 className="font-montserrat text-[clamp(1.75rem,7vw,3rem)] font-bold tracking-tight break-words">
                            Start Your Healing Journey Today
                        </h2>
                        <p className="mx-auto mt-4 max-w-xl text-base text-white/90 sm:text-lg">
                            Join thousands who have transformed their health through whole foods and clean eating.
                        </p>
                        <div className="mt-8 flex w-full min-w-0 flex-col items-stretch justify-center gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                            <Button
                                label="Chat with AI Agent ›"
                                variant="reversed"
                                size="md"
                                className={CONTACT_CTA_CLASS}
                                style={{ height: 'auto' }}
                                onClick={() => {
                                    if (onStartNow) {
                                        onStartNow();
                                        return;
                                    }
                                    window.location.assign(joinHref);
                                }}
                            />
                            <Button
                                label="Chat with a Customer Service Agent"
                                variant="reversed"
                                size="md"
                                className={CONTACT_CTA_CLASS}
                                style={{ height: 'auto' }}
                                onClick={() => {
                                    window.location.assign(loginHref);
                                }}
                            />
                        </div>
                    </div>
                </div>

                <div className="bg-surface-soft px-4 py-12 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
                    <div className={SHELL}>
                        <h3 className="text-center font-montserrat text-xl font-bold sm:text-2xl lg:text-3xl">
                            Smart Kitchen Technology
                        </h3>
                        <p className="mx-auto mt-3 max-w-xl text-center text-sm text-body sm:text-base">
                            Advanced tools to make anti-inflammatory eating effortless and enjoyable.
                        </p>
                        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4 lg:gap-4">
                            {SMART_KITCHEN.map((item) => (
                                <article key={item.title} className="min-w-0 rounded-xl bg-white p-4 shadow-sm lg:p-5">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2F4C9B] text-white">
                                        <SmartKitchenGlyph name={item.glyph} />
                                    </div>
                                    <h4 className="mt-4 font-montserrat text-sm font-bold leading-snug lg:text-base">
                                        {item.title}
                                    </h4>
                                    <p className="mt-2 text-xs leading-relaxed text-body lg:text-sm">{item.body}</p>
                                    {item.link ? (
                                        <a
                                            href={loginHref}
                                            className="mt-3 inline-flex font-montserrat text-xs font-semibold text-[#2F4C9B] lg:text-sm"
                                        >
                                            {item.link} ›
                                        </a>
                                    ) : null}
                                </article>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <footer className="bg-surface-dark px-4 py-12 text-white sm:px-5 sm:py-16">
                <div className={`${SHELL} grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]`}>
                    <div className="min-w-0">
                        <div className="w-full max-w-[10rem]">
                            <MealCraftLogo
                                variant="vertical-marketing"
                                width="100%"
                                alt="Meal Craft"
                                className="h-auto w-full max-w-full"
                            />
                        </div>
                    </div>
                    <div className="min-w-0">
                        <h2 className="font-montserrat text-base font-bold">Meal Plans</h2>
                        <ul className="mt-4 space-y-2 text-sm text-white/70">
                            {PLANS.map((plan) => (
                                <li key={plan.name}>
                                    <button type="button" onClick={() => scrollToSection('#meal-plans')} className="hover:text-white">
                                        {plan.name}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="min-w-0">
                        <h2 className="font-montserrat text-base font-bold">Company</h2>
                        <ul className="mt-4 space-y-2 text-sm text-white/70">
                            <li><button type="button" onClick={() => scrollToSection('#philosophy')} className="hover:text-white">Philosophy</button></li>
                            <li>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveHref('#blog');
                                        scrollToSection('#blog');
                                    }}
                                    className="hover:text-white"
                                >
                                    Blog
                                </button>
                            </li>
                            <li>
                                <button type="button" onClick={() => scrollToSection('#contact')} className="hover:text-white">
                                    Contact
                                </button>
                            </li>
                        </ul>
                    </div>
                </div>
                <p className="mx-auto mt-12 max-w-[1100px] border-t border-white/10 px-1 pt-6 text-center text-xs leading-relaxed text-white/50 sm:text-sm">
                    © 2026 Meal Craft. All rights reserved. | Zero tolerance for harmful additives.
                </p>
            </footer>
        </div>
    );
}

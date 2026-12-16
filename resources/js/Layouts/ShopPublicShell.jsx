import { Link } from '@inertiajs/react';
import MealCraftLogo from '../Components/Atoms/Logo/MealCraftLogo.jsx';

/**
 * @param {object} props
 * @param {import('react').ReactNode} props.children
 * @param {string} [props.shopUrl]
 */
export default function ShopPublicShell({ children, shopUrl = '/shop' }) {
    return (
        <div className="min-h-svh bg-[#F8F9F6] font-body text-body">
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
                    <Link href="/" className="flex items-center gap-2">
                        <MealCraftLogo variant="standard" className="h-8 w-auto" alt="Meal Craft" />
                    </Link>
                    <nav className="flex items-center gap-3 font-montserrat text-sm font-semibold">
                        <Link href={shopUrl} className="text-[#6E8C47] hover:underline">
                            Shop
                        </Link>
                        <Link href="/shop/scanner" className="text-[#2F4C9B] hover:underline">
                            Scanner
                        </Link>
                    </nav>
                </div>
            </header>
            <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
        </div>
    );
}

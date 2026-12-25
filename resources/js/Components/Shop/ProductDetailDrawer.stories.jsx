import { useState } from 'react';
import ProductDetailDrawer from './ProductDetailDrawer.jsx';

const oliveOilShopProduct = {
    id: 1,
    slug: 'olive-oil',
    name: 'Olive Oil',
    brand_name: 'Grove Press',
    description: 'Cold-pressed extra virgin olive oil in dark glass.',
    image_url: '/images/shop/products/olive-oil.jpg',
    made_with_tags: ['100% extra virgin olive oil'],
    free_from_tags: ['Seed oils', 'Hexane'],
    ingredients_or_materials: ['Extra virgin olive oil'],
    links: [
        {
            id: 11,
            region_code: 'GLOBAL',
            is_primary: true,
            affiliate_url: 'https://example.com/shop/olive-oil',
            cta_label: 'Shop olive oil',
        },
    ],
};

function DrawerStory({ product, region }) {
    const [open, setOpen] = useState(true);

    return (
        <div className="min-h-screen bg-surface-soft p-6">
            <button
                type="button"
                className="rounded-[12px] border border-border-light bg-white px-4 py-2 font-montserrat text-sm font-semibold text-heading"
                onClick={() => setOpen(true)}
            >
                Open product details
            </button>
            <ProductDetailDrawer
                product={open ? product : null}
                region={region}
                onClose={() => setOpen(false)}
            />
        </div>
    );
}

export default {
    title: 'Design System/04. Organisms/Shop/ProductDetailDrawer',
    component: ProductDetailDrawer,
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component: 'Shop product detail drawer with merchant links and free-from tags.',
            },
        },
    },
    args: {
        product: oliveOilShopProduct,
        region: 'GLOBAL',
    },
};

export const Default = {
    name: 'Open',
    render: (args) => <DrawerStory product={args.product} region={args.region} />,
};

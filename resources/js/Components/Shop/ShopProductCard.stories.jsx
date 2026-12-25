import ShopProductCard from './ShopProductCard.jsx';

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

export default {
    title: 'Design System/04. Organisms/DataCard/ShopProductCard',
    component: ShopProductCard,
    parameters: {
        layout: 'padded',
        docs: {
            description: {
                component: 'Affiliate shop product card with image, brand, and outbound CTA.',
            },
        },
    },
    args: {
        product: oliveOilShopProduct,
        region: 'GLOBAL',
        onOpen: () => {},
    },
};

export const Default = {
    render: (args) => (
        <div className="w-full max-w-[24rem] p-6">
            <ShopProductCard {...args} />
        </div>
    ),
};

export const NoImage = {
    name: 'No image',
    args: {
        product: {
            ...oliveOilShopProduct,
            image_url: null,
        },
    },
    render: (args) => (
        <div className="w-full max-w-[24rem] p-6">
            <ShopProductCard {...args} />
        </div>
    ),
};

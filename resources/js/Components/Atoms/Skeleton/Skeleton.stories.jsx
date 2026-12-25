import Skeleton from './Skeleton.jsx';
import Card from '../Card/Card.jsx';

export default {
    title: 'Design System/02. Atoms/Skeleton',
    component: Skeleton,
    parameters: {
        canvasBackground: 'page',
        docs: {
            description: {
                component: 'Reusable `animate-pulse` block. Default radius is `rounded-card`.',
            },
        },
    },
};

export const Default = {
    render: () => (
        <div className="p-ds-lg">
            <Skeleton className="h-4 w-48" />
        </div>
    ),
};

export const MealCardPlaceholder = {
    name: 'Meal card placeholder',
    render: () => (
        <div className="p-ds-lg">
            <Card
                padding="md"
                className="mx-auto w-[336px] max-w-[336px]"
                role="status"
                aria-busy="true"
                aria-label="Loading meal"
            >
                <Skeleton className="aspect-[4/3] w-full" />
                <Skeleton className="mt-ds-md h-4 w-3/4" />
                <div className="mt-ds-sm flex gap-ds-sm">
                    <Skeleton className="h-8 flex-1" />
                    <Skeleton className="h-8 flex-1" />
                    <Skeleton className="h-8 flex-1" />
                    <Skeleton className="h-8 flex-1" />
                </div>
                <Skeleton rounded="full" className="mt-ds-md h-10 w-full" />
            </Card>
        </div>
    ),
};

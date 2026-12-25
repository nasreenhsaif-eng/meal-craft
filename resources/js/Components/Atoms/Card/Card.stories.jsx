import Card, { CardBody, CardFooter, CardHeader } from './Card.jsx';
import Button from '../Button/Button.jsx';

export default {
    title: 'Design System/02. Atoms/Card',
    component: Card,
    parameters: {
        canvasBackground: 'page',
        docs: {
            description: {
                component:
                    'Canonical surface shell. Default `rounded-card` (12px), `border-border-light`, and `shadow-sm`. Padding uses `--spacing-ds-*`.',
            },
        },
    },
};

export const Default = {
    render: () => (
        <div className="p-ds-lg">
            <Card className="max-w-md">
                <CardHeader>
                    <h3 className="font-montserrat text-lg font-bold text-heading">Meal plan</h3>
                </CardHeader>
                <CardBody>
                    <p className="mt-ds-sm font-body text-sm text-body">
                        White surface, hairline border, and the default card radius.
                    </p>
                </CardBody>
                <CardFooter>
                    <Button type="button" size="sm" label="View details" />
                </CardFooter>
            </Card>
        </div>
    ),
};

export const Soft = {
    render: () => (
        <div className="p-ds-lg">
            <Card surface="soft" elevation="none" className="max-w-md">
                <p className="font-body text-sm text-body">Soft surface, no elevation.</p>
            </Card>
        </div>
    ),
};

export const Elevated = {
    render: () => (
        <div className="flex flex-wrap gap-ds-md p-ds-lg">
            <Card elevation="sm" className="w-48">
                shadow-sm
            </Card>
            <Card elevation="md" className="w-48">
                shadow-md
            </Card>
            <Card elevation="lg" className="w-48">
                shadow-2xl
            </Card>
        </div>
    ),
};

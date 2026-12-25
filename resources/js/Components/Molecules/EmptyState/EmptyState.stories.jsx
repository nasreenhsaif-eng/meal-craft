import EmptyState from './EmptyState.jsx';
import Button from '../../Atoms/Button/Button.jsx';

export default {
    title: 'Design System/03. Molecules/EmptyState',
    component: EmptyState,
    parameters: {
        canvasBackground: 'page',
        docs: {
            description: {
                component: 'Icon, title, description, and an optional CTA slot for empty collections.',
            },
        },
    },
};

export const Default = {
    render: () => (
        <div className="p-ds-lg">
            <EmptyState
                title="No meals yet"
                description="Craft a meal to see it in this list."
                action={<Button type="button" size="sm" label="Craft a meal" />}
            />
        </div>
    ),
};

export const WithIcon = {
    name: 'With icon',
    render: () => (
        <div className="p-ds-lg">
            <EmptyState
                icon={
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                            d="M4 7h16M4 12h16M4 17h10"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                        />
                    </svg>
                }
                title="Shopping list is empty"
                description="Add ingredients from a meal plan day."
            />
        </div>
    ),
};

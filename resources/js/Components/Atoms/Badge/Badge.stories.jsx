import Badge from './Badge.jsx';

export default {
    title: 'Design System/02. Atoms/Badge/Badge',
    component: Badge,
    parameters: {
        canvasBackground: 'white',
        docs: {
            description: {
                component:
                    'Generic AA pill. Tones use canonical text tokens (`brand-primary-aa`, `brand-secondary-text`, `status-error`, `brand-accent`) on light washes.',
            },
        },
    },
    argTypes: {
        tone: {
            control: 'select',
            options: ['neutral', 'brand', 'accent', 'warning', 'error', 'success'],
        },
        children: { control: 'text' },
    },
};

export const Default = {
    args: {
        tone: 'neutral',
        children: 'Neutral',
    },
};

export const Tones = {
    render: () => (
        <div className="flex flex-wrap gap-ds-sm p-ds-lg">
            <Badge tone="neutral">Neutral</Badge>
            <Badge tone="brand">Brand</Badge>
            <Badge tone="accent">Accent</Badge>
            <Badge tone="warning">Warning</Badge>
            <Badge tone="error">Error</Badge>
            <Badge tone="success">Success</Badge>
        </div>
    ),
};

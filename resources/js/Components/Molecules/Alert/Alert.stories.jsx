import Alert from './Alert.jsx';

export default {
    title: 'Design System/03. Molecules/Alert',
    component: Alert,
    parameters: {
        canvasBackground: 'white',
        docs: {
            description: {
                component: 'Info and warning use `role="status"`. Error uses `role="alert"`.',
            },
        },
    },
};

export const Info = {
    args: {
        tone: 'info',
        title: 'Plan updated',
        children: 'Your selected meals were saved.',
    },
    render: (args) => (
        <div className="max-w-lg p-ds-lg">
            <Alert {...args} />
        </div>
    ),
};

export const Warning = {
    args: {
        tone: 'warning',
        title: 'Check portions',
        children: 'This day is below the calorie target.',
    },
    render: (args) => (
        <div className="max-w-lg p-ds-lg">
            <Alert {...args} />
        </div>
    ),
};

export const Error = {
    args: {
        tone: 'error',
        title: 'Could not save',
        children: 'Try again in a moment.',
    },
    render: (args) => (
        <div className="max-w-lg p-ds-lg">
            <Alert {...args} />
        </div>
    ),
};

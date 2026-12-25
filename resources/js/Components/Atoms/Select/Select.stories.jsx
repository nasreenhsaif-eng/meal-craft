import { useState } from 'react';
import Select from './Select.jsx';

function ViewportFrame({ children }) {
    return (
        <div className="box-border w-full max-w-full overflow-x-hidden bg-white p-4 sm:p-6">
            <div className="w-full min-w-0 max-w-[492px]">{children}</div>
        </div>
    );
}

const REGION_OPTIONS = [
    { value: 'sa', label: 'Saudi Arabia' },
    { value: 'ae', label: 'United Arab Emirates' },
    { value: 'global', label: 'Global' },
];

export default {
    title: 'Design System/02. Atoms/Select',
    component: Select,
    parameters: {
        canvasBackground: 'white',
        docs: {
            description: {
                component:
                    'Native select with TextInput label, error, and `focus-within` ring using `brand-primary-aa`.',
            },
        },
    },
};

export const Default = {
    render: (args) => {
        const [value, setValue] = useState('sa');

        return (
            <ViewportFrame>
                <Select {...args} value={value} onChange={(event) => setValue(event.target.value)} />
            </ViewportFrame>
        );
    },
    args: {
        label: 'Region',
        options: REGION_OPTIONS,
    },
};

export const Error = {
    render: (args) => {
        const [value, setValue] = useState('');

        return (
            <ViewportFrame>
                <Select {...args} value={value} onChange={(event) => setValue(event.target.value)} />
            </ViewportFrame>
        );
    },
    args: {
        label: 'Region',
        placeholder: 'Choose a region',
        options: REGION_OPTIONS,
        error: 'Select a region to continue.',
    },
};

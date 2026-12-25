import { useState } from 'react';
import Modal from './Modal.jsx';
import Button from '../../Atoms/Button/Button.jsx';

function ModalStory({ placement }) {
    const [open, setOpen] = useState(true);

    return (
        <div className="min-h-screen bg-surface-soft p-ds-lg">
            <Button type="button" size="sm" label="Open modal" onClick={() => setOpen(true)} />
            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title="Ingredient list"
                description="Escape, backdrop, and Close all dismiss this dialog."
                placement={placement}
            >
                <p className="font-body text-sm text-body">
                    Focus starts on Close. Tab stays inside the dialog until it closes.
                </p>
            </Modal>
        </div>
    );
}

export default {
    title: 'Design System/03. Molecules/Modal',
    component: Modal,
    parameters: {
        layout: 'fullscreen',
        canvasBackground: 'page',
        docs: {
            description: {
                component:
                    'Accessible overlay with `role="dialog"`, `aria-modal="true"`, backdrop dismiss, Escape, and a `focus-visible` Close button.',
            },
        },
    },
};

export const Default = {
    render: () => <ModalStory placement="center" />,
};

export const Sheet = {
    render: () => <ModalStory placement="sheet" />,
};

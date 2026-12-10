import { useEffect } from 'react';
import { App, router } from '@inertiajs/react';

/** Placeholder so Inertia App mounts PageContext (required when `children` render the story). */
function StorybookStub() {
    return null;
}

/**
 * Cancel Inertia navigations in Storybook — otherwise Link / router.visit hits the
 * Storybook host, gets an HTML 404, and Inertia opens `#inertia-error-dialog` ("Not Found").
 */
function BlockInertiaNetwork({ children }) {
    useEffect(() => {
        const stopBefore = router.on('before', () => false);
        const stopHttpException = router.on('httpException', () => false);

        document.getElementById('inertia-error-dialog')?.close();

        return () => {
            stopBefore();
            stopHttpException();
        };
    }, []);

    return children;
}

/**
 * Storybook decorator — supplies Inertia PageContext so `usePage()` works outside Laravel.
 *
 * Override shared props per story:
 * `parameters: { inertia: { props: { auth: { user: { id: 1 } } }, url: '/app/tools' } }`
 *
 * @param {import('react').ComponentType} Story
 * @param {import('@storybook/react').StoryContext} context
 */
export function withInertiaPage(Story, context) {
    const inertia = context.parameters?.inertia ?? {};
    const extraProps = inertia.props ?? {};
    const url = typeof inertia.url === 'string' ? inertia.url : '/';

    return (
        <App
            initialPage={{
                component: 'Storybook',
                props: {
                    errors: {},
                    auth: { user: null },
                    flash: {},
                    ...extraProps,
                },
                url,
                version: 'storybook',
                flash: {},
                rememberedState: {},
                rescuedProps: [],
            }}
            initialComponent={StorybookStub}
            resolveComponent={() => StorybookStub}
        >
            {() => (
                <BlockInertiaNetwork>
                    <Story />
                </BlockInertiaNetwork>
            )}
        </App>
    );
}

export default withInertiaPage;

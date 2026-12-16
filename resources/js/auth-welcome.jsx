import { createRoot } from 'react-dom/client';
import { StrictMode } from 'react';
import LandingPage from './Pages/Landing/LandingPage.jsx';
import { disableLandingScrollRestoration, resetLandingScrollOnReload } from './Layouts/publicSiteNav.js';

disableLandingScrollRestoration();
resetLandingScrollOnReload();
window.addEventListener('load', resetLandingScrollOnReload);
window.addEventListener('pageshow', resetLandingScrollOnReload);

const rootEl = document.getElementById('mc-auth-welcome-root');
const configEl = document.getElementById('mc-auth-welcome-config');

if (rootEl && configEl) {
    let config = {};

    try {
        config = JSON.parse(configEl.textContent ?? '{}');
    } catch {
        config = {};
    }

    createRoot(rootEl).render(
        <StrictMode>
            <LandingPage
                loginHref={config.loginHref ?? '/login'}
                joinHref={config.joinHref ?? '/join'}
            />
        </StrictMode>,
    );
}

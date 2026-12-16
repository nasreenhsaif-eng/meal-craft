@php
    $welcomeConfig = $welcomeConfig ?? [
        'loginHref' => route('login'),
        'joinHref' => route('join'),
    ];
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="light overflow-x-clip">
<head>
    @include('partials.head', [
        'viteEntries' => ['resources/css/app.css', 'resources/js/auth-welcome.jsx'],
        'documentTitle' => 'Home - mealcraft',
    ])
</head>
<body class="min-h-screen w-full overflow-x-clip bg-white antialiased">
    <script>
        if ('scrollRestoration' in history) {
            history.scrollRestoration = 'manual';
        }
        var landingNav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
        if (landingNav && landingNav.type === 'reload') {
            if (location.hash) {
                history.replaceState(null, '', location.pathname + location.search);
            }
            window.scrollTo(0, 0);
        }
    </script>
    <script id="mc-auth-welcome-config" type="application/json">@json($welcomeConfig)</script>
    <div id="mc-auth-welcome-root" class="min-h-screen w-full min-w-0 max-w-full"></div>
    @fluxScripts
</body>
</html>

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
    <script id="mc-auth-welcome-config" type="application/json">@json($welcomeConfig)</script>
    <div id="mc-auth-welcome-root" class="min-h-screen w-full min-w-0 max-w-full"></div>
    @fluxScripts
</body>
</html>

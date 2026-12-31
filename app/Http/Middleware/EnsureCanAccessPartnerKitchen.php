<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureCanAccessPartnerKitchen
{
    public const DENIED_MESSAGE = 'Partner Kitchen is coming soon.';

    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user?->canAccessPartnerKitchen() === true) {
            return $next($request);
        }

        if ($request->expectsJson()) {
            abort(Response::HTTP_FORBIDDEN, self::DENIED_MESSAGE);
        }

        if ($user !== null) {
            return redirect()
                ->to($user->homePath())
                ->with('error', __(self::DENIED_MESSAGE));
        }

        abort(Response::HTTP_FORBIDDEN, self::DENIED_MESSAGE);
    }
}

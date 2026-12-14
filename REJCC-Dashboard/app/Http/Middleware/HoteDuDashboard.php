<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Le dashboard ne répond que sur sa propre adresse (APP_URL,
 * dashboard.rejcc.org). Sur l'hébergement, son dossier public est aussi
 * joignable par rejcc.org/dashboard : ces requêtes reçoivent une page
 * introuvable neutre, qui ne révèle pas l'existence du dashboard. Les anciennes
 * adresses du dashboard (DOMAINES_REDIRIGES) renvoient vers la même page.
 */
class HoteDuDashboard
{
    public function handle(Request $request, Closure $next): Response
    {
        $hote = parse_url((string) config('app.url'), PHP_URL_HOST);

        if ($hote && in_array(strtolower($request->getHost()), array_map('strtolower', (array) config('app.domaines_rediriges')), true)
            && strcasecmp($request->getHost(), $hote) !== 0) {
            return redirect()->away(rtrim((string) config('app.url'), '/').$request->getRequestUri(), 301);
        }

        if (! app()->environment('local', 'testing') && $hote && strcasecmp($request->getHost(), $hote) !== 0) {
            return response('Not Found', 404, ['Content-Type' => 'text/plain; charset=UTF-8', 'X-Robots-Tag' => 'noindex']);
        }

        return $next($request);
    }
}

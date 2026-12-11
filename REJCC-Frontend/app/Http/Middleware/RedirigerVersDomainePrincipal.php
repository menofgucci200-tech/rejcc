<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Redirige en 301 les visites arrivées sur un ancien domaine (DOMAINES_REDIRIGES,
 * ex. rejcc.site) ou sur le « www. » du domaine principal, vers la même page
 * sur APP_URL (ex. https://rejcc.org/verifier/ABC?x=1). Les QR codes et liens
 * imprimés avec l'ancienne adresse continuent ainsi de fonctionner.
 */
class RedirigerVersDomainePrincipal
{
    public function handle(Request $request, Closure $next): Response
    {
        $principal = (string) config('app.url');
        $hotePrincipal = strtolower((string) parse_url($principal, PHP_URL_HOST));
        $hote = strtolower($request->getHost());

        if ($hotePrincipal && $hote !== $hotePrincipal) {
            $anciens = array_map('strtolower', (array) config('app.domaines_rediriges'));
            if ($hote === 'www.'.$hotePrincipal || in_array($hote, $anciens, true)) {
                return redirect()->away(rtrim($principal, '/').$request->getRequestUri(), 301);
            }
        }

        return $next($request);
    }
}

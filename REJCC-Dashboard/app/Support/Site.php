<?php

namespace App\Support;

/**
 * Adresses du site public et de l'espace membre (rejcc.site), qui ne font
 * pas partie du dashboard : cartes des membres, inscriptions aux
 * événements, actualités, pages légales, vérification des certificats.
 */
class Site
{
    public static function url(string $path = '/'): string
    {
        return rtrim((string) config('services.site.url'), '/').'/'.ltrim($path, '/');
    }

    /** Nom de domaine du site public, pour l'affichage (ex. « rejcc.org »). */
    public static function hote(): string
    {
        return (string) (parse_url((string) config('services.site.url'), PHP_URL_HOST) ?: 'rejcc.org');
    }
}

<?php

namespace App\Http\Controllers;

/** robots.txt, avec l'adresse du plan du site sur le domaine courant (APP_URL). */
class RobotsController
{
    public function __invoke()
    {
        $interdits = ['/espace-membre', '/mon-espace', '/connexion', '/mot-de-passe-oublie', '/reinitialiser-mot-de-passe', '/livewire',
            '/carte', '/animer', '/billet/', '/confirmer-email/', '/suivre-ma-candidature', '/verifier/'];
        $txt = "# REJCC — Réseau Entrepreneurial des Jeunes Chrétiens Catholiques\nUser-agent: *\n"
            .implode('', array_map(fn ($p) => "Disallow: $p\n", $interdits))
            ."\nSitemap: ".rtrim((string) config('app.url'), '/')."/sitemap.xml\n";

        return response($txt, 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }
}

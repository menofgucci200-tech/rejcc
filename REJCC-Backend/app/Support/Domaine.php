<?php

namespace App\Support;

/**
 * Domaine public du REJCC (rejcc.org) et adresse de contact, tirés de la
 * configuration (FRONTEND_URL, MAIL_FROM_ADDRESS) : ni l'un ni l'autre n'est
 * écrit en dur dans les PDF, les textes de la Communication ou les e-mails.
 */
class Domaine
{
    /** Ex. « rejcc.org ». */
    public static function hote(): string
    {
        return (string) (parse_url((string) config('app.frontend_url'), PHP_URL_HOST) ?: 'rejcc.org');
    }

    /** Ex. « contact@rejcc.org ». */
    public static function contact(): string
    {
        return (string) (config('mail.from.address') ?: 'contact@'.self::hote());
    }

    /** Remplace l'ancien domaine et l'ancienne adresse de contact dans un texte rédigé à l'avance. */
    public static function actualiser(string $texte): string
    {
        return str_replace(['contact@rejcc.site', 'rejcc.site'], [self::contact(), self::hote()], $texte);
    }
}

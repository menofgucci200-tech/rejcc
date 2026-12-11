<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'api.auth' => \App\Http\Middleware\EnsureApiAuthenticated::class,
            'api.guest' => \App\Http\Middleware\EnsureApiGuest::class,
        ]);

        // Derriere le proxy HTTPS de l'hebergeur (Render, etc.), sans quoi
        // Laravel genere des URLs/redirections en http:// et casse la session.
        $middleware->trustProxies(at: '*');

        // Ancien domaine (rejcc.site) et www. : redirection 301 vers APP_URL, avant tout le reste.
        $middleware->prepend(\App\Http\Middleware\RedirigerVersDomainePrincipal::class);

        // Mesure d'audience anonyme, sans cookie (App\Support\Audience).
        $middleware->web(append: [\App\Http\Middleware\MesureAudience::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();

<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Changement de domaine (rejcc.site → rejcc.org) : remplace l'ancien domaine
 * dans les contenus éditoriaux déjà enregistrés (textes de la Communication,
 * réglages du site, pages légales, blocs d'accueil, actualités, événements,
 * liens courts…). Les adresses e-mail suivent (contact@rejcc.site →
 * contact@rejcc.org), sauf avec --sans-emails, qui les laisse telles quelles.
 *
 * Sans --appliquer, la commande ne modifie rien : elle affiche ce qui serait changé.
 * Les comptes, paiements, messages privés et candidatures ne sont jamais touchés.
 */
class DomaineMigrer extends Command
{
    protected $signature = 'domaine:migrer {ancien=rejcc.site} {nouveau=rejcc.org} {--sans-emails : garder les adresses e-mail de l’ancien domaine} {--appliquer : enregistrer les changements}';

    protected $description = "Remplace l'ancien domaine par le nouveau dans les contenus éditoriaux (simulation sans --appliquer)";

    /** Tables éditoriales concernées (celles qui n'existent pas sont ignorées). */
    public const TABLES = [
        'site_settings', 'page_sections', 'legal_pages', 'communication_textes', 'communication_publications',
        'communication_tours', 'demandes_communication', 'liens_suivi', 'home_benefits', 'home_stats', 'home_values', 'membership_steps',
        'sectors', 'activities', 'testimonials', 'partners', 'news_articles', 'events', 'formations',
        'formation_modules', 'paths', 'documents', 'opportunities', 'cathoimpact_portraits',
    ];

    public function handle(): int
    {
        $ancien = (string) $this->argument('ancien');
        $nouveau = (string) $this->argument('nouveau');
        $appliquer = (bool) $this->option('appliquer');
        $sansEmails = (bool) $this->option('sans-emails');
        $total = 0;

        // --sans-emails : « @rejcc.site » est mis à l'abri le temps du remplacement.
        $pdo = DB::getPdo();
        $abri = '@@domaine-email@@';
        $remplacement = function (string $col) use ($pdo, $ancien, $nouveau, $sansEmails, $abri): string {
            $sql = DB::getQueryGrammar()->wrap($col);
            $etapes = $sansEmails
                ? [['@'.$ancien, $abri], [$ancien, $nouveau], [$abri, '@'.$ancien]]
                : [[$ancien, $nouveau]];
            foreach ($etapes as [$de, $vers]) {
                $sql = "REPLACE({$sql}, ".$pdo->quote($de).', '.$pdo->quote($vers).')';
            }

            return $sql;
        };

        foreach (self::TABLES as $table) {
            if (! Schema::hasTable($table) || ! Schema::hasColumn($table, 'id')) {
                continue;
            }
            $colonnes = collect(Schema::getColumns($table))
                ->filter(fn ($c) => preg_match('/char|text|json/i', (string) ($c['type_name'] ?? $c['type'] ?? '')))
                ->pluck('name')->all();
            foreach ($colonnes as $col) {
                $concernees = fn () => DB::table($table)->where($col, 'like', '%'.$ancien.'%')
                    ->whereRaw(DB::getQueryGrammar()->wrap($col).' <> '.$remplacement($col));
                $n = $concernees()->count();
                if ($n === 0) {
                    continue;
                }
                $total += $n;
                $this->line(sprintf('  %-28s %-24s %4d ligne(s)', $table, $col, $n));
                if ($appliquer) {
                    $concernees()->update([$col => DB::raw($remplacement($col))]);
                }
            }
        }

        if ($total === 0) {
            $this->info("Aucun contenu ne mentionne « {$ancien} ».");
        } elseif ($appliquer) {
            $this->info("{$total} valeur(s) mise(s) à jour : « {$ancien} » → « {$nouveau} ».");
        } else {
            $this->warn("Simulation : {$total} valeur(s) à mettre à jour. Relancez avec --appliquer pour enregistrer.");
        }

        return self::SUCCESS;
    }
}

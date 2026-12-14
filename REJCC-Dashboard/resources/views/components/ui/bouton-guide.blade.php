@props(['espace', 'variante' => 'menu', 'reductible' => false])

{{--
    Bouton « Comment ça marche ? » : ouvre la vidéo des parcours de l'espace
    dans le lecteur plein écran (resources/js/tour-player.js), en version
    téléphone ou ordinateur selon l'écran. Vidéos : public/videos/guide-*.
    Variantes : menu (bas du menu latéral ; icône seule quand il est réduit), lien (style au choix).
--}}
@php
    $titres = [
        'site' => 'Découvrir et rejoindre le REJCC',
        'membre' => "L'espace membre, parcours par parcours",
        'administration' => "L'administration, parcours par parcours",
        'communication' => "L'espace Communication, parcours par parcours",
        'formation' => "L'espace Formation, parcours par parcours",
    ];
    $fichier = fn (string $format, string $ext) => asset("videos/guide-{$espace}-{$format}.{$ext}");
    $classes = [
        'menu' => 'flex w-full items-center gap-3 overflow-hidden rounded-[12px] bg-[#F6EEE3] px-2.5 py-2 whitespace-nowrap text-left text-[13.5px] font-bold text-brand transition-colors hover:bg-[#EFE4D4]',
        'lien' => '',
    ][$variante];
@endphp
<button type="button" data-tour-open data-tour-guide data-test="comment-ca-marche"
    data-titre="{{ $titres[$espace] }}"
    data-src-landscape="{{ $fichier('16x9', 'mp4') }}"
    data-src-portrait="{{ $fichier('9x16', 'mp4') }}"
    data-poster-landscape="{{ $fichier('16x9', 'jpg') }}"
    data-poster-portrait="{{ $fichier('9x16', 'jpg') }}"
    data-captions-landscape="{{ $fichier('16x9', 'fr.vtt') }}"
    data-captions-portrait="{{ $fichier('9x16', 'fr.vtt') }}"
    {{ $attributes->merge(['class' => $classes, 'title' => 'Comment ça marche ? (vidéo)']) }}>
    @if ($variante === 'menu')
        <span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-white"><x-ui.icon name="play" class="ml-0.5 size-3.5" /></span>
        <span @if ($reductible) x-show="! reduit" @endif>Comment ça marche ?<span class="block text-[11px] font-semibold text-[#5B677A]">La vidéo de votre espace</span></span>
    @else
        {{ $slot->isEmpty() ? 'Comment ça marche ?' : $slot }}
    @endif
</button>

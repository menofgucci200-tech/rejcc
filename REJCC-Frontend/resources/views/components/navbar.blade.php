@php
    $nav = \App\Support\Content\SiteConfig::navPrincipale();
    $autres = \App\Support\Content\SiteConfig::navSecondaire();
    $cta = \App\Support\Content\SiteConfig::ctaPrimary();
    $isHome = request()->is('/');
@endphp

<div x-data="{ open: false, scrolled: window.scrollY > 24 }"
     x-init="window.addEventListener('scroll', () => scrolled = window.scrollY > 24, { passive: true })"
     x-effect="document.body.classList.toggle('menu-site-ouvert', open)"
     @keydown.escape.window="open = false">

    <header
        :class="(scrolled || {{ $isHome ? 'false' : 'true' }} || open) ? 'glass border-b border-brand/10 py-2.5 shadow-[0_8px_30px_-18px_rgba(3,29,89,0.35)]' : 'border-b border-transparent py-4'"
        class="fixed inset-x-0 z-[80] transition-all duration-500"
        style="top: var(--banner-h, 0px)"
    >
        <nav class="mx-auto flex w-full max-w-7xl items-center justify-between container-px">
            <a href="{{ url('/') }}" wire:navigate aria-label="REJCC — Accueil" class="relative z-10 flex shrink-0 items-center">
                <template x-if="scrolled || {{ $isHome ? 'false' : 'true' }} || open">
                    <x-ui.logo-mark kind="lockup-color" class="h-9 sm:h-10" />
                </template>
                <template x-if="!(scrolled || {{ $isHome ? 'false' : 'true' }} || open)">
                    <x-ui.logo-mark kind="lockup-white" class="h-9 sm:h-10" />
                </template>
            </a>

            <ul class="hidden items-center gap-0.5 xl:flex">
                @foreach ($nav as $item)
                    @php $active = $item['href'] === '/' ? request()->is('/') : request()->is(ltrim($item['href'], '/').'*'); @endphp
                    <li>
                        <a href="{{ url($item['href']) }}"
                           wire:navigate.hover
                           :class="(scrolled || {{ $isHome ? 'false' : 'true' }} || open) ? '{{ $active ? 'text-brand' : 'text-ink/70 hover:text-brand' }}' : '{{ $active ? 'text-white' : 'text-white/80 hover:text-white' }}'"
                           class="relative whitespace-nowrap rounded-full px-2.5 py-2 text-[13.5px] font-semibold transition-colors 2xl:px-3">
                            {{ $item['label'] }}
                            @if ($active)
                                <span class="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-accent"></span>
                            @endif
                        </a>
                    </li>
                @endforeach
            </ul>

            <div class="flex items-center gap-2">
                {{-- « Mon espace membre » toujours visible, en bouton plein (téléphone compris). --}}
                <a href="{{ route('mon-espace') }}" wire:navigate data-test="bouton-mon-espace"
                    :class="(scrolled || {{ $isHome ? 'false' : 'true' }} || open) ? 'bg-brand text-white hover:bg-brand-700' : 'bg-white text-brand hover:bg-cloud'"
                    class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold shadow-sm transition-colors">
                    <x-ui.icon name="user" class="size-4" />
                    <span class="sm:hidden">Mon espace</span>
                    <span class="hidden sm:inline">Mon espace membre</span>
                </a>

                <x-ui.button :href="url($cta['href'])" wire:navigate size="sm" :with-arrow="true"
                    class="!hidden sm:!inline-flex">
                    {{ $cta['label'] }}
                </x-ui.button>

                <button
                    @click="open = !open"
                    :aria-label="open ? 'Fermer le menu' : 'Ouvrir le menu'"
                    :aria-expanded="open"
                    :class="(scrolled || {{ $isHome ? 'false' : 'true' }} || open) ? 'border-brand/15 text-brand' : 'border-white/25 text-white'"
                    class="relative z-10 inline-flex size-11 items-center justify-center rounded-full border transition-colors xl:hidden"
                >
                    <svg x-show="!open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="size-5"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
                    <svg x-show="open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="size-5"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
            </div>
        </nav>
    </header>

    <div
        x-show="open"
        x-transition:enter="transition ease-out duration-300"
        x-transition:enter-start="opacity-0"
        x-transition:enter-end="opacity-100"
        x-transition:leave="transition ease-in duration-200"
        x-transition:leave-start="opacity-100"
        x-transition:leave-end="opacity-0"
        class="fixed inset-0 z-[70] flex flex-col bg-brand xl:hidden"
        style="display: none;"
    >
        <div class="mt-24 flex flex-1 flex-col gap-1 overflow-y-auto container-px">
            @foreach ($nav as $item)
                <a href="{{ url($item['href']) }}" wire:navigate @click="open = false" class="block border-b border-white/10 py-4 font-display text-3xl uppercase tracking-tight text-white">
                    {{ $item['label'] }}
                </a>
            @endforeach
            @if ($autres)
                <p class="mt-6 text-[11px] font-bold uppercase tracking-[0.14em] text-white/50">Aussi sur le site</p>
                <div class="mt-2 flex flex-wrap gap-2">
                    @foreach ($autres as $item)
                        <a href="{{ url($item['href']) }}" wire:navigate @click="open = false" class="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/85 hover:bg-white/10">{{ $item['label'] }}</a>
                    @endforeach
                </div>
            @endif
            <x-ui.bouton-guide espace="site" variante="lien" class="mt-7 inline-flex items-center gap-2.5 self-start text-sm font-semibold text-white">
                <span class="flex size-9 items-center justify-center rounded-full bg-accent"><x-ui.icon name="play" class="ml-0.5 size-4" /></span> Comment ça marche ? (vidéo)
            </x-ui.bouton-guide>
            <div class="mt-8 flex flex-col gap-3 pb-8">
                <x-ui.button :href="route('mon-espace')" wire:navigate variant="white" size="lg" class="w-full">
                    <span class="inline-flex items-center gap-2"><x-ui.icon name="user" class="size-4" /> Mon espace membre</span>
                </x-ui.button>
                <x-ui.button :href="url($cta['href'])" wire:navigate size="lg" :with-arrow="true" class="w-full">
                    {{ $cta['label'] }}
                </x-ui.button>
            </div>
        </div>
    </div>
</div>

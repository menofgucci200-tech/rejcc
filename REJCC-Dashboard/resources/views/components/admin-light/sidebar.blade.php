@props(['withClose' => false])

{{-- Menu de l'administration : groupes ouverts par défaut (état mémorisé),
     pastilles des éléments à traiter, carte utilisateur avec menu. --}}
@php
    use App\Support\AdminNav;

    $user = \App\Support\Api::user();
    $groups = AdminNav::groupes();
    $pastilles = AdminNav::pastilles();
    $restreint = is_array($user->permissions ?? null);
    $espaceDepartement = \App\Support\Espace::departement(session('api_user'));
    $adminGeneral = \App\Support\Espace::adminGeneral(session('api_user'));

    // Une entrée est active sur sa page et ses onglets (« Ressources », « Statistiques »).
    $active = fn (array $item) => collect(AdminNav::routesActives($item))->contains(fn ($r) => request()->routeIs($r.'*')) || ($item['route'] === 'admin.members' && request()->routeIs('admin.inscription'));
    // Page d'accueil du compte : son département, sinon la vue d'ensemble.
    $accueil = \App\Support\Espace::accueil(session('api_user'));
    $lienPremier = fn (bool $actif) => 'group flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium transition-colors duration-200 '.($actif ? 'bg-[#F6EEE3] font-semibold text-brand shadow-[inset_3px_0_0_var(--color-accent)]' : 'text-[#3D4A60] hover:bg-[#FAF6EF] hover:text-brand');
    $groupActive = fn (array $group) => collect($group['items'])->contains($active);
    $initiales = mb_strtoupper(mb_substr($user->prenom ?? '', 0, 1).mb_substr($user->nom ?? '', 0, 1));
@endphp

<aside {{ $attributes->merge(['class' => 'flex h-full w-[248px] shrink-0 flex-col border-r border-[#ECE5DA] bg-white text-brand']) }} data-test="menu-admin">
    <div class="flex items-center gap-3 border-b border-[#EFEAE1] px-[18px] py-[18px]">
        <a href="{{ $accueil }}" wire:navigate data-test="logo-accueil" class="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F6EEE3]" aria-label="{{ $espaceDepartement ? 'Accueil' : 'Vue d\'ensemble' }}">
            <img src="{{ asset('brand/rejcc-monogram-color.png') }}" alt="REJCC" class="size-[26px] object-contain">
        </a>
        <div class="min-w-0 flex-1">
            <p class="text-[15px] font-extrabold tracking-[0.04em]">REJCC</p>
            <p class="truncate text-[10px] font-semibold tracking-[0.08em] text-[#5B677A]">{{ $espaceDepartement ? mb_strtoupper($user->bureau_departement_label ?? 'Département') : 'ADMINISTRATION' }}</p>
        </div>
        @if ($withClose)
            <button type="button" @click="mobileOpen = false" aria-label="Fermer le menu" class="flex size-[34px] shrink-0 items-center justify-center rounded-[9px] border border-[#E7E1D6] text-brand">
                <x-ui.icon name="x" class="size-4" />
            </button>
        @endif
    </div>

    <nav aria-label="Menu d'administration" class="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3">
        @if ($espaceDepartement)
            {{-- Compte de département : un seul accueil, son espace (la vue d'ensemble ne le concerne pas). --}}
            @php $surDepartement = request()->routeIs('departements.*'); @endphp
            <a href="{{ route('departements.show', $espaceDepartement) }}" wire:navigate data-test="menu-accueil" @if ($surDepartement) aria-current="page" @endif class="{{ $lienPremier($surDepartement) }}">
                <x-ui.icon name="home" class="size-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" />
                Accueil
            </a>
        @else
            <a href="{{ route('admin.dashboard') }}" wire:navigate @if (request()->routeIs('admin.dashboard')) aria-current="page" @endif class="{{ $lienPremier(request()->routeIs('admin.dashboard')) }}">
                <x-ui.icon name="layout-dashboard" class="size-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" />
                Vue d'ensemble
            </a>
        @endif

        @if ($adminGeneral)
            @php $surDepartement = request()->routeIs('departements.*'); @endphp
            <a href="{{ route('departements.index') }}" wire:navigate data-test="menu-departements" @if ($surDepartement) aria-current="page" @endif class="{{ $lienPremier($surDepartement) }}">
                <x-ui.icon name="users" class="size-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" />
                Départements
            </a>
        @endif

        @foreach ($groups as $group)
            @php
                $pastilleDe = fn (array $i) => collect(AdminNav::routesActives($i))->sum(fn ($r) => $pastilles[$r] ?? 0);
                $totalGroupe = collect($group['items'])->sum($pastilleDe);
            @endphp
            <div x-data="{ open: $persist(true).as('rejcc-admin-groupe-{{ \Illuminate\Support\Str::slug($group['label']) }}') }" class="mt-2">
                <button type="button" @click="open = ! open" :aria-expanded="open"
                    class="flex w-full items-center gap-2 rounded-[8px] px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] transition-colors {{ $groupActive($group) ? 'text-brand' : 'text-[#5B677A] hover:text-brand' }}">
                    <span class="flex-1 text-left">{{ $group['label'] }}</span>
                    <span x-show="! open && {{ $totalGroupe }} > 0" style="display: none" class="rounded-full bg-accent px-1.5 text-[10px] font-bold leading-4 text-white">{{ $totalGroupe }}</span>
                    <x-ui.icon name="chevron-down" class="size-3.5 shrink-0 transition-transform duration-300" x-bind:class="open ? '' : '-rotate-90'" />
                </button>
                <div class="grid transition-[grid-template-rows] duration-300 ease-out" x-bind:class="open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'" x-bind:inert="! open">
                    <div class="overflow-hidden">
                        <div class="space-y-0.5 py-0.5">
                            @foreach ($group['items'] as $item)
                                @php $n = $pastilleDe($item); @endphp
                                <a href="{{ route($item['route']) }}" wire:navigate data-test="admin-menu-{{ \Illuminate\Support\Str::slug($item['label']) }}" @if ($active($item)) aria-current="page" @endif
                                    class="group flex items-center gap-3 rounded-[10px] px-3 py-[8px] text-[13px] font-medium transition-colors duration-200 {{ $active($item) ? 'bg-[#F6EEE3] font-semibold text-brand shadow-[inset_3px_0_0_var(--color-accent)]' : 'text-[#3D4A60] hover:bg-[#FAF6EF] hover:text-brand' }}">
                                    <x-ui.icon :name="$item['icon']" class="size-[17px] shrink-0 transition-transform duration-200 group-hover:scale-110" />
                                    <span class="min-w-0 flex-1 truncate">{{ $item['label'] }}</span>
                                    @if ($n)
                                        <span data-test="pastille-admin" class="shrink-0 rounded-full bg-accent px-1.5 py-px text-[10.5px] font-bold leading-4 text-white">{{ $n > 99 ? '99+' : $n }}</span>
                                    @endif
                                </a>
                            @endforeach
                        </div>
                    </div>
                </div>
            </div>
        @endforeach
    </nav>

    {{-- Vidéo des parcours de l'espace --}}
    <div class="px-3 pb-3 pt-2"><x-ui.bouton-guide :espace="\App\Support\Espace::guide(session('api_user'))" /></div>

    {{-- Carte utilisateur + menu --}}
    <div x-data="{ menu: false }" @click.outside="menu = false" @keydown.escape.window="menu = false" class="relative border-t border-[#EFEAE1] p-3">
        <div x-show="menu" x-transition.origin.bottom style="display: none" class="absolute bottom-[calc(100%-4px)] left-3 right-3 z-20 overflow-hidden rounded-[14px] bg-white py-1.5 text-[13px] shadow-[0_20px_50px_-12px_rgba(3,29,89,.55)]">
            <a href="{{ \App\Support\Site::url('/espace-membre') }}" target="_blank" rel="noopener" class="flex items-center gap-2.5 px-4 py-2 font-semibold text-brand hover:bg-cloud"><x-ui.icon name="nav-home" class="size-4 text-[#5B677A]" /> Espace membre</a>
            <a href="{{ \App\Support\Site::url('/') }}" target="_blank" rel="noopener" class="flex items-center gap-2.5 px-4 py-2 font-semibold text-brand hover:bg-cloud"><x-ui.icon name="external-link" class="size-4 text-[#5B677A]" /> Voir le site</a>
            <div class="my-1 h-px bg-cloud-200"></div>
            <form action="{{ route('logout') }}" method="POST">
                @csrf
                <button type="submit" class="flex w-full items-center gap-2.5 px-4 py-2 font-semibold text-accent hover:bg-accent/5"><x-ui.icon name="log-out" class="size-4" /> Se déconnecter</button>
            </form>
        </div>
        <button type="button" @click="menu = ! menu" :aria-expanded="menu" data-test="carte-admin" class="flex w-full items-center gap-2.5 rounded-[12px] p-1.5 text-left transition-colors hover:bg-[#FAF6EF]">
            <span class="flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-white" style="background: linear-gradient(135deg, #AC0100, #D95B5A)">{{ $initiales }}</span>
            <span class="min-w-0 flex-1">
                <span class="block truncate text-[13px] font-bold text-brand">{{ $user->prenom }} {{ $user->nom }}</span>
                <span class="mt-0.5 inline-block rounded-full px-2 py-px text-[10px] font-bold {{ $restreint ? 'bg-[#FBF1DC] text-[#8A5A00]' : 'bg-[#EAF5EF] text-[#17734B]' }}">{{ $restreint ? 'Accès limité' : 'Accès complet' }}</span>
            </span>
            <x-ui.icon name="chevron-down" class="size-4 shrink-0 rotate-180 text-[#5B677A]" />
        </button>
    </div>
</aside>

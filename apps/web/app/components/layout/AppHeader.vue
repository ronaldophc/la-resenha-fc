<template>
  <header class="sticky top-0 z-50 h-20 border-b border-white/10 bg-brand-dark text-white">
    <div class="mx-auto flex h-full max-w-7xl items-center justify-between px-6">
      <!-- Wordmark -->
      <NuxtLink to="/" class="flex items-center gap-3">
        <img
          v-if="settings.logoUrl"
          :src="imgLogo(settings.logoUrl, 80)"
          :alt="settings.clubName"
          class="size-10 rounded-full object-contain ring-1 ring-white/15"
        />
        <span class="font-display text-2xl uppercase italic leading-none tracking-wide">
          {{ settings.clubName }}
        </span>
      </NuxtLink>

      <!-- Nav desktop -->
      <nav class="hidden items-center gap-8 md:flex">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:text-brand-accent"
          :active-class="item.exact ? '' : 'text-brand-accent'"
          :exact-active-class="item.exact ? 'text-brand-accent' : ''"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <!-- Toggle mobile -->
      <button
        class="flex size-10 items-center justify-center text-white md:hidden"
        aria-label="Abrir menu"
        @click="isMobileMenuOpen = !isMobileMenuOpen"
      >
        <svg v-if="!isMobileMenuOpen" class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" />
        </svg>
        <svg v-else class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" />
        </svg>
      </button>
    </div>

    <!-- Painel mobile -->
    <div v-show="isMobileMenuOpen" class="border-t border-white/10 bg-brand-dark px-6 py-4 md:hidden">
      <nav class="flex flex-col">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="border-b border-white/5 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:text-brand-accent"
          :active-class="item.exact ? '' : 'text-brand-accent'"
          :exact-active-class="item.exact ? 'text-brand-accent' : ''"
          @click="isMobileMenuOpen = false"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useSiteSettings } from '~/composables/useSiteSettings';
import { imgLogo } from '~/utils/cloudinary';

const { settings, load: loadSettings } = useSiteSettings();
const isMobileMenuOpen = ref(false);

const navItems = [
  { to: '/', label: 'Home', exact: true },
  { to: '/elenco', label: 'Elenco', exact: false },
  { to: '/resultados', label: 'Campeonatos', exact: false },
  { to: '/patrocinadores', label: 'Patrocinadores', exact: false },
];

onMounted(() => {
  loadSettings();
});
</script>

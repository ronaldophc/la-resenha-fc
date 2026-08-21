<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <LoadingOverlay />
  <ToastContainer />
  <Analytics />
</template>

<script setup lang="ts">

import { Analytics } from '@vercel/analytics/vue';
import { useHead } from '#imports';
import { useSiteSettings } from '~/composables/useSiteSettings';
import LoadingOverlay from '~/components/ui/LoadingOverlay.vue';
import ToastContainer from '~/components/ui/ToastContainer.vue';

// Favicon é estático (definido em nuxt.config.ts -> app.head), não vem mais das configurações.

// O nome do clube (SiteSettings.clubName) é sufixado em todo título de página.
// Assim nenhuma página precisa repetir o nome; a home sobrescreve com '%s'.
const { settings } = useSiteSettings();

// A forma de função torna o head REATIVO: quando /settings responde e o
// clubName muda, o título de todas as páginas é recalculado. Com um objeto
// estático o head não seria re-renderizado e ficaria no valor de fallback.
// O clubName é lido aqui (escopo externo) justamente para virar dependência.
useHead(() => {
  const club = settings.value.clubName;
  return {
    titleTemplate: (title?: string) => (title ? `${title} - ${club}` : club),
  };
});
</script>

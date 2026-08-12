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
import LoadingOverlay from '~/components/ui/LoadingOverlay.vue';
import ToastContainer from '~/components/ui/ToastContainer.vue';

// Favicon é estático (definido em nuxt.config.ts -> app.head), não vem mais das configurações.
</script>

<template>
  <main class="bg-background text-foreground">
    <div class="mx-auto max-w-7xl px-6 py-14">
      <!-- Cabeçalho -->
      <header class="mb-10">
        <p class="mb-3 text-base font-bold uppercase tracking-widest text-brand-primary md:text-lg">Parceiros</p>
        <h1 class="font-display text-5xl uppercase italic leading-none md:text-7xl">Patrocinadores</h1>
        <div class="mt-4 h-1 w-16 bg-brand-accent"></div>
        <p class="mt-5 max-w-2xl text-sm leading-relaxed text-slate-600">
          Quem veste a camisa junto com a gente — marcas e parceiros que apoiam o {{ settings.clubName }}.
        </p>
      </header>

      <div v-if="loading" class="rounded-2xl border border-slate-100 bg-slate-50 p-12 text-center text-sm text-slate-500">
        Carregando patrocinadores…
      </div>

      <div v-else-if="sponsors.length === 0" class="rounded-2xl border border-slate-100 bg-slate-50 p-12 text-center text-sm text-slate-500">
        Em breve, os parceiros do time aparecerão aqui.
      </div>

      <div v-else class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <article
          v-for="sponsor in sponsors"
          :key="sponsor.id"
          class="group flex flex-col items-center gap-4 rounded-xl border border-slate-100 p-6 text-center transition-all duration-200 hover:-translate-y-1 hover:border-slate-200 hover:shadow-lg"
        >
          <div class="flex h-28 w-full items-center justify-center">
            <img
              v-if="sponsor.logoUrl"
              :src="imgSponsor(sponsor.logoUrl)"
              :alt="sponsor.name"
              class="max-h-24 max-w-full object-contain transition-transform duration-300 group-hover:scale-110"
            />
            <span v-else class="font-display text-3xl uppercase text-slate-300">{{ initials(sponsor.name) }}</span>
          </div>

          <div>
            <h2 class="font-display text-xl uppercase leading-tight">{{ sponsor.name }}</h2>
            <p v-if="sponsor.description" class="mt-1 text-xs leading-relaxed text-slate-500">{{ sponsor.description }}</p>
          </div>

          <div v-if="socialLinksOf(sponsor).length > 0" class="mt-auto flex gap-2">
            <a
              v-for="link in socialLinksOf(sponsor)"
              :key="link.key"
              :href="link.url"
              target="_blank"
              rel="noopener"
              :title="link.label"
              :aria-label="link.label"
              class="grid size-9 place-items-center rounded-full text-slate-400 ring-1 ring-slate-200 transition-colors hover:text-brand-primary hover:ring-brand-primary"
            >
              <svg class="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="SOCIAL_ICONS[link.key]" /></svg>
            </a>
          </div>
        </article>
      </div>

      <!-- CTA final -->
      <section class="mt-14 rounded-2xl bg-brand-dark px-6 py-12 text-center text-white">
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-brand-accent">Apoie o futsal local</p>
        <h2 class="mt-3 font-display text-3xl uppercase italic md:text-4xl">Seja um patrocinador</h2>
        <p class="mx-auto mt-3 max-w-xl leading-relaxed text-white/60">
          Leve sua marca para a quadra e apareça aqui, ao lado do {{ settings.clubName }}.
        </p>
        <a
          v-if="sponsorCtaUrl"
          :href="sponsorCtaUrl"
          target="_blank"
          rel="noopener"
          class="mt-6 inline-block bg-brand-accent px-6 py-3 text-xs font-bold uppercase tracking-widest text-brand-dark transition-colors hover:bg-white"
        >
          Quero patrocinar
        </a>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useHead, useApi } from '#imports';
import { useSiteSettings } from '~/composables/useSiteSettings';
import { imgSponsor } from '~/utils/cloudinary';
import { SOCIAL_ICONS, buildSocialLinks } from '~/utils/socialLinks';

useHead({
  title: 'Patrocinadores',
  meta: [
    { name: 'description', content: 'Conheça as marcas e parceiros que apoiam o time.' }
  ]
});

interface Sponsor {
  id: number;
  name: string;
  logoUrl?: string | null;
  description?: string | null;
  instagramUrl?: string | null;
  whatsappNumber?: string | null;
  youtubeUrl?: string | null;
  facebookUrl?: string | null;
}

const { request } = useApi();
const { settings, load: loadSettings } = useSiteSettings();

const sponsors = ref<Sponsor[]>([]);
const loading = ref(true);

const socialLinksOf = (sponsor: Sponsor) => buildSocialLinks(sponsor);

const initials = (name?: string) => {
  if (!name) return '?';
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
};

// CTA "Seja um patrocinador" -> WhatsApp do clube (quando configurado)
const sponsorCtaUrl = computed(() => {
  const digits = (settings.value.whatsappNumber || '').replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : null;
});

const loadSponsors = async () => {
  loading.value = true;
  try {
    const res = await request<any>('/sponsors');
    sponsors.value = Array.isArray(res) ? res : (res?.data || []);
  } catch (error) {
    console.warn('API /sponsors indisponível.');
    sponsors.value = [];
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadSettings();
  loadSponsors();
});
</script>

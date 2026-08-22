<template>
  <main class="bg-background text-foreground">
    <div class="mx-auto max-w-3xl px-6 py-14">
      <!-- Voltar -->
      <NuxtLink to="/" class="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-primary transition-colors hover:text-brand-dark">
        <span class="transition-transform group-hover:-translate-x-1">←</span> Voltar
      </NuxtLink>

      <!-- Carregando -->
      <div v-if="loading" class="mt-10 rounded-2xl border border-slate-100 bg-slate-50 p-16 text-center text-sm text-slate-500">
        Carregando notícia…
      </div>

      <!-- Erro / não encontrada -->
      <div v-else-if="error || !article" class="mt-10 rounded-2xl border border-slate-100 bg-slate-50 p-16 text-center">
        <p class="font-display text-2xl uppercase text-slate-800">Notícia não encontrada</p>
        <p class="mx-auto mt-2 max-w-md text-sm text-slate-500">O artigo que você procura não existe ou foi removido.</p>
        <NuxtLink to="/" class="mt-6 inline-block bg-brand-primary px-6 py-3 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-brand-dark">
          Ir para o início
        </NuxtLink>
      </div>

      <!-- Artigo -->
      <article v-else class="mt-8">
        <header>
          <div class="mb-4 flex items-center gap-3">
            <span class="bg-brand-primary px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white">Notícia</span>
            <span class="text-xs uppercase tracking-widest text-slate-400">{{ formatDateLong(article.publishedAt) }}</span>
          </div>
          <h1 class="font-display text-4xl uppercase leading-tight md:text-6xl">{{ article.title }}</h1>
          <div class="mt-4 h-1 w-16 bg-brand-accent"></div>
        </header>

        <div v-if="getImageUrl(article.imageUrl)" class="mt-8 overflow-hidden rounded-xl border border-slate-100">
          <img
            :src="imgNewsHero(getImageUrl(article.imageUrl))"
            :alt="article.title"
            class="max-h-[480px] w-full object-cover"
            @error="setDefaultImage"
          />
        </div>

        <!-- Corpo (rich-text) -->
        <div class="article-content mt-8" v-html="article.content"></div>

        <!-- CTA compartilhar -->
        <div class="mt-12 rounded-2xl bg-brand-dark p-8 text-center text-white">
          <h3 class="font-display text-2xl uppercase italic">Curtiu? Compartilha!</h3>
          <p class="mx-auto mt-2 max-w-md leading-relaxed text-white/60">
            Manda pra rapaziada no WhatsApp e ajude a fortalecer a várzea local.
          </p>
          <button
            class="mt-5 inline-block cursor-pointer appearance-none border-0 bg-brand-accent px-6 py-3 text-xs font-bold uppercase tracking-widest text-brand-dark transition-colors hover:bg-white"
            @click="shareOnWhatsApp"
          >
            Compartilhar no WhatsApp
          </button>
        </div>
      </article>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useHead } from '#imports';
import { useApi } from '~/composables/useApi';
import { imgNewsHero } from '~/utils/cloudinary';
import { formatDateLong } from '~/utils/formatters';

interface Article {
  id: number;
  title: string;
  content: string;
  imageUrl?: string;
  publishedAt: string;
}

const route = useRoute();
const articleId = route.params.id;
const { request, apiBase } = useApi();

const article = ref<Article | null>(null);
const loading = ref(true);
const error = ref(false);

const getImageUrl = (url: string | undefined | null) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  const base = apiBase.endsWith('/') ? apiBase.slice(0, -1) : apiBase;
  const path = url.startsWith('/') ? url : `/${url}`;
  return `${base}${path}`;
};

useHead(() => {
  const plainText = article.value?.content ? article.value.content.replace(/<[^>]*>/g, '') : '';
  return {
    title: article.value ? article.value.title : 'Carregando notícia...',
    meta: [
      {
        name: 'description',
        content: plainText ? (plainText.substring(0, 150) + '...') : 'Leia a notícia completa no portal oficial do clube.'
      }
    ]
  };
});

const loadArticle = async () => {
  loading.value = true;
  error.value = false;
  try {
    const res = await request<any>(`/news/${articleId}`);
    article.value = res.data || res;
  } catch (err) {
    console.error('Erro ao carregar notícia:', err);
    error.value = true;
  } finally {
    loading.value = false;
  }
};

const setDefaultImage = (event: any) => {
  event.target.src = 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=1200&auto=format&fit=crop';
};

const shareOnWhatsApp = () => {
  if (!article.value) return;
  const text = `Confira essa matéria: *${article.value.title}*\n\nLeia completa em: ${window.location.href}`;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
};

onMounted(() => {
  loadArticle();
});
</script>

<style scoped>
/* Tipografia do conteúdo rich-text (TinyMCE via v-html). Precisa de :deep. */
.article-content {
  font-family: var(--font-body), sans-serif;
  font-size: 1.05rem;
  line-height: 1.75;
  color: #334155; /* slate-700 */
}
.article-content :deep(p) {
  margin: 0 0 1.25rem;
}
.article-content :deep(p:last-child) {
  margin-bottom: 0;
}
.article-content :deep(h2),
.article-content :deep(h3),
.article-content :deep(h4) {
  font-family: var(--font-display), sans-serif;
  text-transform: uppercase;
  color: #0f172a; /* slate-900 */
  line-height: 1.15;
  margin: 2rem 0 0.75rem;
}
.article-content :deep(h2) { font-size: 1.75rem; }
.article-content :deep(h3) { font-size: 1.35rem; }
.article-content :deep(a) {
  color: var(--brand-primary);
  text-decoration: underline;
  font-weight: 600;
}
.article-content :deep(ul),
.article-content :deep(ol) {
  margin: 0 0 1.25rem 1.5rem;
}
.article-content :deep(li) {
  margin-bottom: 0.5rem;
}
.article-content :deep(blockquote) {
  border-left: 4px solid var(--brand-accent);
  padding-left: 1rem;
  margin: 1.5rem 0;
  color: #475569;
  font-style: italic;
}
.article-content :deep(img),
.article-content :deep(video),
.article-content :deep(iframe) {
  max-width: 100%;
  height: auto;
  border-radius: 0.5rem;
  margin: 1.25rem 0;
}
.article-content :deep(table) {
  display: block;
  overflow-x: auto;
  width: 100%;
}
</style>

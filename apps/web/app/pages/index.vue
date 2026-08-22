<template>
  <div class="bg-background text-foreground">
    <!-- 1. HERO + PRÓXIMO CONFRONTO -->
    <section class="bg-brand-dark text-white">
      <div class="mx-auto max-w-7xl px-6 py-14">
        <div class="grid items-start gap-10 lg:grid-cols-12">
          <!-- Conteúdo (7 col) -->
          <div class="lg:col-span-7">
            <h1 class="font-display text-6xl uppercase italic leading-none md:text-8xl">
              {{ settings.clubName }}
            </h1>
            <div class="mt-5 h-1 w-16 bg-brand-accent"></div>
            <div class="relative mt-8 overflow-hidden rounded-xl ring-1 ring-white/10">
              <img
                v-if="settings.bannerUrl"
                :src="imgBanner(settings.bannerUrl)"
                :alt="settings.clubName"
                class="aspect-[16/9] w-full object-cover"
              />
              <div v-else class="grid aspect-[16/9] w-full place-items-center bg-white/5 text-xs uppercase tracking-widest text-white/30">
                Imagem do time
              </div>
              <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-dark/70 via-transparent to-transparent"></div>
            </div>
          </div>

          <!-- Card Próximo Confronto (5 col) -->
          <div class="lg:col-span-5">
            <div class="rounded-2xl bg-white p-8 text-slate-900 shadow-2xl shadow-black/20">
              <div class="flex items-center justify-between border-b border-slate-100 pb-4">
                <span class="text-xs font-bold uppercase tracking-widest text-slate-500">Próximo Confronto</span>
                <span v-if="nextMatch" class="bg-brand-primary px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                  {{ nextMatch.championship }}
                </span>
              </div>

              <template v-if="nextMatch">
                <div class="flex items-center justify-between gap-4 py-8">
                  <div class="flex flex-1 flex-col items-center gap-2 text-center">
                    <div class="grid size-16 place-items-center rounded-full bg-slate-100 ring-1 ring-slate-200">
                      <img v-if="getTeamLogo(settings.clubName)" :src="imgLogo(getTeamLogo(settings.clubName), 96)" :alt="settings.clubName" class="size-12 rounded-full object-contain" />
                      <span v-else class="font-display text-xl uppercase text-slate-400">{{ initials(settings.clubName) }}</span>
                    </div>
                    <span class="font-display text-lg uppercase leading-tight">{{ settings.clubName }}</span>
                  </div>

                  <span class="font-display text-3xl italic text-slate-300">VS</span>

                  <div class="flex flex-1 flex-col items-center gap-2 text-center">
                    <div class="grid size-16 place-items-center rounded-full bg-slate-100 ring-1 ring-slate-200">
                      <img v-if="getTeamLogo(nextMatch.opponent)" :src="imgLogo(getTeamLogo(nextMatch.opponent), 96)" :alt="nextMatch.opponent" class="size-12 rounded-full object-contain" />
                      <span v-else class="font-display text-xl uppercase text-slate-400">{{ initials(nextMatch.opponent) }}</span>
                    </div>
                    <span class="font-display text-lg uppercase leading-tight">{{ nextMatch.opponent }}</span>
                  </div>
                </div>

                <div class="space-y-2 border-t border-slate-100 pt-4">
                  <div class="flex items-center justify-between">
                    <span class="text-xs uppercase tracking-widest text-slate-400">Local</span>
                    <span class="text-sm font-medium text-slate-700">{{ nextMatch.location }}</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-xs uppercase tracking-widest text-slate-400">Data</span>
                    <span class="text-sm font-medium text-slate-700">{{ formatMatchDate(nextMatch.date) }}</span>
                  </div>
                </div>

                <button
                  class="mt-6 w-full cursor-pointer appearance-none border-0 bg-brand-primary py-3 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-brand-dark"
                  @click="handleVerLocalizacao"
                >
                  Ver Localização
                </button>
              </template>

              <div v-else class="py-12 text-center">
                <p class="font-display text-2xl uppercase text-slate-800">Nenhum jogo agendado</p>
                <p class="mt-2 text-sm text-slate-500">Acompanhe nossas redes para saber as próximas datas.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. ÚLTIMAS NOTÍCIAS (a seção inteira sai quando não há notícia) -->
    <section v-if="newsList.length > 0" class="bg-background">
      <div class="mx-auto max-w-7xl px-6 py-14">
        <div class="mb-8 flex items-end justify-between border-b border-slate-200 pb-4">
          <h2 class="font-display text-4xl uppercase tracking-tight md:text-5xl">Últimas Notícias</h2>
          <span class="text-xs font-bold uppercase tracking-widest text-brand-primary">Fique por dentro</span>
        </div>

        <div class="grid gap-8 md:grid-cols-3">
          <NuxtLink v-for="n in newsList" :key="n.id" :to="'/noticias/' + n.id" class="group block">
            <div class="overflow-hidden rounded-lg bg-slate-100">
              <img
                v-if="getImageUrl(n.imageUrl)"
                :src="imgNewsCard(getImageUrl(n.imageUrl))"
                :alt="n.title"
                loading="lazy"
                class="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div v-else class="aspect-[4/3] w-full"></div>
            </div>
            <div class="mt-4">
              <div class="mb-2 flex items-center gap-3">
                <span class="bg-brand-primary px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white">Notícia</span>
                <span class="text-xs uppercase tracking-widest text-slate-400">{{ formatRelativeTime(n.publishedAt) }}</span>
              </div>
              <h3 class="font-display text-2xl uppercase leading-tight transition-colors group-hover:text-brand-primary">{{ n.title }}</h3>
              <p class="mt-2 text-sm leading-relaxed text-slate-600">{{ truncateText(n.content, 120) }}</p>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- 3. NOSSOS CRAQUES -->
    <section class="bg-slate-50">
      <div class="mx-auto max-w-7xl px-6 py-14">
        <div class="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 class="font-display text-4xl uppercase tracking-tight md:text-5xl">Nossos Craques</h2>
            <p class="mt-1 text-sm italic text-slate-500">Os atletas que defendem o {{ settings.clubName }}.</p>
          </div>
          <NuxtLink to="/elenco" class="hidden shrink-0 border-b-2 border-brand-accent pb-1 text-xs font-bold uppercase tracking-widest transition-colors hover:text-brand-primary md:inline-block">
            Ver elenco completo
          </NuxtLink>
        </div>

        <div v-if="players.length > 0" class="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div v-for="p in players" :key="p.id" class="group relative overflow-hidden rounded-lg bg-slate-800">
            <img
              v-if="getImageUrl(p.photoUrl)"
              :src="imgPlayer(getImageUrl(p.photoUrl))"
              :alt="p.name"
              loading="lazy"
              class="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div v-else class="grid aspect-[3/4] w-full place-items-center">
              <span class="font-display text-5xl uppercase text-slate-600">{{ initials(p.name) }}</span>
            </div>
            <!-- Número da camisa em dourado -->
            <span
              v-if="p.number !== null && p.number !== undefined"
              class="pointer-events-none absolute right-3 top-1 font-display text-6xl leading-none text-brand-accent/90 drop-shadow-lg"
            >
              {{ p.number }}
            </span>
            <!-- Gradiente permanente + nome/posição sempre visíveis -->
            <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/25 to-transparent"></div>
            <div class="absolute inset-x-0 bottom-0 p-4">
              <p v-if="p.position" class="text-[11px] font-bold uppercase tracking-widest text-brand-accent">{{ positionLabel(p.position) }}</p>
              <p class="font-display text-xl uppercase leading-tight text-white">{{ p.name }}</p>
            </div>
          </div>
        </div>
        <p v-else class="text-sm text-slate-500">Elenco em breve.</p>

        <NuxtLink to="/elenco" class="mt-8 inline-block border-b-2 border-brand-accent pb-1 text-xs font-bold uppercase tracking-widest md:hidden">
          Ver elenco completo
        </NuxtLink>
      </div>
    </section>

    <!-- 4. NOSSOS CONFRONTOS -->
    <section class="bg-background">
      <div class="mx-auto max-w-7xl px-6 py-14">
        <div class="mb-8 flex items-end justify-between gap-4">
          <h2 class="font-display text-4xl uppercase tracking-tight md:text-5xl">Nossos Confrontos</h2>
          <NuxtLink to="/resultados" class="hidden shrink-0 border-b-2 border-brand-accent pb-1 text-xs font-bold uppercase tracking-widest transition-colors hover:text-brand-primary md:inline-block">Ver tabela completa</NuxtLink>
        </div>

        <div v-if="recentMatches.length > 0" class="overflow-hidden rounded-2xl border border-slate-100 shadow-sm">
          <div
            v-for="(m, i) in recentMatches"
            :key="m.id"
            class="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            :class="[i > 0 ? 'border-t border-slate-100' : '', !hasScore(m) ? 'bg-amber-50' : '']"
          >
            <div class="flex flex-1 flex-wrap items-center gap-3">
              <span
                class="px-2 py-1 text-[10px] font-bold uppercase tracking-widest"
                :class="hasScore(m) ? 'bg-brand-dark text-white' : 'bg-brand-accent text-brand-dark'"
              >{{ matchStatus(m) }}</span>

              <span class="flex items-center gap-2">
                <span class="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
                  <img v-if="teamCrest(m, 'home')" :src="imgLogo(teamCrest(m, 'home'), 48)" :alt="sideName(m, 'home')" class="size-6 object-contain" />
                  <span v-else class="text-[9px] font-bold text-slate-400">{{ initials(sideName(m, 'home')) }}</span>
                </span>
                <span class="font-display text-lg uppercase">{{ sideName(m, 'home') }}</span>
              </span>

              <span class="font-display text-lg" :class="hasScore(m) ? resultColorClass(m) : 'text-slate-300'">
                <template v-if="hasScore(m)">{{ m.homeScore }}–{{ m.awayScore }}</template>
                <template v-else>vs</template>
              </span>

              <span class="flex items-center gap-2">
                <span class="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
                  <img v-if="teamCrest(m, 'away')" :src="imgLogo(teamCrest(m, 'away'), 48)" :alt="sideName(m, 'away')" class="size-6 object-contain" />
                  <span v-else class="text-[9px] font-bold text-slate-400">{{ initials(sideName(m, 'away')) }}</span>
                </span>
                <span class="font-display text-lg uppercase">{{ sideName(m, 'away') }}</span>
              </span>
            </div>

            <div class="text-xs uppercase tracking-widest text-slate-400">
              {{ formatShort(m.date) }}<template v-if="m.location"> · {{ m.location }}</template>
            </div>
          </div>
        </div>
        <p v-else class="text-sm text-slate-500">Nenhum confronto cadastrado ainda.</p>

        <NuxtLink to="/resultados" class="mt-6 inline-block border-b-2 border-brand-accent pb-1 text-xs font-bold uppercase tracking-widest md:hidden">Ver tabela completa</NuxtLink>
      </div>
    </section>

    <!-- Faixa de patrocinadores (carrossel) -->
    <section v-if="sponsors.length > 0" class="border-y border-slate-100 bg-slate-50">
      <div class="mx-auto max-w-7xl px-6 py-14">
        <div class="mb-8 flex items-baseline justify-between">
          <span class="text-xs font-bold uppercase tracking-widest text-slate-500">Patrocinadores</span>
          <NuxtLink to="/patrocinadores" class="text-xs font-bold uppercase tracking-widest text-brand-primary transition-colors hover:text-brand-dark">Ver todos →</NuxtLink>
        </div>
        <div class="sponsors-viewport" ref="sponsorsViewport">
          <div class="sponsors-track" :class="{ 'sponsors-track--animated': animateSponsors }" ref="sponsorsTrack">
            <div class="sponsors-group" ref="sponsorsGroup">
              <NuxtLink v-for="s in sponsors" :key="s.id" to="/patrocinadores" class="sponsors-item" :title="s.name">
                <img v-if="s.logoUrl" :src="imgSponsor(s.logoUrl)" :alt="s.name" class="sponsors-logo" />
                <span v-else class="sponsors-name">{{ s.name }}</span>
              </NuxtLink>
            </div>
            <div v-if="animateSponsors" class="sponsors-group" aria-hidden="true">
              <NuxtLink v-for="s in sponsors" :key="'dup-' + s.id" to="/patrocinadores" class="sponsors-item" tabindex="-1" :title="s.name">
                <img v-if="s.logoUrl" :src="imgSponsor(s.logoUrl)" :alt="s.name" class="sponsors-logo" />
                <span v-else class="sponsors-name">{{ s.name }}</span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. FAIXA FINAL (CTA + redes) -->
    <section class="bg-brand-dark text-white">
      <div class="mx-auto max-w-3xl px-6 py-14 text-center">
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-brand-accent">
          {{ settings.socialTitle || 'Faça parte da nossa quadra' }}
        </p>
        <p class="mx-auto mt-4 max-w-2xl leading-relaxed text-white/60">
          {{ settings.socialSubtitle || 'Apoie o futsal local. Siga nossas redes para acompanhar os dribles em tempo real e os bastidores do ginásio.' }}
        </p>
        <div class="mt-8 flex flex-wrap items-center justify-center gap-4">
          <NuxtLink to="/resultados" class="bg-brand-accent px-6 py-3 text-xs font-bold uppercase tracking-widest text-brand-dark transition-colors hover:bg-white">
            Ver tabela completa
          </NuxtLink>
          <NuxtLink to="/elenco" class="border border-white/20 px-6 py-3 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:border-brand-accent hover:text-brand-accent">
            Conhecer o elenco
          </NuxtLink>
        </div>
        <div v-if="socialLinks.length > 0" class="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 border-t border-white/10 pt-6">
          <a
            v-for="link in socialLinks"
            :key="link.key"
            :href="link.url"
            target="_blank"
            rel="noopener"
            class="font-display text-2xl uppercase italic transition-colors hover:text-brand-accent"
          >
            {{ link.label }}
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, onBeforeUnmount } from 'vue';
import { useHead, useApi } from '#imports';
import { useSiteSettings } from '~/composables/useSiteSettings';
import { imgBanner, imgLogo, imgNewsCard, imgPlayer, imgSponsor } from '~/utils/cloudinary';

// Configurações do clube: precisam existir ANTES do useHead, que avalia os
// getters de title/description durante o setup.
const { settings, load: loadSettings } = useSiteSettings();

useHead({
  // A home usa o nome do clube como título, então ignora o titleTemplate global
  titleTemplate: '%s',
  title: () => settings.value.clubName,
  meta: [
    {
      name: 'description',
      content: () =>
        `O Futsal de Raiz mais tradicional da região. Acompanhe nossos confrontos, elenco de jogadores e notícias do ${settings.value.clubName}.`
    }
  ]
});

const { request, apiBase } = useApi();

// --- STATE ---
const nextMatch = ref<{ opponent: string; location: string; date: string; championship: string } | null>(null);
const recentMatches = ref<any[]>([]);
const teams = ref<any[]>([]);
const players = ref<any[]>([]);
const sponsors = ref<Array<{ id: number; name: string; logoUrl?: string | null }>>([]);
const newsList = ref<Array<{ id: number | string; title: string; content: string; imageUrl: string; publishedAt: string }>>([]);

// --- Carrossel de patrocinadores (desliza quando não cabe; centraliza quando cabe) ---
const sponsorsViewport = ref<HTMLElement | null>(null);
const sponsorsTrack = ref<HTMLElement | null>(null);
const sponsorsGroup = ref<HTMLElement | null>(null);
const animateSponsors = ref(false);
const SPONSORS_GAP = 24; // px, precisa bater com o gap do CSS

const updateSponsorsMarquee = () => {
  const viewport = sponsorsViewport.value;
  const group = sponsorsGroup.value;
  if (!viewport || !group) return;
  const groupWidth = group.scrollWidth;
  const overflow = groupWidth > viewport.clientWidth + 1;
  animateSponsors.value = overflow;
  nextTick(() => {
    const track = sponsorsTrack.value;
    if (!track) return;
    if (overflow) {
      const shift = groupWidth + SPONSORS_GAP;
      track.style.setProperty('--marquee-shift', `${shift}px`);
      track.style.animationDuration = `${Math.max(12, shift / 40)}s`;
    } else {
      track.style.removeProperty('--marquee-shift');
      track.style.removeProperty('animation-duration');
    }
  });
};

// --- HELPERS ---
const initials = (name?: string) => {
  if (!name) return '?';
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
};

const formatMatchDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    const weekday = date.toLocaleDateString('pt-BR', { weekday: 'long' }).toUpperCase();
    const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return `${weekday}, ${time}`;
  } catch {
    return '';
  }
};

const formatShort = (dateString: string) => {
  try {
    return new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  } catch {
    return '';
  }
};

const formatRelativeTime = (dateString: string) => {
  try {
    const diffMs = Date.now() - new Date(dateString).getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHrs < 1) return `HÁ ${Math.max(1, Math.floor(diffMs / 60000))} MINUTOS`;
    if (diffHrs < 24) return `HÁ ${diffHrs} HORAS`;
    return `HÁ ${Math.floor(diffHrs / 24)} DIAS`;
  } catch {
    return '';
  }
};

const getImageUrl = (url: string | undefined | null) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  const base = apiBase.endsWith('/') ? apiBase.slice(0, -1) : apiBase;
  const path = url.startsWith('/') ? url : `/${url}`;
  return `${base}${path}`;
};

const getTeamLogo = (teamName: string) => {
  if (!teamName) return '';
  const team = teams.value.find((t) => t.name?.toLowerCase() === teamName.toLowerCase());
  return getImageUrl(team?.logoUrl);
};

const truncateText = (text: string, length: number) => {
  if (!text) return '';
  const clean = text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return clean.length <= length ? clean : clean.substring(0, length) + '...';
};

// Confrontos: rótulos e status
const sideName = (m: any, side: 'home' | 'away') => {
  const t = side === 'home' ? m.homeTeam : m.awayTeam;
  if (t?.name) return t.name;
  if (side === 'away') return m.opponent || 'Adversário';
  return settings.value.clubName;
};
const hasScore = (m: any) => m.homeScore !== null && m.homeScore !== undefined && m.awayScore !== null && m.awayScore !== undefined;
const matchStatus = (m: any) => (hasScore(m) ? 'Encerrado' : 'Agendado');

// Escudo de cada lado (usa o logo do time; cai para logo por nome; senão iniciais)
const teamCrest = (m: any, side: 'home' | 'away') => {
  const t = side === 'home' ? m.homeTeam : m.awayTeam;
  return getImageUrl(t?.logoUrl) || getTeamLogo(sideName(m, side));
};

// Resultado sob a ótica do clube -> cor do placar
const clubResult = (m: any): 'win' | 'draw' | 'loss' | null => {
  if (!hasScore(m)) return null;
  let clubScore = m.homeScore, oppScore = m.awayScore;
  if (m.awayTeam?.isOwnClub && !m.homeTeam?.isOwnClub) { clubScore = m.awayScore; oppScore = m.homeScore; }
  if (clubScore > oppScore) return 'win';
  if (clubScore < oppScore) return 'loss';
  return 'draw';
};
const resultColorClass = (m: any) => {
  const r = clubResult(m);
  return r === 'win' ? 'text-emerald-600' : r === 'loss' ? 'text-brand-primary' : 'text-slate-500';
};

// Rótulo de posição (mesmo mapa do Elenco)
const positionLabel = (pos?: string) => {
  switch (pos) {
    case 'GOALKEEPER': return 'Goleiro';
    case 'DEFENDER': return 'Fixo';
    case 'MIDFIELDER': return 'Ala';
    case 'FORWARD': return 'Pivô';
    default: return pos || '';
  }
};

const socialLinks = computed(() => {
  const links: { key: string; label: string; url: string }[] = [];
  if (settings.value.instagramUrl) links.push({ key: 'instagram', label: 'Instagram', url: settings.value.instagramUrl });
  const whatsappDigits = (settings.value.whatsappNumber || '').replace(/\D/g, '');
  if (whatsappDigits) links.push({ key: 'whatsapp', label: 'WhatsApp', url: `https://wa.me/${whatsappDigits}` });
  if (settings.value.youtubeUrl) links.push({ key: 'youtube', label: 'YouTube', url: settings.value.youtubeUrl });
  if (settings.value.facebookUrl) links.push({ key: 'facebook', label: 'Facebook', url: settings.value.facebookUrl });
  return links;
});

const handleVerLocalizacao = () => {
  if (nextMatch.value) {
    const query = encodeURIComponent(nextMatch.value.location);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  }
};

// --- DATA FETCHING ---
const loadApiData = async () => {
  try {
    const res = await request<any>('/teams');
    teams.value = Array.isArray(res) ? res : (res?.data || []);
  } catch { console.warn('API /teams indisponível.'); }

  try {
    const res = await request<any>('/players');
    const list = Array.isArray(res) ? res : (res?.data || []);
    players.value = list.slice(0, 8);
  } catch { console.warn('API /players indisponível.'); }

  try {
    const res = await request<any>('/matches?ownClub=true');
    const list: any[] = Array.isArray(res) ? res : (res?.data || []);
    const now = Date.now();
    const byDateAsc = [...list].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const future = byDateAsc.find((m) => new Date(m.date).getTime() >= now && !hasScore(m));
    nextMatch.value = future
      ? {
          opponent: future.awayTeam?.isOwnClub ? (future.homeTeam?.name || future.opponent) : (future.awayTeam?.name || future.opponent),
          location: future.location,
          date: future.date,
          championship: future.championship?.name || future.championship || 'Amistoso',
        }
      : null;
    recentMatches.value = [...list].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6);
  } catch { console.warn('API /matches indisponível.'); }

  try {
    const res = await request<any>('/news');
    const list = Array.isArray(res) ? res : (res?.data || []);
    newsList.value = list.map((item: any) => ({
      id: item.id,
      title: item.title,
      content: item.content || '',
      imageUrl: item.imageUrl || '',
      publishedAt: item.publishedAt || item.createdAt,
    })).slice(0, 3);
  } catch { console.warn('API /news indisponível.'); }

  try {
    const res = await request<any>('/sponsors');
    sponsors.value = Array.isArray(res) ? res : (res?.data || []);
  } catch { console.warn('API /sponsors indisponível.'); }
};

onMounted(async () => {
  loadSettings();
  await loadApiData();
  await nextTick();
  updateSponsorsMarquee();
  window.addEventListener('resize', updateSponsorsMarquee);
  window.addEventListener('load', updateSponsorsMarquee);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateSponsorsMarquee);
  window.removeEventListener('load', updateSponsorsMarquee);
});
</script>

<style scoped>
/* Carrossel de patrocinadores — mecânica de marquee (não expressável só com utilities) */
.sponsors-viewport {
  width: 100%;
  overflow: hidden;
}
.sponsors-track {
  display: flex;
  align-items: center;
  justify-content: center; /* centraliza quando os logos cabem */
  gap: 24px;
}
.sponsors-group {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-shrink: 0;
}
.sponsors-track--animated {
  justify-content: flex-start;
  width: max-content;
  animation: sponsors-scroll linear infinite;
}
.sponsors-track--animated:hover {
  animation-play-state: paused;
}
@keyframes sponsors-scroll {
  from { transform: translateX(0); }
  to { transform: translateX(calc(-1 * var(--marquee-shift, 0px))); }
}
.sponsors-item {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 80px;
  min-width: 150px;
  padding: 12px 24px;
  background: #fff;
  border: 1px solid rgb(226 232 240);
  border-radius: 0.75rem;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.sponsors-item:hover {
  border-color: rgb(203 213 225);
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.06);
}
.sponsors-logo {
  max-height: 52px;
  max-width: 150px;
  object-fit: contain;
}
.sponsors-name {
  font-family: var(--font-display), sans-serif;
  font-size: 1.1rem;
  text-transform: uppercase;
  color: #334155;
}
@media (prefers-reduced-motion: reduce) {
  .sponsors-viewport { overflow-x: auto; }
  .sponsors-track--animated { animation: none; width: auto; justify-content: flex-start; }
}
</style>

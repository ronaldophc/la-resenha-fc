<template>
  <main class="bg-background text-foreground">
    <div class="mx-auto max-w-7xl px-6 py-14">
      <!-- Cabeçalho -->
      <header class="mb-8">
        <p class="mb-3 text-base font-bold uppercase tracking-widest text-brand-primary md:text-lg">Nosso time</p>
        <h1 class="font-display text-5xl uppercase italic leading-none md:text-7xl">Elenco</h1>
        <div class="mt-4 h-1 w-16 bg-brand-accent"></div>
        <p class="mt-5 max-w-2xl text-sm leading-relaxed text-slate-600">
          Os guerreiros que vestem o manto do {{ settings.clubName }} e dominam a quadra — talento e raça em cada jogo.
        </p>
      </header>

      <!-- Filtros por posição -->
      <div class="mb-10 flex flex-wrap gap-2">
        <button
          v-for="filter in filterOptions"
          :key="filter.value"
          class="cursor-pointer appearance-none rounded-md border-0 px-5 py-2 text-xs font-bold uppercase tracking-widest transition-colors"
          :class="selectedFilter === filter.value
            ? 'bg-brand-primary text-white'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          @click="selectedFilter = filter.value"
        >
          {{ filter.label }}
        </button>
      </div>

      <!-- Grid de jogadores -->
      <div v-if="filteredPlayers.length > 0" class="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div
          v-for="player in filteredPlayers"
          :key="player.id || player.number"
          class="group relative overflow-hidden rounded-lg bg-slate-800"
        >
          <img
            v-if="player.photoUrl"
            :src="player.photoUrl"
            :alt="`Foto do jogador ${player.name}`"
            loading="lazy"
            class="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div v-else class="grid aspect-[3/4] w-full place-items-center">
            <span class="font-display text-5xl uppercase text-slate-600">{{ initials(player.name) }}</span>
          </div>

          <!-- Número da camisa em dourado -->
          <span
            v-if="player.number !== null && player.number !== undefined"
            class="pointer-events-none absolute right-3 top-1 font-display text-6xl leading-none text-brand-accent/90 drop-shadow-lg"
          >
            {{ player.number }}
          </span>

          <!-- Gradiente permanente + nome/posição -->
          <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/25 to-transparent"></div>
          <div class="absolute inset-x-0 bottom-0 p-4">
            <p class="text-[11px] font-bold uppercase tracking-widest text-brand-accent">{{ translatePosition(player.position) }}</p>
            <p class="font-display text-xl uppercase leading-tight text-white">{{ player.name }}</p>
          </div>
        </div>
      </div>

      <!-- Vazio -->
      <div v-else class="rounded-2xl border border-slate-100 bg-slate-50 p-16 text-center">
        <p class="font-display text-2xl uppercase text-slate-800">
          {{ playersList.length === 0 ? 'Nenhum craque cadastrado' : 'Nenhum craque encontrado' }}
        </p>
        <p class="mx-auto mt-2 max-w-md text-sm text-slate-500">
          {{ playersList.length === 0
            ? 'O time está se preparando! Em breve os jogadores serão anunciados aqui.'
            : 'Nenhum jogador com o filtro selecionado.' }}
        </p>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useHead, useApi } from '#imports';
import { useSiteSettings } from '~/composables/useSiteSettings';

useHead({
  title: 'Elenco - La Resenha FC',
  meta: [
    { name: 'description', content: 'Conheça os jogadores e craques do time — os guerreiros que dominam a quadra.' }
  ]
});

const { request } = useApi();
const { settings, load: loadSettings } = useSiteSettings();

interface Player {
  id?: number;
  name: string;
  number: number;
  position: 'GOALKEEPER' | 'DEFENDER' | 'MIDFIELDER' | 'FORWARD' | string;
  photoUrl?: string | null;
}

const filterOptions = [
  { label: 'Todos', value: 'ALL' },
  { label: 'Goleiros', value: 'GOALKEEPER' },
  { label: 'Fixos', value: 'DEFENDER' },
  { label: 'Alas', value: 'MIDFIELDER' },
  { label: 'Pivôs', value: 'FORWARD' }
];

const selectedFilter = ref('ALL');
const playersList = ref<Player[]>([]);

const filteredPlayers = computed(() =>
  selectedFilter.value === 'ALL'
    ? playersList.value
    : playersList.value.filter((p) => p.position === selectedFilter.value)
);

const translatePosition = (position: string) => {
  switch (position) {
    case 'GOALKEEPER': return 'Goleiro';
    case 'DEFENDER': return 'Fixo';
    case 'MIDFIELDER': return 'Ala';
    case 'FORWARD': return 'Pivô';
    default: return position;
  }
};

const initials = (name?: string) => {
  if (!name) return '?';
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
};

const loadApiData = async () => {
  try {
    const response = await request<any>('/players');
    const apiPlayers = Array.isArray(response) ? response : (response?.data || []);
    playersList.value = apiPlayers
      .map((p: any) => ({ id: p.id, name: p.name, number: p.number, position: p.position, photoUrl: p.photoUrl }))
      .sort((a: Player, b: Player) => a.number - b.number);
  } catch (error) {
    console.warn('API /players indisponível.');
    playersList.value = [];
  }
};

onMounted(async () => {
  loadSettings();
  await loadApiData();
});
</script>

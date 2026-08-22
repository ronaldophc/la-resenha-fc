<template>
  <main class="bg-background text-foreground">
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <!-- Cabeçalho -->
      <header class="mb-8">
        <p class="mb-3 text-base font-bold uppercase tracking-widest text-brand-primary md:text-lg">Competições</p>
        <h1 class="font-display text-5xl uppercase italic leading-none md:text-7xl">Campeonatos</h1>
        <div class="mt-4 h-1 w-16 bg-brand-accent"></div>

        <!-- Seletor de competição (busca sob demanda ao trocar) -->
        <div class="relative mt-6 inline-block">
          <select
            v-model="selectedKey"
            :disabled="championships.length === 0 && !hasFriendlies"
            class="cursor-pointer appearance-none rounded-md border border-slate-300 bg-white py-2.5 pl-4 pr-10 text-sm font-semibold uppercase tracking-wider text-slate-700 transition-colors focus:border-brand-primary focus:outline-none"
          >
            <option v-for="champ in championships" :key="champ.id" :value="String(champ.id)">{{ champ.name }}</option>
            <option value="friendly">Amistosos</option>
          </select>
          <span class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">▾</span>
        </div>
      </header>

      <!-- Chaveamento (somente leitura) -->
      <section v-if="isKnockout && bracket.ties.length" class="mb-10">
        <h2 class="mb-6 font-display text-3xl uppercase tracking-tight md:text-4xl">Chaveamento</h2>
        <div class="overflow-hidden rounded-2xl bg-brand-dark p-6">
          <BracketBoard :bracket="bracket" />
        </div>
      </section>

      <!-- Classificação + Confrontos lado a lado no desktop -->
      <div class="grid gap-8 lg:grid-cols-12">
        <!-- Classificação (coluna larga) -->
        <section class="min-w-0 lg:col-span-7">
        <h2 class="mb-4 font-display text-3xl uppercase tracking-tight md:text-4xl">Classificação</h2>

        <div v-if="standings.length > 0" class="space-y-6">
          <div v-for="g in standingsGroups" :key="g.group || 'unico'">
            <h3 v-if="g.group" class="mb-3 font-display text-xl uppercase tracking-tight text-brand-primary">Grupo {{ g.group }}</h3>
            <div class="overflow-x-auto rounded-xl border border-slate-100 shadow-sm">
              <table class="w-full border-collapse text-sm sm:min-w-[560px]">
                <thead>
                  <tr class="bg-brand-dark text-white">
                    <th class="px-3 py-3 text-center text-xs font-bold uppercase tracking-widest">#</th>
                    <th class="px-3 py-3 text-left text-xs font-bold uppercase tracking-widest">Time</th>
                    <th class="px-3 py-3 text-center text-xs font-bold uppercase tracking-widest" title="Pontos">PTS</th>
                    <th class="px-3 py-3 text-center text-xs font-bold uppercase tracking-widest" title="Jogos">J</th>
                    <th class="hidden px-3 py-3 text-center text-xs font-bold uppercase tracking-widest sm:table-cell" title="Vitórias">V</th>
                    <th class="hidden px-3 py-3 text-center text-xs font-bold uppercase tracking-widest sm:table-cell" title="Empates">E</th>
                    <th class="hidden px-3 py-3 text-center text-xs font-bold uppercase tracking-widest sm:table-cell" title="Derrotas">D</th>
                    <th class="px-3 py-3 text-center text-xs font-bold uppercase tracking-widest" title="Saldo de gols">SG</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="row in g.rows"
                    :key="row.id"
                    class="border-t border-slate-100"
                    :class="row.isOwnClub ? 'bg-brand-primary/5' : 'odd:bg-slate-50/60'"
                  >
                    <td class="px-3 py-2.5 text-center font-bold text-slate-500">{{ row.position }}</td>
                    <td class="px-3 py-2.5">
                      <div class="flex min-w-0 items-center gap-2">
                        <span class="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
                          <img v-if="row.logoUrl" :src="imgLogo(row.logoUrl, 48)" :alt="row.teamName" class="size-6 object-contain" />
                          <span v-else class="text-[9px] font-bold text-slate-400">{{ initials(row.teamName) }}</span>
                        </span>
                        <span class="truncate" :class="row.isOwnClub ? 'font-bold text-brand-primary' : 'font-semibold text-slate-800'">{{ row.teamName }}</span>
                      </div>
                    </td>
                    <td class="px-3 py-2.5 text-center font-bold" :class="row.isOwnClub ? 'text-brand-primary' : 'text-slate-800'">{{ row.points }}</td>
                    <td class="px-3 py-2.5 text-center text-slate-600">{{ row.played }}</td>
                    <td class="hidden px-3 py-2.5 text-center text-slate-600 sm:table-cell">{{ row.won }}</td>
                    <td class="hidden px-3 py-2.5 text-center text-slate-600 sm:table-cell">{{ row.drawn }}</td>
                    <td class="hidden px-3 py-2.5 text-center text-slate-600 sm:table-cell">{{ row.lost }}</td>
                    <td class="px-3 py-2.5 text-center font-semibold" :class="sgClass(row.goalsFor - row.goalsAgainst)">
                      {{ (row.goalsFor - row.goalsAgainst) > 0 ? '+' : '' }}{{ row.goalsFor - row.goalsAgainst }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div v-else class="rounded-2xl border border-slate-100 bg-slate-50 p-8 text-center">
          <p class="text-sm text-slate-500">
            {{ isFriendly ? 'Amistosos não possuem classificação.' : 'Nenhuma classificação disponível para esta competição.' }}
          </p>
        </div>
      </section>

        <!-- Confrontos (coluna estreita, cards empilhados) -->
        <section class="min-w-0 lg:col-span-5">
        <div class="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 class="font-display text-3xl uppercase tracking-tight md:text-4xl">Confrontos</h2>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="f in matchFilters"
              :key="f.value"
              class="cursor-pointer appearance-none rounded-md border-0 px-4 py-2 text-xs font-bold uppercase tracking-widest transition-colors"
              :class="selectedFilter === f.value ? 'bg-brand-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              @click="selectedFilter = f.value"
            >
              {{ f.label }}
            </button>
          </div>
        </div>

        <div v-if="matches.length > 0" class="grid gap-4">
          <div v-for="match in matches" :key="match.id" class="rounded-xl border border-slate-100 p-4 shadow-sm">
            <div class="mb-3 flex items-center justify-between gap-2 text-[11px] uppercase tracking-widest text-slate-400 sm:text-xs">
              <span class="min-w-0 truncate">
                {{ match.championship || 'Amistoso' }}<span v-if="match.phase"> · {{ match.phase }}</span>
              </span>
              <span class="shrink-0">{{ formatMatchDate(match.date) }}</span>
            </div>

            <div class="flex items-center justify-between gap-2 sm:gap-3">
              <div class="flex min-w-0 flex-1 items-center gap-2">
                <span class="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
                  <img v-if="match.homeLogo" :src="imgLogo(match.homeLogo, 56)" :alt="match.homeName" class="size-7 object-contain" />
                  <span v-else class="text-[10px] font-bold text-slate-400">{{ initials(match.homeName) }}</span>
                </span>
                <span class="truncate font-display text-base uppercase leading-tight sm:text-lg">{{ match.homeName }}</span>
              </div>

              <div class="shrink-0 text-center">
                <template v-if="!match.scheduled">
                  <div class="font-display text-2xl leading-none" :class="scoreColor(match.result)">{{ match.homeScore }}–{{ match.awayScore }}</div>
                  <div v-if="match.homePenalties !== null && match.awayPenalties !== null" class="mt-1 text-[10px] uppercase tracking-widest text-slate-400">
                    pên {{ match.homePenalties }}–{{ match.awayPenalties }}
                  </div>
                </template>
                <span v-else class="font-display text-lg italic text-slate-300">VS</span>
              </div>

              <div class="flex min-w-0 flex-1 items-center justify-end gap-2 text-right">
                <span class="truncate font-display text-base uppercase leading-tight sm:text-lg">{{ match.awayName }}</span>
                <span class="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
                  <img v-if="match.opponentLogo" :src="imgLogo(match.opponentLogo, 56)" :alt="match.awayName" class="size-7 object-contain" />
                  <span v-else class="text-[10px] font-bold text-slate-400">{{ initials(match.awayName) }}</span>
                </span>
              </div>
            </div>

            <div class="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs uppercase tracking-widest text-slate-400">
              <span class="min-w-0 truncate">📍 {{ match.location }}</span>
              <span v-if="!match.scheduled" class="shrink-0 px-2 py-0.5 text-[10px] font-bold text-white" :class="resultBadgeClass(match.result)">
                {{ getResultLabel(match.result) }}
              </span>
              <span v-else class="shrink-0 bg-brand-accent px-2 py-0.5 text-[10px] font-bold text-brand-dark">Agendado</span>
            </div>
          </div>
        </div>

        <div v-else class="rounded-2xl border border-slate-100 bg-slate-50 p-8 text-center">
          <p class="text-sm text-slate-500">Nenhuma partida encontrada para este filtro.</p>
        </div>
        </section>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useHead, useApi } from '#imports';
import BracketBoard from '~/components/ui/BracketBoard.vue';
import { useSiteSettings } from '~/composables/useSiteSettings';
import { imgLogo } from '~/utils/cloudinary';

useHead({
  title: 'Campeonatos',
  meta: [
    { name: 'description', content: 'Acompanhe as partidas, o calendário e a tabela de classificação nas competições locais.' }
  ]
});

interface Match {
  id: number;
  date: string;
  location: string;
  homeName: string;
  awayName: string;
  homeScore: number | null;
  awayScore: number | null;
  homePenalties: number | null;
  awayPenalties: number | null;
  phase: string | null;
  championship: string | null;
  opponentLogo?: string | null;
  homeLogo?: string | null;
  scheduled: boolean;
  result: 'won' | 'lost' | 'drawn' | null;
}

interface Standing {
  id: number;
  championship: string;
  group: string | null;
  position: number;
  teamName: string;
  logoUrl?: string | null;
  isOwnClub: boolean;
  points: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
}

const matchFilters = [
  { label: 'Todos', value: 'all' as const },
  { label: 'Últimos', value: 'completed' as const },
  { label: 'Próximos', value: 'upcoming' as const },
];

const selectedFilter = ref<'all' | 'completed' | 'upcoming'>('all');
const selectedKey = ref<string>('');

const championships = ref<{ id: number; name: string; createdAt: string; format: string }[]>([]);
const hasFriendlies = true;

const matches = ref<Match[]>([]);
const standings = ref<Standing[]>([]);
const bracket = ref<{ maxRound: number; ties: any[] }>({ maxRound: 0, ties: [] });

const selectedFormat = computed(() => championships.value.find((c) => String(c.id) === selectedKey.value)?.format || null);
const isKnockout = computed(() => selectedFormat.value === 'MATA_MATA' || selectedFormat.value === 'GRUPOS_MATA_MATA');
const isFriendly = computed(() => selectedKey.value === 'friendly');

const { request } = useApi();
const { settings, load: loadSettings } = useSiteSettings();

const formatMatchDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    const weekday = date.toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0].toUpperCase();
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleDateString('pt-BR', { month: 'short' }).substring(0, 3).toUpperCase();
    const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return `${weekday}, ${day} ${month} - ${time}`;
  } catch {
    return '';
  }
};

const getResultLabel = (result: 'won' | 'lost' | 'drawn' | null) => {
  if (result === 'won') return 'Vitória';
  if (result === 'lost') return 'Derrota';
  if (result === 'drawn') return 'Empate';
  return '';
};

const scoreColor = (result: 'won' | 'lost' | 'drawn' | null) =>
  result === 'won' ? 'text-emerald-600' : result === 'lost' ? 'text-brand-primary' : 'text-slate-700';

const resultBadgeClass = (result: 'won' | 'lost' | 'drawn' | null) =>
  result === 'won' ? 'bg-emerald-600' : result === 'lost' ? 'bg-brand-primary' : 'bg-slate-400';

const sgClass = (diff: number) => (diff > 0 ? 'text-emerald-600' : diff < 0 ? 'text-brand-primary' : 'text-slate-400');

const initials = (name?: string) => {
  if (!name) return '?';
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
};

const mapMatch = (m: any): Match => {
  const homeName: string = m.homeTeam?.name || settings.value.clubName;
  const awayName: string = m.awayTeam?.name || m.opponent || 'Adversário';
  const scheduled = m.homeScore === null || m.homeScore === undefined;
  let result: 'won' | 'lost' | 'drawn' | null = null;
  if (!scheduled) {
    const weAreHome = m.awayTeam?.isOwnClub ? false : true;
    const ourScore = weAreHome ? m.homeScore : m.awayScore;
    const theirScore = weAreHome ? m.awayScore : m.homeScore;
    result = ourScore > theirScore ? 'won' : ourScore < theirScore ? 'lost' : 'drawn';
  }
  return {
    id: m.id,
    date: m.date,
    location: m.location,
    homeName,
    awayName,
    homeScore: m.homeScore ?? null,
    awayScore: m.awayScore ?? null,
    homePenalties: m.homePenalties ?? null,
    awayPenalties: m.awayPenalties ?? null,
    phase: m.phase || null,
    championship: m.championship?.name || m.championship || null,
    homeLogo: m.homeTeam?.logoUrl || null,
    opponentLogo: m.awayTeam?.logoUrl || null,
    scheduled,
    result,
  };
};

const mapStanding = (s: any): Standing => ({
  id: s.id,
  championship: s.championship?.name || s.championship || '',
  group: s.group ?? null,
  position: s.position,
  teamName: s.team?.name || 'Time',
  logoUrl: s.team?.logoUrl || null,
  isOwnClub: s.team?.isOwnClub === true,
  points: s.points,
  played: s.played,
  won: s.won,
  drawn: s.drawn,
  lost: s.lost,
  goalsFor: s.goalsFor ?? 0,
  goalsAgainst: s.goalsAgainst ?? 0,
});

const standingsGroups = computed(() => {
  const map = new Map<string, Standing[]>();
  for (const row of standings.value) {
    const key = row.group || '';
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(row);
  }
  return Array.from(map.entries()).map(([group, rows]) => ({ group, rows }));
});

const unwrap = (res: any): any[] => (Array.isArray(res) ? res : res?.data || []);

const loadChampionships = async () => {
  try {
    const res = await request<any>('/championships');
    championships.value = unwrap(res)
      .map((c: any) => ({ id: c.id, name: c.name, createdAt: c.createdAt || '', format: c.format || 'PONTOS_CORRIDOS' }))
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  } catch {
    console.warn('API /championships indisponível.');
    championships.value = [];
  }
  selectedKey.value = championships.value.length > 0 ? String(championships.value[0].id) : 'friendly';
};

const loadSelection = async () => {
  const key = selectedKey.value;
  if (!key) {
    matches.value = [];
    standings.value = [];
    return;
  }
  const statusQuery =
    selectedFilter.value === 'completed' ? '&status=completed'
    : selectedFilter.value === 'upcoming' ? '&status=upcoming'
    : '';

  try {
    const scope = key === 'friendly' ? 'friendly=true' : `championshipId=${key}`;
    const res = await request<any>(`/matches?ownClub=true&${scope}${statusQuery}`);
    matches.value = unwrap(res).map(mapMatch);
  } catch {
    console.warn('API /matches indisponível.');
    matches.value = [];
  }

  if (key === 'friendly') {
    standings.value = [];
  } else {
    try {
      const res = await request<any>(`/standings?championshipId=${key}`);
      standings.value = unwrap(res).map(mapStanding).sort((a, b) => a.position - b.position);
    } catch {
      console.warn('API /standings indisponível.');
      standings.value = [];
    }
  }

  if (isKnockout.value) {
    try {
      const res = await request<any>(`/ties?championshipId=${key}`);
      bracket.value = res?.data || res || { maxRound: 0, ties: [] };
    } catch {
      bracket.value = { maxRound: 0, ties: [] };
    }
  } else {
    bracket.value = { maxRound: 0, ties: [] };
  }
};

watch([selectedKey, selectedFilter], () => {
  loadSelection();
});

onMounted(async () => {
  loadSettings();
  await loadChampionships();
});
</script>

<template>
  <div class="admin-settings">
    <div class="page-header">
      <div>
        <h1>Configurações Gerais</h1>
        <p class="page-subtitle">Informações do time exibidas no site: nome, logo, localização e links.</p>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <span class="loading-spinner">⚽</span>
      <p>Carregando configurações...</p>
    </div>

    <VCard v-else class="settings-form-card" variant="featured">
      <form @submit.prevent="handleSubmit" class="settings-form">
        <h3 class="form-section-title">Identidade do Time</h3>

        <!-- Sem clube marcado o site público não lista partidas nem destaca a
             linha da classificação: é o aviso mais importante desta tela. -->
        <div v-if="!form.ownClubTeamId" class="own-club-warning">
          <span class="own-club-warning__icon">⚠️</span>
          <div>
            <strong>Nenhum time está definido como o clube do site.</strong>
            <p>
              Enquanto isso não for definido, o site público <strong>não exibe as partidas</strong>
              e não destaca o time na tabela de classificação. Selecione o time abaixo.
            </p>
          </div>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label for="ownClubTeamId">Time do Clube *</label>
            <select
              v-model="form.ownClubTeamId"
              id="ownClubTeamId"
              class="form-input"
              @change="onOwnClubChange"
            >
              <option :value="null">— Selecione o time —</option>
              <option v-for="team in teams" :key="team.id" :value="team.id">
                {{ team.name }}
              </option>
            </select>
            <p class="form-help">
              Qual time cadastrado representa este clube. É por ele que o site filtra as
              partidas e destaca a linha da classificação.
              <template v-if="teams.length === 0">
                Nenhum time cadastrado ainda — cadastre em <strong>Times</strong> primeiro.
              </template>
            </p>
          </div>

          <div class="form-group">
            <label for="clubName">Nome do Time *</label>
            <input
              v-model="form.clubName"
              type="text"
              id="clubName"
              required
              maxlength="80"
              placeholder="Ex: Nome do clube"
              class="form-input"
            />
            <p class="form-help">
              Usado no site inteiro. Ao salvar, este nome é <strong>aplicado ao time
              selecionado acima</strong> (eles ficam sempre em sincronia).
            </p>
          </div>

          <div class="form-group">
            <label>Logo do Time</label>
            <ImageUpload v-model="form.logoUrl" label="Logo do time" />
          </div>

          <div class="form-group">
            <label>Banner da Home</label>
            <ImageUpload v-model="form.bannerUrl" label="Banner da home" />
            <p class="form-help">Imagem grande exibida no topo da página inicial (ideal: horizontal, ex. 1600x600).</p>
          </div>

        </div>

        <h3 class="form-section-title">Seção de Redes Sociais (Home)</h3>
        <p class="form-help" style="margin-bottom: 12px;">
          A seção só aparece na home se pelo menos um link de rede social estiver preenchido.
        </p>
        <div class="form-grid">
          <div class="form-group">
            <label for="socialTitle">Título da Seção</label>
            <input
              v-model="form.socialTitle"
              type="text"
              id="socialTitle"
              maxlength="120"
              placeholder="Ex: FAÇA PARTE DA NOSSA QUADRA"
              class="form-input"
            />
          </div>
          <div class="form-group">
            <label for="socialSubtitle">Subtítulo da Seção</label>
            <input
              v-model="form.socialSubtitle"
              type="text"
              id="socialSubtitle"
              maxlength="300"
              placeholder="Ex: Siga nossas redes para acompanhar os jogos e bastidores."
              class="form-input"
            />
          </div>
          <div class="form-group">
            <label for="instagramUrl">Instagram</label>
            <input v-model="form.instagramUrl" type="url" id="instagramUrl" placeholder="https://instagram.com/seutime" class="form-input" />
          </div>
          <div class="form-group">
            <label for="whatsappNumber">WhatsApp (somente números)</label>
            <input v-model="form.whatsappNumber" type="tel" id="whatsappNumber" placeholder="5541999999999" class="form-input" />
            <p class="form-help">Com DDI e DDD, sem espaços ou símbolos. O link do WhatsApp é gerado automaticamente.</p>
          </div>
          <div class="form-group">
            <label for="youtubeUrl">YouTube</label>
            <input v-model="form.youtubeUrl" type="url" id="youtubeUrl" placeholder="https://youtube.com/@seutime" class="form-input" />
          </div>
          <div class="form-group">
            <label for="facebookUrl">Facebook</label>
            <input v-model="form.facebookUrl" type="url" id="facebookUrl" placeholder="https://facebook.com/seutime" class="form-input" />
          </div>
        </div>

        <div class="form-actions">
          <VButton type="submit" variant="primary" :disabled="submitting">
            {{ submitting ? 'Salvando...' : 'Salvar Configurações' }}
          </VButton>
        </div>
      </form>
    </VCard>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useHead, definePageMeta } from '#imports';
import { useApi } from '~/composables/useApi';
import { useFeedback } from '~/composables/useFeedback';
import { useSiteSettings } from '~/composables/useSiteSettings';
import VCard from '~/components/ui/VCard.vue';
import VButton from '~/components/ui/VButton.vue';
import ImageUpload from '~/components/ui/ImageUpload.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'auth'
});

useHead({
  title: 'Configurações Gerais',
});

const { request } = useApi();
const { load: reloadSiteSettings } = useSiteSettings();

const loading = ref(true);
const submitting = ref(false);

const teams = ref<Array<{ id: number; name: string }>>([]);

const form = ref<{ ownClubTeamId: number | null; [k: string]: any }>({
  ownClubTeamId: null,
  clubName: '',
  logoUrl: '',
  bannerUrl: '',
  socialTitle: '',
  socialSubtitle: '',
  instagramUrl: '',
  whatsappNumber: '',
  youtubeUrl: '',
  facebookUrl: ''
});

const { showFeedback, getErrorMessage } = useFeedback();

const loadSettings = async () => {
  loading.value = true;
  try {
    const [res, teamsRes] = await Promise.all([
      request<any>('/settings'),
      request<any>('/teams').catch(() => []),
    ]);
    const data = res?.data || res;
    teams.value = Array.isArray(teamsRes) ? teamsRes : (teamsRes?.data || []);
    form.value = {
      ownClubTeamId: data.ownClubTeamId ?? null,
      clubName: data.clubName || '',
      logoUrl: data.logoUrl || '',
      bannerUrl: data.bannerUrl || '',
      socialTitle: data.socialTitle || '',
      socialSubtitle: data.socialSubtitle || '',
      instagramUrl: data.instagramUrl || '',
      whatsappNumber: data.whatsappNumber || '',
      youtubeUrl: data.youtubeUrl || '',
      facebookUrl: data.facebookUrl || ''
    };
  } catch (error) {
    console.error('Erro ao carregar configurações:', error);
    showFeedback('error', 'Não foi possível carregar as configurações.');
  } finally {
    loading.value = false;
  }
};

/**
 * Ao escolher o time, se o nome do clube ainda estiver vazio, adota o nome do
 * time. Evita a surpresa de salvar e ver o time renomeado para um nome
 * genérico (o clubName é aplicado ao time no save).
 */
const onOwnClubChange = () => {
  if (form.value.clubName?.trim()) return;
  const team = teams.value.find(t => t.id === form.value.ownClubTeamId);
  if (team) form.value.clubName = team.name;
};

const handleSubmit = async () => {
  submitting.value = true;

  try {
    await request('/settings', {
      method: 'PATCH',
      body: { ...form.value }
    });
    showFeedback('success', 'Configurações salvas com sucesso!');
    // Atualiza header/footer sem precisar recarregar a página
    await reloadSiteSettings(true);
  } catch (error: any) {
    console.error('Erro ao salvar configurações:', error);
    showFeedback('error', getErrorMessage(error, 'Erro ao salvar as configurações.'));
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  loadSettings();
});
</script>

<style scoped>
.admin-settings {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-header {
  border-bottom: 4px solid var(--color-asphalt);
  padding-bottom: 16px;
}

.page-header h1 {
  font-family: 'Oswald', sans-serif;
  font-size: 2.5rem;
  text-transform: uppercase;
  color: var(--color-goal-white);
  margin: 0;
}

.page-subtitle {
  font-size: 1.1rem;
  color: #a3a3a3;
  margin: 4px 0 0 0;
}

.own-club-warning {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  border: 3px solid #ffb300;
  background-color: rgba(255, 179, 0, 0.12);
  border-radius: 8px;
  padding: 14px 16px;
  margin-bottom: 20px;
}

.own-club-warning__icon {
  font-size: 1.4rem;
  line-height: 1;
}

.own-club-warning strong {
  color: #ffb300;
}

.own-club-warning p {
  margin: 4px 0 0 0;
  color: #e0e0e0;
  font-size: 0.95rem;
  line-height: 1.45;
}

.settings-form-card {
  border: 4px solid var(--color-primary) !important;
  box-shadow: 6px 6px 0px var(--color-asphalt) !important;
}

.form-section-title {
  font-family: 'Oswald', sans-serif;
  text-transform: uppercase;
  font-size: 1.25rem;
  color: var(--color-primary);
  margin: 24px 0 12px 0;
  border-bottom: 2px dashed var(--color-outline-variant);
  padding-bottom: 6px;
}

.form-section-title:first-child {
  margin-top: 0;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

@media (min-width: 768px) {
  .form-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-family: 'Barlow Condensed', sans-serif;
  font-weight: 700;
  font-size: 1.1rem;
  text-transform: uppercase;
  color: var(--color-goal-white);
}

.form-input {
  background-color: var(--color-surface-container-low);
  color: var(--color-goal-white);
  border: 2px solid var(--color-outline-variant);
  padding: 10px 12px;
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 1.1rem;
  font-weight: 600;
  border-radius: var(--radius-sm);
  box-shadow: 2px 2px 0px var(--color-asphalt);
}

.form-input:focus {
  border-color: var(--color-primary);
  outline: none;
  box-shadow: 2px 2px 0px var(--color-primary);
}

.form-help {
  font-size: 0.95rem;
  color: #a3a3a3;
  margin: 4px 0 0 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  border-top: 2px solid rgba(255, 255, 255, 0.05);
  padding-top: 16px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px;
  text-align: center;
  color: #a3a3a3;
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 1.25rem;
  background-color: var(--color-surface-container);
  border: var(--border-width-regular) solid var(--color-asphalt);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-hard-md);
}

.loading-spinner {
  font-size: 3rem;
  animation: spin 1.5s linear infinite;
  display: inline-block;
  margin-bottom: 12px;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>

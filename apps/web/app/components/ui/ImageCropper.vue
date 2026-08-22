<template>
  <VModal :model-value="true" :title="title" @update:model-value="$emit('cancel')">
    <div class="cropper">
      <p class="cropper__hint">
        Arraste para posicionar e use o zoom. A área visível é exatamente o que vai aparecer no site.
      </p>

      <!-- Moldura: o que está visível aqui é o recorte final -->
      <div
        ref="frameEl"
        class="cropper__frame"
        :style="{ width: frameW + 'px', height: frameH + 'px' }"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @wheel.prevent="onWheel"
      >
        <img
          v-if="objectUrl"
          ref="imgEl"
          :src="objectUrl"
          alt=""
          class="cropper__img"
          :style="imgStyle"
          draggable="false"
          @load="onImageLoad"
          @error="loadError = true"
        />
        <div class="cropper__grid" aria-hidden="true"></div>
      </div>

      <p v-if="loadError" class="cropper__error">Não foi possível abrir esta imagem.</p>

      <div class="cropper__zoom">
        <span class="material-symbols-outlined">zoom_out</span>
        <input
          v-model.number="zoom"
          type="range"
          min="1"
          max="4"
          step="0.01"
          class="cropper__range"
          aria-label="Zoom"
          @input="clampOffsets"
        />
        <span class="material-symbols-outlined">zoom_in</span>
      </div>

      <div class="cropper__actions">
        <VButton type="button" variant="default" @click="$emit('cancel')">Cancelar</VButton>
        <VButton type="button" variant="default" @click="reset">Centralizar</VButton>
        <VButton type="button" variant="primary" :disabled="!ready" @click="confirm">
          Usar este recorte
        </VButton>
      </div>
    </div>
  </VModal>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import VModal from '~/components/ui/VModal.vue';
import VButton from '~/components/ui/VButton.vue';

const props = withDefaults(
  defineProps<{
    /** Arquivo escolhido pelo usuário (ainda não enviado). */
    file: File;
    /** Proporção do recorte, largura/altura. 3/4 = retrato dos cards de jogador. */
    aspect: number;
    title?: string;
    /** Altura máxima da imagem exportada, em px. */
    maxOutput?: number;
  }>(),
  { title: 'Ajustar recorte da foto', maxOutput: 1200 },
);

const emit = defineEmits<{
  (e: 'cropped', blob: Blob): void;
  (e: 'cancel'): void;
}>();

// --- moldura: altura fixa, largura derivada da proporção ---
const FRAME_H = 380;
const frameH = FRAME_H;
const frameW = Math.round(FRAME_H * props.aspect);

const objectUrl = ref<string>(URL.createObjectURL(props.file));
const imgEl = ref<HTMLImageElement | null>(null);
const frameEl = ref<HTMLElement | null>(null);

const natural = ref({ w: 0, h: 0 });
const zoom = ref(1);
const offset = ref({ x: 0, y: 0 });
const loadError = ref(false);
const ready = computed(() => natural.value.w > 0 && !loadError.value);

/** Escala mínima para a imagem cobrir a moldura inteira (sem sobrar vazio). */
const coverScale = computed(() => {
  if (!natural.value.w || !natural.value.h) return 1;
  return Math.max(frameW / natural.value.w, frameH / natural.value.h);
});
const scale = computed(() => coverScale.value * zoom.value);
const displayed = computed(() => ({
  w: natural.value.w * scale.value,
  h: natural.value.h * scale.value,
}));

const imgStyle = computed(() => ({
  width: `${displayed.value.w}px`,
  height: `${displayed.value.h}px`,
  transform: `translate(${offset.value.x}px, ${offset.value.y}px)`,
}));

/** Mantém a imagem sempre cobrindo a moldura: sem faixas vazias nas bordas. */
const clampOffsets = () => {
  const minX = frameW - displayed.value.w;
  const minY = frameH - displayed.value.h;
  offset.value = {
    x: Math.min(0, Math.max(minX, offset.value.x)),
    y: Math.min(0, Math.max(minY, offset.value.y)),
  };
};

const reset = () => {
  zoom.value = 1;
  offset.value = {
    x: (frameW - displayed.value.w) / 2,
    y: (frameH - displayed.value.h) / 2,
  };
  clampOffsets();
};

const onImageLoad = () => {
  const el = imgEl.value;
  if (!el) return;
  natural.value = { w: el.naturalWidth, h: el.naturalHeight };
  reset();
};

// --- arrastar ---
let dragging = false;
let start = { x: 0, y: 0, ox: 0, oy: 0 };

const onPointerDown = (e: PointerEvent) => {
  if (!ready.value) return;
  dragging = true;
  start = { x: e.clientX, y: e.clientY, ox: offset.value.x, oy: offset.value.y };
  (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
};

const onPointerMove = (e: PointerEvent) => {
  if (!dragging) return;
  offset.value = {
    x: start.ox + (e.clientX - start.x),
    y: start.oy + (e.clientY - start.y),
  };
  clampOffsets();
};

const onPointerUp = () => {
  dragging = false;
};

/** Zoom pela roda do mouse, mantendo o centro da moldura ancorado. */
const onWheel = (e: WheelEvent) => {
  if (!ready.value) return;
  const before = scale.value;
  const next = Math.min(4, Math.max(1, zoom.value - e.deltaY * 0.0015));
  const after = coverScale.value * next;
  // ponto da imagem que está no centro da moldura antes do zoom
  const cx = (-offset.value.x + frameW / 2) / before;
  const cy = (-offset.value.y + frameH / 2) / before;
  zoom.value = next;
  offset.value = { x: frameW / 2 - cx * after, y: frameH / 2 - cy * after };
  clampOffsets();
};

/**
 * Recorta de verdade: mapeia a região visível da moldura para coordenadas da
 * imagem original e desenha só ela no canvas. Nada é enviado além do recorte.
 */
const confirm = () => {
  const el = imgEl.value;
  if (!el || !ready.value) return;

  const s = scale.value;
  const sx = -offset.value.x / s;
  const sy = -offset.value.y / s;
  const sw = frameW / s;
  const sh = frameH / s;

  // Não amplia além do que a origem tem: evita foto borrada.
  const outH = Math.min(props.maxOutput, Math.round(sh));
  const outW = Math.round(outH * props.aspect);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(el, sx, sy, sw, sh, 0, 0, outW, outH);

  // JPEG por compatibilidade: a entrega final é convertida por f_auto no Cloudinary.
  canvas.toBlob(
    (blob) => {
      if (blob) emit('cropped', blob);
    },
    'image/jpeg',
    0.9,
  );
};

onBeforeUnmount(() => {
  if (objectUrl.value) URL.revokeObjectURL(objectUrl.value);
});
</script>

<style scoped>
.cropper {
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: center;
}

.cropper__hint {
  margin: 0;
  font-size: 0.9rem;
  color: #a3a3a3;
  text-align: center;
  max-width: 420px;
}

.cropper__frame {
  position: relative;
  overflow: hidden;
  max-width: 100%;
  border: 3px solid var(--color-primary);
  border-radius: var(--radius-sm);
  background-color: #000;
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.cropper__frame:active {
  cursor: grabbing;
}

.cropper__img {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: top left;
  -webkit-user-drag: none;
  /* O preflight do Tailwind aplica `img { max-width: 100%; height: auto }`, o que
     limitava a imagem à largura da moldura e quebrava o enquadramento (aparecia
     metade da imagem e metade preto). As dimensões aqui vêm do cálculo do zoom. */
  max-width: none;
  max-height: none;
}

/* Guias de terços, só para ajudar a enquadrar */
.cropper__grid {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.25) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.25) 1px, transparent 1px);
  background-size: 33.333% 33.333%;
}

.cropper__zoom {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 320px;
  color: #a3a3a3;
}

.cropper__range {
  flex: 1;
  accent-color: var(--color-primary);
  cursor: pointer;
}

.cropper__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}

.cropper__error {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-error-red);
}
</style>

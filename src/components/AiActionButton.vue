<template>
  <div class="qz-ai-action-wrap">
    <button
      type="button"
      class="qz-ai-trigger-btn"
      :class="{ 'is-disabled-gray': !isAvailable || loading || disabled }"
      :disabled="!isAvailable || loading || disabled"
      @click="$emit('click')"
    >
      <ion-spinner v-if="loading" name="crescent" class="qz-ai-spinner"></ion-spinner>
      <ion-icon
        v-else
        :icon="buttonIcon"
        class="qz-ai-icon"
      ></ion-icon>
      <span>{{ loading ? loadingLabel : label }}</span>
      <span v-if="isAvailable && maxCredits > 0" class="qz-ai-cost-pill">
        {{ remainingCredits }} disp.
      </span>
    </button>

    <div
      class="qz-ai-status-hint"
      :class="{
        'is-offline': disabledReason === 'offline',
        'is-no-tokens': disabledReason === 'no_tokens' || disabledReason === 'expired',
      }"
    >
      <ion-icon :icon="hintIcon"></ion-icon>
      <span>{{ statusMessage }}</span>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue';
import { IonIcon, IonSpinner } from '@ionic/vue';
import {
  sparklesOutline,
  cloudOfflineOutline,
  alertCircleOutline,
} from 'ionicons/icons';
import { useAiAvailability } from '../services/aiService';

export default {
  name: 'AiActionButton',
  components: { IonIcon, IonSpinner },
  props: {
    label: { type: String, default: 'Generar con IA' },
    loadingLabel: { type: String, default: 'Generando con IA...' },
    loading: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    cost: { type: Number, default: 1 },
  },
  emits: ['click'],
  setup(props) {
    const {
      isAvailable,
      disabledReason,
      statusMessage,
      remainingCredits,
      maxCredits,
    } = useAiAvailability(props.cost);

    const buttonIcon = computed(() => {
      if (disabledReason.value === 'offline') return cloudOfflineOutline;
      if (
        disabledReason.value === 'no_tokens' ||
        disabledReason.value === 'expired' ||
        disabledReason.value === 'backend_outdated'
      ) {
        return alertCircleOutline;
      }
      return sparklesOutline;
    });

    const hintIcon = computed(() => {
      if (disabledReason.value === 'offline') return cloudOfflineOutline;
      if (
        disabledReason.value === 'no_tokens' ||
        disabledReason.value === 'expired' ||
        disabledReason.value === 'backend_outdated'
      ) {
        return alertCircleOutline;
      }
      return sparklesOutline;
    });

    return {
      isAvailable,
      disabledReason,
      statusMessage,
      remainingCredits,
      maxCredits,
      buttonIcon,
      hintIcon,
    };
  },
};
</script>

<style scoped>
.qz-ai-action-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.qz-ai-trigger-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 8px 16px;
  border-radius: 14px;
  border: none;
  background: linear-gradient(135deg, #6a5ae0, #8c7ef8);
  color: #ffffff;
  font-family: inherit;
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.28);
  transition: opacity 0.15s ease, transform 0.1s ease, background 0.15s ease;
}

.qz-ai-trigger-btn.is-disabled-gray,
.qz-ai-trigger-btn:disabled {
  background: #cbd5e1;
  color: #475569;
  box-shadow: none;
  cursor: not-allowed;
  opacity: 0.85;
}

.qz-ai-cost-pill {
  font-size: 0.72rem;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.qz-ai-status-hint {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--qz-color-text-muted, #6b6880);
}

.qz-ai-status-hint.is-offline {
  color: #64748b;
}

.qz-ai-status-hint.is-no-tokens {
  color: #b45309;
}

.qz-ai-spinner {
  width: 18px;
  height: 18px;
}

:global(body.dark) .qz-ai-trigger-btn.is-disabled-gray,
:global(body.dark) .qz-ai-trigger-btn:disabled,
:global(.dark) .qz-ai-trigger-btn.is-disabled-gray,
:global(.dark) .qz-ai-trigger-btn:disabled {
  background: #334155;
  color: #94a3b8;
}

:global(body.dark) .qz-ai-status-hint.is-no-tokens,
:global(.dark) .qz-ai-status-hint.is-no-tokens {
  color: #fbbf24;
}
</style>

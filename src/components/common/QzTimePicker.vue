<template>
  <div
    class="qz-time-picker-container"
    :class="{
      'qz-time-picker--disabled': disabled,
      'qz-time-picker--compact': compact,
    }"
  >
    <label v-if="label" class="qz-time-picker-label">{{ label }}</label>

    <!-- Caja de visualización clicable -->
    <div
      class="qz-time-picker-display"
      :class="{ 'has-value': !!modelValue }"
      role="button"
      tabindex="0"
      @click="openModal"
      @keydown.enter.prevent="openModal"
    >
      <ion-icon :icon="timeOutline" class="qz-time-picker-icon"></ion-icon>
      <span class="qz-time-picker-text">
        {{ formattedTime || placeholder }}
      </span>
      <button
        v-if="clearable && modelValue && !disabled"
        type="button"
        class="qz-time-picker-clear"
        title="Limpiar hora"
        @click.stop="clearTime"
      >
        <ion-icon :icon="closeCircleOutline"></ion-icon>
      </button>
      <ion-icon
        v-else
        :icon="chevronDownOutline"
        class="qz-time-picker-arrow"
      ></ion-icon>
    </div>

    <span v-if="hint" class="qz-time-picker-hint">{{ hint }}</span>

    <p v-if="errorMessage" class="qz-time-picker-error" role="alert">
      {{ errorMessage }}
    </p>

    <!-- Modal de hora con estilo Queezy -->
    <ion-modal
      :is-open="isOpen"
      @didDismiss="onModalDismiss"
      class="qz-time-picker-modal"
    >
      <div class="qz-time-modal-wrap">
        <header class="qz-time-modal-header">
          <div class="qz-time-modal-header-info">
            <span class="qz-time-modal-tag">HORA</span>
            <h3 class="qz-time-modal-title">{{ modalTitle }}</h3>
          </div>
          <button
            type="button"
            class="qz-time-modal-close"
            title="Cerrar"
            aria-label="Cerrar selector de hora"
            @click="closeModal"
          >
            <ion-icon :icon="closeOutline"></ion-icon>
          </button>
        </header>

        <div class="qz-time-modal-body">
          <ion-datetime
            :value="internalTimeValue"
            presentation="time"
            :prefer-wheel="true"
            :show-default-buttons="false"
            class="qz-styled-time-datetime"
            @ionChange="onTimeChange"
          ></ion-datetime>
        </div>

        <footer class="qz-time-modal-footer">
          <button
            v-if="clearable"
            type="button"
            class="qz-time-btn-secondary"
            @click="clearTimeAndClose"
          >
            Borrar
          </button>
          <button
            type="button"
            class="qz-time-btn-primary"
            @click="confirmTime"
          >
            Confirmar
          </button>
        </footer>
      </div>
    </ion-modal>
  </div>
</template>

<script>
import { IonDatetime, IonIcon, IonModal } from "@ionic/vue";
import {
  chevronDownOutline,
  closeCircleOutline,
  closeOutline,
  timeOutline,
} from "ionicons/icons";
import { computed, ref, watch } from "vue";

const normalizeTime = (value) => {
  if (!value) return "";
  const str = String(value);
  const timePart = str.includes("T") ? str.split("T")[1] : str;
  const match = timePart.match(/^([01]\d|2[0-3]):([0-5]\d)/);
  return match ? `${match[1]}:${match[2]}` : "";
};

export default {
  name: "QzTimePicker",
  components: {
    IonDatetime,
    IonIcon,
    IonModal,
  },
  props: {
    modelValue: {
      type: String,
      default: "",
    },
    label: {
      type: String,
      default: null,
    },
    hint: {
      type: String,
      default: "",
    },
    placeholder: {
      type: String,
      default: "Seleccionar hora",
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    clearable: {
      type: Boolean,
      default: true,
    },
    compact: {
      type: Boolean,
      default: false,
    },
    minTime: {
      type: String,
      default: "",
    },
    maxTime: {
      type: String,
      default: "",
    },
    invalidMessage: {
      type: String,
      default: "",
    },
  },
  emits: ["update:modelValue", "change"],
  setup(props, { emit }) {
    const isOpen = ref(false);
    const tempValue = ref("");
    const errorMessage = ref("");
    // Se emite después de didDismiss: si el padre recarga la sesión al cambiar
    // la hora, desmontaría el componente durante la animación de cierre de
    // Ionic y el modal quedaría visible aunque isOpen ya fuera false.
    const pendingValue = ref(null);

    const internalTimeValue = computed(() => tempValue.value || undefined);

    const formattedTime = computed(() => normalizeTime(props.modelValue));

    const modalTitle = computed(() => {
      const val = normalizeTime(tempValue.value);
      return val || "Selecciona una hora";
    });

    const openModal = () => {
      if (props.disabled) return;
      const current = normalizeTime(props.modelValue);
      if (current) {
        tempValue.value = current;
      } else {
        const now = new Date();
        tempValue.value = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      }
      errorMessage.value = "";
      pendingValue.value = null;
      isOpen.value = true;
    };

    const closeModal = () => {
      // Ionic controla el ciclo de vida del overlay desde la prop is-open.
      // Llamar además a dismiss() deja el modal a medias (visible pero sin
      // pointer-events), por eso solo se actualiza el estado reactivo.
      isOpen.value = false;
    };

    const onModalDismiss = () => {
      isOpen.value = false;
      if (pendingValue.value !== null) {
        const value = pendingValue.value;
        pendingValue.value = null;
        emitValue(value);
      }
    };

    const onTimeChange = (event) => {
      const selected = event.detail?.value;
      tempValue.value = Array.isArray(selected)
        ? normalizeTime(selected[0])
        : normalizeTime(selected);
      errorMessage.value = "";
    };

    const emitValue = (val) => {
      emit("update:modelValue", val);
      emit("change", val);
    };

    const validateTime = (value) => {
      if (!value) return "";
      if (props.minTime && value <= props.minTime) {
        return props.invalidMessage || `La hora debe ser posterior a las ${props.minTime}.`;
      }
      if (props.maxTime && value >= props.maxTime) {
        return props.invalidMessage || `La hora debe ser anterior a las ${props.maxTime}.`;
      }
      return "";
    };

    const confirmTime = () => {
      const value = normalizeTime(tempValue.value);
      const error = validateTime(value);
      errorMessage.value = error;
      if (!error) {
        pendingValue.value = null;
        emitValue(value);
      }
      closeModal();
    };

    const clearTime = () => {
      tempValue.value = "";
      errorMessage.value = "";
      emitValue("");
    };

    const clearTimeAndClose = () => {
      tempValue.value = "";
      errorMessage.value = "";
      pendingValue.value = null;
      emitValue("");
      closeModal();
    };

    watch(
      () => props.modelValue,
      (newVal) => {
        tempValue.value = normalizeTime(newVal);
      },
    );

    return {
      isOpen,
      errorMessage,
      internalTimeValue,
      formattedTime,
      modalTitle,
      openModal,
      closeModal,
      onModalDismiss,
      onTimeChange,
      confirmTime,
      clearTime,
      clearTimeAndClose,
      timeOutline,
      closeOutline,
      closeCircleOutline,
      chevronDownOutline,
    };
  },
};
</script>

<style scoped>
.qz-time-picker-container {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 100%;
  position: relative;
  box-sizing: border-box;
}

.qz-time-picker-label {
  font-size: 11px;
  font-weight: 700;
  color: #6a5ae0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.qz-time-picker-hint {
  font-size: 12px;
  color: #858494;
}

/* Caja de entrada estilizada */
.qz-time-picker-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: #f4f3fd;
  border: 1.5px solid rgba(106, 90, 224, 0.16);
  border-radius: 14px;
  height: 44px;
  padding: 0 14px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-sizing: border-box;
  user-select: none;
}

.qz-time-picker-display:hover {
  border-color: rgba(106, 90, 224, 0.35);
  background: #f0effe;
}

.qz-time-picker-display:focus-visible {
  outline: 2px solid rgba(106, 90, 224, 0.45);
  outline-offset: 2px;
}

.qz-time-picker--disabled .qz-time-picker-display {
  opacity: 0.6;
  cursor: not-allowed;
}

.qz-time-picker-icon {
  font-size: 18px;
  color: #6a5ae0;
  flex-shrink: 0;
}

.qz-time-picker-text {
  flex: 1;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 700;
  color: #858494;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.qz-time-picker-display.has-value .qz-time-picker-text {
  color: #0c092a;
}

.qz-time-picker-arrow {
  font-size: 14px;
  color: #858494;
  flex-shrink: 0;
}

.qz-time-picker-clear {
  border: none;
  background: transparent;
  color: #858494;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  flex-shrink: 0;
  transition: color 0.15s ease;
}

.qz-time-picker-clear:hover {
  color: #e11d48;
}

/* Variante compacta para filas de estudiantes */
.qz-time-picker--compact .qz-time-picker-display {
  height: 34px;
  border-radius: 10px;
  padding: 0 10px;
  gap: 6px;
}

.qz-time-picker--compact .qz-time-picker-text {
  font-size: 12.5px;
}

.qz-time-picker--compact .qz-time-picker-icon {
  font-size: 15px;
}

/* MODAL TIMEPICKER QUEEZY */
.qz-time-picker-modal {
  --background: #efeefc;
  --max-width: 360px;
  --height: auto;
  --border-radius: 26px;
}

.qz-time-modal-wrap {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-radius: 26px;
  overflow: hidden;
  box-shadow: 0 18px 40px rgba(12, 9, 42, 0.14);
}

.qz-time-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px 14px;
  background: linear-gradient(135deg, #6a5ae0 0%, #8275f0 100%);
  color: #ffffff;
}

.qz-time-modal-header-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.qz-time-modal-tag {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.8px;
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 8px;
  border-radius: 9999px;
  display: inline-block;
  align-self: flex-start;
}

.qz-time-modal-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 800;
  color: #ffffff;
}

.qz-time-modal-close {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.qz-time-modal-body {
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #ffffff;
}

.qz-time-picker-error {
  margin: 2px 0 0;
  padding: 8px 12px;
  border-radius: 10px;
  background: rgba(225, 29, 72, 0.1);
  border: 1px solid rgba(225, 29, 72, 0.25);
  color: #e11d48;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.35;
}

.qz-styled-time-datetime {
  --background: transparent;
  --wheel-highlight-background: rgba(106, 90, 224, 0.12);
  --wheel-highlight-border-radius: 12px;
  --wheel-fade-background-rgb: 255, 255, 255;
  border-radius: 16px;
  width: 100%;
}

.qz-time-modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 20px 18px;
  background: #faf9fe;
  border-top: 1px solid rgba(106, 90, 224, 0.1);
}

.qz-time-btn-primary {
  padding: 10px 22px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #6a5ae0 0%, #8275f0 100%);
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.3);
  transition: all 0.2s ease;
}

.qz-time-btn-primary:hover {
  transform: translateY(-1px);
}

.qz-time-btn-secondary {
  padding: 10px 16px;
  border-radius: 12px;
  border: 1px solid rgba(106, 90, 224, 0.18);
  background: transparent;
  color: #858494;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.qz-time-btn-secondary:hover {
  background: #efeefc;
  color: #6a5ae0;
}

/* ==========================================================================
   MODO OSCURO (DARK MODE)
   ========================================================================== */
@media (prefers-color-scheme: dark) {
  body:not(.light) .qz-time-picker-label,
  body:not(.light) .qz-time-picker-icon {
    color: #b5a9ff;
  }

  body:not(.light) .qz-time-picker-display {
    background: #241d42;
    border-color: rgba(255, 255, 255, 0.12);
  }

  body:not(.light) .qz-time-picker-display:hover {
    border-color: #7c6ef2;
    background: #2b2254;
  }

  body:not(.light) .qz-time-picker-display.has-value .qz-time-picker-text {
    color: #f7f7fd;
  }

  body:not(.light) .qz-time-modal-wrap,
  body:not(.light) .qz-time-modal-body {
    background: #1d1838;
  }

  body:not(.light) .qz-time-modal-header {
    background: linear-gradient(135deg, #1d1838 0%, #29204d 100%);
  }

  body:not(.light) .qz-time-modal-footer {
    background: #181430;
    border-color: rgba(255, 255, 255, 0.08);
  }

  body:not(.light) .qz-time-btn-secondary {
    border-color: rgba(255, 255, 255, 0.14);
    color: #9e9bb8;
  }

  body:not(.light) .qz-time-picker-error {
    background: rgba(225, 29, 72, 0.18);
    border-color: rgba(225, 29, 72, 0.35);
    color: #fda4af;
  }
}

:global(body.dark) .qz-time-picker-label,
:global(html.dark) .qz-time-picker-label,
:global(.dark) .qz-time-picker-label,
:global(body.dark) .qz-time-picker-icon,
:global(html.dark) .qz-time-picker-icon,
:global(.dark) .qz-time-picker-icon {
  color: #b5a9ff;
}

:global(body.dark) .qz-time-picker-display,
:global(html.dark) .qz-time-picker-display,
:global(.dark) .qz-time-picker-display {
  background: #241d42;
  border-color: rgba(255, 255, 255, 0.12);
}

:global(body.dark) .qz-time-picker-display:hover,
:global(html.dark) .qz-time-picker-display:hover,
:global(.dark) .qz-time-picker-display:hover {
  border-color: #7c6ef2;
  background: #2b2254;
}

:global(body.dark) .qz-time-picker-display.has-value .qz-time-picker-text,
:global(html.dark) .qz-time-picker-display.has-value .qz-time-picker-text,
:global(.dark) .qz-time-picker-display.has-value .qz-time-picker-text {
  color: #f7f7fd;
}

:global(body.dark) .qz-time-modal-wrap,
:global(body.dark) .qz-time-modal-body,
:global(html.dark) .qz-time-modal-wrap,
:global(html.dark) .qz-time-modal-body,
:global(.dark) .qz-time-modal-wrap,
:global(.dark) .qz-time-modal-body {
  background: #1d1838;
}

:global(body.dark) .qz-time-modal-header,
:global(html.dark) .qz-time-modal-header,
:global(.dark) .qz-time-modal-header {
  background: linear-gradient(135deg, #1d1838 0%, #29204d 100%);
}

:global(body.dark) .qz-time-modal-footer,
:global(html.dark) .qz-time-modal-footer,
:global(.dark) .qz-time-modal-footer {
  background: #181430;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-time-btn-secondary,
:global(html.dark) .qz-time-btn-secondary,
:global(.dark) .qz-time-btn-secondary {
  border-color: rgba(255, 255, 255, 0.14);
  color: #9e9bb8;
}

:global(body.dark) .qz-time-picker-error,
:global(html.dark) .qz-time-picker-error,
:global(.dark) .qz-time-picker-error {
  background: rgba(225, 29, 72, 0.18);
  border-color: rgba(225, 29, 72, 0.35);
  color: #fda4af;
}
</style>

<template>
  <ion-page class="ion-page qz-planeador-cfg-page">
    <ion-content :fullscreen="true" class="qz-planeador-cfg-content">
      <div class="qz-planeador-cfg-wrapper">
        <header class="qz-hero-header">
          <div class="qz-hero-top">
            <button
              type="button"
              class="qz-back-btn"
              title="Volver al panel"
              aria-label="Volver al panel"
              @click="goBack"
            >
              <ion-icon :icon="arrowBackOutline"></ion-icon>
            </button>

            <div class="qz-hero-status-pill">
              <ion-icon :icon="clipboardOutline"></ion-icon>
              <span>Configuración institucional</span>
            </div>

            <div style="width: 44px"></div>
          </div>

          <div class="qz-hero-titles">
            <div class="qz-hero-badge-row">
              <span class="qz-hero-tag">ADMINISTRACIÓN</span>
              <span class="qz-hero-tag qz-hero-tag--subtle">
                Planeador de clase
              </span>
            </div>
            <h1 class="qz-hero-title">Formatos de Planeador</h1>
            <p class="qz-hero-subtitle">
              Defina las secciones y los campos que usarán los docentes al
              diligenciar el planeador de cada lección.
            </p>

            <div class="qz-year-select">
              <label for="planeador-format-year">Año lectivo</label>
              <select
                id="planeador-format-year"
                v-model.number="academicYear"
              >
                <option v-for="y in yearOptions" :key="y" :value="y">
                  {{ y }}
                </option>
              </select>
            </div>
          </div>
        </header>

        <main class="qz-cfg-main">
          <ConfigurarPlaneadorModal
            :key="editorKey"
            :institute-id="instituteId"
            :year="academicYear"
            :show-header="false"
            @close="goBack"
          />
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import {
  IonPage,
  IonContent,
  IonIcon,
  onIonViewWillEnter,
} from "@ionic/vue";
import { arrowBackOutline, clipboardOutline } from "ionicons/icons";
import ConfigurarPlaneadorModal from "../components/lesson-plan/ConfigurarPlaneadorModal.vue";
import { usuarioGet, selectedYear } from "../globalService";

export default {
  name: "PlaneadorFormatoPage",
  components: {
    IonPage,
    IonContent,
    IonIcon,
    ConfigurarPlaneadorModal,
  },
  setup() {
    const router = useRouter();
    const instituteId = ref(usuarioGet()?.institute?.id || null);
    const baseYear = selectedYear() || new Date().getFullYear();
    const academicYear = ref(baseYear);

    const yearOptions = computed(() => {
      const current = Number(academicYear.value) || baseYear;
      const years = [];
      for (let y = current - 2; y <= current + 2; y += 1) years.push(y);
      if (!years.includes(baseYear)) years.push(baseYear);
      return years.sort((a, b) => a - b);
    });

    const editorKey = computed(
      () => `${instituteId.value || 0}-${academicYear.value}`,
    );

    const goBack = () => {
      if (window.history.length > 1) router.back();
      else router.push("/admin/panel");
    };

    onIonViewWillEnter(() => {
      instituteId.value = usuarioGet()?.institute?.id || null;
    });

    return {
      instituteId,
      academicYear,
      yearOptions,
      editorKey,
      goBack,
      arrowBackOutline,
      clipboardOutline,
    };
  },
};
</script>

<style scoped>
.qz-planeador-cfg-page {
  background-color: var(--qz-color-purple-bg, #efeefc);
}

.qz-planeador-cfg-content {
  --background: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-planeador-cfg-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  box-sizing: border-box;
  padding-bottom: 48px;
}

.qz-hero-header {
  background: linear-gradient(180deg, #6a5ae0 0%, #7668e3 85%, #efeefc 100%);
  padding-top: max(16px, env(safe-area-inset-top));
  padding-bottom: 18px;
}

.qz-hero-top {
  max-width: 520px;
  margin: 0 auto;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.qz-back-btn {
  width: 44px;
  height: 44px;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.qz-hero-status-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 9999px;
  padding: 6px 14px;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.4px;
  text-transform: uppercase;
}

.qz-hero-titles {
  max-width: 520px;
  margin: 0 auto;
  padding: 14px 18px 0 18px;
}

.qz-hero-badge-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qz-hero-tag {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
  color: rgba(255, 255, 255, 0.9);
  text-transform: uppercase;
}

.qz-hero-tag--subtle {
  color: rgba(255, 255, 255, 0.72);
}

.qz-hero-title {
  margin: 4px 0 2px 0;
  font-size: 22px;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: -0.3px;
}

.qz-hero-subtitle {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.88);
}

.qz-year-select {
  margin-top: 14px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.qz-year-select label {
  font-size: 12px;
  font-weight: 700;
  color: #ffffff;
}

.qz-year-select select {
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.92);
  color: #0c092a;
  border-radius: 12px;
  padding: 8px 32px 8px 12px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.qz-cfg-main {
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 8px 16px 0 16px;
  box-sizing: border-box;
}

.qz-cfg-main .qz-cfg-wrap {
  background: transparent;
}
</style>

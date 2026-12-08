<template>
  <ion-page class="ion-page qz-acudiente-page">
    <ion-content :fullscreen="true" class="qz-acudiente-content">
      <div class="qz-hero-header">
        <div class="qz-hero-inner">
          <div class="qz-hero-badge">ACUDIENTE</div>
          <h1 class="qz-hero-title">Portal de Acudientes</h1>
          <p class="qz-hero-subtitle">
            Consulta las notas actuales, el observador y descarga los informes de los estudiantes a tu cargo
          </p>
        </div>
      </div>

      <div class="qz-container">
        <div v-if="cargandoVinculos" class="qz-panel-card qz-center-box">
          <ion-spinner name="crescent" />
          <p>Cargando estudiantes vinculados…</p>
        </div>

        <div v-else-if="vinculos.length === 0" class="qz-panel-card qz-center-box">
          <ion-icon :icon="peopleOutline" class="qz-empty-icon" />
          <h3>Sin estudiantes vinculados</h3>
          <p>
            Aún no tienes estudiantes asociados a tu cuenta de acudiente. Comunícate con la
            institución para realizar la vinculación.
          </p>
        </div>

        <template v-else>
          <!-- Selector de estudiante a cargo -->
          <section class="qz-students-strip">
            <button
              v-for="v in vinculos"
              :key="v.id"
              type="button"
              class="qz-student-chip"
              :class="{ 'qz-student-chip--active': selectedLinkId === v.id }"
              @click="seleccionarVinculo(v)"
            >
              <span class="qz-student-chip-name">{{ formatPersonName(v.student) }}</span>
              <span class="qz-student-chip-meta">
                {{ v.relationship || "Acudiente" }} ·
                {{ v.courses?.[0]?.course?.name || "Sin curso activo" }}
              </span>
            </button>
          </section>

          <!-- Sub-navegación de secciones -->
          <section class="qz-subtabs-grid">
            <button
              type="button"
              class="qz-subtab-btn"
              :class="{ 'qz-subtab-btn--active': activeTab === 'notas' }"
              @click="activeTab = 'notas'"
            >
              <ion-icon :icon="statsChartOutline" />
              <span>Notas actuales</span>
            </button>
            <button
              type="button"
              class="qz-subtab-btn"
              :class="{ 'qz-subtab-btn--active': activeTab === 'observador' }"
              @click="activeTab = 'observador'"
            >
              <ion-icon :icon="eyeOutline" />
              <span>Observador</span>
            </button>
            <button
              type="button"
              class="qz-subtab-btn"
              :class="{ 'qz-subtab-btn--active': activeTab === 'informes' }"
              @click="activeTab = 'informes'"
            >
              <ion-icon :icon="documentTextOutline" />
              <span>Informes</span>
            </button>
          </section>

          <!-- 1. NOTAS ACTUALES -->
          <section v-show="activeTab === 'notas'" class="qz-panel-card">
            <div class="qz-section-head">
              <div>
                <h2 class="qz-section-title">Notas actuales</h2>
                <p class="qz-section-sub">
                  {{ formatPersonName(selectedStudent) }} ·
                  {{ activeCourse?.course?.name || "Sin curso asignado" }}
                </p>
              </div>
              <div class="qz-period-select-box" v-if="periodos.length">
                <label class="qz-input-label" for="acudiente-periodo">Periodo</label>
                <select
                  id="acudiente-periodo"
                  v-model="selectedPeriodId"
                  class="qz-native-select"
                  @change="cargarNotasActuales"
                >
                  <option v-for="p in periodos" :key="p.id" :value="p.id">
                    {{ p.name }}
                  </option>
                </select>
              </div>
            </div>

            <div v-if="cargandoNotas" class="qz-center-box">
              <ion-spinner name="crescent" />
              <p>Cargando calificaciones…</p>
            </div>
            <div v-else-if="!areasNotas.length" class="qz-empty-inline">
              No hay asignaturas o calificaciones registradas para este periodo.
            </div>
            <div v-else class="qz-grades-grid">
              <article v-for="area in areasNotas" :key="area.id" class="qz-area-card">
                <div class="qz-area-card-head">
                  <h3>{{ area.name }}</h3>
                  <span class="qz-grade-pill">
                    {{ area.promedio == null ? "—" : area.promedio.toFixed(2) }}
                  </span>
                </div>
                <p v-if="!area.notas.length" class="qz-area-empty">
                  Sin notas registradas aún en este periodo.
                </p>
                <ul v-else class="qz-grade-list">
                  <li v-for="n in area.notas" :key="n.id">
                    <span>{{ n.gradableName || n.classification || "Actividad" }}</span>
                    <strong>{{ Number(n.grade).toFixed(1) }}</strong>
                  </li>
                </ul>
              </article>
            </div>
          </section>

          <!-- 2. OBSERVADOR (SOLO LECTURA) -->
          <section v-show="activeTab === 'observador'" class="qz-panel-card">
            <div class="qz-section-head">
              <div>
                <h2 class="qz-section-title">Observador del estudiante</h2>
                <p class="qz-section-sub">Consulta de anotaciones y seguimiento (solo lectura)</p>
              </div>
            </div>
            <div v-if="cargandoObservaciones" class="qz-center-box">
              <ion-spinner name="crescent" />
            </div>
            <div v-else-if="!observaciones.length" class="qz-empty-inline">
              No hay observaciones registradas para este estudiante.
            </div>
            <div v-else class="qz-obs-list">
              <article v-for="obs in observaciones" :key="obs.id" class="qz-obs-card">
                <div class="qz-obs-head">
                  <span class="qz-obs-type">{{ obs.tipo || "Observación" }}</span>
                  <span class="qz-obs-date">{{ formatFecha(obs.fecha || obs.createdAt) }}</span>
                </div>
                <p class="qz-obs-desc">{{ obs.descripcion }}</p>
                <div class="qz-obs-meta">
                  <span v-if="obs.area?.name">Área: {{ obs.area.name }}</span>
                  <span v-if="obs.autor">
                    Docente: {{ formatPersonName(obs.autor) }}
                  </span>
                  <span v-if="obs.estado">Estado: {{ obs.estado }}</span>
                </div>
              </article>
            </div>
          </section>

          <!-- 3. INFORMES DESCARGABLES -->
          <section v-show="activeTab === 'informes'" class="qz-panel-card">
            <div class="qz-section-head">
              <div>
                <h2 class="qz-section-title">Informes académicos</h2>
                <p class="qz-section-sub">Descarga los boletines oficiales generados por la institución</p>
              </div>
            </div>
            <div v-if="cargandoInformes" class="qz-center-box">
              <ion-spinner name="crescent" />
            </div>
            <div v-else-if="!informes.length" class="qz-empty-inline">
              No hay informes oficiales disponibles para descargar todavía.
            </div>
            <div v-else class="qz-reports-list">
              <div v-for="rep in informes" :key="rep.id" class="qz-report-row">
                <div>
                  <strong>{{ rep.period?.name || "Periodo" }} · {{ rep.year }}</strong>
                  <p class="qz-report-meta">
                    {{ rep.course?.name || "" }} · {{ rep.fileName }}
                  </p>
                </div>
                <button
                  type="button"
                  class="qz-btn qz-btn--primary qz-btn--sm"
                  @click="descargarInforme(rep)"
                >
                  <ion-icon :icon="downloadOutline" />
                  <span>Descargar PDF</span>
                </button>
              </div>
            </div>
          </section>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import axios from "axios";
import {
  IonPage,
  IonContent,
  IonIcon,
  IonSpinner,
  alertController,
} from "@ionic/vue";
import {
  peopleOutline,
  statsChartOutline,
  eyeOutline,
  documentTextOutline,
  downloadOutline,
} from "ionicons/icons";
import {
  tokenHeader,
  usuarioGet,
  selectedYear,
} from "../globalService";
import { formatPersonName } from "../utils/nameFormat";

const cargandoVinculos = ref(true);
const vinculos = ref([]);
const selectedLinkId = ref(null);
const activeTab = ref("notas");

const periodos = ref([]);
const selectedPeriodId = ref(null);
const cargandoNotas = ref(false);
const areasNotas = ref([]);

const cargandoObservaciones = ref(false);
const observaciones = ref([]);

const cargandoInformes = ref(false);
const informes = ref([]);

const selectedLink = computed(
  () => vinculos.value.find((v) => v.id === selectedLinkId.value) || null,
);
const selectedStudent = computed(() => selectedLink.value?.student || null);
const activeCourse = computed(() => selectedLink.value?.courses?.[0] || null);

const formatFecha = (val) => {
  if (!val) return "—";
  try {
    return new Date(val).toLocaleDateString("es-CO");
  } catch {
    return String(val);
  }
};

const cargarPeriodos = async () => {
  const instId =
    selectedStudent.value?.institute?.id || usuarioGet()?.institute?.id;
  if (!instId) return;
  try {
    const res = await axios.get(`/periods?instituteId=${instId}`, tokenHeader());
    periodos.value = res.data || [];
    if (!selectedPeriodId.value && periodos.value.length) {
      selectedPeriodId.value = periodos.value[0].id;
    }
  } catch (e) {
    console.error("Error cargando periodos:", e);
  }
};

const cargarNotasActuales = async () => {
  const studentId = selectedStudent.value?.id;
  const courseId = activeCourse.value?.course?.id;
  const year = activeCourse.value?.year || selectedYear();
  if (!studentId || !courseId || !selectedPeriodId.value) {
    areasNotas.value = [];
    return;
  }
  cargandoNotas.value = true;
  try {
    const areasRes = await axios.get(
      `/courses/${courseId}/areas?year=${year}`,
      tokenHeader(),
    );
    const areas = (areasRes.data || []).map((ca) => ca.area || ca).filter(Boolean);
    const resultados = await Promise.all(
      areas.map(async (area) => {
        try {
          const gRes = await axios.get(
            `/grades?userId=${studentId}&areaId=${area.id}&periodId=${selectedPeriodId.value}&year=${year}`,
            tokenHeader(),
          );
          const notas = (gRes.data || []).map((n) => ({
            ...n,
            grade: Number(n.grade ?? 0),
          }));
          const promedio = notas.length
            ? notas.reduce((acc, n) => acc + n.grade, 0) / notas.length
            : null;
          return { id: area.id, name: area.name, notas, promedio };
        } catch {
          return { id: area.id, name: area.name, notas: [], promedio: null };
        }
      }),
    );
    areasNotas.value = resultados;
  } catch (e) {
    console.error("Error cargando notas del acudiente:", e);
    areasNotas.value = [];
  } finally {
    cargandoNotas.value = false;
  }
};

const cargarObservaciones = async () => {
  const studentId = selectedStudent.value?.id;
  if (!studentId) {
    observaciones.value = [];
    return;
  }
  cargandoObservaciones.value = true;
  try {
    const res = await axios.get(
      `/observations?estudianteId=${studentId}`,
      tokenHeader(),
    );
    observaciones.value = res.data || [];
  } catch (e) {
    console.error("Error cargando observador:", e);
    observaciones.value = [];
  } finally {
    cargandoObservaciones.value = false;
  }
};

const cargarInformes = async () => {
  const studentId = selectedStudent.value?.id;
  if (!studentId) {
    informes.value = [];
    return;
  }
  cargandoInformes.value = true;
  try {
    const res = await axios.get(
      `/period-reports/guardian/reports?studentId=${studentId}`,
      tokenHeader(),
    );
    informes.value = res.data || [];
  } catch (e) {
    console.error("Error cargando informes:", e);
    informes.value = [];
  } finally {
    cargandoInformes.value = false;
  }
};

const seleccionarVinculo = async (vinculo) => {
  selectedLinkId.value = vinculo.id;
  await cargarPeriodos();
  await Promise.all([
    cargarNotasActuales(),
    cargarObservaciones(),
    cargarInformes(),
  ]);
};

const descargarInforme = async (rep) => {
  try {
    const res = await axios.get(`/period-reports/${rep.id}/download`, {
      ...tokenHeader(),
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement("a");
    a.href = url;
    a.download = rep.fileName || `informe-${rep.id}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  } catch (e) {
    const alert = await alertController.create({
      header: "Error",
      message: e?.response?.data?.message || "No se pudo descargar el informe.",
      buttons: ["OK"],
    });
    await alert.present();
  }
};

onMounted(async () => {
  cargandoVinculos.value = true;
  try {
    const res = await axios.get("/users/guardian/students", tokenHeader());
    vinculos.value = res.data || [];
    if (vinculos.value.length) {
      await seleccionarVinculo(vinculos.value[0]);
    }
  } catch (e) {
    console.error("Error cargando estudiantes del acudiente:", e);
  } finally {
    cargandoVinculos.value = false;
  }
});
</script>

<style scoped>
.qz-acudiente-content {
  --background: var(--qz-color-purple-bg, #efeefc);
}

.qz-hero-header {
  background: linear-gradient(135deg, #6632ff 0%, #8b5cf6 100%);
  color: #ffffff;
  padding: 24px 16px 28px;
}

.qz-hero-inner {
  max-width: 1080px;
  margin: 0 auto;
}

.qz-hero-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.2);
  margin-bottom: 8px;
}

.qz-hero-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
}

.qz-hero-subtitle {
  margin: 6px 0 0;
  opacity: 0.92;
  font-size: 0.92rem;
}

.qz-container {
  max-width: 1080px;
  margin: 0 auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-students-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.qz-student-chip {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 10px 14px;
  border-radius: 14px;
  border: 1.5px solid rgba(102, 50, 255, 0.16);
  background: var(--qz-color-bg, #ffffff);
  color: var(--qz-color-text-main, #0f172a);
  cursor: pointer;
  text-align: left;
}

.qz-student-chip--active {
  border-color: #6632ff;
  background: rgba(102, 50, 255, 0.08);
}

.qz-student-chip-name {
  font-weight: 700;
  font-size: 0.92rem;
}

.qz-student-chip-meta {
  font-size: 0.78rem;
  color: var(--qz-color-text-muted, #64748b);
}

.qz-subtabs-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding: 6px;
  border-radius: 16px;
  background: var(--qz-color-bg, #ffffff);
  border: 1px solid rgba(102, 50, 255, 0.12);
}

.qz-subtab-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--qz-color-text-muted, #475569);
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
}

.qz-subtab-btn--active {
  background: #6632ff;
  color: #ffffff;
}

.qz-panel-card {
  background: var(--qz-color-bg, #ffffff);
  border-radius: 18px;
  padding: 16px;
  border: 1px solid var(--qz-color-border, #e2e8f0);
}

.qz-center-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
  padding: 28px 16px;
}

.qz-empty-icon {
  font-size: 40px;
  color: #6632ff;
}

.qz-section-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.qz-section-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 800;
}

.qz-section-sub {
  margin: 3px 0 0;
  font-size: 0.84rem;
  color: var(--qz-color-text-muted, #64748b);
}

.qz-native-select {
  padding: 7px 10px;
  border-radius: 10px;
  border: 1px solid var(--qz-color-border, #cbd5e1);
  background: var(--qz-color-bg, #ffffff);
  color: var(--qz-color-text-main, #0f172a);
  font-weight: 600;
}

.qz-grades-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 12px;
}

.qz-area-card {
  border: 1px solid var(--qz-color-border, #e2e8f0);
  border-radius: 14px;
  padding: 12px;
}

.qz-area-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.qz-area-card-head h3 {
  margin: 0;
  font-size: 0.92rem;
  font-weight: 700;
}

.qz-grade-pill {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(102, 50, 255, 0.12);
  color: #6632ff;
  font-weight: 800;
  font-size: 0.82rem;
}

.qz-grade-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 0.82rem;
}

.qz-grade-list li {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.qz-area-empty,
.qz-empty-inline {
  font-size: 0.86rem;
  color: var(--qz-color-text-muted, #64748b);
  margin: 0;
}

.qz-obs-list,
.qz-reports-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qz-obs-card,
.qz-report-row {
  border: 1px solid var(--qz-color-border, #e2e8f0);
  border-radius: 14px;
  padding: 12px;
}

.qz-report-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.qz-obs-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.qz-obs-type {
  font-weight: 800;
  font-size: 0.82rem;
  color: #6632ff;
}

.qz-obs-date,
.qz-report-meta,
.qz-obs-meta {
  font-size: 0.78rem;
  color: var(--qz-color-text-muted, #64748b);
}

.qz-obs-desc {
  margin: 0 0 6px;
  font-size: 0.88rem;
}

.qz-obs-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

@media (max-width: 600px) {
  .qz-subtabs-grid {
    grid-template-columns: 1fr;
  }
}
</style>

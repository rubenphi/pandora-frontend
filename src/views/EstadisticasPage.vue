<template>
  <ion-page class="ion-page qz-stats-page">
    <ion-content :fullscreen="true" class="qz-stats-content">
      <div class="qz-stats-wrapper">
        <header class="qz-hero-header qz-no-print">
          <div class="qz-hero-top">
            <button
              type="button"
              class="qz-back-btn"
              title="Volver"
              @click="activeChart ? (activeChart = null) : goBack()"
            >
              <ion-icon :icon="arrowBackOutline" />
            </button>

            <div class="qz-hero-status-pill">
              <ion-icon :icon="barChartOutline" />
              <span>{{ activeChart ? activeCardMeta?.title : "Panel de Gráficas" }}</span>
            </div>

            <div style="width: 38px"></div>
          </div>

          <div class="qz-hero-titles">
            <div class="qz-hero-badge-row">
              <span class="qz-hero-tag">ESTADÍSTICAS GRÁFICAS</span>
              <span class="qz-hero-tag qz-hero-tag--subtle">AÑO LECTIVO: {{ year }}</span>
            </div>
            <h1 class="qz-hero-title">
              {{ activeChart ? activeCardMeta?.title : "Estadísticas Académicas" }}
            </h1>
            <p class="qz-hero-subtitle">
              {{
                activeChart
                  ? activeCardMeta?.desc
                  : "Visualiza el rendimiento por áreas, grados, sedes y seguimiento individual por estudiante."
              }}
            </p>
          </div>
        </header>

        <main class="qz-main-body">
          <div class="qz-container">
            <!-- PANEL DE 6 TARJETAS -->
            <section v-if="!activeChart" class="qz-cards-grid">
              <button
                v-for="card in chartCards"
                :key="card.id"
                type="button"
                class="qz-stat-card-btn"
                @click="selectCard(card.id)"
              >
                <div class="qz-card-icon-squircle" :class="card.iconClass">
                  <ion-icon :icon="card.icon" />
                </div>
                <div class="qz-card-text">
                  <h2 class="qz-card-title">{{ card.title }}</h2>
                  <p class="qz-card-desc">{{ card.desc }}</p>
                </div>
                <ion-icon :icon="chevronForwardOutline" class="qz-card-arrow" />
              </button>
            </section>

            <!-- VISTA DE GRÁFICA ACTIVA -->
            <template v-else>
              <!-- Barra superior rápida -->
              <div class="qz-top-actions qz-no-print">
                <button type="button" class="qz-filter-pill" @click="activeChart = null">
                  ← Volver al Panel de Gráficos
                </button>
                <div class="qz-export-group">
                  <button type="button" class="qz-filter-pill" @click="limpiarFiltros">
                    Limpiar
                  </button>
                  <button
                    type="button"
                    class="qz-filter-pill"
                    :disabled="loading || !sabana"
                    @click="exportarPdf"
                  >
                    <ion-icon :icon="printOutline" /> Descargar PDF
                  </button>
                  <button
                    type="button"
                    class="qz-filter-pill is-active"
                    :disabled="loading || !sabana"
                    @click="exportarExcel"
                  >
                    <ion-icon :icon="downloadOutline" /> Excel
                  </button>
                </div>
              </div>

              <!-- Motor de filtros -->
              <section class="qz-card qz-no-print">
                <div class="qz-filters-grid">
                  <div class="qz-field-group">
                    <label class="qz-field-label">Año</label>
                    <ion-select v-model="year" interface="popover" class="qz-compact-select" @ionChange="cargarSabana">
                      <ion-select-option v-for="y in availableYears" :key="y" :value="y">
                        {{ y }}
                      </ion-select-option>
                    </ion-select>
                  </div>

                  <div class="qz-field-group">
                    <label class="qz-field-label">Periodo</label>
                    <ion-select v-model="selectedPeriodKey" interface="popover" class="qz-compact-select" @ionChange="cargarSabana">
                      <ion-select-option value="F">INFORME FINAL (F)</ion-select-option>
                      <ion-select-option v-for="p in periodos" :key="p.id" :value="String(p.id)">
                        {{ p.name }}
                      </ion-select-option>
                    </ion-select>
                  </div>

                  <div class="qz-field-group">
                    <label class="qz-field-label">Sede</label>
                    <ion-select v-model="selectedSedeId" interface="popover" class="qz-compact-select" @ionChange="onSedeChange">
                      <ion-select-option :value="null">Todas las sedes</ion-select-option>
                      <ion-select-option v-for="s in sedes" :key="s.id" :value="s.id">
                        {{ s.name }}
                      </ion-select-option>
                    </ion-select>
                  </div>

                  <div class="qz-field-group">
                    <label class="qz-field-label">Grado</label>
                    <ion-select v-model="selectedGradeLevelId" interface="popover" class="qz-compact-select" @ionChange="onGradeChange">
                      <ion-select-option :value="null">Todos los grados</ion-select-option>
                      <ion-select-option v-for="g in gradeLevels" :key="g.id" :value="g.id">
                        {{ g.name }}
                      </ion-select-option>
                    </ion-select>
                  </div>

                  <div class="qz-field-group">
                    <label class="qz-field-label">Curso</label>
                    <ion-select v-model="selectedCourseId" interface="popover" class="qz-compact-select" @ionChange="cargarSabana">
                      <ion-select-option :value="null">Todos los cursos</ion-select-option>
                      <ion-select-option v-for="c in filteredCourses" :key="c.id" :value="c.id">
                        {{ c.name }}
                      </ion-select-option>
                    </ion-select>
                  </div>

                  <div v-if="activeChart === 'alumno'" class="qz-field-group">
                    <label class="qz-field-label">Estudiante</label>
                    <ion-select v-model="selectedStudentId" interface="popover" class="qz-compact-select">
                      <ion-select-option v-for="st in activeStudents" :key="st.studentId" :value="st.studentId">
                        {{ formatPersonName(st) || st.nombre }}
                      </ion-select-option>
                    </ion-select>
                  </div>
                </div>

                <div class="qz-applied-filters">
                  <strong>FILTROS APLICADOS:</strong>
                  <span>{{ appliedFiltersLabel }}</span>
                </div>
              </section>

              <!-- Estado de carga / error -->
              <section v-if="loading" class="qz-card qz-state-box">
                <ion-spinner name="crescent" />
                <p>Calculando estadísticas...</p>
              </section>

              <section v-else-if="errorMsg" class="qz-card qz-state-box qz-state-error">
                <p>{{ errorMsg }}</p>
              </section>

              <!-- Contenedor capturable para PDF -->
              <div v-else-if="sabana" class="qz-chart-export-area">
                <!-- 1. RENDIMIENTO POR ÁREAS -->
                <section v-if="activeChart === 'areas'" class="qz-card">
                  <h2 class="qz-section-title">Distribución de desempeño por área (%)</h2>
                  <div class="qz-legend-row">
                    <span v-for="lvl in escalaDesc" :key="lvl.key" class="qz-legend-item">
                      <i class="qz-dot" :style="{ backgroundColor: lvl.color }"></i>
                      {{ lvl.label }}
                    </span>
                  </div>

                  <div class="qz-bars-list" role="img" aria-label="Gráfica de rendimiento por áreas">
                    <div v-for="row in areaStats" :key="row.areaId" class="qz-stacked-row">
                      <div class="qz-stacked-head">
                        <span class="qz-stacked-name">{{ row.areaName }}</span>
                        <span class="qz-stacked-avg">Prom: {{ row.promedio ?? "-" }}</span>
                      </div>
                      <div class="qz-stacked-bar">
                        <div
                          v-for="seg in row.segments"
                          :key="seg.key"
                          class="qz-stacked-seg"
                          :style="{ width: seg.pct + '%', backgroundColor: seg.color }"
                          :title="`${seg.label}: ${seg.count} (${seg.pct}%)`"
                        >
                          <span v-if="seg.pct >= 12">{{ seg.pct }}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <!-- 2. ESTADÍSTICA GLOBAL -->
                <section v-else-if="activeChart === 'global'" class="qz-card">
                  <h2 class="qz-section-title">Estadística Global de Desempeño</h2>
                  <div class="qz-kpi-grid">
                    <div class="qz-kpi-box">
                      <span>Estudiantes activos</span>
                      <strong>{{ activeStudents.length }}</strong>
                    </div>
                    <div class="qz-kpi-box">
                      <span>Promedio general</span>
                      <strong>{{ sabana.summary?.promedioGeneral ?? "-" }}</strong>
                    </div>
                    <div class="qz-kpi-box">
                      <span>Aprobación global</span>
                      <strong>{{ globalApprovalPct }}%</strong>
                    </div>
                    <div class="qz-kpi-box">
                      <span>Áreas perdidas</span>
                      <strong>{{ sabana.summary?.totalAreasPerdidas ?? 0 }}</strong>
                    </div>
                  </div>

                  <div class="qz-bars-list" role="img" aria-label="Gráfica global por nivel de desempeño">
                    <div v-for="g in globalLevelStats" :key="g.key" class="qz-h-bar-row">
                      <span class="qz-h-bar-label">{{ g.label }}</span>
                      <div class="qz-h-bar-track">
                        <div
                          class="qz-h-bar-fill"
                          :style="{ width: g.pct + '%', backgroundColor: g.color }"
                        ></div>
                      </div>
                      <span class="qz-h-bar-val">{{ g.count }} ({{ g.pct }}%)</span>
                    </div>
                  </div>
                </section>

                <!-- 3. MEJORES GRADOS POR SEDE -->
                <section v-else-if="activeChart === 'grados'" class="qz-card">
                  <h2 class="qz-section-title">Mejores Grados / Cursos</h2>
                  <div class="qz-bars-list" role="img" aria-label="Ranking de cursos por promedio">
                    <div v-for="(c, idx) in courseRankStats" :key="c.cursoId" class="qz-h-bar-row">
                      <span class="qz-h-bar-label">{{ idx + 1 }}° {{ c.curso }}</span>
                      <div class="qz-h-bar-track">
                        <div
                          class="qz-h-bar-fill"
                          :style="{ width: Math.min(100, (c.promedio / 5) * 100) + '%', backgroundColor: '#6a5ae0' }"
                        ></div>
                      </div>
                      <span class="qz-h-bar-val">{{ c.promedio.toFixed(2) }} ({{ c.count }} est.)</span>
                    </div>
                  </div>
                </section>

                <!-- 4. ÁREAS POR GRADO -->
                <section v-else-if="activeChart === 'areas-grado'" class="qz-card">
                  <div class="qz-section-head">
                    <h2 class="qz-section-title">Promedio por Área en el Filtro Actual</h2>
                    <div class="qz-mini-actions qz-no-print">
                      <button type="button" class="qz-filter-pill" @click="toggleAllAreas(true)">
                        Mostrar Todas
                      </button>
                      <button type="button" class="qz-filter-pill" @click="toggleAllAreas(false)">
                        Ocultar Todas
                      </button>
                    </div>
                  </div>

                  <div class="qz-area-chips qz-no-print">
                    <button
                      v-for="a in areaStats"
                      :key="`chip-${a.areaId}`"
                      type="button"
                      class="qz-filter-pill"
                      :class="{ 'is-active': !hiddenAreaIds.includes(a.areaId) }"
                      @click="toggleAreaVisibility(a.areaId)"
                    >
                      {{ a.areaName }}
                    </button>
                  </div>

                  <div class="qz-bars-list" role="img" aria-label="Comparativa de promedios por área">
                    <div v-for="a in visibleAreaStats" :key="a.areaId" class="qz-h-bar-row">
                      <span class="qz-h-bar-label">{{ a.areaName }}</span>
                      <div class="qz-h-bar-track">
                        <div
                          class="qz-h-bar-fill"
                          :style="{
                            width: a.promedio ? Math.min(100, (a.promedio / 5) * 100) + '%' : '0%',
                            backgroundColor: a.color || '#6a5ae0',
                          }"
                        ></div>
                      </div>
                      <span class="qz-h-bar-val">{{ a.promedio ?? "-" }} (Perd: {{ a.lostCount }})</span>
                    </div>
                  </div>
                </section>

                <!-- 5. RENDIMIENTO POR ALUMNO -->
                <section v-else-if="activeChart === 'alumno'" class="qz-card">
                  <h2 class="qz-section-title">
                    Rendimiento por Alumno: {{ selectedStudentObj ? (formatPersonName(selectedStudentObj) || selectedStudentObj.nombre) : "-" }}
                  </h2>

                  <div v-if="studentPeriodsAxis.length" class="qz-svg-wrap">
                    <h3 class="qz-section-subtitle">Evolución por periodo (General y por asignatura)</h3>
                    <div class="qz-legend-row">
                      <button
                        v-for="ser in studentAllSeries"
                        :key="ser.id"
                        type="button"
                        class="qz-legend-btn"
                        :class="{ 'is-muted': hiddenStudentSeries.includes(ser.id) }"
                        @click="toggleStudentSeries(ser.id)"
                      >
                        <i class="qz-dot" :style="{ backgroundColor: ser.color }"></i>
                        <span>{{ ser.label }}</span>
                      </button>
                    </div>
                    <svg viewBox="0 0 560 190" class="qz-line-svg" role="img" aria-label="Evolución del promedio general y por asignatura">
                      <line x1="42" y1="20" x2="530" y2="20" class="qz-grid-line" />
                      <line x1="42" y1="80" x2="530" y2="80" class="qz-grid-line" />
                      <line x1="42" y1="140" x2="530" y2="140" class="qz-grid-line" />
                      <text x="8" y="24" class="qz-svg-axis">5.0</text>
                      <text x="8" y="84" class="qz-svg-axis">3.0</text>
                      <text x="8" y="144" class="qz-svg-axis">1.0</text>

                      <g v-for="(ax, idx) in studentAxisCoords" :key="`ax-${idx}`">
                        <line :x1="ax.x" y1="20" :x2="ax.x" y2="140" class="qz-grid-line" />
                        <text :x="ax.x" y="164" text-anchor="middle" class="qz-svg-axis">
                          {{ ax.label }}
                        </text>
                      </g>

                      <g v-for="ser in visibleStudentSeries" :key="`ser-${ser.id}`">
                        <polyline
                          v-if="ser.polyline"
                          :points="ser.polyline"
                          fill="none"
                          :stroke="ser.color"
                          :stroke-width="ser.isGeneral ? 3.2 : 1.8"
                          :stroke-dasharray="ser.isGeneral ? '' : '4 2'"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                        <g v-for="(pt, pi) in ser.points" :key="`pt-${ser.id}-${pi}`">
                          <circle :cx="pt.x" :cy="pt.y" :r="ser.isGeneral ? 4.5 : 3.2" :fill="ser.color">
                            <title>{{ ser.label }} · {{ pt.label }}: {{ pt.val.toFixed(2) }}</title>
                          </circle>
                          <text
                            v-if="ser.isGeneral"
                            :x="pt.x"
                            :y="pt.y - 8"
                            text-anchor="middle"
                            class="qz-svg-val"
                          >
                            {{ pt.val.toFixed(2) }}
                          </text>
                        </g>
                      </g>
                    </svg>
                  </div>

                  <div class="qz-bars-list" style="margin-top: 14px">
                    <div v-for="a in studentAreaBars" :key="a.areaId" class="qz-h-bar-row">
                      <span class="qz-h-bar-label">{{ a.areaName }}</span>
                      <div class="qz-h-bar-track">
                        <div
                          class="qz-h-bar-fill"
                          :style="{
                            width: a.grade != null ? Math.min(100, (a.grade / 5) * 100) + '%' : '0%',
                            backgroundColor: a.color || '#6a5ae0',
                          }"
                        ></div>
                      </div>
                      <span class="qz-h-bar-val">{{ a.grade != null ? a.grade.toFixed(1) : "-" }}</span>
                    </div>
                  </div>
                </section>

                <!-- Tabla accesible debajo de cada gráfica -->
                <section class="qz-card qz-table-card">
                  <h3 class="qz-section-subtitle">Datos tabulares de la gráfica</h3>
                  <div class="qz-table-scroll">
                    <table class="qz-data-table">
                      <thead>
                        <tr>
                          <th v-for="col in accessibleTable.headers" :key="col">{{ col }}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(row, idx) in accessibleTable.rows" :key="idx">
                          <td v-for="(cell, ci) in row" :key="ci">{{ cell }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            </template>
          </div>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import axios from "axios";
import XLSX from "xlsx-js-style";
import jsPDF from "jspdf";
import {
  IonPage,
  IonContent,
  IonIcon,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  onIonViewWillEnter,
} from "@ionic/vue";
import {
  arrowBackOutline,
  barChartOutline,
  pieChartOutline,
  trophyOutline,
  layersOutline,
  personOutline,
  gridOutline,
  chevronForwardOutline,
  downloadOutline,
  printOutline,
} from "ionicons/icons";
import { selectedYear, tokenHeader, usuarioGet } from "../globalService";
import { formatPersonName, syncNameOrder } from "../utils/nameFormat";

const router = useRouter();
const route = useRoute();
const usuario = ref(usuarioGet() || {});

const year = ref(Number(selectedYear() || new Date().getFullYear()));
const availableYears = computed(() => {
  const curr = new Date().getFullYear();
  return Array.from(new Set([curr - 1, curr, curr + 1, Number(year.value) || curr])).sort((a, b) => b - a);
});

const activeChart = ref(null); // null | 'areas' | 'global' | 'grados' | 'areas-grado' | 'alumno'
const chartCards = [
  {
    id: "areas",
    title: "Rendimiento por Áreas",
    desc: "Porcentaje de estudiantes por nivel de desempeño en cada asignatura.",
    icon: pieChartOutline,
    iconClass: "qz-icon--purple",
  },
  {
    id: "global",
    title: "Estadística Global",
    desc: "Resumen institucional personalizable por periodo, sede, grado y curso.",
    icon: barChartOutline,
    iconClass: "qz-icon--blue",
  },
  {
    id: "grados",
    title: "Mejores Grados por Sede",
    desc: "Comparativa de promedio general entre grados y grupos.",
    icon: trophyOutline,
    iconClass: "qz-icon--amber",
  },
  {
    id: "areas-grado",
    title: "Áreas por Grado",
    desc: "Correlación de promedios por área con control de series visibles.",
    icon: layersOutline,
    iconClass: "qz-icon--green",
  },
  {
    id: "alumno",
    title: "Rendimiento por Alumno",
    desc: "Evolución por periodo y desempeño por área de cada estudiante.",
    icon: personOutline,
    iconClass: "qz-icon--cyan",
  },
  {
    id: "sabana",
    title: "Consolidado por Grado",
    desc: "Ir directamente a la Sábana de Notas con los filtros aplicados.",
    icon: gridOutline,
    iconClass: "qz-icon--rose",
  },
];

const activeCardMeta = computed(() => chartCards.find((c) => c.id === activeChart.value));

const cursos = ref([]);
const periodos = ref([]);
const selectedPeriodKey = ref("F");
const selectedSedeId = ref(null);
const selectedGradeLevelId = ref(null);
const selectedCourseId = ref(null);
const selectedStudentId = ref(null);
const hiddenAreaIds = ref([]);
const hiddenStudentSeries = ref([]);

const sabana = ref(null);
const loading = ref(false);
const errorMsg = ref("");
const isRestoring = ref(true);

const mode = computed(() => (selectedPeriodKey.value === "F" ? "annual" : "period"));

const sedes = computed(() => {
  const map = new Map();
  for (const c of cursos.value) {
    if (c.sede?.id && !map.has(c.sede.id)) map.set(c.sede.id, { id: c.sede.id, name: c.sede.name });
  }
  return Array.from(map.values()).sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es"));
});

const coursesBySede = computed(() =>
  selectedSedeId.value ? cursos.value.filter((c) => c.sede?.id === selectedSedeId.value) : cursos.value,
);

const gradeLevels = computed(() => {
  const map = new Map();
  for (const c of coursesBySede.value) {
    const gl = c.educationGradeLevel;
    if (gl?.id && !map.has(gl.id)) map.set(gl.id, { id: gl.id, name: gl.name, order: gl.order ?? 9999 });
  }
  return Array.from(map.values()).sort((a, b) => a.order - b.order);
});

const filteredCourses = computed(() => {
  const list = selectedGradeLevelId.value
    ? coursesBySede.value.filter((c) => c.educationGradeLevel?.id === selectedGradeLevelId.value)
    : coursesBySede.value;
  return [...list].sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es"));
});

const activeStudents = computed(() => (sabana.value?.students || []).filter((s) => !s.excluido));
const escalaDesc = computed(() => [...(sabana.value?.escalaDesempeno || [])].reverse());

const appliedFiltersLabel = computed(() => {
  const parts = [`Año ${year.value}`];
  parts.push(mode.value === "annual" ? "Final (F)" : sabana.value?.period?.name || `Periodo ${selectedPeriodKey.value}`);
  if (selectedSedeId.value) {
    parts.push(`Sede: ${sedes.value.find((s) => s.id === selectedSedeId.value)?.name || selectedSedeId.value}`);
  }
  if (selectedGradeLevelId.value) {
    parts.push(`Grado: ${gradeLevels.value.find((g) => g.id === selectedGradeLevelId.value)?.name || selectedGradeLevelId.value}`);
  }
  if (selectedCourseId.value) {
    parts.push(`Curso: ${cursos.value.find((c) => c.id === selectedCourseId.value)?.name || selectedCourseId.value}`);
  }
  return parts.join(" · ");
});

const areaStats = computed(() => {
  const cols = sabana.value?.columns || [];
  const levels = escalaDesc.value;
  return cols.map((col) => {
    const counts = new Map(levels.map((l) => [l.key, 0]));
    let sum = 0;
    let total = 0;
    let lostCount = 0;
    for (const s of activeStudents.value) {
      const cell = s.areas?.[col.areaId];
      if (!cell || cell.grade == null) continue;
      total += 1;
      sum += Number(cell.grade);
      const key = cell.desempeno?.key;
      if (key && counts.has(key)) counts.set(key, counts.get(key) + 1);
      if (key === "bajo") lostCount += 1;
    }
    const avg = total ? Math.round((sum / total) * 100) / 100 : null;
    const segments = levels.map((l) => {
      const count = counts.get(l.key) || 0;
      return {
        key: l.key,
        label: l.label,
        color: l.color,
        count,
        pct: total ? Math.round((count / total) * 100) : 0,
      };
    });
    const avgLvl = levels.find((l) => avg != null && avg >= l.min && avg <= l.max);
    return {
      areaId: col.areaId,
      areaName: col.areaName,
      total,
      promedio: avg,
      lostCount,
      color: avgLvl?.color || "#6a5ae0",
      segments,
    };
  });
});

const visibleAreaStats = computed(() =>
  areaStats.value.filter((a) => !hiddenAreaIds.value.includes(a.areaId)),
);

const globalLevelStats = computed(() => {
  const levels = escalaDesc.value;
  const counts = new Map(levels.map((l) => [l.key, 0]));
  let total = 0;
  for (const s of activeStudents.value) {
    const k = s.promedioDesempeno?.key;
    if (!k || !counts.has(k)) continue;
    counts.set(k, counts.get(k) + 1);
    total += 1;
  }
  return levels.map((l) => {
    const count = counts.get(l.key) || 0;
    return {
      key: l.key,
      label: l.label,
      color: l.color,
      count,
      pct: total ? Math.round((count / total) * 100) : 0,
    };
  });
});

const globalApprovalPct = computed(() => {
  const total = globalLevelStats.value.reduce((s, g) => s + g.count, 0);
  if (!total) return 0;
  const bajo = globalLevelStats.value.find((g) => g.key === "bajo")?.count || 0;
  return Math.round(((total - bajo) / total) * 100);
});

const courseRankStats = computed(() => {
  const byCourse = new Map();
  for (const s of activeStudents.value) {
    const val = s.promedio ?? s.promedioParcial;
    if (val == null) continue;
    if (!byCourse.has(s.cursoId)) {
      byCourse.set(s.cursoId, { cursoId: s.cursoId, curso: s.curso, sum: 0, count: 0 });
    }
    const item = byCourse.get(s.cursoId);
    item.sum += Number(val);
    item.count += 1;
  }
  return Array.from(byCourse.values())
    .map((c) => ({ ...c, promedio: c.sum / c.count }))
    .sort((a, b) => b.promedio - a.promedio);
});

const selectedStudentObj = computed(() => {
  if (!activeStudents.value.length) return null;
  return (
    activeStudents.value.find((s) => Number(s.studentId) === Number(selectedStudentId.value)) ||
    activeStudents.value[0]
  );
});

const AREA_LINE_COLORS = [
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#ef4444",
  "#06b6d4",
  "#84cc16",
];

const studentPeriodsAxis = computed(() => {
  const st = selectedStudentObj.value;
  if (!st || !sabana.value?.periods?.length) return [];
  const axis = [];
  for (const p of sabana.value.periods) {
    let sum = 0;
    let count = 0;
    for (const cell of Object.values(st.areas || {})) {
      const g = cell?.history?.[String(p.id)]?.grade;
      if (g != null && Number.isFinite(Number(g))) {
        sum += Number(g);
        count += 1;
      }
    }
    if (count > 0) {
      axis.push({ key: String(p.id), label: p.name, generalVal: sum / count, isFinal: false });
    }
  }
  if (mode.value === "annual" && st.promedio != null) {
    axis.push({ key: "F", label: "Final", generalVal: Number(st.promedio), isFinal: true });
  }
  return axis;
});

const studentAxisCoords = computed(() => {
  const axis = studentPeriodsAxis.value;
  if (!axis.length) return [];
  const stepX = axis.length > 1 ? 450 / (axis.length - 1) : 0;
  return axis.map((ax, idx) => ({
    ...ax,
    x: axis.length === 1 ? 286 : 64 + idx * stepX,
  }));
});

const toSvgY = (val) => {
  const clamped = Math.max(1, Math.min(5, Number(val)));
  return 140 - ((clamped - 1) / 4) * 120;
};

const studentAllSeries = computed(() => {
  const st = selectedStudentObj.value;
  const coords = studentAxisCoords.value;
  if (!st || !coords.length) return [];

  const generalPoints = coords.map((ax) => ({
    x: ax.x,
    y: toSvgY(ax.generalVal),
    val: ax.generalVal,
    label: ax.label,
  }));

  const series = [
    {
      id: "general",
      label: "Promedio General",
      color: "#6a5ae0",
      isGeneral: true,
      points: generalPoints,
      polyline: generalPoints.map((p) => `${p.x},${p.y}`).join(" "),
    },
  ];

  const cols = sabana.value?.columns || [];
  cols.forEach((col, idx) => {
    const cell = st.areas?.[col.areaId];
    if (!cell) return;
    const pts = [];
    for (const ax of coords) {
      const raw = ax.isFinal
        ? (mode.value === "annual" ? cell.grade : null)
        : cell.history?.[ax.key]?.grade;
      if (raw != null && Number.isFinite(Number(raw))) {
        const val = Number(raw);
        pts.push({ x: ax.x, y: toSvgY(val), val, label: ax.label });
      }
    }
    if (!pts.length) return;
    series.push({
      id: `area-${col.areaId}`,
      label: col.areaName,
      color: AREA_LINE_COLORS[idx % AREA_LINE_COLORS.length],
      isGeneral: false,
      points: pts,
      polyline: pts.map((p) => `${p.x},${p.y}`).join(" "),
    });
  });

  return series;
});

const visibleStudentSeries = computed(() =>
  studentAllSeries.value.filter((s) => !hiddenStudentSeries.value.includes(s.id)),
);

function toggleStudentSeries(id) {
  if (hiddenStudentSeries.value.includes(id)) {
    hiddenStudentSeries.value = hiddenStudentSeries.value.filter((x) => x !== id);
  } else {
    hiddenStudentSeries.value = [...hiddenStudentSeries.value, id];
  }
}

const studentAreaBars = computed(() => {
  const st = selectedStudentObj.value;
  if (!st) return [];
  return (sabana.value?.columns || []).map((col) => {
    const cell = st.areas?.[col.areaId];
    return {
      areaId: col.areaId,
      areaName: col.areaName,
      grade: cell?.grade ?? null,
      color: cell?.desempeno?.color || "#6a5ae0",
    };
  });
});

const accessibleTable = computed(() => {
  if (activeChart.value === "areas") {
    return {
      headers: ["Área", "Estudiantes", "Promedio", ...escalaDesc.value.map((l) => l.shortLabel || l.label)],
      rows: areaStats.value.map((a) => [
        a.areaName,
        a.total,
        a.promedio ?? "-",
        ...a.segments.map((s) => `${s.count} (${s.pct}%)`),
      ]),
    };
  }
  if (activeChart.value === "global") {
    return {
      headers: ["Desempeño", "Estudiantes", "Porcentaje"],
      rows: globalLevelStats.value.map((g) => [g.label, g.count, `${g.pct}%`]),
    };
  }
  if (activeChart.value === "grados") {
    return {
      headers: ["Puesto", "Curso", "Estudiantes", "Promedio"],
      rows: courseRankStats.value.map((c, idx) => [`${idx + 1}°`, c.curso, c.count, c.promedio.toFixed(2)]),
    };
  }
  if (activeChart.value === "areas-grado") {
    return {
      headers: ["Área", "Promedio", "En Bajo"],
      rows: visibleAreaStats.value.map((a) => [a.areaName, a.promedio ?? "-", a.lostCount]),
    };
  }
  return {
    headers: ["Área", "Nota"],
    rows: studentAreaBars.value.map((a) => [a.areaName, a.grade != null ? a.grade.toFixed(1) : "-"]),
  };
});

function selectCard(id) {
  if (id === "sabana") {
    router.push({
      path: "/admin/sabana-notas",
      query: {
        anio: String(year.value),
        periodo: String(selectedPeriodKey.value),
        ...(selectedSedeId.value ? { sede: String(selectedSedeId.value) } : {}),
        ...(selectedGradeLevelId.value ? { grado: String(selectedGradeLevelId.value) } : {}),
        ...(selectedCourseId.value ? { curso: String(selectedCourseId.value) } : {}),
      },
    });
    return;
  }
  activeChart.value = id;
  if (id === "alumno") cargarSabana(true);
}

function toggleAreaVisibility(areaId) {
  if (hiddenAreaIds.value.includes(areaId)) {
    hiddenAreaIds.value = hiddenAreaIds.value.filter((id) => id !== areaId);
  } else {
    hiddenAreaIds.value = [...hiddenAreaIds.value, areaId];
  }
}

function toggleAllAreas(showAll) {
  hiddenAreaIds.value = showAll ? [] : areaStats.value.map((a) => a.areaId);
}

function goBack() {
  router.push("/admin/panel");
}

function onSedeChange() {
  if (selectedGradeLevelId.value && !gradeLevels.value.some((g) => g.id === selectedGradeLevelId.value)) {
    selectedGradeLevelId.value = null;
  }
  if (selectedCourseId.value && !filteredCourses.value.some((c) => c.id === selectedCourseId.value)) {
    selectedCourseId.value = null;
  }
  cargarSabana();
}

function onGradeChange() {
  if (selectedCourseId.value && !filteredCourses.value.some((c) => c.id === selectedCourseId.value)) {
    selectedCourseId.value = null;
  }
  cargarSabana();
}

function limpiarFiltros() {
  selectedSedeId.value = null;
  selectedGradeLevelId.value = null;
  selectedCourseId.value = null;
  hiddenAreaIds.value = [];
  if (periodos.value.length) selectedPeriodKey.value = String(periodos.value[0].id);
  cargarSabana();
}

async function cargarCatalogos() {
  const inst = usuario.value?.institute?.id;
  if (!inst) return;
  try {
    const [coursesRes, periodsRes] = await Promise.all([
      axios.get(`/courses?instituteId=${inst}`, tokenHeader()),
      axios.get(`/periods?instituteId=${inst}&exist=true`, tokenHeader()),
    ]);
    cursos.value = Array.isArray(coursesRes.data) ? coursesRes.data : [];
    periodos.value = Array.isArray(periodsRes.data) ? periodsRes.data : [];
    if (periodos.value.length && selectedPeriodKey.value === "F" && !route.query?.periodo) {
      selectedPeriodKey.value = String(periodos.value[0].id);
    }
  } catch (e) {
    console.error(e);
  }
}

async function cargarSabana(forceHistory = false) {
  const inst = usuario.value?.institute?.id;
  if (!inst) return;
  loading.value = true;
  errorMsg.value = "";
  try {
    const params = {
      instituteId: inst,
      year: year.value,
      mode: mode.value,
      history: forceHistory || activeChart.value === "alumno" ? "true" : "false",
    };
    if (selectedSedeId.value) params.sedeId = selectedSedeId.value;
    if (selectedGradeLevelId.value) params.gradeLevelId = selectedGradeLevelId.value;
    if (selectedCourseId.value) params.courseId = selectedCourseId.value;
    if (mode.value === "period") params.periodId = Number(selectedPeriodKey.value);

    const { data } = await axios.get("/period-reports/sabana", {
      ...tokenHeader(),
      params,
    });
    sabana.value = data;
    if (!selectedStudentId.value && activeStudents.value.length) {
      selectedStudentId.value = activeStudents.value[0].studentId;
    }
  } catch (e) {
    errorMsg.value = e?.response?.data?.message || "No fue posible cargar las estadísticas.";
  } finally {
    loading.value = false;
  }
}

function exportarExcel() {
  const tbl = accessibleTable.value;
  if (!tbl.rows.length) return;
  const rows = tbl.rows.map((r) => {
    const obj = {};
    tbl.headers.forEach((h, i) => {
      obj[h] = r[i];
    });
    return obj;
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Estadística");
  XLSX.writeFile(wb, `estadistica-${activeChart.value || "global"}-${year.value}.xlsx`);
}

function hexToRgbTuple(hex) {
  const clean = String(hex || "").replace("#", "");
  if (clean.length !== 6) return [106, 90, 224];
  const n = parseInt(clean, 16);
  if (!Number.isFinite(n)) return [106, 90, 224];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function exportarPdf() {
  const doc = new jsPDF({ unit: "mm", format: "letter", orientation: "portrait" });
  const m = 12;
  const contentW = 192;
  let y = 14;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text(activeCardMeta.value?.title || "Estadística Académica", m, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(appliedFiltersLabel.value, m, y, { maxWidth: contentW });
  y += 8;

  const ensureSpace = (h) => {
    if (y + h > 262) {
      doc.addPage();
      y = 14;
    }
  };

  if (activeChart.value === "areas") {
    for (const row of areaStats.value) {
      ensureSpace(12);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(row.areaName, m, y);
      doc.text(`Prom: ${row.promedio ?? "-"}`, m + contentW, y, { align: "right" });
      y += 2;
      let bx = m;
      for (const seg of row.segments) {
        const w = (contentW * seg.pct) / 100;
        if (w <= 0) continue;
        doc.setFillColor(...hexToRgbTuple(seg.color));
        doc.rect(bx, y, w, 5, "F");
        if (seg.pct >= 10) {
          doc.setFontSize(6.5);
          doc.setTextColor(255, 255, 255);
          doc.text(`${seg.pct}%`, bx + w / 2, y + 3.6, { align: "center" });
        }
        bx += w;
      }
      y += 9;
    }
  } else {
    const bars =
      activeChart.value === "global"
        ? globalLevelStats.value.map((g) => ({
            label: g.label,
            pct: g.pct,
            val: `${g.count} (${g.pct}%)`,
            color: g.color,
          }))
        : activeChart.value === "grados"
          ? courseRankStats.value.map((c, idx) => ({
              label: `${idx + 1}° ${c.curso}`,
              pct: Math.min(100, (c.promedio / 5) * 100),
              val: `${c.promedio.toFixed(2)} (${c.count} est.)`,
              color: "#6a5ae0",
            }))
          : activeChart.value === "areas-grado"
            ? visibleAreaStats.value.map((a) => ({
                label: a.areaName,
                pct: a.promedio ? Math.min(100, (a.promedio / 5) * 100) : 0,
                val: `${a.promedio ?? "-"} (Perd: ${a.lostCount})`,
                color: a.color || "#6a5ae0",
              }))
            : studentAreaBars.value.map((a) => ({
                label: a.areaName,
                pct: a.grade != null ? Math.min(100, (a.grade / 5) * 100) : 0,
                val: a.grade != null ? a.grade.toFixed(1) : "-",
                color: a.color || "#6a5ae0",
              }));

    for (const b of bars) {
      ensureSpace(9);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(String(b.label || ""), m, y + 3.5, { maxWidth: 56 });
      doc.setFillColor(226, 232, 240);
      doc.roundedRect(m + 60, y, 96, 4.5, 1.5, 1.5, "F");
      const fillW = Math.max(0, Math.min(96, (96 * b.pct) / 100));
      if (fillW > 0) {
        doc.setFillColor(...hexToRgbTuple(b.color));
        doc.roundedRect(m + 60, y, fillW, 4.5, 1.5, 1.5, "F");
      }
      doc.setFont("helvetica", "normal");
      doc.text(String(b.val), m + 160, y + 3.5);
      y += 7.5;
    }
  }

  const tbl = accessibleTable.value;
  if (tbl.rows.length) {
    y += 4;
    ensureSpace(14);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text("Datos tabulares", m, y);
    y += 5;
    const colW = contentW / tbl.headers.length;
    doc.setFontSize(7.5);
    tbl.headers.forEach((h, i) => {
      doc.text(String(h), m + i * colW, y, { maxWidth: colW - 2 });
    });
    y += 2;
    doc.line(m, y, m + contentW, y);
    y += 4;
    doc.setFont("helvetica", "normal");
    for (const row of tbl.rows) {
      ensureSpace(6);
      row.forEach((cell, i) => {
        doc.text(String(cell), m + i * colW, y, { maxWidth: colW - 2 });
      });
      y += 5;
    }
  }

  doc.save(`estadistica-${activeChart.value || "global"}-${year.value}.pdf`);
}

function restoreFromQuery() {
  const q = route.query || {};
  if (q.tipo && ["areas", "global", "grados", "areas-grado", "alumno"].includes(String(q.tipo))) {
    activeChart.value = String(q.tipo);
  }
  if (q.anio && Number.isFinite(Number(q.anio))) year.value = Number(q.anio);
  if (q.periodo) selectedPeriodKey.value = String(q.periodo);
  if (q.sede && Number.isFinite(Number(q.sede))) selectedSedeId.value = Number(q.sede);
  if (q.grado && Number.isFinite(Number(q.grado))) selectedGradeLevelId.value = Number(q.grado);
  if (q.curso && Number.isFinite(Number(q.curso))) selectedCourseId.value = Number(q.curso);
}

function syncToQuery() {
  if (isRestoring.value) return;
  const q = {};
  if (activeChart.value) q.tipo = activeChart.value;
  if (year.value) q.anio = String(year.value);
  if (selectedPeriodKey.value) q.periodo = String(selectedPeriodKey.value);
  if (selectedSedeId.value) q.sede = String(selectedSedeId.value);
  if (selectedGradeLevelId.value) q.grado = String(selectedGradeLevelId.value);
  if (selectedCourseId.value) q.curso = String(selectedCourseId.value);
  router.replace({ query: q }).catch(() => {});
}

watch([activeChart, year, selectedPeriodKey, selectedSedeId, selectedGradeLevelId, selectedCourseId], syncToQuery);

onIonViewWillEnter(async () => {
  restoreFromQuery();
  syncNameOrder();
  await cargarCatalogos();
  isRestoring.value = false;
  syncToQuery();
  await cargarSabana();
});
</script>

<style scoped>
.qz-stats-page {
  --background: var(--qz-color-purple-bg, #efeefc);
  background: var(--qz-color-purple-bg, #efeefc);
}
.qz-stats-wrapper {
  min-height: 100%;
  padding-bottom: 60px;
}
.qz-hero-header {
  background: linear-gradient(135deg, #6a5ae0 0%, #8275f0 100%);
  padding: max(20px, env(safe-area-inset-top)) 20px 26px;
  border-bottom-left-radius: 28px;
  border-bottom-right-radius: 28px;
  color: #ffffff;
}
.qz-hero-top {
  max-width: 1120px;
  margin: 0 auto 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.qz-back-btn {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.qz-hero-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.2);
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
}
.qz-hero-titles {
  max-width: 1120px;
  margin: 0 auto;
}
.qz-hero-badge-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 6px;
}
.qz-hero-tag {
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 800;
}
.qz-hero-title {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
}
.qz-hero-subtitle {
  margin: 4px 0 0;
  font-size: 13.5px;
  opacity: 0.9;
}
.qz-main-body {
  padding: 16px;
}
.qz-container {
  max-width: 1120px;
  margin: 0 auto;
}
.qz-cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px;
}
.qz-stat-card-btn {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border-radius: 20px;
  background: var(--qz-bg-surface, var(--ion-card-background, #ffffff));
  border: 1px solid rgba(106, 90, 224, 0.14);
  text-align: left;
  cursor: pointer;
  color: inherit;
  min-height: 88px;
}
.qz-card-icon-squircle {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
  background: #efeefc;
  color: #6a5ae0;
}
.qz-card-text {
  flex: 1;
}
.qz-card-title {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
}
.qz-card-desc {
  margin: 4px 0 0;
  font-size: 12.5px;
  color: var(--qz-text-muted, #64748b);
}
.qz-card-arrow {
  font-size: 18px;
  color: #94a3b8;
}
.qz-top-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}
.qz-export-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.qz-filter-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid rgba(106, 90, 224, 0.25);
  background: var(--qz-bg-surface, #ffffff);
  color: #6a5ae0;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}
.qz-filter-pill.is-active {
  background: #6a5ae0;
  color: #ffffff;
  border-color: #6a5ae0;
}
.qz-card {
  background: var(--qz-bg-surface, var(--ion-card-background, #ffffff));
  border-radius: 20px;
  padding: 16px;
  border: 1px solid rgba(106, 90, 224, 0.12);
  margin-bottom: 14px;
}
.qz-filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 12px;
}
.qz-field-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}
.qz-field-label {
  font-size: 11px;
  font-weight: 700;
  color: #6a5ae0;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}
.qz-compact-select {
  width: 100%;
  max-width: 100%;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 12px;
  background: rgba(106, 90, 224, 0.07);
  --padding-start: 0;
  --padding-end: 0;
}
.qz-applied-filters {
  margin-top: 10px;
  font-size: 12px;
  color: var(--qz-text-muted, #64748b);
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.qz-section-title {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 800;
}
.qz-section-subtitle {
  margin: 0 0 10px;
  font-size: 14px;
  font-weight: 700;
}
.qz-section-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.qz-mini-actions,
.qz-area-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}
.qz-legend-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
  font-size: 12px;
}
.qz-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.qz-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
}
.qz-bars-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.qz-stacked-head {
  display: flex;
  justify-content: space-between;
  font-size: 12.5px;
  font-weight: 700;
  margin-bottom: 4px;
}
.qz-stacked-bar {
  display: flex;
  height: 22px;
  border-radius: 8px;
  overflow: hidden;
  background: rgba(148, 163, 184, 0.18);
}
.qz-stacked-seg {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 10.5px;
  font-weight: 700;
}
.qz-h-bar-row {
  display: grid;
  grid-template-columns: minmax(110px, 190px) 1fr auto;
  align-items: center;
  gap: 10px;
  font-size: 12.5px;
}
.qz-h-bar-label {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.qz-h-bar-track {
  height: 14px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.2);
  overflow: hidden;
}
.qz-h-bar-fill {
  height: 100%;
  border-radius: 999px;
}
.qz-h-bar-val {
  font-weight: 700;
  font-size: 12px;
}
.qz-kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}
.qz-kpi-box {
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(106, 90, 224, 0.08);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.qz-kpi-box span {
  font-size: 11px;
  color: var(--qz-text-muted, #64748b);
}
.qz-kpi-box strong {
  font-size: 18px;
  font-weight: 800;
}
.qz-svg-wrap {
  width: 100%;
  overflow-x: auto;
}
.qz-line-svg {
  width: 100%;
  max-width: 720px;
  height: auto;
}
.qz-legend-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 11.5px;
  font-weight: 600;
  color: inherit;
  cursor: pointer;
}
.qz-legend-btn.is-muted {
  opacity: 0.4;
  text-decoration: line-through;
}
.qz-grid-line {
  stroke: rgba(148, 163, 184, 0.35);
  stroke-dasharray: 3 3;
}
.qz-svg-axis {
  font-size: 10px;
  fill: #64748b;
}
.qz-svg-val {
  font-size: 10px;
  font-weight: 700;
  fill: #6a5ae0;
}
.qz-table-scroll {
  overflow-x: auto;
}
.qz-data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}
.qz-data-table th,
.qz-data-table td {
  padding: 8px 6px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.22);
  text-align: left;
}
.qz-state-box {
  text-align: center;
  padding: 28px 16px;
}
.qz-state-error {
  color: #dc2626;
}
@media (max-width: 520px) {
  .qz-h-bar-row {
    grid-template-columns: 1fr auto;
  }
  .qz-h-bar-track {
    grid-column: 1 / -1;
    order: 3;
  }
}
:global(body.dark) .qz-stats-page,
:global(html.dark) .qz-stats-page,
:global(.dark) .qz-stats-page {
  --background: #141028;
  background: #141028;
  color: #f8fafc;
}
:global(body.dark) .qz-stat-card-btn,
:global(html.dark) .qz-stat-card-btn,
:global(.dark) .qz-stat-card-btn,
:global(body.dark) .qz-card,
:global(html.dark) .qz-card,
:global(.dark) .qz-card {
  background: #1e183a;
  border-color: rgba(181, 169, 255, 0.16);
  color: #f8fafc;
}
:global(body.dark) .qz-filter-pill,
:global(html.dark) .qz-filter-pill,
:global(.dark) .qz-filter-pill {
  background: #251e45;
  color: #c4b5fd;
  border-color: rgba(181, 169, 255, 0.25);
}
:global(body.dark) .qz-filter-pill.is-active,
:global(html.dark) .qz-filter-pill.is-active,
:global(.dark) .qz-filter-pill.is-active {
  background: #6a5ae0;
  color: #ffffff;
}
</style>

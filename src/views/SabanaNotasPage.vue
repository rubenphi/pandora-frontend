<template>
  <ion-page class="ion-page qz-sabana-page">
    <ion-content :fullscreen="true" class="qz-sabana-content">
      <div class="qz-sabana-wrapper">
        <!-- CABECERA SOLO IMPRESIÓN / PDF (con branding institucional offline) -->
        <div class="qz-print-header" v-if="sabana">
          <div class="qz-print-brand" :style="{ borderBottomColor: branding.primaryColor || '#4C1D95' }">
            <img
              v-if="branding.logoDataUrl"
              :src="branding.logoDataUrl"
              alt="Escudo institucional"
              class="qz-print-logo"
            />
            <div>
              <h2 class="qz-print-inst">{{ branding.instituteName || sabana.instituteName }}</h2>
              <p class="qz-print-sub">
                Sábana de Notas · Año {{ year }} ·
                {{ mode === "annual" ? "Consolidado Final (F)" : `Periodo ${sabana.period?.name || ""}` }}
                <span v-if="selectedCourseLabel"> · {{ selectedCourseLabel }}</span>
              </p>
            </div>
          </div>
        </div>

        <!-- 1. CABECERA HERO QUEEZY -->
        <header class="qz-hero-header qz-no-print">
          <div class="qz-hero-top">
            <button
              type="button"
              class="qz-back-btn"
              title="Volver al Panel"
              @click="goBack"
            >
              <ion-icon :icon="arrowBackOutline" />
            </button>

            <div class="qz-hero-status-pill">
              <ion-icon :icon="gridOutline" />
              <span>{{ mode === "annual" ? "Consolidado Final (F)" : "Sábana por Periodo" }}</span>
            </div>

            <div style="width: 44px"></div>
          </div>

          <div class="qz-hero-titles">
            <div class="qz-hero-badge-row">
              <span class="qz-hero-tag">ESTADÍSTICA TABLA</span>
              <span class="qz-hero-tag qz-hero-tag--subtle">AÑO LECTIVO: {{ year }}</span>
            </div>
            <h1 class="qz-hero-title">Sábana de Notas</h1>
            <p class="qz-hero-subtitle">
              Matriz consolidada por curso y grado para detectar áreas perdidas, notas faltantes e inasistencias.
            </p>
          </div>
        </header>

        <!-- 2. CUERPO PRINCIPAL -->
        <main class="qz-main-body">
          <div class="qz-container">
            <!-- MODOS DE VISTA -->
            <div class="qz-segment-wrap qz-no-print">
              <div class="qz-tabs-nav" role="tablist" aria-label="Modo de vista">
                <button
                  type="button"
                  role="tab"
                  :aria-selected="viewMode === 'areas'"
                  class="qz-tab-btn"
                  :class="{ 'is-active': viewMode === 'areas' }"
                  @click="viewMode = 'areas'"
                >
                  <ion-icon :icon="gridOutline" />
                  <span class="qz-tab-label">Por Áreas</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  :aria-selected="viewMode === 'fallas'"
                  class="qz-tab-btn"
                  :class="{ 'is-active': viewMode === 'fallas' }"
                  @click="viewMode = 'fallas'"
                >
                  <ion-icon :icon="calendarOutline" />
                  <span class="qz-tab-label">Por Fallas</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  :aria-selected="viewMode === 'puestos'"
                  class="qz-tab-btn"
                  :class="{ 'is-active': viewMode === 'puestos' }"
                  @click="viewMode = 'puestos'"
                >
                  <ion-icon :icon="trophyOutline" />
                  <span class="qz-tab-label">Puestos</span>
                </button>
              </div>
            </div>

            <!-- FILTROS PRINCIPALES -->
            <section class="qz-card qz-no-print">
              <div class="qz-filters-head">
                <div class="qz-card-title-group">
                  <div class="qz-card-icon-squircle qz-icon--purple">
                    <ion-icon :icon="optionsOutline" />
                  </div>
                  <div>
                    <h2 class="qz-card-title">Filtros de consulta</h2>
                    <p class="qz-card-sub">Selecciona año, grado/curso, periodo o historial comparativo.</p>
                  </div>
                </div>

                <div class="qz-export-actions">
                  <button
                    type="button"
                    class="qz-btn qz-btn--ghost qz-touch-btn"
                    :disabled="loading || !filteredStudents.length || !puede('informes', 'exportar')"
                    @click="exportarExcel"
                  >
                    <ion-icon :icon="downloadOutline" />
                    <span>Excel</span>
                  </button>
                  <button
                    type="button"
                    class="qz-btn qz-btn--ghost qz-touch-btn"
                    :disabled="loading || !filteredStudents.length"
                    @click="imprimirSabana"
                  >
                    <ion-icon :icon="printOutline" />
                    <span>Imprimir / PDF</span>
                  </button>
                </div>
              </div>

              <div class="qz-sabana-filters-grid">
                <ion-item lines="none" class="qz-field">
                  <ion-label position="stacked">Año lectivo</ion-label>
                  <ion-select v-model="year" interface="popover" @ionChange="cargarSabana">
                    <ion-select-option v-for="y in availableYears" :key="y" :value="y">
                      {{ y }}
                    </ion-select-option>
                  </ion-select>
                </ion-item>

                <ion-item v-if="sedes.length > 1" lines="none" class="qz-field">
                  <ion-label position="stacked">Sede</ion-label>
                  <ion-select v-model="selectedSedeId" interface="popover" @ionChange="onSedeChange">
                    <ion-select-option :value="null">Todas las sedes</ion-select-option>
                    <ion-select-option v-for="s in sedes" :key="s.id" :value="s.id">
                      {{ s.name }}
                    </ion-select-option>
                  </ion-select>
                </ion-item>

                <ion-item lines="none" class="qz-field">
                  <ion-label position="stacked">Grado</ion-label>
                  <ion-select v-model="selectedGradeLevelId" interface="popover" @ionChange="onGradeChange">
                    <ion-select-option :value="null">Todos los grados</ion-select-option>
                    <ion-select-option v-for="g in gradeLevels" :key="g.id" :value="g.id">
                      {{ g.name }}
                    </ion-select-option>
                  </ion-select>
                </ion-item>

                <div class="qz-course-nav">
                  <button
                    type="button"
                    class="qz-nav-step-btn"
                    title="Curso anterior"
                    :disabled="filteredCourses.length <= 1"
                    @click="stepCourse(-1)"
                  >
                    <ion-icon :icon="chevronBackOutline" />
                  </button>
                  <ion-item lines="none" class="qz-field qz-course-item">
                    <ion-label position="stacked">Curso</ion-label>
                    <ion-select v-model="selectedCourseId" interface="popover" @ionChange="cargarSabana">
                      <ion-select-option :value="null">Todos los cursos</ion-select-option>
                      <ion-select-option v-for="c in filteredCourses" :key="c.id" :value="c.id">
                        {{ c.name }}
                      </ion-select-option>
                    </ion-select>
                  </ion-item>
                  <button
                    type="button"
                    class="qz-nav-step-btn"
                    title="Curso siguiente"
                    :disabled="filteredCourses.length <= 1"
                    @click="stepCourse(1)"
                  >
                    <ion-icon :icon="chevronForwardOutline" />
                  </button>
                </div>

                <ion-item lines="none" class="qz-field">
                  <ion-label position="stacked">Periodo</ion-label>
                  <ion-select v-model="selectedPeriodKey" interface="popover" @ionChange="cargarSabana">
                    <ion-select-option v-for="p in periodos" :key="p.id" :value="String(p.id)">
                      {{ p.name }}
                    </ion-select-option>
                    <ion-select-option value="F">F (Final Anual)</ion-select-option>
                  </ion-select>
                </ion-item>
              </div>

              <!-- FILA DE FILTROS SECUNDARIOS Y DESEMPEÑO -->
              <div class="qz-sabana-subfilters">
                <div class="qz-toggles-row">
                  <label class="qz-toggle-pill qz-touch-btn" v-if="viewMode === 'areas'">
                    <input type="checkbox" v-model="showHistory" @change="cargarSabana" />
                    <span>Mostrar Historial (1P–4P + F)</span>
                  </label>
                  <label class="qz-toggle-pill qz-touch-btn">
                    <input type="checkbox" v-model="hideRetired" />
                    <span>Ocultar retirados</span>
                  </label>
                </div>

                <div class="qz-search-group">
                  <ion-item lines="none" class="qz-field qz-search-field-sel">
                    <ion-label position="stacked">Filtrar por</ion-label>
                    <ion-select v-model="searchField" interface="popover">
                      <ion-select-option value="student">Estudiante</ion-select-option>
                      <ion-select-option value="course">Curso</ion-select-option>
                      <ion-select-option value="status">Estado / Alerta</ion-select-option>
                    </ion-select>
                  </ion-item>

                  <ion-item v-if="searchField !== 'status'" lines="none" class="qz-field qz-search-input-wrap">
                    <ion-label position="stacked">{{ searchField === 'student' ? 'Buscar estudiante' : 'Buscar curso' }}</ion-label>
                    <ion-input
                      v-model="searchText"
                      type="search"
                      :clear-input="true"
                      :placeholder="searchField === 'student' ? 'Nombre o código...' : 'Nombre del curso...'"
                    />
                  </ion-item>
                  <ion-item v-else lines="none" class="qz-field qz-search-input-wrap">
                    <ion-label position="stacked">Estado</ion-label>
                    <ion-select v-model="statusFilter" interface="popover">
                      <ion-select-option value="all">Todos los estados</ion-select-option>
                      <ion-select-option value="lost">Con áreas perdidas</ion-select-option>
                      <ion-select-option value="missing">Con notas faltantes</ion-select-option>
                      <ion-select-option value="retired">Solo Retirados (Ret)</ion-select-option>
                      <ion-select-option value="dropout">Solo Desertores (Des)</ion-select-option>
                    </ion-select>
                  </ion-item>
                </div>
              </div>

              <!-- FILTROS RÁPIDOS DE PUESTOS (Top 10 / Top 20 / Todos / Área) -->
              <div class="qz-perf-filters" v-if="viewMode === 'puestos'">
                <button
                  v-for="opt in puestosLimitOptions"
                  :key="opt.value ?? 'all'"
                  type="button"
                  class="qz-filter-pill"
                  :class="{ 'is-active': puestosLimit === opt.value }"
                  @click="puestosLimit = opt.value"
                >
                  {{ opt.label }}
                </button>

                <ion-item lines="none" class="qz-select-field qz-puestos-area-select">
                  <ion-select
                    v-model="puestosAreaId"
                    interface="popover"
                    placeholder="Promedio general"
                  >
                    <ion-select-option :value="null">Ranking: Promedio general</ion-select-option>
                    <ion-select-option v-for="col in visibleColumns" :key="col.areaId" :value="col.areaId">
                      Área: {{ col.areaName }}
                    </ion-select-option>
                  </ion-select>
                </ion-item>
              </div>

              <!-- FILTROS RÁPIDOS DE DESEMPEÑO (S / A / B / P) -->
              <div class="qz-perf-filters" v-if="viewMode === 'areas'">
                <button
                  type="button"
                  class="qz-filter-pill"
                  :class="{ 'is-active': perfFilter === 'ALL' }"
                  @click="perfFilter = 'ALL'"
                >
                  Todos ({{ baseStudents.length }})
                </button>
                <button
                  v-for="item in perfButtons"
                  :key="item.key"
                  type="button"
                  class="qz-filter-pill"
                  :class="{ 'is-active': perfFilter === item.key }"
                  :style="perfFilter === item.key && item.color ? { backgroundColor: item.color, borderColor: item.color, color: contrastText(item.color) } : {}"
                  @click="perfFilter = perfFilter === item.key ? 'ALL' : item.key"
                >
                  ({{ item.shortCode }}) {{ item.label }}
                </button>
              </div>
            </section>

            <!-- RESUMEN RÁPIDO -->
            <section class="qz-sabana-stats" v-if="sabana && !loading">
              <div class="qz-stat-chip">
                <span class="qz-stat-label">Activos</span>
                <strong class="qz-stat-value">{{ sabana.summary?.activeStudents ?? 0 }}</strong>
              </div>
              <div class="qz-stat-chip">
                <span class="qz-stat-label">Retirados (Ret)</span>
                <strong class="qz-stat-value">{{ sabana.summary?.retiredCount ?? 0 }}</strong>
              </div>
              <div class="qz-stat-chip">
                <span class="qz-stat-label">Desertores (Des)</span>
                <strong class="qz-stat-value">{{ sabana.summary?.dropoutCount ?? 0 }}</strong>
              </div>
              <div class="qz-stat-chip qz-stat-chip--danger">
                <span class="qz-stat-label">Áreas perdidas</span>
                <strong class="qz-stat-value">{{ sabana.summary?.totalAreasPerdidas ?? 0 }}</strong>
              </div>
              <div class="qz-stat-chip qz-stat-chip--warn">
                <span class="qz-stat-label">Notas faltantes</span>
                <strong class="qz-stat-value">{{ sabana.summary?.totalNotasFaltantes ?? 0 }}</strong>
              </div>
              <div class="qz-stat-chip">
                <span class="qz-stat-label">Promedio general</span>
                <strong class="qz-stat-value">{{ formatGrade(sabana.summary?.promedioGeneral) }}</strong>
              </div>
            </section>

            <!-- TABLA CONSOLIDADA -->
            <section class="qz-card qz-sabana-table-card">
              <div v-if="loading" class="qz-note">Cargando sábana de notas...</div>
              <div v-else-if="errorMsg" class="qz-note qz-note--error">{{ errorMsg }}</div>
              <div v-else-if="!filteredStudents.length" class="qz-empty-hint">
                No hay estudiantes para los filtros seleccionados.
              </div>

              <div v-else-if="viewMode === 'puestos'">
                <!-- VISTA DESKTOP: TABLA DE PUESTOS -->
                <div class="qz-table-scroll qz-sabana-scroll qz-desktop-only">
                  <table class="qz-sabana-table">
                    <thead>
                      <tr>
                        <th class="col-num sticky-col-1">Puesto</th>
                        <th class="col-student sticky-col-2">Estudiante</th>
                        <th v-if="!selectedCourseId" class="col-course">Curso</th>
                        <th class="col-summary">{{ puestosAreaId ? "Nota Área" : "Promedio" }}</th>
                        <th class="col-summary">Áreas Perd.</th>
                        <th class="col-summary">Notas Falt.</th>
                        <th class="col-summary">Desempeño</th>
                        <th class="col-obs qz-no-print">Obs.</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="r in rankedStudents" :key="`rank-${r.cursoId}-${r.studentId}`">
                        <td class="col-num sticky-col-1">
                          <span
                            class="qz-rank-badge"
                            :class="{
                              'is-gold': r.puesto === 1,
                              'is-silver': r.puesto === 2,
                              'is-bronze': r.puesto === 3,
                            }"
                          >
                            {{ r.puesto }}°
                          </span>
                        </td>
                        <td class="col-student sticky-col-2">
                          <div class="qz-student-name">{{ formatPersonName(r) || r.nombre }}</div>
                        </td>
                        <td v-if="!selectedCourseId" class="col-course">{{ r.curso }}</td>
                        <td
                          class="col-summary col-prom"
                          :style="r.rankDesempeno?.color ? { backgroundColor: r.rankDesempeno.color, color: contrastText(r.rankDesempeno.color) } : {}"
                        >
                          {{ formatGrade(r.rankScore) }}
                        </td>
                        <td class="col-summary" :class="{ 'is-lost-count': r.areasPerdidas > 0 }">
                          {{ r.areasPerdidas }}
                        </td>
                        <td class="col-summary">{{ r.notasFaltantes }}</td>
                        <td class="col-summary">
                          <span
                            v-if="r.rankDesempeno"
                            class="qz-perf-chip"
                            :style="{ backgroundColor: r.rankDesempeno.color, color: contrastText(r.rankDesempeno.color) }"
                          >
                            {{ r.rankDesempeno.label || r.rankDesempeno.shortLabel }}
                          </span>
                          <span v-else>—</span>
                        </td>
                        <td class="col-obs qz-no-print">
                          <button
                            type="button"
                            class="qz-obs-btn"
                            title="Abrir Observador del estudiante"
                            @click="irAObservador(r)"
                          >
                            <ion-icon :icon="eyeOutline" />
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- VISTA MÓVIL: TARJETAS DE PUESTOS -->
                <div class="qz-mobile-cards qz-mobile-only qz-no-print">
                  <article
                    v-for="r in rankedStudents"
                    :key="`mrank-${r.cursoId}-${r.studentId}`"
                    class="qz-mobile-student-card"
                  >
                    <div class="qz-mobile-student-head">
                      <div>
                        <div class="qz-mobile-student-title">
                          <span
                            class="qz-rank-badge"
                            :class="{
                              'is-gold': r.puesto === 1,
                              'is-silver': r.puesto === 2,
                              'is-bronze': r.puesto === 3,
                            }"
                          >
                            {{ r.puesto }}°
                          </span>
                          <span>{{ formatPersonName(r) || r.nombre }}</span>
                        </div>
                        <div class="qz-mobile-student-meta">
                          <span>{{ r.curso }}</span>
                          <span v-if="r.rankDesempeno"> · {{ r.rankDesempeno.label }}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        class="qz-obs-btn"
                        title="Abrir Observador"
                        @click="irAObservador(r)"
                      >
                        <ion-icon :icon="eyeOutline" />
                      </button>
                    </div>
                    <div class="qz-mobile-metrics">
                      <div
                        class="qz-metric-box"
                        :style="r.rankDesempeno?.color ? { backgroundColor: r.rankDesempeno.color, color: contrastText(r.rankDesempeno.color), borderColor: r.rankDesempeno.color } : {}"
                      >
                        <span :style="r.rankDesempeno?.color ? { color: contrastText(r.rankDesempeno.color), opacity: 0.9 } : {}">
                          {{ puestosAreaId ? "Nota Área" : "Promedio" }}
                        </span>
                        <strong :style="r.rankDesempeno?.color ? { color: contrastText(r.rankDesempeno.color) } : {}">
                          {{ formatGrade(r.rankScore) }}
                        </strong>
                      </div>
                      <div class="qz-metric-box">
                        <span>Áreas Perd.</span>
                        <strong :class="{ 'is-lost-count': r.areasPerdidas > 0 }">{{ r.areasPerdidas }}</strong>
                      </div>
                      <div class="qz-metric-box">
                        <span>Notas Falt.</span>
                        <strong>{{ r.notasFaltantes }}</strong>
                      </div>
                    </div>
                  </article>
                </div>
              </div>

              <div v-else>
                <!-- VISTA DESKTOP: TABLA CONSOLIDADA -->
                <div class="qz-table-scroll qz-sabana-scroll qz-desktop-only">
                  <table class="qz-sabana-table">
                  <thead>
                    <tr>
                      <th class="col-num sticky-col-1" :rowspan="showHistory && viewMode === 'areas' ? 2 : 1">#</th>
                      <th class="col-student sticky-col-2" :rowspan="showHistory && viewMode === 'areas' ? 2 : 1">Estudiante</th>
                      <th v-if="!selectedCourseId" class="col-course" :rowspan="showHistory && viewMode === 'areas' ? 2 : 1">Curso</th>
                      <th class="col-flag" :rowspan="showHistory && viewMode === 'areas' ? 2 : 1" title="Retirado">Ret</th>
                      <th class="col-flag" :rowspan="showHistory && viewMode === 'areas' ? 2 : 1" title="Desertor">Des</th>

                      <th
                        v-for="col in visibleColumns"
                        :key="`h-${col.areaId}`"
                        class="col-area"
                        :colspan="showHistory && viewMode === 'areas' ? (sabana.periods?.length || 0) + 1 : 1"
                        :title="col.areaName"
                      >
                        <div class="qz-area-header-text">{{ col.areaName }}</div>
                        <span v-if="!col.allSheetsGenerated" class="qz-missing-sheet-dot" title="Hay planillas sin generar">S/P</span>
                      </th>

                      <template v-if="viewMode === 'fallas'">
                        <th class="col-summary" :rowspan="showHistory && viewMode === 'areas' ? 2 : 1">Fallas</th>
                        <th class="col-summary" :rowspan="showHistory && viewMode === 'areas' ? 2 : 1">Tard.</th>
                      </template>
                      <template v-else>
                        <th class="col-summary" :rowspan="showHistory && viewMode === 'areas' ? 2 : 1">Áreas Perd.</th>
                        <th class="col-summary" :rowspan="showHistory && viewMode === 'areas' ? 2 : 1">Notas Falt.</th>
                        <th class="col-summary" :rowspan="showHistory && viewMode === 'areas' ? 2 : 1">Prom.</th>
                      </template>
                      <th class="col-obs qz-no-print" :rowspan="showHistory && viewMode === 'areas' ? 2 : 1">Obs.</th>
                    </tr>

                    <tr v-if="showHistory && viewMode === 'areas'">
                      <template v-for="col in visibleColumns" :key="`sub-${col.areaId}`">
                        <th v-for="p in sabana.periods || []" :key="`sub-${col.areaId}-${p.id}`" class="col-subperiod">
                          {{ shortPeriodName(p.name) }}
                        </th>
                        <th class="col-subperiod col-subperiod--current">
                          {{ mode === "annual" ? "F" : shortPeriodName(sabana.period?.name) }}
                        </th>
                      </template>
                    </tr>
                  </thead>

                  <tbody>
                    <tr
                      v-for="(s, idx) in filteredStudents"
                      :key="`${s.cursoId}-${s.studentId}`"
                      :class="{
                        'is-retired': s.retirado,
                        'is-dropout': s.desertor,
                      }"
                    >
                      <td class="col-num sticky-col-1">{{ idx + 1 }}</td>
                      <td class="col-student sticky-col-2">
                        <span class="qz-student-name">{{ formatPersonName(s) || s.nombre }}</span>
                        <span v-if="s.codigo" class="qz-student-code">{{ s.codigo }}</span>
                      </td>
                      <td v-if="!selectedCourseId" class="col-course">{{ s.curso }}</td>
                      <td class="col-flag">
                        <span v-if="s.retirado" class="qz-flag-badge qz-flag-badge--ret">Ret</span>
                      </td>
                      <td class="col-flag">
                        <span v-if="s.desertor" class="qz-flag-badge qz-flag-badge--des">Des</span>
                      </td>

                      <template v-for="col in visibleColumns" :key="`c-${s.studentId}-${col.areaId}`">
                        <template v-if="showHistory && viewMode === 'areas'">
                          <td
                            v-for="p in sabana.periods || []"
                            :key="`c-${s.studentId}-${col.areaId}-${p.id}`"
                            class="col-grade"
                            :style="cellStyle(s.areas?.[col.areaId]?.history?.[String(p.id)])"
                            :title="cellTitle(s.areas?.[col.areaId]?.history?.[String(p.id)])"
                          >
                            <template v-if="s.areas?.[col.areaId]?.history?.[String(p.id)]?.grade !== null && s.areas?.[col.areaId]?.history?.[String(p.id)]?.grade !== undefined">
                              {{ formatGrade(s.areas[col.areaId].history[String(p.id)].grade) }}
                            </template>
                            <span v-else-if="s.areas?.[col.areaId] && !s.areas[col.areaId].history?.[String(p.id)]?.sheetGenerated" class="qz-cell-sp">S/P</span>
                            <span v-else class="qz-cell-dash">—</span>
                          </td>
                          <td
                            class="col-grade col-grade--current"
                            :style="cellStyle(s.areas?.[col.areaId])"
                            :title="cellTitle(s.areas?.[col.areaId])"
                          >
                            <template v-if="s.areas?.[col.areaId]?.grade !== null && s.areas?.[col.areaId]?.grade !== undefined">
                              {{ formatGrade(s.areas[col.areaId].grade) }}
                            </template>
                            <span v-else-if="s.areas?.[col.areaId] && !s.areas[col.areaId].sheetGenerated" class="qz-cell-sp">S/P</span>
                            <span v-else class="qz-cell-dash">—</span>
                          </td>
                        </template>

                        <td
                          v-else-if="viewMode === 'fallas'"
                          class="col-grade"
                          :title="s.areas?.[col.areaId] ? `Fallas en ${col.areaName}` : 'Área no asignada al curso'"
                        >
                          <template v-if="s.areas?.[col.areaId]">
                            {{ s.areas[col.areaId].fallas ?? "—" }}
                          </template>
                          <span v-else class="qz-cell-dash">—</span>
                        </td>

                        <td
                          v-else
                          class="col-grade"
                          :style="cellStyle(s.areas?.[col.areaId])"
                          :title="cellTitle(s.areas?.[col.areaId])"
                        >
                          <template v-if="s.areas?.[col.areaId]?.grade !== null && s.areas?.[col.areaId]?.grade !== undefined">
                            {{ formatGrade(s.areas[col.areaId].grade) }}
                          </template>
                          <span v-else-if="s.areas?.[col.areaId] && !s.areas[col.areaId].sheetGenerated" class="qz-cell-sp">S/P</span>
                          <span v-else class="qz-cell-dash">—</span>
                        </td>
                      </template>

                      <template v-if="viewMode === 'fallas'">
                        <td class="col-summary">{{ s.inasistencias?.fallas ?? "—" }}</td>
                        <td class="col-summary">{{ s.inasistencias?.llegadasTarde ?? "—" }}</td>
                      </template>
                      <template v-else>
                        <td class="col-summary" :class="{ 'is-lost-count': !s.excluido && s.areasPerdidas > 0 }">
                          {{ s.excluido ? "—" : s.areasPerdidas }}
                        </td>
                        <td class="col-summary">
                          {{ s.excluido ? "—" : s.notasFaltantes }}
                        </td>
                        <td
                          class="col-summary col-prom"
                          :style="!s.excluido && s.promedioDesempeno?.color ? { backgroundColor: s.promedioDesempeno.color, color: contrastText(s.promedioDesempeno.color) } : {}"
                        >
                          {{ s.excluido ? "—" : formatGrade(s.promedio ?? s.promedioParcial) }}
                        </td>
                      </template>

                      <td class="col-obs qz-no-print">
                        <button
                          type="button"
                          class="qz-obs-btn"
                          title="Abrir Observador del estudiante"
                          @click="irAObservador(s)"
                        >
                          <ion-icon :icon="eyeOutline" />
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
                </div>

                <!-- VISTA MÓVIL: SUCESIÓN DE TARJETAS -->
                <div class="qz-mobile-only qz-mobile-cards">
                  <article
                    v-for="(s, idx) in filteredStudents"
                    :key="`m-${s.cursoId}-${s.studentId}`"
                    class="qz-mobile-student-card"
                    :class="{
                      'is-retired': s.retirado,
                      'is-dropout': s.desertor,
                    }"
                  >
                    <div class="qz-mobile-card-head">
                      <div class="qz-mobile-card-identity">
                        <span class="qz-mobile-rank">#{{ idx + 1 }}</span>
                        <div>
                          <div class="qz-mobile-student-name">
                            {{ formatPersonName(s) || s.nombre }}
                          </div>
                          <div class="qz-mobile-student-meta">
                            <span v-if="s.codigo">{{ s.codigo }}</span>
                            <span v-if="!selectedCourseId && s.curso"> · {{ s.curso }}</span>
                            <span v-if="s.retirado" class="qz-flag-badge qz-flag-badge--ret">Ret</span>
                            <span v-if="s.desertor" class="qz-flag-badge qz-flag-badge--des">Des</span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        class="qz-obs-btn"
                        title="Abrir Observador del estudiante"
                        @click="irAObservador(s)"
                      >
                        <ion-icon :icon="eyeOutline" />
                      </button>
                    </div>

                    <!-- MÉTRICAS RESUMEN -->
                    <div v-if="viewMode === 'fallas'" class="qz-mobile-metrics qz-mobile-metrics--2">
                      <div class="qz-metric-box">
                        <span>Total Fallas</span>
                        <strong>{{ s.inasistencias?.fallas ?? "—" }}</strong>
                      </div>
                      <div class="qz-metric-box">
                        <span>Tardanzas</span>
                        <strong>{{ s.inasistencias?.llegadasTarde ?? "—" }}</strong>
                      </div>
                    </div>
                    <div v-else class="qz-mobile-metrics">
                      <div class="qz-metric-box">
                        <span>Áreas Perd.</span>
                        <strong :class="{ 'is-lost-count': !s.excluido && s.areasPerdidas > 0 }">
                          {{ s.excluido ? "—" : s.areasPerdidas }}
                        </strong>
                      </div>
                      <div class="qz-metric-box">
                        <span>Notas Falt.</span>
                        <strong>{{ s.excluido ? "—" : s.notasFaltantes }}</strong>
                      </div>
                      <div
                        class="qz-metric-box"
                        :style="!s.excluido && s.promedioDesempeno?.color ? { backgroundColor: s.promedioDesempeno.color, color: contrastText(s.promedioDesempeno.color), borderColor: s.promedioDesempeno.color } : {}"
                      >
                        <span :style="!s.excluido && s.promedioDesempeno?.color ? { color: contrastText(s.promedioDesempeno.color), opacity: 0.9 } : {}">
                          Promedio
                        </span>
                        <strong :style="!s.excluido && s.promedioDesempeno?.color ? { color: contrastText(s.promedioDesempeno.color) } : {}">
                          {{ s.excluido ? "—" : formatGrade(s.promedio ?? s.promedioParcial) }}
                        </strong>
                      </div>
                    </div>

                    <!-- DETALLE POR ÁREAS -->
                    <div class="qz-mobile-areas">
                      <template v-for="col in visibleColumns" :key="`mc-${s.studentId}-${col.areaId}`">
                        <div v-if="s.areas?.[col.areaId]" class="qz-mobile-area-row">
                          <span class="qz-mobile-area-name">{{ col.areaName }}</span>

                          <div v-if="viewMode === 'fallas'" class="qz-mobile-area-val">
                            <span class="qz-mobile-grade-pill">
                              {{ s.areas[col.areaId].fallas ?? "—" }}
                            </span>
                          </div>

                          <div v-else-if="showHistory" class="qz-mobile-history-strip">
                            <span
                              v-for="p in sabana.periods || []"
                              :key="`mh-${s.studentId}-${col.areaId}-${p.id}`"
                              class="qz-mobile-hist-chip"
                              :style="cellStyle(s.areas[col.areaId].history?.[String(p.id)])"
                            >
                              <small>{{ shortPeriodName(p.name) }}</small>
                              <template v-if="s.areas[col.areaId].history?.[String(p.id)]?.grade !== null && s.areas[col.areaId].history?.[String(p.id)]?.grade !== undefined">
                                {{ formatGrade(s.areas[col.areaId].history[String(p.id)].grade) }}
                              </template>
                              <template v-else-if="!s.areas[col.areaId].history?.[String(p.id)]?.sheetGenerated">S/P</template>
                              <template v-else>—</template>
                            </span>
                            <span
                              class="qz-mobile-hist-chip qz-mobile-hist-chip--cur"
                              :style="cellStyle(s.areas[col.areaId])"
                            >
                              <small>{{ mode === "annual" ? "F" : shortPeriodName(sabana.period?.name) }}</small>
                              <template v-if="s.areas[col.areaId].grade !== null && s.areas[col.areaId].grade !== undefined">
                                {{ formatGrade(s.areas[col.areaId].grade) }}
                              </template>
                              <template v-else-if="!s.areas[col.areaId].sheetGenerated">S/P</template>
                              <template v-else>—</template>
                            </span>
                          </div>

                          <div v-else class="qz-mobile-area-val">
                            <span
                              v-if="s.areas[col.areaId].grade !== null && s.areas[col.areaId].grade !== undefined"
                              class="qz-mobile-grade-pill"
                              :style="cellStyle(s.areas[col.areaId])"
                            >
                              {{ formatGrade(s.areas[col.areaId].grade) }}
                            </span>
                            <span v-else-if="!s.areas[col.areaId].sheetGenerated" class="qz-cell-sp">S/P</span>
                            <span v-else class="qz-cell-dash">—</span>
                          </div>
                        </div>
                      </template>
                    </div>
                  </article>
                </div>
              </div>

              <!-- CONVENCIONES AL PIE -->
              <footer class="qz-sabana-legend" v-if="sabana">
                <div class="qz-legend-items">
                  <span><strong>Ret:</strong> Retirado (excluido de promedios y conteos)</span>
                  <span><strong>Des:</strong> Desertor (excluido de promedios y conteos)</span>
                  <span><strong>S/P:</strong> Planilla aún no generada</span>
                  <span><strong>—:</strong> Planilla generada sin nota registrada</span>
                </div>
                <div class="qz-legend-scale" v-if="sabana.escalaDesempeno?.length">
                  <span
                    v-for="esc in sabana.escalaDesempeno"
                    :key="esc.key"
                    class="qz-scale-chip"
                    :style="{ backgroundColor: esc.color, color: contrastText(esc.color) }"
                  >
                    {{ esc.label }} ({{ esc.min }}–{{ esc.max }})
                  </span>
                </div>
              </footer>
            </section>
          </div>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import { ref, computed, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import axios from "axios";
import XLSX from "xlsx-js-style";
import {
  IonPage,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonInput,
  onIonViewWillEnter,
} from "@ionic/vue";
import {
  arrowBackOutline,
  gridOutline,
  calendarOutline,
  optionsOutline,
  downloadOutline,
  printOutline,
  chevronBackOutline,
  chevronForwardOutline,
  eyeOutline,
  trophyOutline,
} from "ionicons/icons";
import {
  puede,
  selectedYear,
  tokenHeader,
  usuarioGet,
} from "../globalService";
import { resolveDocumentBranding } from "../utils/documentBranding";
import { formatPersonName, syncNameOrder } from "../utils/nameFormat";
import { descargarSabanaNotasExcel } from "../components/reports/sabanaNotasExcel";

export default {
  name: "SabanaNotasPage",
  components: {
    IonPage,
    IonContent,
    IonIcon,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonInput,
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const usuario = ref(usuarioGet() || {});
    const year = ref(selectedYear());
    const availableYears = computed(() => {
      const curr = new Date().getFullYear();
      const base = Number(year.value) || curr;
      const set = new Set([curr - 1, curr, curr + 1, base]);
      return Array.from(set).sort((a, b) => b - a);
    });

    const cursos = ref([]);
    const periodos = ref([]);
    const selectedSedeId = ref(null);
    const selectedGradeLevelId = ref(null);
    const selectedCourseId = ref(null);
    const selectedPeriodKey = ref("F");
    const showHistory = ref(false);
    const hideRetired = ref(true);
    const viewMode = ref("areas"); // 'areas' | 'fallas' | 'puestos'
    const puestosLimit = ref(null);
    const puestosLimitOptions = [
      { label: "Top 10", value: 10 },
      { label: "Top 20", value: 20 },
      { label: "Todos", value: null },
    ];
    const puestosAreaId = ref(null);
    const perfFilter = ref("ALL"); // 'ALL' | 'SUPERIOR' | 'ALTO' | 'BASICO' | 'BAJO'
    const searchField = ref("student"); // 'student' | 'course' | 'status'
    const searchText = ref("");
    const statusFilter = ref("all");

    const sabana = ref(null);
    const loading = ref(false);
    const errorMsg = ref("");

    const branding = computed(() =>
      resolveDocumentBranding(usuario.value?.institute, year.value, "generatedReports"),
    );

    const mode = computed(() => (selectedPeriodKey.value === "F" ? "annual" : "period"));

    const sedes = computed(() => {
      const map = new Map();
      for (const c of cursos.value) {
        if (c.sede?.id && !map.has(c.sede.id)) {
          map.set(c.sede.id, { id: c.sede.id, name: c.sede.name });
        }
      }
      return Array.from(map.values()).sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""), "es"),
      );
    });

    const coursesBySede = computed(() =>
      selectedSedeId.value
        ? cursos.value.filter((c) => c.sede?.id === selectedSedeId.value)
        : cursos.value,
    );

    const gradeLevels = computed(() => {
      const map = new Map();
      for (const c of coursesBySede.value) {
        const gl = c.educationGradeLevel;
        if (gl?.id && !map.has(gl.id)) {
          map.set(gl.id, { id: gl.id, name: gl.name, order: gl.order ?? 9999 });
        }
      }
      return Array.from(map.values()).sort((a, b) => a.order - b.order);
    });

    const filteredCourses = computed(() => {
      const list = selectedGradeLevelId.value
        ? coursesBySede.value.filter((c) => c.educationGradeLevel?.id === selectedGradeLevelId.value)
        : coursesBySede.value;
      return [...list].sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es"));
    });

    const selectedCourseLabel = computed(() => {
      if (selectedCourseId.value) {
        return cursos.value.find((c) => c.id === selectedCourseId.value)?.name || "";
      }
      if (selectedGradeLevelId.value) {
        return gradeLevels.value.find((g) => g.id === selectedGradeLevelId.value)?.name || "";
      }
      return "Todos los cursos";
    });

    const perfButtons = computed(() => {
      const codeMap = { superior: "S", alto: "A", basico: "B", bajo: "P" };
      const escala = sabana.value?.escalaDesempeno || [];
      return [...escala]
        .reverse()
        .map((e) => ({
          key: e.key,
          shortCode: codeMap[e.key] || e.shortLabel || e.key[0],
          label: e.label,
          color: e.color,
        }));
    });

    const baseStudents = computed(() => sabana.value?.students || []);

    const filteredStudents = computed(() => {
      let rows = baseStudents.value;

      if (hideRetired.value) {
        rows = rows.filter((s) => !s.retirado);
      }

      if (searchField.value === "student" && searchText.value) {
        const q = searchText.value.toLowerCase();
        rows = rows.filter(
          (s) =>
            String(formatPersonName(s) || s.nombre || "").toLowerCase().includes(q) ||
            String(s.codigo || "").toLowerCase().includes(q),
        );
      } else if (searchField.value === "course" && searchText.value) {
        const q = searchText.value.toLowerCase();
        rows = rows.filter((s) => String(s.curso || "").toLowerCase().includes(q));
      } else if (searchField.value === "status") {
        if (statusFilter.value === "lost") rows = rows.filter((s) => !s.excluido && s.areasPerdidas > 0);
        else if (statusFilter.value === "missing") rows = rows.filter((s) => !s.excluido && s.notasFaltantes > 0);
        else if (statusFilter.value === "retired") rows = rows.filter((s) => s.retirado);
        else if (statusFilter.value === "dropout") rows = rows.filter((s) => s.desertor);
      }

      if (viewMode.value === "areas" && perfFilter.value !== "ALL") {
        rows = rows.filter((s) => {
          if (s.excluido) return false;
          if (perfFilter.value === "bajo") {
            return Object.values(s.areas || {}).some((a) => a?.desempeno?.key === "bajo");
          }
          return s.promedioDesempeno?.key === perfFilter.value;
        });
      }

      return rows;
    });

    const visibleColumns = computed(() => sabana.value?.columns || []);

    const rankedStudents = computed(() => {
      const areaId = puestosAreaId.value;
      const list = filteredStudents.value
        .filter((s) => !s.excluido)
        .map((s) => {
          let raw = null;
          let desempeno = null;
          if (areaId) {
            const cell = s.areas?.[areaId];
            raw = cell?.grade ?? null;
            desempeno = cell?.desempeno ?? null;
          } else {
            raw = s.promedio;
            desempeno = s.promedioDesempeno ?? null;
          }
          const score =
            raw !== null && raw !== undefined && Number.isFinite(Number(raw))
              ? Math.round(Number(raw) * 100) / 100
              : null;
          return score === null ? null : { ...s, rankScore: score, rankDesempeno: desempeno };
        })
        .filter(Boolean)
        .sort((a, b) => {
          if (b.rankScore !== a.rankScore) return b.rankScore - a.rankScore;
          return String(formatPersonName(a) || a.nombre || "").localeCompare(
            String(formatPersonName(b) || b.nombre || ""),
            "es",
          );
        });

      let puestoActual = 0;
      let prevScore = null;
      list.forEach((item) => {
        if (prevScore === null || item.rankScore < prevScore) {
          puestoActual += 1;
          prevScore = item.rankScore;
        }
        item.puesto = puestoActual;
      });

      return puestosLimit.value ? list.slice(0, puestosLimit.value) : list;
    });

    const goBack = () => router.push("/admin/panel");

    const onSedeChange = () => {
      if (
        selectedGradeLevelId.value &&
        !gradeLevels.value.some((g) => g.id === selectedGradeLevelId.value)
      ) {
        selectedGradeLevelId.value = null;
      }
      if (
        selectedCourseId.value &&
        !filteredCourses.value.some((c) => c.id === selectedCourseId.value)
      ) {
        selectedCourseId.value = null;
      }
      cargarSabana();
    };

    const onGradeChange = () => {
      if (
        selectedCourseId.value &&
        !filteredCourses.value.some((c) => c.id === selectedCourseId.value)
      ) {
        selectedCourseId.value = null;
      }
      cargarSabana();
    };

    const stepCourse = (delta) => {
      const opts = [null, ...filteredCourses.value.map((c) => c.id)];
      const idx = opts.indexOf(selectedCourseId.value);
      const nextIdx = (idx + delta + opts.length) % opts.length;
      selectedCourseId.value = opts[nextIdx];
      cargarSabana();
    };

    const cargarCatalogos = async () => {
      const inst = usuario.value?.institute?.id;
      if (!inst) return;
      try {
        const [coursesRes, periodsRes] = await Promise.all([
          axios.get(`/courses?instituteId=${inst}`, tokenHeader()),
          axios.get(`/periods?instituteId=${inst}&exist=true`, tokenHeader()),
        ]);
        cursos.value = Array.isArray(coursesRes.data) ? coursesRes.data : [];
        periodos.value = Array.isArray(periodsRes.data) ? periodsRes.data : [];
        const hasPeriodInQuery = Boolean(route.query?.periodo);
        if (periodos.value.length && selectedPeriodKey.value === "F" && !hasPeriodInQuery) {
          selectedPeriodKey.value = String(periodos.value[0].id);
        }
      } catch (e) {
        console.error(e);
      }
    };

    const cargarSabana = async () => {
      const inst = usuario.value?.institute?.id;
      if (!inst) return;
      loading.value = true;
      errorMsg.value = "";
      try {
        const params = {
          instituteId: inst,
          year: year.value,
          mode: mode.value,
          history: showHistory.value ? "true" : "false",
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
      } catch (e) {
        console.error(e);
        errorMsg.value = e?.response?.data?.message || "No se pudo cargar la sábana de notas.";
        sabana.value = null;
      } finally {
        loading.value = false;
      }
    };

    const formatGrade = (val) => {
      if (val === null || val === undefined || Number.isNaN(Number(val))) return "—";
      return Number(val).toFixed(2);
    };

    const shortPeriodName = (name) => {
      const str = String(name || "").trim();
      const match = str.match(/\d+/);
      if (match) return `${match[0]}P`;
      return str.slice(0, 3).toUpperCase();
    };

    const contrastText = (hex) => {
      const clean = String(hex || "").replace("#", "");
      if (clean.length !== 6) return "#0F172A";
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return lum < 0.55 ? "#FFFFFF" : "#0F172A";
    };

    const cellStyle = (cell) => {
      if (!cell || cell.grade === null || cell.grade === undefined) return {};
      const color = cell.desempeno?.color;
      if (!color) return {};
      return {
        backgroundColor: color,
        color: contrastText(color),
        fontWeight: "700",
      };
    };

    const cellTitle = (cell) => {
      if (!cell) return "Área no asignada al curso";
      if (cell.grade !== null && cell.grade !== undefined) {
        return `${cell.areaName || ""}: ${formatGrade(cell.grade)} (${cell.desempeno?.label || ""})`;
      }
      return cell.sheetGenerated
        ? "Planilla generada, estudiante sin nota registrada"
        : "Planilla aún no generada";
    };

    const irAObservador = (student) => {
      router.push({
        path: "/admin/observador",
        query: {
          estudianteId: student.studentId,
          cursoId: student.cursoId,
        },
      });
    };

    const exportarExcel = () => {
      if (!sabana.value) return;
      const periodoTag = mode.value === "annual" ? "F" : shortPeriodName(sabana.value.period?.name);
      if (viewMode.value === "puestos") {
        const rows = rankedStudents.value.map((r) => ({
          Puesto: r.puesto,
          Estudiante: formatPersonName(r) || r.nombre,
          Curso: r.curso,
          Nota: Number(r.rankScore.toFixed(2)),
          "Áreas Perdidas": r.areasPerdidas,
          "Notas Faltantes": r.notasFaltantes,
          Desempeño: r.rankDesempeno?.label || "",
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Puestos");
        XLSX.writeFile(wb, `lista-puestos-${year.value}-${periodoTag}.xlsx`);
        return;
      }
      descargarSabanaNotasExcel({
        sabana: sabana.value,
        students: filteredStudents.value,
        columns: visibleColumns.value,
        viewMode: viewMode.value,
        showHistory: showHistory.value,
        fileName: `sabana-notas-${year.value}-${periodoTag}.xlsx`,
      });
    };

    const imprimirSabana = () => window.print();

    const isRestoringQuery = ref(true);

    const restoreFiltersFromQuery = () => {
      const q = route.query || {};
      if (q.anio && Number.isFinite(Number(q.anio))) year.value = Number(q.anio);
      if (q.periodo) selectedPeriodKey.value = String(q.periodo);
      if (q.sede && Number.isFinite(Number(q.sede))) selectedSedeId.value = Number(q.sede);
      if (q.grado && Number.isFinite(Number(q.grado))) selectedGradeLevelId.value = Number(q.grado);
      if (q.curso && Number.isFinite(Number(q.curso))) selectedCourseId.value = Number(q.curso);
      if (q.vista === "areas" || q.vista === "fallas" || q.vista === "puestos") {
        viewMode.value = q.vista;
      }
      if (q.historial === "1" || q.historial === "true") showHistory.value = true;
      if (q.ocultarRetirados === "0" || q.ocultarRetirados === "false") hideRetired.value = false;
      else if (q.ocultarRetirados === "1" || q.ocultarRetirados === "true") hideRetired.value = true;
      if (q.desempeno) perfFilter.value = String(q.desempeno);
      if (q.campo === "student" || q.campo === "course" || q.campo === "status") {
        searchField.value = q.campo;
      }
      if (q.buscar !== undefined) searchText.value = String(q.buscar);
      if (q.estado) statusFilter.value = String(q.estado);
      if (q.top && Number.isFinite(Number(q.top))) puestosLimit.value = Number(q.top);
      if (q.areaPuesto && Number.isFinite(Number(q.areaPuesto))) {
        puestosAreaId.value = Number(q.areaPuesto);
      }
    };

    const syncFiltersToQuery = () => {
      if (isRestoringQuery.value) return;
      const nextQuery = {};
      if (year.value) nextQuery.anio = String(year.value);
      if (selectedPeriodKey.value) nextQuery.periodo = String(selectedPeriodKey.value);
      if (selectedSedeId.value) nextQuery.sede = String(selectedSedeId.value);
      if (selectedGradeLevelId.value) nextQuery.grado = String(selectedGradeLevelId.value);
      if (selectedCourseId.value) nextQuery.curso = String(selectedCourseId.value);
      if (viewMode.value && viewMode.value !== "areas") nextQuery.vista = viewMode.value;
      if (showHistory.value) nextQuery.historial = "1";
      if (!hideRetired.value) nextQuery.ocultarRetirados = "0";
      if (perfFilter.value && perfFilter.value !== "ALL") nextQuery.desempeno = perfFilter.value;
      if (searchField.value && searchField.value !== "student") nextQuery.campo = searchField.value;
      if (searchText.value) nextQuery.buscar = searchText.value;
      if (statusFilter.value && statusFilter.value !== "all") nextQuery.estado = statusFilter.value;
      if (puestosLimit.value) nextQuery.top = String(puestosLimit.value);
      if (puestosAreaId.value) nextQuery.areaPuesto = String(puestosAreaId.value);

      router.replace({ query: nextQuery }).catch(() => {});
    };

    watch(
      [
        year,
        selectedPeriodKey,
        selectedSedeId,
        selectedGradeLevelId,
        selectedCourseId,
        viewMode,
        showHistory,
        hideRetired,
        perfFilter,
        searchField,
        searchText,
        statusFilter,
        puestosLimit,
        puestosAreaId,
      ],
      syncFiltersToQuery,
    );

    onIonViewWillEnter(async () => {
      restoreFiltersFromQuery();
      syncNameOrder();
      await cargarCatalogos();
      isRestoringQuery.value = false;
      syncFiltersToQuery();
      await cargarSabana();
    });

    return {
      puede,
      year,
      availableYears,
      cursos,
      periodos,
      sedes,
      selectedSedeId,
      gradeLevels,
      filteredCourses,
      selectedGradeLevelId,
      selectedCourseId,
      selectedCourseLabel,
      selectedPeriodKey,
      showHistory,
      hideRetired,
      viewMode,
      puestosLimit,
      puestosLimitOptions,
      puestosAreaId,
      rankedStudents,
      trophyOutline,
      mode,
      perfFilter,
      perfButtons,
      searchField,
      searchText,
      statusFilter,
      sabana,
      loading,
      errorMsg,
      branding,
      baseStudents,
      filteredStudents,
      visibleColumns,
      formatPersonName,
      formatGrade,
      shortPeriodName,
      contrastText,
      cellStyle,
      cellTitle,
      goBack,
      onSedeChange,
      onGradeChange,
      stepCourse,
      cargarSabana,
      irAObservador,
      exportarExcel,
      imprimirSabana,
      arrowBackOutline,
      gridOutline,
      calendarOutline,
      optionsOutline,
      downloadOutline,
      printOutline,
      chevronBackOutline,
      chevronForwardOutline,
      eyeOutline,
    };
  },
};
</script>

<style scoped>
/* ==========================================================================
   QUEEZY DESIGN SYSTEM - SÁBANA DE NOTAS (Light, Dark & Mobile-first)
   ========================================================================== */

.qz-sabana-page {
  --background: var(--qz-color-purple-bg, #efeefc);
  background-color: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  color: var(--qz-color-text-main, #0c092a);
}

.qz-sabana-content {
  --background: var(--qz-color-purple-bg, #efeefc);
}

.qz-sabana-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding-bottom: 32px;
}

.qz-print-header {
  display: none;
}

/* 1. HERO HEADER PÚRPURA */
.qz-hero-header {
  background: linear-gradient(135deg, #6a5ae0 0%, #5345c7 50%, #4637b8 100%);
  padding: 20px 20px 26px;
  color: #ffffff;
  border-bottom-left-radius: 32px;
  border-bottom-right-radius: 32px;
  box-shadow: 0 12px 28px -4px rgba(106, 90, 224, 0.35);
}

.qz-hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 16px;
}

.qz-back-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #ffffff;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  backdrop-filter: blur(8px);
}

.qz-back-btn:active {
  background: rgba(255, 255, 255, 0.35);
  transform: scale(0.95);
}

.qz-hero-status-pill {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #ffffff;
  padding: 6px 16px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  backdrop-filter: blur(8px);
}

.qz-hero-titles {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 1120px;
  margin: 0 auto;
  width: 100%;
}

.qz-hero-badge-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.qz-hero-tag {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.8px;
  padding: 4px 10px;
  border-radius: 9999px;
  text-transform: uppercase;
}

.qz-hero-tag--subtle {
  background: rgba(255, 255, 255, 0.14);
}

.qz-hero-title {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.3px;
  color: #ffffff;
}

.qz-hero-subtitle {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.9);
}

/* 2. CUERPO PRINCIPAL */
.qz-main-body {
  padding: 16px 16px 32px;
}

.qz-container {
  max-width: 1120px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

/* SEGMENT TABS QUEEZY */
.qz-segment-wrap {
  margin-top: -6px;
}

.qz-tabs-nav {
  display: flex;
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 20px;
  padding: 6px;
  box-shadow: 0 4px 16px rgba(12, 9, 42, 0.04);
  border: 1px solid var(--qz-color-border, #e6e6e6);
  gap: 6px;
  width: 100%;
  box-sizing: border-box;
}

.qz-tab-btn {
  flex: 1 1 0;
  min-width: 0;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 10px;
  border: none;
  border-radius: 14px;
  background: transparent;
  color: var(--qz-color-text-muted, #858494);
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.qz-tab-btn ion-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.qz-tab-btn.is-active {
  background: linear-gradient(135deg, #6a5ae0 0%, #5345c7 100%);
  color: #ffffff;
  box-shadow: 0 6px 14px -3px rgba(106, 90, 224, 0.4);
}

/* CARDS */
.qz-card {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 20px;
  padding: 18px;
  border: 1px solid var(--qz-color-border, #e6e6e6);
  box-shadow: 0 4px 16px rgba(12, 9, 42, 0.04);
  color: var(--qz-color-text-main, #0c092a);
}

.qz-card-title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qz-card-icon-squircle {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 20px;
  flex-shrink: 0;
}

.qz-icon--purple {
  background: rgba(106, 90, 224, 0.14);
  color: var(--qz-color-purple-primary, #6a5ae0);
}

.qz-card-title {
  margin: 0;
  font-size: 1.02rem;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-card-sub {
  margin: 2px 0 0;
  font-size: 0.82rem;
  color: var(--qz-color-text-muted, #858494);
}

.qz-filters-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.qz-export-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qz-touch-btn {
  min-height: 44px;
}

.qz-sabana-filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}

.qz-field {
  --background: var(--qz-color-bg, #efeefc);
  --color: var(--qz-color-text-main, #0c092a);
  border-radius: 14px;
  border: 1px solid var(--qz-color-border, #e6e6e6);
}

.qz-field ion-select {
  width: 100%;
  max-width: 100%;
}

.qz-course-nav {
  display: flex;
  align-items: stretch;
  gap: 6px;
}

.qz-course-item {
  flex: 1 1 auto;
  min-width: 0;
}

.qz-search-input-wrap {
  flex: 1 1 200px;
  min-width: 180px;
}

.qz-nav-step-btn {
  min-width: 44px;
  min-height: 44px;
  border-radius: 14px;
  border: 1.5px solid var(--qz-color-border, #e6e6e6);
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--qz-color-text-main, #0c092a);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.qz-nav-step-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.qz-sabana-subfilters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.qz-toggles-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qz-toggle-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1.5px solid var(--qz-color-border, #e6e6e6);
  background: var(--qz-color-bg, #efeefc);
  color: var(--qz-color-text-main, #0c092a);
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
}

.qz-search-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  flex: 1 1 280px;
  justify-content: flex-end;
}

.qz-search-field-sel {
  flex: 0 0 175px;
}

.qz-perf-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qz-filter-pill {
  min-height: 40px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1.5px solid var(--qz-color-border, #e6e6e6);
  background: var(--qz-color-bg, #efeefc);
  color: var(--qz-color-text-main, #0c092a);
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.qz-filter-pill.is-active {
  background: var(--qz-color-purple-primary, #6a5ae0);
  border-color: var(--qz-color-purple-primary, #6a5ae0);
  color: #ffffff;
}

/* ESTADÍSTICAS RÁPIDAS */
.qz-sabana-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
  gap: 10px;
}

.qz-stat-chip {
  padding: 12px 14px;
  border-radius: 16px;
  background: var(--qz-color-card-bg, #ffffff);
  border: 1px solid var(--qz-color-border, #e6e6e6);
  box-shadow: 0 4px 12px rgba(12, 9, 42, 0.03);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.qz-stat-label {
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--qz-color-text-muted, #858494);
}

.qz-stat-value {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-stat-chip--danger .qz-stat-value {
  color: var(--qz-color-red-wrong, #ff5656);
}

.qz-stat-chip--warn .qz-stat-value {
  color: #d97706;
}

/* MENSAJES DE ESTADO */
.qz-note,
.qz-empty-hint {
  padding: 16px;
  border-radius: 14px;
  background: var(--qz-color-bg, #efeefc);
  color: var(--qz-color-text-muted, #858494);
  font-weight: 600;
  text-align: center;
}

.qz-note--error {
  background: var(--qz-color-red-bg, #feecec);
  color: var(--qz-color-red-wrong, #ff5656);
}

/* TABLA SÁBANA */
.qz-sabana-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  border-radius: 14px;
  border: 1px solid var(--qz-color-border, #e6e6e6);
}

.qz-sabana-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.82rem;
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--qz-color-text-main, #0c092a);
}

.qz-sabana-table th,
.qz-sabana-table td {
  border: 1px solid var(--qz-color-border, #e6e6e6);
  padding: 6px;
  text-align: center;
  vertical-align: middle;
}

.qz-sabana-table thead th {
  background: var(--qz-color-bg, #efeefc);
  color: var(--qz-color-text-main, #0c092a);
  font-weight: 700;
  font-size: 0.74rem;
  line-height: 1.15;
}

.qz-area-header-text {
  max-width: 92px;
  white-space: normal;
  word-break: normal;
  margin: 0 auto;
}

.qz-missing-sheet-dot {
  display: inline-block;
  margin-top: 3px;
  padding: 1px 5px;
  border-radius: 6px;
  font-size: 0.65rem;
  background: var(--qz-color-gold-bg, #fff6e7);
  color: #b45309;
}

.col-num {
  width: 34px;
  min-width: 34px;
}

.col-student {
  text-align: left !important;
  min-width: 170px;
  max-width: 230px;
}

.qz-student-name {
  display: block;
  font-weight: 600;
  line-height: 1.2;
}

.qz-student-code {
  display: block;
  font-size: 0.7rem;
  color: var(--qz-color-text-muted, #858494);
}

.col-flag {
  width: 38px;
  min-width: 38px;
}

.col-grade {
  min-width: 48px;
  font-variant-numeric: tabular-nums;
}

.col-summary {
  min-width: 56px;
  font-weight: 700;
}

.is-lost-count {
  color: var(--qz-color-red-wrong, #ff5656);
}

.qz-flag-badge {
  display: inline-block;
  padding: 2px 5px;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 700;
}

.qz-flag-badge--ret {
  background: var(--qz-color-red-bg, #feecec);
  color: #b91c1c;
}

.qz-flag-badge--des {
  background: var(--qz-color-gold-bg, #fff6e7);
  color: #b45309;
}

.qz-sabana-table tbody tr.is-retired {
  opacity: 0.76;
}

.qz-sabana-table tbody tr.is-dropout {
  opacity: 0.84;
}

.qz-cell-sp {
  display: inline-block;
  padding: 1px 5px;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 700;
  background: var(--qz-color-purple-light, #e1def9);
  color: var(--qz-color-text-main, #0c092a);
}

.qz-cell-dash {
  color: var(--qz-color-text-muted, #858494);
}

.qz-obs-btn {
  min-width: 40px;
  min-height: 40px;
  border-radius: 10px;
  border: 1px solid var(--qz-color-border, #e6e6e6);
  background: transparent;
  color: var(--qz-color-purple-primary, #6a5ae0);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.qz-sabana-legend {
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.78rem;
  color: var(--qz-color-text-muted, #858494);
}

.qz-legend-items,
.qz-legend-scale {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
}

.qz-scale-chip {
  padding: 3px 10px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.75rem;
}

/* MÓVIL (~360px - 720px) */
.qz-mobile-only {
  display: none;
}

.qz-mobile-cards {
  flex-direction: column;
  gap: 12px;
}

.qz-mobile-student-card {
  background: var(--qz-color-bg, #efeefc);
  border: 1px solid var(--qz-color-border, #e6e6e6);
  border-radius: 16px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qz-mobile-student-card.is-retired {
  opacity: 0.78;
}

.qz-mobile-student-card.is-dropout {
  opacity: 0.85;
}

.qz-mobile-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.qz-mobile-card-identity {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.qz-mobile-rank {
  font-size: 0.78rem;
  font-weight: 800;
  color: var(--qz-color-purple-primary, #6a5ae0);
  background: var(--qz-color-card-bg, #ffffff);
  border: 1px solid var(--qz-color-border, #e6e6e6);
  border-radius: 10px;
  padding: 4px 8px;
  flex-shrink: 0;
}

.qz-mobile-student-name {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
  line-height: 1.2;
}

.qz-mobile-student-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: var(--qz-color-text-muted, #858494);
  margin-top: 2px;
}

.qz-mobile-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.qz-mobile-metrics--2 {
  grid-template-columns: repeat(2, 1fr);
}

.qz-metric-box {
  background: var(--qz-color-card-bg, #ffffff);
  border: 1px solid var(--qz-color-border, #e6e6e6);
  border-radius: 12px;
  padding: 8px 6px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.qz-metric-box span {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--qz-color-text-muted, #858494);
}

.qz-metric-box strong {
  font-size: 0.92rem;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-mobile-areas {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.qz-mobile-area-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: var(--qz-color-card-bg, #ffffff);
  border: 1px solid var(--qz-color-border, #e6e6e6);
  border-radius: 12px;
  padding: 8px 10px;
}

.qz-mobile-area-name {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--qz-color-text-main, #0c092a);
  flex: 1 1 140px;
}

.qz-mobile-grade-pill {
  display: inline-block;
  min-width: 52px;
  text-align: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  background: var(--qz-color-bg, #efeefc);
  color: var(--qz-color-text-main, #0c092a);
}

.qz-mobile-history-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.qz-mobile-hist-chip {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 3px 6px;
  border-radius: 8px;
  font-size: 0.72rem;
  font-weight: 700;
  background: var(--qz-color-bg, #efeefc);
  color: var(--qz-color-text-main, #0c092a);
  min-width: 38px;
}

.qz-mobile-hist-chip small {
  font-size: 0.62rem;
  opacity: 0.8;
}

@media (max-width: 720px) {
  .qz-desktop-only {
    display: none;
  }
  .qz-mobile-only {
    display: flex;
  }
  .qz-hero-header {
    padding: 16px 16px 22px;
    border-bottom-left-radius: 24px;
    border-bottom-right-radius: 24px;
  }
  .qz-hero-title {
    font-size: 20px;
  }
  .qz-main-body {
    padding: 12px 12px 28px;
  }
  .qz-card {
    padding: 14px;
    border-radius: 16px;
  }
  .qz-export-actions {
    width: 100%;
  }
  .qz-export-actions .qz-btn {
    flex: 1 1 130px;
    justify-content: center;
  }
  .qz-sabana-filters-grid {
    grid-template-columns: 1fr;
  }
  .qz-search-group {
    justify-content: stretch;
  }
  .qz-search-field-sel {
    flex: 1 1 100%;
    width: 100%;
  }
  .col-student {
    min-width: 135px;
    max-width: 170px;
  }
}

@media (max-width: 420px) {
  .qz-sabana-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  .qz-tab-btn {
    font-size: 13px;
    padding: 10px 8px;
  }
}

@media print {
  .qz-no-print {
    display: none !important;
  }
  .qz-desktop-only {
    display: block !important;
  }
  .qz-mobile-only {
    display: none !important;
  }
  .qz-sabana-page,
  .qz-sabana-content {
    --background: #ffffff;
    background: #ffffff !important;
  }
  .qz-print-header {
    display: block;
    margin-bottom: 12px;
  }
  .qz-print-brand {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-bottom: 8px;
    border-bottom: 2px solid #4c1d95;
  }
  .qz-print-logo {
    width: 48px;
    height: 48px;
    object-fit: contain;
  }
  .qz-print-inst {
    margin: 0;
    font-size: 15px;
  }
  .qz-print-sub {
    margin: 2px 0 0;
    font-size: 12px;
    color: #475569;
  }
  .qz-card {
    border: none;
    box-shadow: none;
    padding: 0;
  }
  .qz-sabana-scroll {
    overflow: visible !important;
    border: none;
  }
  .qz-sabana-table {
    font-size: 9px;
  }
}
.qz-puestos-area-select {
  min-width: 260px;
  max-width: 360px;
  flex: 1 1 260px;
}
.qz-puestos-area-select ion-select {
  width: 100%;
  max-width: 100%;
}
.qz-rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 26px;
  padding: 0 6px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 12px;
  background: rgba(148, 163, 184, 0.2);
}
.qz-rank-badge.is-gold {
  background: #fef3c7;
  color: #92400e;
}
.qz-rank-badge.is-silver {
  background: #e2e8f0;
  color: #334155;
}
.qz-rank-badge.is-bronze {
  background: #ffedd5;
  color: #9a3412;
}
.qz-perf-chip {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}
</style>

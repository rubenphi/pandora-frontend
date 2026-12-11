<template>
  <ion-page class="ion-page qz-informes-page">
    <ion-content :fullscreen="true" class="qz-informes-content">
      <div class="qz-informes-wrapper">
        <!-- 1. CABECERA HERO QUEEZY PÚRPURA -->
        <header class="qz-hero-header">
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
              <ion-icon
                :icon="
                  mode === 'annual' ? statsChartOutline : documentTextOutline
                "
              />
              <span>{{
                mode === "annual" ? "Informe anual" : "Informe por periodos"
              }}</span>
            </div>

            <div style="width: 44px"></div>
          </div>

          <div class="qz-hero-titles">
            <div class="qz-hero-badge-row">
              <span class="qz-hero-tag">SISTEMA ACADÉMICO</span>
              <span class="qz-hero-tag qz-hero-tag--subtle"
                >AÑO LECTIVO: {{ year }}</span
              >
            </div>
            <h1 class="qz-hero-title">Informes Académicos</h1>
            <p class="qz-hero-subtitle">
              Consulta boletines por periodo, promedios consolidados, puestos y
              reportes anuales.
            </p>
          </div>
        </header>

        <!-- 2. CUERPO PRINCIPAL -->
        <main class="qz-main-body">
          <div class="qz-container">
            <!-- PESTAÑAS SEGMENT QUEEZY -->
            <div class="qz-segment-wrap">
              <div
                class="qz-tabs-nav"
                role="tablist"
                aria-label="Tipo de informe"
              >
                <button
                  type="button"
                  role="tab"
                  :aria-selected="mode === 'period'"
                  class="qz-tab-btn"
                  :class="{ 'is-active': mode === 'period' }"
                  @click="cambiarModo('period')"
                >
                  <ion-icon :icon="documentTextOutline" />
                  <span class="qz-tab-label">Por periodos</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  :aria-selected="mode === 'annual'"
                  class="qz-tab-btn"
                  :class="{ 'is-active': mode === 'annual' }"
                  @click="cambiarModo('annual')"
                >
                  <ion-icon :icon="statsChartOutline" />
                  <span class="qz-tab-label">Informe anual</span>
                </button>
              </div>
            </div>

            <!-- FILTROS -->
            <section class="qz-card">
              <div class="qz-filters-head">
                <div class="qz-card-title-group">
                  <div class="qz-card-icon-squircle qz-icon--purple">
                    <ion-icon :icon="optionsOutline" />
                  </div>
                  <div>
                    <h2 class="qz-card-title">Filtros</h2>
                    <p class="qz-card-sub">
                      {{
                        mode === "period"
                          ? "Selecciona año, grado, curso y periodo"
                          : "Selecciona año, grado y curso"
                      }}
                    </p>
                  </div>
                </div>
              </div>

              <div class="qz-grid">
                <ion-item lines="none" class="qz-field">
                  <ion-label position="stacked">Año</ion-label>
                  <ion-input
                    v-model="year"
                    type="number"
                    @ionBlur="recargarVista"
                  />
                </ion-item>
                <ion-item lines="none" class="qz-field">
                  <ion-label position="stacked">Grado</ion-label>
                  <ion-select
                    v-model="selectedGradeLevelId"
                    interface="popover"
                    @ionChange="onGradeLevelChange"
                  >
                    <ion-select-option :value="null"
                      >Todos los grados</ion-select-option
                    >
                    <ion-select-option
                      v-for="g in gradeLevels"
                      :key="g.id"
                      :value="g.id"
                    >
                      {{ g.name
                      }}<template v-if="g.educationLevelName">
                        · {{ g.educationLevelName }}</template
                      >
                    </ion-select-option>
                  </ion-select>
                </ion-item>
                <ion-item lines="none" class="qz-field">
                  <ion-label position="stacked">Curso</ion-label>
                  <ion-select
                    v-model="selectedCourseId"
                    interface="popover"
                    @ionChange="onCourseChange"
                  >
                    <ion-select-option :value="null"
                      >Seleccione el curso</ion-select-option
                    >
                    <ion-select-option :value="TODOS_LOS_CURSOS"
                      >Todos los cursos</ion-select-option
                    >
                    <ion-select-option
                      v-for="c in cursosFiltrados"
                      :key="c.id"
                      :value="c.id"
                      >{{ c.name }}</ion-select-option
                    >
                  </ion-select>
                </ion-item>
              </div>

              <div v-if="mode === 'period'" class="qz-period-block">
                <div class="qz-label qz-desktop-only">Periodo</div>
                <div
                  class="qz-period-chips qz-desktop-only"
                  role="radiogroup"
                  aria-label="Periodo"
                >
                  <button
                    v-for="p in periodos"
                    :key="p.id"
                    type="button"
                    class="qz-chip"
                    :class="{ 'is-active': selectedPeriodId === p.id }"
                    @click="seleccionarPeriodo(p.id)"
                  >
                    {{ p.name }}
                  </button>
                </div>

                <div class="qz-mobile-only qz-period-select-wrap">
                  <ion-item lines="none" class="qz-field" style="width: 100%">
                    <ion-label position="stacked">Periodo</ion-label>
                    <ion-select
                      :value="selectedPeriodId"
                      interface="popover"
                      placeholder="Selecciona un periodo"
                      @ionChange="seleccionarPeriodo($event.detail.value)"
                    >
                      <ion-select-option
                        v-for="p in periodos"
                        :key="'sel-p-' + p.id"
                        :value="p.id"
                      >
                        {{ p.name }}
                      </ion-select-option>
                    </ion-select>
                  </ion-item>
                </div>
              </div>
              <p v-else class="qz-note">
                El informe anual consolida automáticamente los 4 periodos del
                año seleccionado.
              </p>
            </section>

            <!-- MODO PERIODO -->
            <template v-if="mode === 'period'">
              <section class="qz-card">
                <div class="qz-card-head">
                  <div class="qz-card-title-group">
                    <div class="qz-card-icon-squircle qz-icon--teal">
                      <ion-icon :icon="documentTextOutline" />
                    </div>
                    <div>
                      <h2 class="qz-card-title">Informe por periodo</h2>
                      <p class="qz-card-sub" v-if="periodSummary?.period">
                        Periodo {{ periodSummary.period.name }} · {{ year }}
                      </p>
                    </div>
                  </div>
                  <div class="qz-actions">
                    <ion-button
                      class="qz-btn"
                      fill="outline"
                      size="small"
                      @click="descargarTablaPromediosPeriodo"
                      :disabled="!periodStudents.length"
                    >
                      Tabla de promedios
                    </ion-button>
                    <ion-button
                      class="qz-btn"
                      fill="outline"
                      size="small"
                      @click="descargarTodosBoletines"
                      :disabled="
                        loading ||
                        !esCursoEspecifico ||
                        !esPeriodoEspecifico ||
                        !sortedReports.length
                      "
                    >
                      Descargar todos los boletines
                    </ion-button>
                    <ion-button
                      v-if="canManage"
                      class="qz-btn"
                      size="small"
                      @click="generarOficiales(false)"
                      :disabled="
                        loading || !esCursoEspecifico || !esPeriodoEspecifico
                      "
                    >
                      Generar informes oficiales
                    </ion-button>
                    <ion-button
                      v-if="
                        canManage &&
                        esCursoEspecifico &&
                        esPeriodoEspecifico &&
                        status.pendingOfficialGeneration
                      "
                      class="qz-btn"
                      fill="outline"
                      size="small"
                      @click="finalizarPeriodo"
                      :disabled="loading"
                    >
                      Finalizar periodo vencido
                    </ion-button>
                  </div>
                </div>

                <div
                  v-if="mostrarBannerRank(periodSummary)"
                  class="qz-missing-box"
                >
                  <div class="qz-missing-title">
                    Puestos por grado/institución no disponibles
                  </div>
                  <p class="qz-missing-text">
                    {{
                      periodSummary.rankAvailability?.reason ||
                      "Faltan planillas en otros cursos."
                    }}
                    Los puestos por curso sí se muestran; los puestos por grado
                    o institución quedan en “—” cuando faltan planillas en los
                    cursos de ese alcance.
                  </p>
                </div>

                <div
                  v-if="
                    canManage &&
                    status.missingSubjectSnapshots &&
                    status.missingSubjectSnapshots.length
                  "
                  class="qz-missing-box"
                >
                  <div class="qz-missing-title">
                    Faltan planillas de asignaturas
                  </div>
                  <p class="qz-missing-text">
                    Puedes generar el informe con las notas actuales del
                    sistema, pero el puesto institucional puede quedar
                    incompleto.
                  </p>
                  <ul class="qz-missing-list">
                    <li
                      v-for="m in status.missingSubjectSnapshots"
                      :key="m.areaId + '-' + m.teacherId"
                    >
                      <strong>{{ m.areaName || "Área " + m.areaId }}</strong> —
                      a cargo de {{ m.teacherName || "Docente " + m.teacherId }}
                    </li>
                  </ul>
                </div>

                <p v-if="status.deadline" class="qz-note">
                  Fecha límite: {{ formatDate(status.deadline) }}
                  <span v-if="status.deadlinePassed" class="qz-warn"
                    >(vencida)</span
                  >
                </p>

                <div v-if="loadingPeriodSummary || loading" class="qz-note">
                  Cargando...
                </div>
                <div v-else-if="!esPeriodoEspecifico" class="qz-empty-hint">
                  Selecciona un periodo para ver el consolidado.
                </div>
                <div
                  v-else-if="!(periodSummary?.students || []).length"
                  class="qz-empty-hint"
                >
                  No hay estudiantes para este filtro.
                </div>
                <template v-else>
                  <!-- Filtro y ordenamiento -->
                  <div class="qz-table-tools">
                    <div class="qz-filter-group">
                      <ion-select
                        v-model="tableFilterBy"
                        interface="popover"
                        class="qz-sort-select qz-filter-select"
                        aria-label="Filtrar por"
                      >
                        <ion-select-option value="nombre">Filtrar: Estudiante</ion-select-option>
                        <ion-select-option value="curso">Filtrar: Curso</ion-select-option>
                        <ion-select-option value="aviso">Filtrar: Aviso</ion-select-option>
                        <ion-select-option value="promedio">Filtrar: Promedio</ion-select-option>
                      </ion-select>
                      <div class="qz-search-box">
                        <ion-icon :icon="searchOutline" />
                        <input
                          v-model="tableSearch"
                          type="text"
                          :placeholder="filterPlaceholder"
                        />
                      </div>
                    </div>
                    <div class="qz-sort-controls">
                      <ion-select
                        v-model="sortKey"
                        interface="popover"
                        class="qz-sort-select"
                        aria-label="Ordenar por"
                        @ionChange="onSortSelectChange"
                      >
                        <ion-select-option value="default">Orden: Grado / Curso / Nombre</ion-select-option>
                        <ion-select-option value="nombre">Estudiante</ion-select-option>
                        <ion-select-option value="curso">Curso</ion-select-option>
                        <ion-select-option value="promedio">Promedio</ion-select-option>
                        <ion-select-option value="puestoCurso">Puesto curso</ion-select-option>
                        <ion-select-option value="puestoGrado">Puesto grado</ion-select-option>
                        <ion-select-option value="puestoNivel">{{ activePeriodLevelName ? `Puesto ${activePeriodLevelName}` : "Puesto nivel" }}</ion-select-option>
                        <ion-select-option value="puestoInstitucion">Puesto institución</ion-select-option>
                        <ion-select-option value="fallas">Inasistencias</ion-select-option>
                        <ion-select-option value="retardos">Retardos</ion-select-option>
                      </ion-select>
                      <button
                        v-if="sortKey !== 'default'"
                        type="button"
                        class="qz-sort-dir-btn"
                        :title="sortDir === 'asc' ? 'Ascendente' : 'Descendente'"
                        @click="sortDir = sortDir === 'asc' ? 'desc' : 'asc'"
                      >
                        {{ sortDir === "asc" ? "↑" : "↓" }}
                      </button>
                    </div>
                  </div>

                  <div v-if="!periodStudents.length" class="qz-empty-hint">
                    No hay estudiantes que coincidan con el filtro.
                  </div>

                  <!-- Escritorio: tabla -->
                  <div v-if="periodStudents.length" class="qz-table-scroll qz-desktop-only">
                    <table class="qz-annual-table">
                      <thead>
                        <tr>
                          <th class="qz-th-sort" @click="toggleSort('nombre')">Estudiante {{ sortIndicator('nombre') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('curso')">Curso {{ sortIndicator('curso') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('promedio')">Promedio {{ sortIndicator('promedio') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('puestoCurso')">Puesto curso {{ sortIndicator('puestoCurso') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('puestoGrado')">Puesto grado {{ sortIndicator('puestoGrado') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('puestoNivel')">
                            {{
                              activePeriodLevelName
                                ? `Puesto ${activePeriodLevelName}`
                                : "Puesto nivel"
                            }} {{ sortIndicator('puestoNivel') }}
                          </th>
                          <th class="qz-th-sort" @click="toggleSort('puestoInstitucion')">Puesto inst. {{ sortIndicator('puestoInstitucion') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('fallas')">Inasistencias {{ sortIndicator('fallas') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('retardos')">Retardos {{ sortIndicator('retardos') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('aviso')">Aviso {{ sortIndicator('aviso') }}</th>
                          <th>Boletín</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="s in periodStudents"
                          :key="s.studentId + '-' + s.cursoId"
                        >
                          <td>{{ formatPersonName(s) || s.nombre }}</td>
                          <td>{{ s.curso }}</td>
                          <td>
                            {{
                              s.promedio == null
                                ? "—"
                                : Number(s.promedio).toFixed(2)
                            }}
                          </td>
                          <td>{{ s.puestoCurso ?? "—" }}</td>
                          <td
                            :title="
                              puestoGradoDisponible(s)
                                ? ''
                                : 'Requiere planillas de todos los cursos del mismo grado'
                            "
                          >
                            {{ s.puestoGrado ?? "—" }}
                          </td>
                          <td>{{ s.puestoNivel ?? "—" }}</td>
                          <td
                            :title="
                              !periodSummary?.rankAvailability?.institution
                                ? 'Requiere planillas de todos los cursos del periodo'
                                : ''
                            "
                          >
                            {{ s.puestoInstitucion ?? "—" }}
                          </td>
                          <td>{{ s.inasistencias?.fallas ?? "—" }}</td>
                          <td>{{ s.inasistencias?.llegadasTarde ?? "—" }}</td>
                          <td>{{ s.aviso || "—" }}</td>
                          <td>
                            <ion-button
                              size="small"
                              fill="clear"
                              @click="descargarBoletinPeriodo(s)"
                              :disabled="!reporteOficialDe(s)"
                            >
                              {{ reporteOficialDe(s) ? "PDF" : "Sin generar" }}
                            </ion-button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <!-- Móvil: tarjetas cómodas -->
                  <div class="qz-mobile-only qz-mobile-student-list">
                    <div
                      v-for="(s, idx) in periodStudents"
                      :key="'mp-' + s.studentId + '-' + s.cursoId"
                      class="qz-mobile-student-card"
                    >
                      <div class="qz-mobile-student-head">
                        <span class="qz-mobile-num">{{ idx + 1 }}</span>
                        <div class="qz-mobile-title-col">
                          <div class="qz-mobile-name">
                            {{ formatPersonName(s) || s.nombre }}
                          </div>
                          <div class="qz-mobile-sub">{{ s.curso }}</div>
                        </div>
                        <span class="qz-grade-pill">{{
                          s.promedio == null
                            ? "—"
                            : Number(s.promedio).toFixed(2)
                        }}</span>
                      </div>

                      <div class="qz-mobile-section">
                        <div class="qz-mobile-section-label">Puestos</div>
                        <div class="qz-mobile-metrics">
                          <div class="qz-metric-box">
                            <span>Curso</span>
                            <strong>{{ s.puestoCurso ?? "—" }}</strong>
                          </div>
                          <div class="qz-metric-box">
                            <span>Grado</span>
                            <strong>{{ s.puestoGrado ?? "—" }}</strong>
                          </div>
                          <div class="qz-metric-box">
                            <span>{{ nivelDeEstudiante(s) || "Nivel" }}</span>
                            <strong>{{ s.puestoNivel ?? "—" }}</strong>
                          </div>
                          <div class="qz-metric-box">
                            <span>Institución</span>
                            <strong>{{ s.puestoInstitucion ?? "—" }}</strong>
                          </div>
                        </div>
                      </div>

                      <div class="qz-mobile-section">
                        <div class="qz-mobile-section-label">Asistencia</div>
                        <div class="qz-mobile-metrics qz-mobile-metrics--2">
                          <div class="qz-metric-box">
                            <span>Inasistencias</span>
                            <strong>{{
                              s.inasistencias?.fallas ?? "—"
                            }}</strong>
                          </div>
                          <div class="qz-metric-box">
                            <span>Retardos</span>
                            <strong>{{
                              s.inasistencias?.llegadasTarde ?? "—"
                            }}</strong>
                          </div>
                        </div>
                      </div>

                      <div v-if="s.aviso" class="qz-mobile-obs">
                        Aviso: {{ s.aviso }}
                      </div>

                      <div class="qz-mobile-card-foot">
                        <ion-button
                          size="small"
                          fill="outline"
                          class="qz-btn"
                          expand="block"
                          @click="descargarBoletinPeriodo(s)"
                          :disabled="!reporteOficialDe(s)"
                        >
                          {{
                            reporteOficialDe(s)
                              ? "Descargar boletín PDF"
                              : "Boletín sin generar"
                          }}
                        </ion-button>
                      </div>
                    </div>
                  </div>
                </template>
              </section>
            </template>

            <!-- MODO ANUAL -->
            <template v-else>
              <section class="qz-card">
                <div class="qz-card-head">
                  <div class="qz-card-title-group">
                    <div class="qz-card-icon-squircle qz-icon--teal">
                      <ion-icon :icon="statsChartOutline" />
                    </div>
                    <div>
                      <h2 class="qz-card-title">Informe anual</h2>
                      <p class="qz-card-sub">
                        Consolida los 4 periodos del año seleccionado.
                      </p>
                    </div>
                  </div>
                  <div class="qz-actions">
                    <ion-button
                      class="qz-btn"
                      fill="outline"
                      size="small"
                      @click="abrirReporteAnual"
                      :disabled="loadingAnnual || selectedCourseId === null"
                    >
                      {{ loadingAnnual ? "Cargando..." : "Cargar reporte" }}
                    </ion-button>
                    <ion-button
                      class="qz-btn"
                      fill="outline"
                      size="small"
                      @click="descargarAnualExcel"
                      :disabled="!filteredAnnualStudents.length"
                      >Excel</ion-button
                    >
                    <ion-button
                      class="qz-btn"
                      size="small"
                      @click="descargarAnualPdf"
                      :disabled="!filteredAnnualStudents.length"
                      >PDF</ion-button
                    >
                  </div>
                </div>

                <p v-if="selectedCourseId === null" class="qz-empty-hint">
                  Selecciona un curso o “Todos los cursos” para cargar el
                  reporte anual.
                </p>

                <div v-if="annualReport" class="qz-note">
                  {{ annualReport?.institute?.name }} ·
                  {{ annualReport?.totals?.students || 0 }} estudiantes ·
                  {{ annualReport?.totals?.incomplete || 0 }} con notas
                  incompletas ·
                  {{ annualReport?.totals?.retired || 0 }} retirados excluidos
                </div>

                <div
                  v-if="mostrarBannerRank(annualReport)"
                  class="qz-missing-box"
                >
                  <div class="qz-missing-title">
                    Puestos por grado/institución no disponibles
                  </div>
                  <p class="qz-missing-text">
                    Faltan planillas en otros cursos. Los puestos por curso sí
                    se muestran; los puestos por grado o institución quedan en
                    “—” cuando faltan planillas en los cursos de ese alcance.
                  </p>
                </div>

                <div
                  v-if="annualReport?.missingGrades?.length"
                  class="qz-missing-box"
                >
                  <div class="qz-missing-title">
                    Notas faltantes en las planillas
                  </div>
                  <p class="qz-missing-text">
                    Corrige la nota en la planilla del periodo correspondiente
                    antes de generar el reporte definitivo.
                  </p>
                </div>

                <template v-if="annualReport?.students?.length">
                  <!-- Filtro y ordenamiento -->
                  <div class="qz-table-tools">
                    <div class="qz-filter-group">
                      <ion-select
                        v-model="tableFilterBy"
                        interface="popover"
                        class="qz-sort-select qz-filter-select"
                        aria-label="Filtrar por"
                      >
                        <ion-select-option value="nombre">Filtrar: Estudiante</ion-select-option>
                        <ion-select-option value="curso">Filtrar: Curso</ion-select-option>
                        <ion-select-option value="aviso">Filtrar: Aviso</ion-select-option>
                        <ion-select-option value="promedio">Filtrar: Promedio</ion-select-option>
                      </ion-select>
                      <div class="qz-search-box">
                        <ion-icon :icon="searchOutline" />
                        <input
                          v-model="tableSearch"
                          type="text"
                          :placeholder="filterPlaceholder"
                        />
                      </div>
                    </div>
                    <div class="qz-sort-controls">
                      <ion-select
                        v-model="sortKey"
                        interface="popover"
                        class="qz-sort-select"
                        aria-label="Ordenar por"
                        @ionChange="onSortSelectChange"
                      >
                        <ion-select-option value="default">Orden: Grado / Curso / Nombre</ion-select-option>
                        <ion-select-option value="nombre">Estudiante</ion-select-option>
                        <ion-select-option value="curso">Curso</ion-select-option>
                        <ion-select-option value="promedio">Promedio</ion-select-option>
                        <ion-select-option value="puestoCurso">Puesto curso</ion-select-option>
                        <ion-select-option value="puestoGrado">Puesto grado</ion-select-option>
                        <ion-select-option value="puestoNivel">{{ activeAnnualLevelName ? `Puesto ${activeAnnualLevelName}` : "Puesto nivel" }}</ion-select-option>
                        <ion-select-option value="puestoInstitucion">Puesto institución</ion-select-option>
                        <ion-select-option value="fallas">Inasistencias</ion-select-option>
                        <ion-select-option value="retardos">Retardos</ion-select-option>
                      </ion-select>
                      <button
                        v-if="sortKey !== 'default'"
                        type="button"
                        class="qz-sort-dir-btn"
                        :title="sortDir === 'asc' ? 'Ascendente' : 'Descendente'"
                        @click="sortDir = sortDir === 'asc' ? 'desc' : 'asc'"
                      >
                        {{ sortDir === "asc" ? "↑" : "↓" }}
                      </button>
                    </div>
                  </div>

                  <div v-if="!filteredAnnualStudents.length" class="qz-empty-hint">
                    No hay estudiantes que coincidan con el filtro.
                  </div>

                  <!-- Escritorio: tabla -->
                  <div v-if="filteredAnnualStudents.length" class="qz-table-scroll qz-desktop-only">
                    <table class="qz-annual-table">
                      <thead>
                        <tr>
                          <th class="qz-th-sort" @click="toggleSort('nombre')">Estudiante {{ sortIndicator('nombre') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('curso')">Curso {{ sortIndicator('curso') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('promedio')">Promedio {{ sortIndicator('promedio') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('puestoCurso')">Puesto curso {{ sortIndicator('puestoCurso') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('puestoGrado')">Puesto grado {{ sortIndicator('puestoGrado') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('puestoNivel')">
                            {{
                              activeAnnualLevelName
                                ? `Puesto ${activeAnnualLevelName}`
                                : "Puesto nivel"
                            }} {{ sortIndicator('puestoNivel') }}
                          </th>
                          <th class="qz-th-sort" @click="toggleSort('puestoInstitucion')">Puesto inst. {{ sortIndicator('puestoInstitucion') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('fallas')">Inasistencias {{ sortIndicator('fallas') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('retardos')">Retardos {{ sortIndicator('retardos') }}</th>
                          <th class="qz-th-sort" @click="toggleSort('aviso')">Aviso {{ sortIndicator('aviso') }}</th>
                          <th v-if="canManage">Estado matrícula</th>
                          <th>Informe</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="s in filteredAnnualStudents"
                          :key="s.studentId + '-' + s.cursoId"
                        >
                          <td>{{ formatPersonName(s) || s.nombre }}</td>
                          <td>{{ s.curso }}</td>
                          <td>
                            {{
                              s.promedio == null
                                ? "—"
                                : Number(s.promedio).toFixed(2)
                            }}
                          </td>
                          <td>{{ s.puestoCurso ?? "—" }}</td>
                          <td
                            :title="
                              puestoGradoDisponible(s)
                                ? ''
                                : 'Requiere planillas de todos los cursos del mismo grado'
                            "
                          >
                            {{ s.puestoGrado ?? "—" }}
                          </td>
                          <td>{{ s.puestoNivel ?? "—" }}</td>
                          <td
                            :title="
                              !annualReport?.rankAvailability?.institution
                                ? 'Requiere planillas de todos los cursos de la institución'
                                : ''
                            "
                          >
                            {{ s.puestoInstitucion ?? "—" }}
                          </td>
                          <td>{{ s.inasistencias?.fallas ?? "—" }}</td>
                          <td>{{ s.inasistencias?.llegadasTarde ?? "—" }}</td>
                          <td>{{ s.aviso || "—" }}</td>
                          <td v-if="canManage">
                            <span
                              class="qz-status-badge"
                              :class="'qz-status-badge--' + String(s.enrollmentStatus || 'MATRICULADO').toLowerCase()"
                            >
                              {{ etiquetaEstadoMatricula(s.enrollmentStatus) }}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              class="qz-btn-pdf"
                              title="Descargar informe anual y certificado"
                              @click="descargarAnualEstudiantePdf(s)"
                            >
                              <ion-icon :icon="downloadOutline" />
                              PDF
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <!-- Móvil: tarjetas cómodas -->
                  <div class="qz-mobile-only qz-mobile-student-list">
                    <div
                      v-for="(s, idx) in filteredAnnualStudents"
                      :key="'ma-' + s.studentId + '-' + s.cursoId"
                      class="qz-mobile-student-card"
                    >
                      <div class="qz-mobile-student-head">
                        <span class="qz-mobile-num">{{ idx + 1 }}</span>
                        <div class="qz-mobile-title-col">
                          <div class="qz-mobile-name">
                            {{ formatPersonName(s) || s.nombre }}
                          </div>
                          <div class="qz-mobile-sub">{{ s.curso }}</div>
                        </div>
                        <span class="qz-grade-pill">{{
                          s.promedio == null
                            ? "—"
                            : Number(s.promedio).toFixed(2)
                        }}</span>
                      </div>

                      <div class="qz-mobile-section">
                        <div class="qz-mobile-section-label">Puestos</div>
                        <div class="qz-mobile-metrics">
                          <div class="qz-metric-box">
                            <span>Curso</span>
                            <strong>{{ s.puestoCurso ?? "—" }}</strong>
                          </div>
                          <div class="qz-metric-box">
                            <span>Grado</span>
                            <strong>{{ s.puestoGrado ?? "—" }}</strong>
                          </div>
                          <div class="qz-metric-box">
                            <span>{{ nivelDeEstudiante(s) || "Nivel" }}</span>
                            <strong>{{ s.puestoNivel ?? "—" }}</strong>
                          </div>
                          <div class="qz-metric-box">
                            <span>Institución</span>
                            <strong>{{ s.puestoInstitucion ?? "—" }}</strong>
                          </div>
                        </div>
                      </div>

                      <div class="qz-mobile-section">
                        <div class="qz-mobile-section-label">Asistencia</div>
                        <div class="qz-mobile-metrics qz-mobile-metrics--2">
                          <div class="qz-metric-box">
                            <span>Inasistencias</span>
                            <strong>{{
                              s.inasistencias?.fallas ?? "—"
                            }}</strong>
                          </div>
                          <div class="qz-metric-box">
                            <span>Retardos</span>
                            <strong>{{
                              s.inasistencias?.llegadasTarde ?? "—"
                            }}</strong>
                          </div>
                        </div>
                      </div>

                      <div v-if="s.aviso" class="qz-mobile-obs">
                        Aviso: {{ s.aviso }}
                      </div>

                      <div
                        v-if="canManage"
                        class="qz-field qz-mobile-status-field"
                      >
                        <span class="qz-input-label">Estado matrícula</span>
                        <span
                          class="qz-status-badge"
                          :class="'qz-status-badge--' + String(s.enrollmentStatus || 'MATRICULADO').toLowerCase()"
                        >
                          {{ etiquetaEstadoMatricula(s.enrollmentStatus) }}
                        </span>
                      </div>
                      <button
                        type="button"
                        class="qz-btn-pdf qz-btn-pdf--full"
                        @click="descargarAnualEstudiantePdf(s)"
                      >
                        <ion-icon :icon="downloadOutline" />
                        Descargar informe y certificado
                      </button>
                    </div>
                  </div>
                </template>
              </section>
            </template>
          </div>
        </main>
      </div>

      <ion-modal
        :is-open="showMissingModal"
        class="qz-modal"
        @ionModalDidDismiss="showMissingModal = false"
      >
        <div class="qz-modal-content">
          <h2 class="qz-card-title">Faltan planillas de asignaturas</h2>
          <p class="qz-missing-text">
            Las siguientes asignaturas no tienen planilla. Puedes generar el
            informe con las notas actuales del sistema.
          </p>
          <ul class="qz-missing-list">
            <li
              v-for="m in missingSnapshots"
              :key="m.areaId + '-' + m.teacherId"
            >
              <strong>{{ m.areaName || "Asignatura" }}</strong> — a cargo de
              {{ m.teacherName || "Docente" }}
            </li>
          </ul>
          <div class="qz-actions">
            <ion-button fill="outline" @click="showMissingModal = false"
              >Cancelar</ion-button
            >
            <ion-button @click="confirmarGeneracionConFaltantes"
              >Generar de todos modos</ion-button
            >
          </div>
        </div>
      </ion-modal>

      <ion-modal
        :is-open="showAnnualModal"
        class="qz-modal qz-modal--annual"
        @ionModalDidDismiss="showAnnualModal = false"
      >
        <div class="qz-modal-content qz-annual-content">
          <h2 class="qz-card-title">Reporte anual {{ annualReport?.year }}</h2>
          <p class="qz-note">
            {{ annualReport?.institute?.name }} ·
            {{ annualReport?.totals?.students || 0 }} estudiantes ·
            {{ annualReport?.totals?.incomplete || 0 }} con notas incompletas ·
            {{ annualReport?.totals?.dropouts || 0 }} desertores ·
            {{ annualReport?.totals?.graduated || 0 }} egresados ·
            {{ annualReport?.totals?.retired || 0 }} retirados excluidos
          </p>

          <ion-item lines="none" class="qz-field">
            <ion-label position="stacked"
              >Filtrar curso en el reporte</ion-label
            >
            <ion-select v-model="annualCourseId" interface="popover">
              <ion-select-option :value="0">Todos los cursos</ion-select-option>
              <ion-select-option
                v-for="c in annualReport?.courses || []"
                :key="c.id"
                :value="c.id"
                >{{ c.name }}</ion-select-option
              >
            </ion-select>
          </ion-item>

          <div
            v-if="annualReport?.missingGrades?.length"
            class="qz-missing-box"
          >
            <div class="qz-missing-title">Notas faltantes en las planillas</div>
            <p class="qz-missing-text">
              Corrige la nota en la planilla desde la vista Planillas por
              periodo y vuelve a abrir el reporte.
            </p>
            <ul class="qz-missing-list">
              <li v-for="(m, i) in annualReport.missingGrades" :key="i">
                {{ formatPersonName(m) || m.studentName }} ·
                {{ m.courseName }} · {{ m.areaName }} · {{ m.periodName }}
              </li>
            </ul>
          </div>

          <div class="qz-table-scroll">
            <table class="qz-annual-table">
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Estudiante</th>
                  <th>Curso</th>
                  <th>Promedio</th>
                  <th>Puesto curso</th>
                  <th>Puesto grado</th>
                  <th>
                    {{
                      activeAnnualLevelName
                        ? `Puesto ${activeAnnualLevelName}`
                        : "Puesto nivel"
                    }}
                  </th>
                  <th>Puesto inst.</th>
                  <th>Inasistencias / Retardos</th>
                  <th>Aviso</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(s, i) in filteredAnnualStudents" :key="s.studentId">
                  <td>{{ i + 1 }}</td>
                  <td>{{ formatPersonName(s) }}</td>
                  <td>{{ s.curso }}</td>
                  <td>
                    {{
                      s.promedio == null ? "—" : Number(s.promedio).toFixed(2)
                    }}
                  </td>
                  <td>{{ s.puestoCurso ? s.puestoCurso + "°" : "—" }}</td>
                  <td>{{ s.puestoGrado ? s.puestoGrado + "°" : "—" }}</td>
                  <td>{{ s.puestoNivel ? s.puestoNivel + "°" : "—" }}</td>
                  <td>
                    {{ s.puestoInstitucion ? s.puestoInstitucion + "°" : "—" }}
                  </td>
                  <td>
                    {{ s.inasistencias?.fallas ?? "—" }} /
                    {{ s.inasistencias?.llegadasTarde ?? "—" }}
                  </td>
                  <td>{{ s.aviso || "—" }}</td>
                  <td>
                    <span
                      class="qz-status-badge"
                      :class="'qz-status-badge--' + String(s.enrollmentStatus || 'MATRICULADO').toLowerCase()"
                    >
                      {{ etiquetaEstadoMatricula(s.enrollmentStatus) }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="qz-actions">
            <ion-button fill="outline" @click="showAnnualModal = false"
              >Cerrar</ion-button
            >
            <ion-button
              fill="outline"
              @click="descargarAnualExcel"
              :disabled="!filteredAnnualStudents.length"
              >Descargar Excel</ion-button
            >
            <ion-button
              @click="descargarAnualPdf"
              :disabled="!filteredAnnualStudents.length"
              >Descargar PDF</ion-button
            >
          </div>
        </div>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script>
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import {
  alertController,
  IonPage,
  IonContent,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonInput,
  IonButton,
  IonModal,
  IonIcon,
  onIonViewWillEnter,
} from "@ionic/vue";
import {
  arrowBackOutline,
  documentTextOutline,
  downloadOutline,
  statsChartOutline,
  optionsOutline,
  searchOutline,
} from "ionicons/icons";
import {
  adminOprofesor,
  adminOdirectivo,
  tokenHeader,
  usuarioGet,
  selectedYear,
} from "../globalService";
import { resolveDocumentBranding } from "../utils/documentBranding";
import { formatPersonName, syncNameOrder } from "../utils/nameFormat";
import {
  descargarPdfEstudianteAnual,
  descargarPdfReporteAnual,
} from "../components/reports/ReporteAnualPdf";
import { descargarReporteAnualExcel } from "../components/reports/reporteAnualExcel";

const TODOS_LOS_CURSOS = -1;
const TODO_EL_ANO = 0;

export default {
  name: "InformesPeriodoPage",
  components: {
    IonPage,
    IonContent,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonInput,
    IonButton,
    IonModal,
    IonIcon,
  },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const usuario = ref(usuarioGet() || {});
    const goBack = () => {
      router.push("/admin/panel");
    };
    const cursos = ref([]);
    const periodos = ref([]);
    const mode = ref("period"); // 'period' | 'annual'
    const selectedGradeLevelId = ref(null); // null = todos
    const selectedCourseId = ref(null);
    const selectedPeriodId = ref(null);
    const year = ref(selectedYear());
    const status = ref({ reports: [] });
    const loading = ref(false);
    const savingDeadline = ref(false);
    const deadlineInput = ref("");
    const showMissingModal = ref(false);
    const missingSnapshots = ref([]);
    const selectedSheetId = ref(null);
    const snapshotEdits = ref({});
    const savingSnapshot = ref(false);
    const showAnnualModal = ref(false);
    const annualReport = ref(null);
    const annualCourseId = ref(0);
    const loadingAnnual = ref(false);
    const periodSummary = ref(null);
    const loadingPeriodSummary = ref(false);
    const tableSearch = ref("");
    const tableFilterBy = ref("nombre");
    const filterPlaceholder = computed(() => {
      const map = {
        nombre: "Buscar por estudiante...",
        curso: "Buscar por curso...",
        aviso: "Buscar por aviso...",
        promedio: "Buscar por promedio (ej. 4.5)...",
      };
      return map[tableFilterBy.value] || "Buscar...";
    });
    const sortKey = ref("default");
    const sortDir = ref("asc");

    const canManage = computed(() => adminOdirectivo());
    const esCursoEspecifico = computed(
      () => Number(selectedCourseId.value) > 0,
    );
    const esPeriodoEspecifico = computed(
      () => Number(selectedPeriodId.value) > 0,
    );

    const gradeLevels = computed(() => {
      const seen = new Map();
      for (const c of cursos.value) {
        const gl = c.educationGradeLevel;
        if (gl?.id && !seen.has(gl.id)) {
          seen.set(gl.id, {
            id: gl.id,
            name: gl.name,
            order: gl.order ?? 0,
            educationLevelName: gl.educationLevel?.name || "",
          });
        }
      }
      return [...seen.values()].sort(
        (a, b) => a.order - b.order || a.name.localeCompare(b.name, "es"),
      );
    });

    const cursosFiltrados = computed(() => {
      if (!selectedGradeLevelId.value) return cursos.value;
      return cursos.value.filter(
        (c) => c.educationGradeLevel?.id === selectedGradeLevelId.value,
      );
    });

    const courseLevelMap = computed(() => {
      const map = new Map();
      for (const c of cursos.value || []) {
        const name = c.educationGradeLevel?.educationLevel?.name;
        if (c.id && name) map.set(Number(c.id), name);
      }
      for (const c of periodSummary.value?.courses || []) {
        if (c.id && c.educationLevelName)
          map.set(Number(c.id), c.educationLevelName);
      }
      for (const c of annualReport.value?.courses || []) {
        if (c.id && c.educationLevelName)
          map.set(Number(c.id), c.educationLevelName);
      }
      return map;
    });

    const nivelDeEstudiante = (s) =>
      courseLevelMap.value.get(Number(s?.cursoId)) || "";

    const uniqueLevelForRows = (rows) => {
      const names = new Set(
        (rows || []).map((r) => nivelDeEstudiante(r)).filter(Boolean),
      );
      if (names.size === 1) return [...names][0];
      if (esCursoEspecifico.value)
        return courseLevelMap.value.get(Number(selectedCourseId.value)) || "";
      if (selectedGradeLevelId.value) {
        return (
          gradeLevels.value.find((g) => g.id === selectedGradeLevelId.value)
            ?.educationLevelName || ""
        );
      }
      return "";
    };

    const activePeriodLevelName = computed(() =>
      uniqueLevelForRows(periodStudents.value),
    );
    const activeAnnualLevelName = computed(() =>
      uniqueLevelForRows(filteredAnnualStudents.value),
    );

    const nombreBaseAnual = computed(() => {
      const anio = Number(year.value) || "year";
      if (!esCursoEspecifico.value) return `Reporte_Anual_${anio}`;
      const curso = cursos.value.find((c) => c.id === selectedCourseId.value);
      const slug = String(curso?.name || `curso${selectedCourseId.value}`)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9-]+/g, "_")
        .replace(/^_|_$/g, "");
      return `Reporte_Anual_${slug}_${anio}`;
    });

    const nombreBasePeriodo = computed(() => {
      const anio = Number(year.value) || "year";
      const periodo = periodos.value.find(
        (p) => p.id === selectedPeriodId.value,
      );
      const p = String(periodo?.name || "Periodo").replace(
        /[^a-zA-Z0-9-]+/g,
        "_",
      );
      if (!esCursoEspecifico.value) return `Reporte_${p}_${anio}`;
      const curso = cursos.value.find((c) => c.id === selectedCourseId.value);
      const slug = String(curso?.name || `curso${selectedCourseId.value}`)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9-]+/g, "_")
        .replace(/^_|_$/g, "");
      return `Reporte_${slug}_${p}_${anio}`;
    });

    const courseSortMeta = computed(() => {
      const map = new Map();
      for (const c of cursos.value || []) {
        map.set(Number(c.id), {
          gradeOrder: c.educationGradeLevel?.order ?? 9999,
          gradeName: String(c.educationGradeLevel?.name || ""),
          courseName: String(c.name || ""),
        });
      }
      return map;
    });

    const compararNombres = (a, b) =>
      (formatPersonName(a) || a?.nombre || "").localeCompare(
        formatPersonName(b) || b?.nombre || "",
        "es",
        { sensitivity: "base" },
      );

    const compararPorGradoCursoYNombre = (a, b) => {
      const ma = courseSortMeta.value.get(Number(a?.cursoId));
      const mb = courseSortMeta.value.get(Number(b?.cursoId));
      const go = (ma?.gradeOrder ?? 9999) - (mb?.gradeOrder ?? 9999);
      if (go !== 0) return go;
      const gcmp = (ma?.gradeName || "").localeCompare(
        mb?.gradeName || "",
        "es",
        { sensitivity: "base", numeric: true },
      );
      if (gcmp !== 0) return gcmp;
      const ccmp = String(a?.curso || ma?.courseName || "").localeCompare(
        String(b?.curso || mb?.courseName || ""),
        "es",
        { sensitivity: "base", numeric: true },
      );
      if (ccmp !== 0) return ccmp;
      return compararNombres(a, b);
    };

    const toggleSort = (key) => {
      if (sortKey.value === key) {
        if (sortDir.value === "asc") {
          sortDir.value = "desc";
        } else {
          sortKey.value = "default";
          sortDir.value = "asc";
        }
      } else {
        sortKey.value = key;
        sortDir.value = key === "promedio" ? "desc" : "asc";
      }
    };

    const onSortSelectChange = () => {
      sortDir.value = sortKey.value === "promedio" ? "desc" : "asc";
    };

    const sortIndicator = (key) => {
      if (sortKey.value !== key) return "";
      return sortDir.value === "asc" ? "▲" : "▼";
    };

    const getSortVal = (row, key) => {
      if (key === "nombre") return formatPersonName(row) || row?.nombre || "";
      if (key === "curso") return row?.curso || "";
      if (key === "aviso") return row?.aviso || "";
      if (key === "fallas") return row?.inasistencias?.fallas ?? null;
      if (key === "retardos") return row?.inasistencias?.llegadasTarde ?? null;
      return row?.[key] ?? null;
    };

    const filterAndSortRows = (rows) => {
      const q = String(tableSearch.value || "")
        .trim()
        .toLowerCase();
      const filtered = q
        ? (rows || []).filter((s) => {
            if (tableFilterBy.value === "curso") {
              return String(s?.curso || "").toLowerCase().includes(q);
            }
            if (tableFilterBy.value === "aviso") {
              return String(s?.aviso || "").toLowerCase().includes(q);
            }
            if (tableFilterBy.value === "promedio") {
              const prom = s?.promedio == null ? "" : Number(s.promedio).toFixed(2);
              return prom.includes(q);
            }
            const name = (formatPersonName(s) || s?.nombre || "").toLowerCase();
            return name.includes(q);
          })
        : [...(rows || [])];

      if (sortKey.value === "default") {
        return filtered.sort(compararPorGradoCursoYNombre);
      }

      const key = sortKey.value;
      const dir = sortDir.value === "desc" ? -1 : 1;
      const isText = key === "nombre" || key === "curso" || key === "aviso";

      return filtered.sort((a, b) => {
        const va = getSortVal(a, key);
        const vb = getSortVal(b, key);
        if (isText) {
          const cmp = String(va).localeCompare(String(vb), "es", {
            sensitivity: "base",
            numeric: true,
          });
          return cmp !== 0 ? cmp * dir : compararPorGradoCursoYNombre(a, b);
        }
        const na = va == null ? null : Number(va);
        const nb = vb == null ? null : Number(vb);
        if (na == null && nb == null) return compararPorGradoCursoYNombre(a, b);
        if (na == null) return 1;
        if (nb == null) return -1;
        if (na !== nb) return (na - nb) * dir;
        return compararPorGradoCursoYNombre(a, b);
      });
    };

    const filteredAnnualStudents = computed(() => {
      const todos = annualReport.value?.students || [];
      const list = annualCourseId.value
        ? todos.filter((s) => s.cursoId === annualCourseId.value)
        : todos;
      return filterAndSortRows(list);
    });

    const periodStudents = computed(() =>
      filterAndSortRows(periodSummary.value?.students || []),
    );

    const selectedSheet = computed(() => {
      const sheet =
        (status.value.sheets || []).find(
          (sh) => sh.id === selectedSheetId.value,
        ) || null;
      if (!sheet) return null;
      return {
        ...sheet,
        students: [...(sheet.students || [])].sort(compararNombres),
      };
    });

    const sortedReports = computed(() =>
      [...(status.value.reports || [])].sort(compararNombres),
    );

    const formatDate = (d) => {
      if (!d) return "—";
      try {
        return new Date(d).toLocaleString();
      } catch {
        return d;
      }
    };

    const loadCursos = async () => {
      try {
        const inst = usuario.value?.institute?.id;
        const { data } = await axios.get(
          `/courses?instituteId=${inst}`,
          tokenHeader(),
        );
        cursos.value = Array.isArray(data) ? data : [];
      } catch (e) {
        console.error(e);
      }
    };
    const loadPeriodos = async () => {
      try {
        const inst = usuario.value?.institute?.id;
        const { data } = await axios.get(
          `/periods?instituteId=${inst}&exist=true`,
          tokenHeader(),
        );
        periodos.value = Array.isArray(data) ? data : [];
        if (!selectedPeriodId.value && periodos.value[0])
          selectedPeriodId.value = periodos.value[0].id;
      } catch (e) {
        console.error(e);
      }
    };

    const loadStatus = async () => {
      if (!esCursoEspecifico.value || !esPeriodoEspecifico.value) {
        status.value = { reports: [] };
        return;
      }
      loading.value = true;
      try {
        const { data } = await axios.get(
          `/period-reports/status?courseId=${selectedCourseId.value}&periodId=${selectedPeriodId.value}&year=${year.value}`,
          tokenHeader(),
        );
        status.value = data || { reports: [] };
        if (data?.nameOrder) syncNameOrder(data.nameOrder);
        const sheets = status.value.sheets || [];
        if (
          sheets.length &&
          !sheets.some((sh) => sh.id === selectedSheetId.value)
        ) {
          selectedSheetId.value = sheets[0].id;
        }
        if (selectedSheet.value) {
          snapshotEdits.value = Object.fromEntries(
            (selectedSheet.value.students || []).map((r) => [
              r.studentId,
              r.reportedAverage,
            ]),
          );
        }
        if (status.value.deadline) {
          const d = new Date(status.value.deadline);
          const pad = (n) => String(n).padStart(2, "0");
          deadlineInput.value = `${d.getFullYear()}-${pad(
            d.getMonth() + 1,
          )}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
        }
      } catch (e) {
        console.error(e);
      } finally {
        loading.value = false;
      }
    };

    const onGradeLevelChange = async () => {
      if (
        selectedCourseId.value !== null &&
        selectedCourseId.value !== TODOS_LOS_CURSOS
      ) {
        const ok = cursosFiltrados.value.some(
          (c) => c.id === selectedCourseId.value,
        );
        if (!ok) selectedCourseId.value = null;
      }
      await recargarVista();
    };

    const onCourseChange = async () => {
      await recargarVista();
    };

    const syncQuery = () => {
      const query = {
        ...route.query,
        mode: mode.value !== "period" ? mode.value : undefined,
        year: year.value ? String(year.value) : undefined,
        gradeLevelId:
          selectedGradeLevelId.value != null
            ? String(selectedGradeLevelId.value)
            : undefined,
        courseId:
          selectedCourseId.value != null
            ? String(selectedCourseId.value)
            : undefined,
        periodId:
          selectedPeriodId.value != null
            ? String(selectedPeriodId.value)
            : undefined,
      };
      Object.keys(query).forEach((k) => {
        if (query[k] === undefined || query[k] === "" || query[k] === "null")
          delete query[k];
      });
      router.replace({ query });
    };

    const recargarVista = async () => {
      syncQuery();
      if (mode.value === "annual") {
        // El anual se carga bajo demanda con el botón, pero limpiamos datos obsoletos.
        annualReport.value = null;
        return;
      }
      await Promise.all([loadStatus(), loadPeriodSummary()]);
    };

    const loadPeriodSummary = async () => {
      if (!esPeriodoEspecifico.value || selectedCourseId.value === null) {
        periodSummary.value = null;
        return;
      }
      loadingPeriodSummary.value = true;
      try {
        const params = {
          year: Number(year.value),
          periodId: Number(selectedPeriodId.value),
          ...(esCursoEspecifico.value
            ? { courseId: Number(selectedCourseId.value) }
            : {}),
          ...(selectedGradeLevelId.value
            ? { gradeLevelId: Number(selectedGradeLevelId.value) }
            : {}),
        };
        const { data } = await axios.get("/period-reports/period-summary", {
          ...tokenHeader(),
          params,
        });
        periodSummary.value = data || {
          students: [],
          missingGrades: [],
          rankAvailability: {},
        };
        if (data?.institute?.nameOrder) syncNameOrder(data.institute.nameOrder);
      } catch (e) {
        console.error(e);
        periodSummary.value = null;
      } finally {
        loadingPeriodSummary.value = false;
      }
    };

    const guardarDeadline = async () => {
      if (!deadlineInput.value || !esPeriodoEspecifico.value) return;
      savingDeadline.value = true;
      try {
        await axios.post(
          "/period-reports/deadlines",
          {
            instituteId: usuario.value?.institute?.id,
            periodId: selectedPeriodId.value,
            year: Number(year.value),
            deadlineAt: new Date(deadlineInput.value).toISOString(),
          },
          tokenHeader(),
        );
        await loadStatus();
      } catch (e) {
        const a = await alertController.create({
          header: "Error",
          message:
            e?.response?.data?.message || "No se pudo guardar la fecha límite",
          buttons: ["OK"],
        });
        await a.present();
      } finally {
        savingDeadline.value = false;
      }
    };

    const generarOficiales = async (allowMissingSnapshots = false) => {
      if (!esCursoEspecifico.value || !esPeriodoEspecifico.value) return;
      loading.value = true;
      try {
        await axios.post(
          "/period-reports/generate",
          {
            courseId: selectedCourseId.value,
            periodId: selectedPeriodId.value,
            year: Number(year.value),
            allowMissingSnapshots: !!allowMissingSnapshots,
          },
          tokenHeader(),
        );
        await recargarVista();
      } catch (e) {
        const data = e?.response?.data;
        const missing =
          data?.missingSubjectSnapshots ||
          data?.response?.missingSubjectSnapshots;
        if (
          data?.code === "MISSING_SUBJECT_SNAPSHOTS" &&
          Array.isArray(missing) &&
          missing.length
        ) {
          loading.value = false;
          missingSnapshots.value = missing;
          showMissingModal.value = true;
          return;
        }
        const a = await alertController.create({
          header: "Error",
          message: data?.message || "No se pudo generar",
          buttons: ["OK"],
        });
        await a.present();
      } finally {
        loading.value = false;
      }
    };

    const confirmarGeneracionConFaltantes = async () => {
      showMissingModal.value = false;
      await generarOficiales(true);
    };

    const finalizarPeriodo = async () => {
      if (!esCursoEspecifico.value || !esPeriodoEspecifico.value) return;
      loading.value = true;
      try {
        await axios.post(
          "/period-reports/finalize",
          {
            courseId: selectedCourseId.value,
            periodId: selectedPeriodId.value,
            year: Number(year.value),
          },
          tokenHeader(),
        );
        await recargarVista();
      } catch (e) {
        const data = e?.response?.data;
        const missing = data?.missingSubjectSnapshots;
        if (
          data?.code === "MISSING_SUBJECT_SNAPSHOTS" &&
          Array.isArray(missing) &&
          missing.length
        ) {
          missingSnapshots.value = missing;
          showMissingModal.value = true;
        } else {
          const a = await alertController.create({
            header: "Error",
            message: data?.message || "No se pudo finalizar el periodo",
            buttons: ["OK"],
          });
          await a.present();
        }
      } finally {
        loading.value = false;
      }
    };

    const onSheetChange = () => {
      snapshotEdits.value = Object.fromEntries(
        (selectedSheet.value?.students || []).map((r) => [
          r.studentId,
          r.reportedAverage,
        ]),
      );
    };

    const guardarSnapshot = async () => {
      if (!selectedSheet.value) return;
      savingSnapshot.value = true;
      try {
        for (const row of selectedSheet.value.students || []) {
          const raw = snapshotEdits.value[row.studentId];
          const value = raw === "" || raw == null ? null : Number(raw);
          if (value != null && !Number.isFinite(value)) continue;
          await axios.patch(
            `/period-reports/sheet/${selectedSheet.value.id}/student/${row.studentId}`,
            { reportedAverage: value },
            tokenHeader(),
          );
        }
        await recargarVista();
      } catch (e) {
        const a = await alertController.create({
          header: "Error",
          message:
            e?.response?.data?.message || "No se pudo guardar la planilla",
          buttons: ["OK"],
        });
        await a.present();
      } finally {
        savingSnapshot.value = false;
      }
    };

    const cargarBrandingAnual = async () => {
      const inst =
        annualReport.value?.institute?.id || usuario.value?.institute?.id;
      if (!inst) return null;
      try {
        const { data } = await axios.get(
          `/institutes/${inst}/branding`,
          tokenHeader(),
        );
        return resolveDocumentBranding(data, {
          instituteName: annualReport.value?.institute?.name || "",
          type: "annualReports",
        });
      } catch {
        return null;
      }
    };

    const paramsAnual = () => ({
      year: Number(year.value),
      ...(esCursoEspecifico.value
        ? { courseId: Number(selectedCourseId.value) }
        : {}),
    });

    const cargarAnual = async (resetFilter = true) => {
      if (selectedCourseId.value === null) return;
      loadingAnnual.value = true;
      try {
        const { data } = await axios.get("/period-reports/annual", {
          ...tokenHeader(),
          params: paramsAnual(),
        });
        annualReport.value = data || {
          students: [],
          courses: [],
          missingGrades: [],
          totals: {},
        };
        if (data?.institute?.nameOrder) syncNameOrder(data.institute.nameOrder);
        if (resetFilter) annualCourseId.value = 0;
      } catch (e) {
        const a = await alertController.create({
          header: "Error",
          message:
            e?.response?.data?.message || "No se pudo cargar el reporte anual",
          buttons: ["OK"],
        });
        await a.present();
      } finally {
        loadingAnnual.value = false;
      }
    };

    const cambiarModo = async (nuevoModo) => {
      mode.value = nuevoModo;
      syncQuery();
      if (nuevoModo === "annual") {
        annualReport.value = null;
      } else {
        await recargarVista();
      }
    };

    const seleccionarPeriodo = async (periodId) => {
      selectedPeriodId.value = periodId;
      await recargarVista();
    };

    const reporteOficialDe = (student) => {
      return (
        (status.value?.reports || []).find(
          (r) => r.studentId === student.studentId,
        ) || null
      );
    };

    const descargarBoletinPeriodo = async (student) => {
      const r = reporteOficialDe(student);
      if (!r) return;
      await descargar(r.id, r.fileName);
    };

    const puestoGradoDisponible = (student) => {
      const report =
        mode.value === "annual" ? annualReport.value : periodSummary.value;
      const cursos = report?.courses || [];
      const curso = cursos.find((c) => c.id === student.cursoId);
      const glId = curso?.gradeLevelId;
      if (!glId) return true;
      const byGl = report?.rankAvailability?.byGradeLevel;
      if (!byGl) return true;
      return !!byGl[String(glId)]?.available;
    };

    const mostrarBannerRank = (report) => {
      const ra = report?.rankAvailability;
      if (!ra) return false;
      if (ra.institution === false) return true;
      const byGl = ra.byGradeLevel || {};
      return Object.values(byGl).some((g) => g?.available === false);
    };

    const abrirReporteAnual = async () => {
      await cargarAnual(true);
    };

    const ETIQUETAS_MATRICULA = {
      MATRICULADO: "Matriculado",
      RETIRADO: "Retirado",
      DESERTOR: "Desertor",
      EGRESADO: "Egresado",
    };

    const etiquetaEstadoMatricula = (status) =>
      ETIQUETAS_MATRICULA[status || "MATRICULADO"] || status || "Matriculado";

    const descargarAnualPdf = async () => {
      const datos = annualReport.value;
      if (!datos) return;
      const branding = await cargarBrandingAnual();
      descargarPdfReporteAnual({
        institucion: datos.institute?.name,
        sede: filteredAnnualStudents.value[0]?.sede || "",
        anio: datos.year,
        fecha: new Date().toISOString().slice(0, 10),
        estudiantes: filteredAnnualStudents.value,
        gradeLevels: gradeLevels.value,
        performanceScale: datos.performanceScale,
        branding,
        nombreArchivo: `${nombreBaseAnual.value}.pdf`,
      });
    };

    const descargarAnualEstudiantePdf = async (estudiante) => {
      const datos = annualReport.value;
      if (!datos || !estudiante) return;
      const branding = await cargarBrandingAnual();
      const slugNombre = String(formatPersonName(estudiante) || estudiante.nombre || "estudiante")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-|-$/g, "");
      descargarPdfEstudianteAnual({
        institucion: datos.institute?.name,
        sede: estudiante.sede || "",
        anio: datos.year,
        fecha: new Date().toISOString().slice(0, 10),
        estudiante,
        gradeLevels: gradeLevels.value,
        performanceScale: datos.performanceScale,
        branding,
        nombreArchivo: `${nombreBaseAnual.value}-${slugNombre}.pdf`,
      });
    };

    const descargarAnualExcel = () => {
      const datos = annualReport.value;
      if (!datos) return;
      descargarReporteAnualExcel(
        { ...datos, students: filteredAnnualStudents.value },
        `${nombreBaseAnual.value}.xlsx`,
      );
    };

    const descargar = async (id, fileName) => {
      try {
        const res = await axios.get(`/period-reports/${id}/download`, {
          ...tokenHeader(),
          responseType: "blob",
        });
        const url = window.URL.createObjectURL(
          new Blob([res.data], { type: "application/pdf" }),
        );
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName || `informe-${id}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      } catch (e) {
        const a = await alertController.create({
          header: "Error",
          message: "No se pudo descargar el informe",
          buttons: ["OK"],
        });
        await a.present();
      }
    };

    const descargarTodosBoletines = async () => {
      if (!esCursoEspecifico.value || !esPeriodoEspecifico.value) return;
      loading.value = true;
      try {
        const res = await axios.get("/period-reports/download-all", {
          ...tokenHeader(),
          responseType: "blob",
          params: {
            courseId: Number(selectedCourseId.value),
            periodId: Number(selectedPeriodId.value),
            year: Number(year.value),
          },
        });
        const url = window.URL.createObjectURL(
          new Blob([res.data], { type: "application/pdf" }),
        );
        const a = document.createElement("a");
        a.href = url;
        a.download = `${nombreBasePeriodo.value}_Todos.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      } catch (e) {
        const msg =
          e?.response?.data?.message ||
          "No se pudieron descargar los boletines. Verifica que estén generados.";
        const a = await alertController.create({
          header: "Error",
          message: msg,
          buttons: ["OK"],
        });
        await a.present();
      } finally {
        loading.value = false;
      }
    };

    const descargarTablaPromediosPeriodo = () => {
      const datos = periodSummary.value;
      if (!datos) return;
      descargarReporteAnualExcel(
        {
          ...datos,
          year: datos.year,
          period: datos.period?.name,
          students: periodStudents.value.map((s) => ({
            ...s,
            nombre: formatPersonName(s) || s.nombre,
          })),
        },
        `${nombreBasePeriodo.value}_Promedios.xlsx`,
      );
    };

    onIonViewWillEnter(async () => {
      if (!adminOprofesor()) return;
      const q = route.query;
      if (q.mode === "annual" || q.mode === "period") mode.value = q.mode;
      if (q.year) year.value = Number(q.year);
      if (q.gradeLevelId != null && q.gradeLevelId !== "")
        selectedGradeLevelId.value = Number(q.gradeLevelId);
      if (q.courseId != null && q.courseId !== "")
        selectedCourseId.value = Number(q.courseId);
      await Promise.all([loadCursos(), loadPeriodos()]);
      if (q.periodId != null && q.periodId !== "")
        selectedPeriodId.value = Number(q.periodId);
      await recargarVista();
      if (mode.value === "annual" && selectedCourseId.value !== null) {
        await cargarAnual(true);
      }
    });

    return {
      cursos,
      periodos,
      selectedCourseId,
      selectedPeriodId,
      year,
      status,
      loading,
      canManage,
      deadlineInput,
      savingDeadline,
      showMissingModal,
      missingSnapshots,
      selectedSheetId,
      selectedSheet,
      snapshotEdits,
      savingSnapshot,
      loadStatus,
      onCourseChange,
      guardarDeadline,
      generarOficiales,
      confirmarGeneracionConFaltantes,
      finalizarPeriodo,
      onSheetChange,
      guardarSnapshot,
      descargar,
      formatDate,
      formatPersonName,
      sortedReports,
      TODOS_LOS_CURSOS,
      TODO_EL_ANO,
      esCursoEspecifico,
      esPeriodoEspecifico,
      showAnnualModal,
      annualReport,
      annualCourseId,
      loadingAnnual,
      filteredAnnualStudents,
      abrirReporteAnual,
      etiquetaEstadoMatricula,
      descargarAnualPdf,
      descargarAnualEstudiantePdf,
      descargarAnualExcel,
      mode,
      selectedGradeLevelId,
      gradeLevels,
      cursosFiltrados,
      periodSummary,
      loadingPeriodSummary,
      periodStudents,
      nombreBasePeriodo,
      recargarVista,
      onGradeLevelChange,
      cambiarModo,
      seleccionarPeriodo,
      reporteOficialDe,
      descargarBoletinPeriodo,
      descargarTodosBoletines,
      descargarTablaPromediosPeriodo,
      puestoGradoDisponible,
      mostrarBannerRank,
      goBack,
      arrowBackOutline,
      documentTextOutline,
      downloadOutline,
      statsChartOutline,
      optionsOutline,
      searchOutline,
      tableSearch,
      tableFilterBy,
      filterPlaceholder,
      sortKey,
      sortDir,
      toggleSort,
      onSortSelectChange,
      sortIndicator,
      nivelDeEstudiante,
      activePeriodLevelName,
      activeAnnualLevelName,
    };
  },
};
</script>

<style scoped>
/* ==========================================================================
   QUEEZY DESIGN SYSTEM - INFORMES ACADÉMICOS
   ========================================================================== */

.qz-informes-page {
  --background: var(--qz-color-purple-bg, #efeefc);
  background-color: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-informes-content {
  --background: var(--qz-color-purple-bg, #efeefc);
}

.qz-informes-wrapper {
  display: flex;
  flex-direction: column;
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
  background: rgba(106, 90, 224, 0.12);
  color: var(--ion-color-primary, #6a5ae0);
}

.qz-icon--amber {
  background: rgba(245, 158, 11, 0.14);
  color: #d97706;
}

.qz-icon--teal {
  background: rgba(20, 184, 166, 0.14);
  color: #0d9488;
}

.qz-filters-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.qz-card-title {
  margin: 0;
  font-size: 1.02rem;
  font-weight: 700;
  color: var(--qz-color-text-main);
}

.qz-card-sub {
  margin: 2px 0 0;
  font-size: 0.82rem;
  color: var(--qz-color-text-muted);
}

.qz-card-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.qz-card-head .qz-actions {
  margin-top: 0;
}

.qz-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
}

.qz-field {
  --background: var(--qz-color-bg);
  --color: var(--qz-color-text-main);
  border-radius: 14px;
  border: 1px solid var(--qz-color-border);
}

.qz-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.qz-btn {
  --border-radius: 12px;
}

.qz-note {
  margin: 10px 0 0;
  color: var(--qz-color-text-muted);
  font-size: 0.88rem;
}

.qz-empty-hint {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(106, 90, 224, 0.06);
  color: var(--qz-color-text-muted);
  font-size: 0.88rem;
}

.qz-warn {
  color: var(--qz-color-gold, #d97706);
  font-weight: 600;
}

.qz-missing-box {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid var(--qz-color-gold, #d97706);
  background: var(--qz-color-gold-bg, rgba(245, 158, 11, 0.08));
}

.qz-missing-title {
  font-weight: 700;
  color: var(--qz-color-text-main);
  margin-bottom: 4px;
}

.qz-missing-text {
  margin: 0 0 8px;
  font-size: 0.88rem;
  color: var(--qz-color-text-muted);
}

.qz-missing-list {
  margin: 0;
  padding-left: 18px;
  color: var(--qz-color-text-main);
  font-size: 0.88rem;
}

.qz-missing-list li + li {
  margin-top: 4px;
}

.qz-period-block {
  margin-top: 14px;
}

.qz-label {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--qz-color-text-muted);
  margin-bottom: 8px;
}

.qz-period-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qz-chip {
  border: 1px solid var(--qz-color-border);
  background: var(--qz-color-bg);
  color: var(--qz-color-text-main);
  border-radius: 999px;
  padding: 9px 15px;
  font: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.15s ease;
}

.qz-chip.is-active {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  border-color: var(--ion-color-primary, #6a5ae0);
}

/* TABLAS ESCRITORIO */
.qz-table-tools {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.qz-filter-group {
  flex: 1 1 320px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.qz-filter-select {
  flex: 0 0 auto;
}

.qz-search-box {
  flex: 1 1 220px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  height: 42px;
  border-radius: 12px;
  border: 1px solid var(--qz-color-border);
  background: var(--qz-color-bg);
  color: var(--qz-color-text-muted);
}

.qz-search-box input {
  width: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--qz-color-text-main);
  font: inherit;
  font-size: 0.88rem;
}

.qz-sort-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.qz-sort-select {
  min-height: 42px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid var(--qz-color-border);
  background: var(--qz-color-bg);
  color: var(--qz-color-text-main);
  font-size: 0.84rem;
  font-weight: 600;
}

.qz-sort-dir-btn {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  border: 1px solid var(--qz-color-border);
  background: var(--qz-color-bg);
  color: var(--ion-color-primary, #6a5ae0);
  font-size: 1rem;
  font-weight: 800;
  cursor: pointer;
}

.qz-th-sort {
  cursor: pointer;
  user-select: none;
  transition: color 0.15s ease;
}

.qz-th-sort:hover {
  color: var(--ion-color-primary, #6a5ae0);
}

.qz-table-scroll {
  overflow-x: auto;
  margin-top: 12px;
  border: 1px solid var(--qz-color-border);
  border-radius: 14px;
}

.qz-annual-table {
  width: 100%;
  table-layout: auto;
  border-collapse: collapse;
  font-size: 0.82rem;
  color: var(--qz-color-text-main);
}

.qz-annual-table th,
.qz-annual-table td {
  padding: 8px 6px;
  border-bottom: 1px solid var(--qz-color-border);
  text-align: center;
  vertical-align: middle;
  white-space: normal;
  word-break: normal;
  overflow-wrap: break-word;
}

.qz-annual-table th:first-child,
.qz-annual-table td:first-child,
.qz-annual-table th:nth-child(2),
.qz-annual-table td:nth-child(2) {
  text-align: left;
}

.qz-annual-table th {
  background: var(--qz-color-bg);
  font-weight: 700;
  font-size: 0.72rem;
  line-height: 1.2;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  color: var(--qz-color-text-muted);
  position: sticky;
  top: 0;
}

.qz-status-select {
  max-width: 130px;
  --color: var(--qz-color-text-main);
}

.qz-status-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
  white-space: nowrap;
  background: rgba(16, 185, 129, 0.12);
  color: #047857;
}

.qz-status-badge--retirado {
  background: rgba(239, 68, 68, 0.12);
  color: #b91c1c;
}

.qz-status-badge--desertor {
  background: rgba(245, 158, 11, 0.14);
  color: #b45309;
}

.qz-status-badge--egresado {
  background: rgba(59, 130, 246, 0.12);
  color: #1d4ed8;
}

.qz-btn-pdf {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid rgba(102, 50, 255, 0.28);
  background: rgba(102, 50, 255, 0.08);
  color: var(--qz-color-primary, #6632ff);
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.qz-btn-pdf:hover {
  background: var(--qz-color-primary, #6632ff);
  color: #ffffff;
}

.qz-btn-pdf--full {
  width: 100%;
  padding: 8px 12px;
}

/* TARJETAS MÓVILES DE ESTUDIANTES */
.qz-mobile-only {
  display: none;
}

.qz-period-select-wrap {
  width: 100%;
}

.qz-mobile-student-list {
  margin-top: 12px;
  flex-direction: column;
  gap: 10px;
}

.qz-mobile-student-card {
  background: var(--qz-color-bg);
  border: 1px solid var(--qz-color-border);
  border-radius: 16px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qz-mobile-student-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.qz-mobile-num {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: rgba(106, 90, 224, 0.12);
  color: var(--ion-color-primary, #6a5ae0);
  font-size: 0.78rem;
  font-weight: 700;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.qz-mobile-title-col {
  flex: 1;
  min-width: 0;
}

.qz-mobile-name {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--qz-color-text-main);
  line-height: 1.25;
}

.qz-mobile-sub {
  font-size: 0.76rem;
  color: var(--qz-color-text-muted);
}

.qz-grade-pill {
  padding: 5px 10px;
  border-radius: 999px;
  background: rgba(106, 90, 224, 0.12);
  color: var(--ion-color-primary, #6a5ae0);
  font-size: 0.86rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.qz-mobile-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.qz-mobile-section-label {
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--qz-color-text-muted);
}

.qz-mobile-metrics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}

.qz-mobile-metrics--2 {
  grid-template-columns: repeat(2, 1fr);
}

.qz-metric-box {
  background: var(--qz-color-card-bg);
  border: 1px solid var(--qz-color-border);
  border-radius: 10px;
  padding: 6px 4px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.qz-metric-box span {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--qz-color-text-muted);
}

.qz-metric-box strong {
  font-size: 0.86rem;
  color: var(--qz-color-text-main);
}

.qz-mobile-obs {
  font-size: 0.78rem;
  color: var(--qz-color-text-muted);
  padding-top: 6px;
  border-top: 1px dashed var(--qz-color-border);
}

.qz-mobile-card-foot ion-button {
  margin: 0;
}

.qz-mobile-status-field {
  --min-height: 44px;
}

/* MODALES */
.qz-modal-content {
  padding: 16px;
  background: var(--qz-color-card-bg);
  color: var(--qz-color-text-main);
}

.qz-modal--annual::part(content) {
  --width: min(1100px, 96vw);
  --height: 88vh;
}

.qz-annual-content {
  max-height: 88vh;
  overflow: auto;
}

/* RESPONSIVE MÓVIL */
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
  .qz-card-head .qz-actions {
    width: 100%;
  }
  .qz-card-head .qz-actions ion-button {
    flex: 1 1 140px;
  }
}

@media (max-width: 420px) {
  .qz-grid {
    grid-template-columns: 1fr;
  }
  .qz-mobile-metrics {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

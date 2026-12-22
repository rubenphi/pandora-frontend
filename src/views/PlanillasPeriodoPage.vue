<template>
  <ion-page class="ion-page qz-planillas-page">
    <ion-content :fullscreen="true" class="qz-planillas-content">
      <div class="qz-planillas-wrapper">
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
                :icon="mainTab === 'config' ? timeOutline : documentTextOutline"
              />
              <span>{{
                mainTab === "config"
                  ? "Fechas de cierre"
                  : "Planillas por periodo"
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
            <h1 class="qz-hero-title">Planillas por Periodo</h1>
            <p class="qz-hero-subtitle">
              Gestiona planillas, códigos de área/generales y configura en un
              solo lugar las fechas de cierre de planillas e indicadores.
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
                aria-label="Secciones de planillas"
              >
                <button
                  type="button"
                  role="tab"
                  :aria-selected="mainTab === 'planillas'"
                  class="qz-tab-btn"
                  :class="{ 'is-active': mainTab === 'planillas' }"
                  @click="switchMainTab('planillas')"
                >
                  <ion-icon :icon="documentTextOutline" />
                  <span class="qz-tab-label">Planillas</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  :aria-selected="mainTab === 'config'"
                  class="qz-tab-btn"
                  :class="{ 'is-active': mainTab === 'config' }"
                  @click="switchMainTab('config')"
                >
                  <ion-icon :icon="timeOutline" />
                  <span class="qz-tab-label">Fechas de cierre</span>
                </button>
              </div>
            </div>

            <!-- =========================================================
                 SECCIÓN A: PLANILLAS POR PERIODO
                 ========================================================= -->
            <template v-if="mainTab === 'planillas'">
              <section class="qz-card">
                <div class="qz-filters-head">
                  <div class="qz-card-title-group">
                    <div class="qz-card-icon-squircle qz-icon--purple">
                      <ion-icon :icon="optionsOutline" />
                    </div>
                    <div>
                      <h2 class="qz-card-title">Filtros de planillas</h2>
                      <p class="qz-card-sub">
                        Selecciona año, sede, nivel y periodo
                      </p>
                    </div>
                  </div>
                  <ion-button
                    fill="clear"
                    size="small"
                    class="qz-clear-btn"
                    @click="limpiarFiltros"
                  >
                    Limpiar filtros
                  </ion-button>
                </div>

                <div class="qz-grid">
                  <ion-item lines="none" class="qz-field">
                    <ion-label position="stacked">Año</ion-label>
                    <ion-input
                      v-model="year"
                      type="number"
                      @ionBlur="onYearOrSedeChange"
                    />
                  </ion-item>
                  <ion-item lines="none" class="qz-field">
                    <ion-label position="stacked">Sede</ion-label>
                    <ion-select
                      v-model="selectedSedeId"
                      interface="popover"
                      placeholder="Selecciona sede"
                      @ionChange="onYearOrSedeChange"
                    >
                      <ion-select-option
                        v-for="s in sedes"
                        :key="s.id"
                        :value="s.id"
                        >{{ s.name }}</ion-select-option
                      >
                    </ion-select>
                  </ion-item>
                  <ion-item lines="none" class="qz-field">
                    <ion-label position="stacked">Nivel</ion-label>
                    <ion-select
                      v-model="selectedLevelId"
                      interface="popover"
                      placeholder="Todos los niveles"
                      @ionChange="onLevelChange"
                    >
                      <ion-select-option :value="null"
                        >Todos los niveles</ion-select-option
                      >
                      <ion-select-option
                        v-for="n in niveles"
                        :key="n.id"
                        :value="n.id"
                        >{{ n.name }}</ion-select-option
                      >
                    </ion-select>
                  </ion-item>
                </div>

                <div class="qz-period-block">
                  <div class="qz-label qz-desktop-only">Periodos</div>
                  <div
                    class="qz-period-chips qz-desktop-only"
                    role="radiogroup"
                    aria-label="Periodos"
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

                <div v-if="selectedPeriodId" class="qz-period-deadline-banner">
                  <div class="qz-period-deadline-info">
                    <ion-icon :icon="timeOutline" />
                    <span v-if="selectedPeriodDeadline?.deadlineAt">
                      Cierre {{ selectedPeriodName }}:
                      <strong>{{
                        formatDateTime(selectedPeriodDeadline.deadlineAt)
                      }}</strong>
                    </span>
                    <span v-else>
                      {{ selectedPeriodName }} sin fecha límite configurada
                    </span>
                  </div>
                  <button
                    type="button"
                    class="qz-inline-link"
                    @click="switchMainTab('config')"
                  >
                    Configurar fechas de cierre →
                  </button>
                </div>
              </section>

              <section v-if="!selectedPeriodId" class="qz-card qz-flat-hint">
                <div class="qz-flat-hint-inner">
                  <ion-icon :icon="calendarOutline" class="qz-flat-hint-icon" />
                  <div>
                    <div class="qz-flat-hint-title">Selecciona un periodo</div>
                    <p class="qz-note">
                      Elige un periodo para ver los cursos y planillas de la
                      sede.
                    </p>
                  </div>
                </div>
              </section>

              <section v-else-if="!selectedCourseId" class="qz-card">
                <div class="qz-card-head">
                  <div>
                    <h2 class="qz-card-title">Cursos</h2>
                    <p class="qz-note">
                      {{ selectedSedeName || "Sede" }} ·
                      {{ selectedPeriodName }} · {{ year }}
                    </p>
                  </div>
                </div>
                <div v-if="loadingCourses" class="qz-note">
                  Cargando cursos...
                </div>
                <div v-else class="qz-nav-grid">
                  <button
                    v-for="c in cursosSede"
                    :key="c.id"
                    type="button"
                    class="qz-nav-tile"
                    @click="abrirCurso(c.id)"
                  >
                    <span
                      v-if="courseAlert(c.id)"
                      class="qz-alert-dot"
                      title="Tiene planillas faltantes"
                    ></span>
                    <div class="qz-nav-icon">
                      <ion-icon :icon="documentTextOutline" />
                    </div>
                    <div class="qz-nav-name">{{ c.name }}</div>
                    <div
                      v-if="courseStatusMap[c.id]?.enrolledStudentsCount === 0"
                      class="qz-nav-sub"
                    >
                      Sin matrículas
                    </div>
                  </button>
                  <div v-if="!cursosSede.length" class="qz-note">
                    No hay cursos para esta sede.
                  </div>
                </div>
              </section>

              <section
                v-else-if="!selectedSheetId && !selectedMissing"
                class="qz-card"
              >
                <div class="qz-card-head">
                  <div>
                    <div class="qz-back-row">
                      <ion-button
                        fill="clear"
                        size="small"
                        class="qz-back-link"
                        @click="volverACursos"
                        >← Volver a cursos</ion-button
                      >
                    </div>
                    <h2 class="qz-card-title">Asignaturas</h2>
                    <p class="qz-note">
                      {{ selectedCourseName }} · {{ selectedPeriodName }} ·
                      {{ year }}
                    </p>
                  </div>
                  <div
                    v-if="
                      canManage &&
                      (courseSheets.length || missingSheets.length)
                    "
                    class="qz-actions"
                  >
                    <ion-button
                      class="qz-btn"
                      size="small"
                      @click="generarPlanillasFaltantes"
                      :disabled="generatingPlanillas"
                    >
                      {{
                        generatingPlanillas
                          ? "Generando..."
                          : missingSheets.length
                            ? "Generar planillas faltantes"
                            : "Regenerar planillas"
                      }}
                    </ion-button>
                  </div>
                </div>
                <div
                  v-if="status.enrolledStudentsCount === 0"
                  class="qz-empty-sheet-note"
                >
                  Este curso no tiene estudiantes matriculados en el año {{ year }}. No bloquea los promedios ni puestos de los demás cursos.
                </div>
                <div v-if="loadingStatus" class="qz-note">
                  Cargando planillas...
                </div>
                <div v-else class="qz-nav-grid">
                  <button
                    v-for="sheet in courseSheets"
                    :key="sheet.id"
                    type="button"
                    class="qz-nav-tile"
                    :class="{ 'is-empty-sheet': !(sheet.students || []).length }"
                    @click="abrirPlanilla(sheet.id)"
                  >
                    <div class="qz-nav-icon">
                      <ion-icon :icon="documentTextOutline" />
                    </div>
                    <div class="qz-nav-name">
                      {{ sheet.areaName || "Área " + sheet.areaId }}
                    </div>
                    <div class="qz-nav-sub">
                      {{
                        (sheet.students || []).length
                          ? sheetStatusLabel(sheet.status)
                          : "Generada · Sin estudiantes"
                      }}
                    </div>
                  </button>
                  <button
                    v-for="m in missingSheets"
                    :key="'m-' + m.areaId + '-' + m.teacherId"
                    type="button"
                    class="qz-nav-tile is-missing"
                    @click="abrirFaltante(m)"
                  >
                    <span class="qz-alert-dot" title="Planilla no generada"></span>
                    <div class="qz-nav-icon">
                      <ion-icon :icon="documentTextOutline" />
                    </div>
                    <div class="qz-nav-name">
                      {{ m.areaName || "Área " + m.areaId }}
                    </div>
                    <div class="qz-nav-sub">No generada</div>
                    <div v-if="m.teacherName" class="qz-nav-teacher">
                      {{ m.teacherName }}
                    </div>
                  </button>
                  <div
                    v-if="!courseSheets.length && !missingSheets.length"
                    class="qz-note"
                  >
                    No hay asignaturas para este curso.
                  </div>
                </div>

                <div
                  v-if="canManage && missingSheets.length"
                  class="qz-missing-box"
                >
                  <div class="qz-missing-title">
                    Faltan planillas de asignaturas
                  </div>
                  <p class="qz-missing-text">
                    Puedes generarlas desde las notas actuales del sistema.
                  </p>
                  <div class="qz-actions">
                    <ion-button
                      class="qz-btn"
                      size="small"
                      @click="generarPlanillasFaltantes"
                      :disabled="generatingPlanillas"
                    >
                      {{
                        generatingPlanillas
                          ? "Generando..."
                          : "Generar planillas faltantes"
                      }}
                    </ion-button>
                  </div>
                </div>
              </section>

              <section v-else class="qz-card">
                <div class="qz-card-head">
                  <div>
                    <div class="qz-back-row">
                      <ion-button
                        fill="clear"
                        size="small"
                        class="qz-back-link"
                        @click="volverAAsignaturas"
                        >← Volver a asignaturas</ion-button
                      >
                    </div>
                    <h2 class="qz-card-title">Planilla del periodo</h2>
                    <p class="qz-note">
                      <strong>{{
                        (selectedSheet || selectedMissing)?.areaName
                      }}</strong>
                      · {{ selectedCourseName }} · {{ selectedPeriodName }} ·
                      {{ year }}
                      <span
                        v-if="(selectedSheet || selectedMissing)?.teacherName"
                      >
                        · Docente:
                        {{
                          (selectedSheet || selectedMissing).teacherName
                        }}</span
                      >
                    </p>
                    <div class="qz-sheet-summary">
                      <span
                        v-if="selectedSheet"
                        class="qz-status-badge"
                        :class="sheetStatusClass(selectedSheet.status)"
                        >{{ sheetStatusLabel(selectedSheet.status) }}</span
                      >
                      <span v-else class="qz-status-badge is-missing-badge"
                        >Faltante</span
                      >
                      <span class="qz-summary-pill"
                        ><strong>{{ selectedSheetRows.length }}</strong>
                        estudiantes</span
                      >
                    </div>
                  </div>
                  <div class="qz-actions">
                    <ion-button
                      v-if="canManage && selectedMissing && !selectedSheet"
                      class="qz-btn"
                      @click="generarPlanillasFaltantes"
                      :disabled="generatingPlanillas"
                    >
                      {{
                        generatingPlanillas
                          ? "Generando..."
                          : "Generar planilla"
                      }}
                    </ion-button>
                    <ion-button
                      v-else
                      class="qz-btn"
                      :disabled="savingSnapshot || !dirtySheetEntries.length"
                      @click="guardarSnapshot"
                    >
                      {{
                        savingSnapshot
                          ? "Guardando..."
                          : `Guardar cambios${
                              dirtySheetEntries.length
                                ? ` (${dirtySheetEntries.length})`
                                : ""
                            }`
                      }}
                    </ion-button>
                  </div>
                </div>

                <div class="qz-sheet-tabs">
                  <button
                    type="button"
                    class="qz-sheet-tab"
                    :class="{ 'is-active': activeSheetTab === 'planilla' }"
                    @click="activeSheetTab = 'planilla'"
                  >
                    Planilla de notas
                  </button>
                  <button
                    type="button"
                    class="qz-sheet-tab"
                    :class="{
                      'is-active': activeSheetTab === 'personalizados',
                    }"
                    @click="activeSheetTab = 'personalizados'"
                  >
                    Códigos personalizados
                  </button>
                  <button
                    type="button"
                    class="qz-sheet-tab"
                    :class="{ 'is-active': activeSheetTab === 'area' }"
                    @click="activeSheetTab = 'area'"
                  >
                    Códigos del área
                  </button>
                  <button
                    type="button"
                    class="qz-sheet-tab"
                    :class="{ 'is-active': activeSheetTab === 'generales' }"
                    @click="activeSheetTab = 'generales'"
                  >
                    Códigos generales
                  </button>
                </div>

                <template v-if="activeSheetTab === 'planilla'">
                  <div
                    v-if="selectedMissing && !selectedSheet"
                    class="qz-empty-sheet-note"
                  >
                    Esta asignatura no tiene planilla generada. Genera la
                    planilla para cargar los estudiantes y notas calculadas.
                  </div>

                  <!-- Vista de escritorio: tabla -->
                  <div class="qz-sheet-grid-wrap qz-desktop-only">
                    <table class="qz-sheet-grid qz-planilla-grid">
                      <thead>
                        <tr>
                          <th class="qz-gcol-num">N°</th>
                          <th class="qz-gcol-name">Estudiantes</th>
                          <th class="qz-gcol-sm">Def</th>
                          <th class="qz-gcol-sm">Niv</th>
                          <th class="qz-gcol-sm">COD 1</th>
                          <th class="qz-gcol-sm">COD 2</th>
                          <th class="qz-gcol-obs">Observación</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-if="!selectedSheetRows.length">
                          <td colspan="7" class="qz-empty-cell">
                            No hay datos de planilla. Genera la planilla para
                            ver los estudiantes.
                          </td>
                        </tr>
                        <tr
                          v-for="(row, idx) in selectedSheetRows"
                          :key="row.studentId"
                          :class="{
                            'is-row-active': activeRow === idx,
                            'is-dirty':
                              selectedSheet &&
                              isDirty(selectedSheet.id, row.studentId),
                          }"
                        >
                          <td class="qz-gcol-num">{{ idx + 1 }}</td>
                          <td class="qz-gcol-name">
                            {{ formatPersonName(row) || row.studentName }}
                          </td>
                          <td class="qz-gcol-sm qz-gcell-edit">
                            <input
                              v-if="selectedSheet"
                              class="qz-grid-input"
                              type="number"
                              step="any"
                              min="1"
                              max="5"
                              :value="
                                getCellValue(selectedSheet.id, row.studentId)
                              "
                              @input="
                                setCellValue(
                                  selectedSheet.id,
                                  row.studentId,
                                  $event.target.value === ''
                                    ? null
                                    : $event.target.value,
                                )
                              "
                              @change="
                                commitGradeValue(
                                  selectedSheet.id,
                                  row.studentId,
                                  $event.target.value,
                                  false,
                                )
                              "
                              @focus="activeRow = idx"
                              @click="activeRow = idx"
                            />
                            <span v-else class="qz-gcell-readonly">{{
                              formatGrade(row.reportedAverage)
                            }}</span>
                          </td>
                          <td class="qz-gcol-sm qz-gcell-edit qz-gcol-niv">
                            <input
                              v-if="selectedSheet"
                              class="qz-grid-input"
                              type="number"
                              step="any"
                              min="1"
                              max="5"
                              placeholder="—"
                              :value="
                                getRemedialValue(
                                  selectedSheet.id,
                                  row.studentId,
                                )
                              "
                              @input="
                                setRemedialValue(
                                  selectedSheet.id,
                                  row.studentId,
                                  $event.target.value === ''
                                    ? null
                                    : $event.target.value,
                                )
                              "
                              @change="
                                commitGradeValue(
                                  selectedSheet.id,
                                  row.studentId,
                                  $event.target.value,
                                  true,
                                )
                              "
                              @focus="activeRow = idx"
                              @click="activeRow = idx"
                            />
                            <span v-else class="qz-gcell-readonly">{{
                              formatGrade(row.remedialGrade)
                            }}</span>
                          </td>
                          <td class="qz-gcol-sm qz-gcell-edit">
                            <input
                              v-if="selectedSheet"
                              class="qz-grid-input"
                              type="number"
                              min="1"
                              max="420"
                              step="1"
                              :value="getRowCode(selectedSheet.id, row)"
                              @input="
                                setRowCode(
                                  selectedSheet.id,
                                  row.studentId,
                                  $event.target.value,
                                )
                              "
                              @focus="activeRow = idx"
                              @click="activeRow = idx"
                            />
                            <span v-else class="qz-gcell-readonly">{{
                              getDefaultCode(row.reportedAverage) || "—"
                            }}</span>
                          </td>
                          <td class="qz-gcol-sm qz-gcell-edit">
                            <input
                              v-if="selectedSheet"
                              class="qz-grid-input"
                              type="number"
                              min="1"
                              max="420"
                              step="1"
                              :value="getRowCode2(selectedSheet.id, row)"
                              @input="
                                setRowCode2(
                                  selectedSheet.id,
                                  row.studentId,
                                  $event.target.value,
                                )
                              "
                              @focus="activeRow = idx"
                              @click="activeRow = idx"
                            />
                            <span v-else class="qz-gcell-readonly">{{
                              row.judgmentCode2 ?? "—"
                            }}</span>
                          </td>
                          <td class="qz-gcol-obs qz-gcell-readonly">
                            {{
                              getObservationPair(
                                selectedSheet
                                  ? getRowCode(selectedSheet.id, row)
                                  : getDefaultCode(row.reportedAverage),
                                selectedSheet
                                  ? getRowCode2(selectedSheet.id, row)
                                  : row.judgmentCode2 ?? "",
                              )
                            }}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <!-- Vista móvil: tarjetas cómodas para celular -->
                  <div class="qz-mobile-only qz-mobile-student-list">
                    <div
                      v-if="!selectedSheetRows.length"
                      class="qz-empty-sheet-note"
                    >
                      No hay datos de planilla. Genera la planilla para ver los
                      estudiantes.
                    </div>
                    <div
                      v-for="(row, idx) in selectedSheetRows"
                      :key="'m-' + row.studentId"
                      class="qz-mobile-student-card"
                      :class="{
                        'is-dirty':
                          selectedSheet &&
                          isDirty(selectedSheet.id, row.studentId),
                      }"
                    >
                      <div class="qz-mobile-student-head">
                        <span class="qz-mobile-num">{{ idx + 1 }}</span>
                        <span class="qz-mobile-name">{{
                          formatPersonName(row) || row.studentName
                        }}</span>
                      </div>
                      <div class="qz-mobile-inputs-grid">
                        <label class="qz-mobile-field">
                          <span>Def</span>
                          <input
                            v-if="selectedSheet"
                            type="number"
                            step="any"
                            min="1"
                            max="5"
                            :value="
                              getCellValue(selectedSheet.id, row.studentId)
                            "
                            @input="
                              setCellValue(
                                selectedSheet.id,
                                row.studentId,
                                $event.target.value === ''
                                  ? null
                                  : Number($event.target.value),
                              )
                            "
                          />
                          <div v-else class="qz-mobile-ro">
                            {{ formatGrade(row.reportedAverage) }}
                          </div>
                        </label>
                        <label class="qz-mobile-field">
                          <span>Niv</span>
                          <input
                            v-if="selectedSheet"
                            type="number"
                            step="any"
                            min="1"
                            max="5"
                            placeholder="—"
                            :value="
                              getRemedialValue(selectedSheet.id, row.studentId)
                            "
                            @input="
                              setRemedialValue(
                                selectedSheet.id,
                                row.studentId,
                                $event.target.value === ''
                                  ? null
                                  : Number($event.target.value),
                              )
                            "
                          />
                          <div v-else class="qz-mobile-ro">
                            {{ formatGrade(row.remedialGrade) }}
                          </div>
                        </label>
                        <label class="qz-mobile-field">
                          <span>COD 1</span>
                          <input
                            v-if="selectedSheet"
                            type="number"
                            min="1"
                            max="420"
                            step="1"
                            :value="getRowCode(selectedSheet.id, row)"
                            @input="
                              setRowCode(
                                selectedSheet.id,
                                row.studentId,
                                $event.target.value,
                              )
                            "
                          />
                          <div v-else class="qz-mobile-ro">
                            {{ getDefaultCode(row.reportedAverage) || "—" }}
                          </div>
                        </label>
                        <label class="qz-mobile-field">
                          <span>COD 2</span>
                          <input
                            v-if="selectedSheet"
                            type="number"
                            min="1"
                            max="420"
                            step="1"
                            :value="getRowCode2(selectedSheet.id, row)"
                            @input="
                              setRowCode2(
                                selectedSheet.id,
                                row.studentId,
                                $event.target.value,
                              )
                            "
                          />
                          <div v-else class="qz-mobile-ro">
                            {{ row.judgmentCode2 ?? "—" }}
                          </div>
                        </label>
                      </div>
                      <div
                        v-if="
                          getObservationPair(
                            selectedSheet
                              ? getRowCode(selectedSheet.id, row)
                              : getDefaultCode(row.reportedAverage),
                            selectedSheet
                              ? getRowCode2(selectedSheet.id, row)
                              : row.judgmentCode2 ?? '',
                          )
                        "
                        class="qz-mobile-obs"
                      >
                        {{
                          getObservationPair(
                            selectedSheet
                              ? getRowCode(selectedSheet.id, row)
                              : getDefaultCode(row.reportedAverage),
                            selectedSheet
                              ? getRowCode2(selectedSheet.id, row)
                              : row.judgmentCode2 ?? "",
                          )
                        }}
                      </div>
                    </div>
                  </div>
                </template>

                <template v-else-if="activeSheetTab === 'personalizados'">
                  <div class="qz-code-bank">
                    <p class="qz-note">
                      Códigos personalizados de esta planilla (1–20). Por
                      defecto se cargan los códigos base 1–8; puedes editar sus
                      frases para esta asignatura.
                    </p>
                    <div class="qz-actions" style="margin-bottom: 12px">
                      <ion-button
                        size="small"
                        class="qz-btn"
                        :disabled="savingPersonalCodes || !selectedSheet"
                        @click="guardarPersonalCodes"
                      >
                        {{
                          savingPersonalCodes
                            ? "Guardando..."
                            : "Guardar códigos personalizados"
                        }}
                      </ion-button>
                    </div>
                    <div class="qz-code-editor-list">
                      <div
                        v-for="c in personalCodes"
                        :key="c.code"
                        class="qz-code-editor-row"
                      >
                        <span class="qz-code-badge">{{ c.code }}</span>
                        <input
                          class="qz-code-input"
                          type="text"
                          v-model="c.label"
                          placeholder="Indicador de desempeño..."
                        />
                      </div>
                    </div>
                  </div>
                </template>

                <template v-else-if="activeSheetTab === 'area'">
                  <div class="qz-code-bank">
                    <p class="qz-note">
                      Estos son los 200 códigos del área de
                      <strong>{{
                        (selectedSheet || selectedMissing)?.areaName || "—"
                      }}</strong
                      >, del año {{ year }} para el grado
                      {{ selectedGradeName || "—" }}.
                      <template
                        v-if="
                          areaBanks[0]?.status === 'CLOSED' ||
                          isBankDeadlinePassed(areaBanks[0])
                        "
                      >
                        Para modificar la descripción de un código pide código
                        de autorización a tu coordinador.
                      </template>
                      <template v-else-if="areaBanks[0]?.editableUntil">
                        Tienes hasta
                        <strong>{{
                          formatDateTime(areaBanks[0].editableUntil)
                        }}</strong>
                        para editarlos.
                      </template>
                      <template v-else>
                        Tienes hasta la fecha definida por coordinación para
                        editarlos.
                      </template>
                    </p>
                    <div class="qz-actions" style="margin-bottom: 12px">
                      <ion-button
                        size="small"
                        class="qz-btn"
                        @click="loadCodeBanks"
                        :disabled="loadingBanks"
                      >
                        {{ loadingBanks ? "Cargando..." : "Recargar" }}
                      </ion-button>
                      <ion-button
                        v-if="!areaBanks.length"
                        size="small"
                        fill="outline"
                        class="qz-btn"
                        @click="areaBanks.push(createEmptyBank('AREA'))"
                      >
                        <ion-icon slot="start" :icon="addOutline" />
                        Crear banco del área
                      </ion-button>
                      <button
                        v-if="canManage"
                        type="button"
                        class="qz-inline-link"
                        style="margin-left: auto"
                        @click="switchMainTab('config')"
                      >
                        Configurar fecha de cierre →
                      </button>
                    </div>
                    <p v-if="bankMsg" class="qz-note qz-bank-msg">
                      {{ bankMsg }}
                    </p>
                    <div
                      v-for="bank in areaBanks"
                      :key="bank.id || 'new-area'"
                      class="qz-bank-card"
                    >
                      <div class="qz-bank-head">
                        <div>
                          <strong
                            >{{
                              bank.areaName ||
                              (selectedSheet || selectedMissing)?.areaName ||
                              "Área"
                            }}
                            ·
                            {{
                              bank.educationGradeLevelName ||
                              selectedGradeName ||
                              "Grado"
                            }}
                            · {{ year }}</strong
                          >
                          <div
                            v-if="bank.editableUntil"
                            class="qz-bank-subinfo"
                          >
                            Cierre de edición:
                            {{ formatDateTime(bank.editableUntil) }}
                          </div>
                        </div>
                        <span
                          class="qz-status-badge"
                          :class="
                            bank.status === 'CLOSED' ||
                            isBankDeadlinePassed(bank)
                              ? 'is-missing-badge'
                              : 'is-submitted'
                          "
                        >
                          {{
                            bank.status === "CLOSED"
                              ? "Cerrado"
                              : isBankDeadlinePassed(bank)
                              ? "Vencido"
                              : "Abierto"
                          }}
                        </span>
                      </div>
                      <div class="qz-actions" style="margin: 10px 0">
                        <ion-button
                          size="small"
                          class="qz-btn"
                          @click="saveCodeBank(bank, 'AREA')"
                          >Guardar</ion-button
                        >
                        <ion-button
                          v-if="
                            bank.status !== 'CLOSED' && canManage && bank.id
                          "
                          size="small"
                          fill="outline"
                          color="warning"
                          class="qz-btn"
                          @click="closeCodeBank(bank)"
                        >
                          Cerrar banco
                        </ion-button>
                        <ion-button
                          v-if="bank.id"
                          size="small"
                          fill="clear"
                          class="qz-btn"
                          @click="copyCodeBank(bank)"
                        >
                          Duplicar a {{ year }}
                        </ion-button>
                      </div>
                      <div class="qz-code-filter-bar">
                        <div class="qz-search-box">
                          <ion-icon :icon="searchOutline" />
                          <input
                            v-model="sheetBankSearch"
                            type="text"
                            placeholder="Buscar por código o indicador..."
                          />
                        </div>
                      </div>
                      <div class="qz-code-editor-list">
                        <div
                          v-for="c in filterBankCodes(bank.codes)"
                          :key="c.code"
                          class="qz-code-editor-row"
                        >
                          <span class="qz-code-badge">{{ c.code }}</span>
                          <input
                            class="qz-code-input"
                            type="text"
                            v-model="c.label"
                            :disabled="bank.status === 'CLOSED'"
                            placeholder="Indicador de desempeño..."
                          />
                        </div>
                      </div>
                    </div>
                    <div
                      v-if="!loadingBanks && !areaBanks.length"
                      class="qz-empty-sheet-note"
                    >
                      No hay banco de códigos del área para este grado/año.
                      Puedes crearlo o duplicar uno existente.
                    </div>
                  </div>
                </template>

                <template v-else-if="activeSheetTab === 'generales'">
                  <div class="qz-code-bank">
                    <p class="qz-note">
                      Códigos generales (221–420), por año + grado, accesibles
                      desde cualquier asignatura del mismo grado.
                      <template
                        v-if="
                          generalBanks[0]?.status === 'CLOSED' ||
                          isBankDeadlinePassed(generalBanks[0])
                        "
                      >
                        Edición cerrada; para modificarlos requiere código de
                        autorización.
                      </template>
                      <template v-else-if="generalBanks[0]?.editableUntil">
                        Editables hasta
                        <strong>{{
                          formatDateTime(generalBanks[0].editableUntil)
                        }}</strong
                        >.
                      </template>
                      <template v-else>
                        Editables hasta la fecha definida por coordinación.
                      </template>
                    </p>
                    <div class="qz-actions" style="margin-bottom: 12px">
                      <ion-button
                        size="small"
                        class="qz-btn"
                        @click="loadCodeBanks"
                        :disabled="loadingBanks"
                      >
                        {{ loadingBanks ? "Cargando..." : "Recargar" }}
                      </ion-button>
                      <ion-button
                        v-if="!generalBanks.length"
                        size="small"
                        fill="outline"
                        class="qz-btn"
                        @click="generalBanks.push(createEmptyBank('GENERAL'))"
                      >
                        <ion-icon slot="start" :icon="addOutline" />
                        Crear banco general
                      </ion-button>
                      <button
                        v-if="canManage"
                        type="button"
                        class="qz-inline-link"
                        style="margin-left: auto"
                        @click="switchMainTab('config')"
                      >
                        Configurar fecha de cierre →
                      </button>
                    </div>
                    <p v-if="bankMsg" class="qz-note qz-bank-msg">
                      {{ bankMsg }}
                    </p>
                    <div
                      v-for="bank in generalBanks"
                      :key="bank.id || 'new-general'"
                      class="qz-bank-card"
                    >
                      <div class="qz-bank-head">
                        <div>
                          <strong
                            >General ·
                            {{
                              bank.educationGradeLevelName ||
                              selectedGradeName ||
                              "Grado"
                            }}
                            · {{ year }}</strong
                          >
                          <div
                            v-if="bank.editableUntil"
                            class="qz-bank-subinfo"
                          >
                            Cierre de edición:
                            {{ formatDateTime(bank.editableUntil) }}
                          </div>
                        </div>
                        <span
                          class="qz-status-badge"
                          :class="
                            bank.status === 'CLOSED' ||
                            isBankDeadlinePassed(bank)
                              ? 'is-missing-badge'
                              : 'is-submitted'
                          "
                        >
                          {{
                            bank.status === "CLOSED"
                              ? "Cerrado"
                              : isBankDeadlinePassed(bank)
                              ? "Vencido"
                              : "Abierto"
                          }}
                        </span>
                      </div>
                      <div class="qz-actions" style="margin: 10px 0">
                        <ion-button
                          size="small"
                          class="qz-btn"
                          @click="saveCodeBank(bank, 'GENERAL')"
                          >Guardar</ion-button
                        >
                        <ion-button
                          v-if="
                            bank.status !== 'CLOSED' && canManage && bank.id
                          "
                          size="small"
                          fill="outline"
                          color="warning"
                          class="qz-btn"
                          @click="closeCodeBank(bank)"
                        >
                          Cerrar banco
                        </ion-button>
                        <ion-button
                          v-if="bank.id"
                          size="small"
                          fill="clear"
                          class="qz-btn"
                          @click="copyCodeBank(bank)"
                        >
                          Duplicar a {{ year }}
                        </ion-button>
                      </div>
                      <div class="qz-code-filter-bar">
                        <div class="qz-search-box">
                          <ion-icon :icon="searchOutline" />
                          <input
                            v-model="sheetBankSearch"
                            type="text"
                            placeholder="Buscar por código o indicador..."
                          />
                        </div>
                      </div>
                      <div class="qz-code-editor-list">
                        <div
                          v-for="c in filterBankCodes(bank.codes)"
                          :key="c.code"
                          class="qz-code-editor-row"
                        >
                          <span class="qz-code-badge">{{ c.code }}</span>
                          <input
                            class="qz-code-input"
                            type="text"
                            v-model="c.label"
                            :disabled="bank.status === 'CLOSED'"
                            placeholder="Indicador de desempeño..."
                          />
                        </div>
                      </div>
                    </div>
                    <div
                      v-if="!loadingBanks && !generalBanks.length"
                      class="qz-empty-sheet-note"
                    >
                      No hay banco general para este grado/año. Puedes crearlo o
                      duplicar uno existente.
                    </div>
                  </div>
                </template>
              </section>
            </template>

            <!-- =========================================================
                 SECCIÓN B (UNIFICADA): CIERRES Y CÓDIGOS
                 Fechas de cierre por periodo + Códigos generales y de área
                 ========================================================= -->
            <template v-else>
              <!-- Contexto de año lectivo -->
              <section class="qz-card qz-config-context">
                <div class="qz-config-context-row">
                  <div class="qz-card-title-group">
                    <div class="qz-card-icon-squircle qz-icon--purple">
                      <ion-icon :icon="calendarOutline" />
                    </div>
                    <div>
                      <h2 class="qz-card-title">
                        Fechas de cierre · {{ year }}
                      </h2>
                      <p class="qz-card-sub">
                        Configura en un solo lugar el cierre de planillas (por
                        periodo) y el cierre de indicadores (inicio/fin de año).
                      </p>
                    </div>
                  </div>

                  <div class="qz-config-year-controls">
                    <ion-item lines="none" class="qz-field qz-field--compact">
                      <ion-label position="stacked">Año lectivo</ion-label>
                      <ion-input
                        v-model="year"
                        type="number"
                        @ionBlur="onConfigYearChange"
                      />
                    </ion-item>
                    <ion-button
                      fill="outline"
                      size="small"
                      class="qz-btn"
                      @click="refreshConfigSection"
                      :disabled="loadingDeadlines || loadingAllBanks"
                    >
                      <ion-icon slot="start" :icon="refreshOutline" />
                      Actualizar
                    </ion-button>
                  </div>
                </div>
              </section>

              <!-- BLOQUE 1: FECHAS DE CIERRE DE PLANILLAS (POR PERIODO) -->
              <section class="qz-card">
                <div class="qz-card-head">
                  <div class="qz-card-title-group">
                    <div class="qz-card-icon-squircle qz-icon--amber">
                      <ion-icon :icon="timeOutline" />
                    </div>
                    <div>
                      <h2 class="qz-card-title">
                        Fechas de cierre de planillas
                      </h2>
                      <p class="qz-card-sub">
                        La planilla se cierra al finalizar cada periodo del año
                        {{ year }}.
                      </p>
                    </div>
                  </div>
                </div>

                <div v-if="loadingDeadlines" class="qz-note">
                  Cargando fechas de cierre...
                </div>
                <div v-else-if="!periodos.length" class="qz-empty-sheet-note">
                  No hay periodos activos configurados para esta institución.
                </div>
                <div v-else class="qz-deadlines-list">
                  <div
                    v-for="p in periodos"
                    :key="'dl-' + p.id"
                    class="qz-deadline-row"
                  >
                    <div class="qz-deadline-row-head">
                      <div class="qz-deadline-period-name">{{ p.name }}</div>
                      <span
                        class="qz-status-badge"
                        :class="
                          deadlineStatusClass(periodDeadlines[p.id]?.deadlineAt)
                        "
                      >
                        {{
                          deadlineStatusLabel(periodDeadlines[p.id]?.deadlineAt)
                        }}
                      </span>
                    </div>

                    <div
                      v-if="periodDeadlines[p.id]?.deadlineAt"
                      class="qz-deadline-current"
                    >
                      Cierre actual:
                      <strong>{{
                        formatDateTime(periodDeadlines[p.id].deadlineAt)
                      }}</strong>
                    </div>
                    <div v-else class="qz-deadline-current">
                      Sin fecha límite definida
                    </div>

                    <div
                      v-if="canManage && periodDeadlines[p.id]"
                      class="qz-deadline-controls"
                    >
                      <div class="qz-picker-col">
                        <QzDatePicker
                          v-model="periodDeadlines[p.id].date"
                          placeholder="Fecha de cierre"
                          :clearable="false"
                        />
                      </div>
                      <div class="qz-picker-col qz-picker-col--time">
                        <QzTimePicker
                          v-model="periodDeadlines[p.id].time"
                          placeholder="Hora"
                          :clearable="false"
                          compact
                        />
                      </div>
                      <ion-button
                        size="small"
                        class="qz-btn qz-deadline-save-btn"
                        :disabled="
                          periodDeadlines[p.id].saving ||
                          !periodDeadlines[p.id].date ||
                          !periodDeadlines[p.id].time
                        "
                        @click="guardarPeriodDeadline(p.id)"
                      >
                        {{
                          periodDeadlines[p.id].saving
                            ? "Guardando..."
                            : "Guardar"
                        }}
                      </ion-button>
                    </div>
                  </div>
                </div>
              </section>

              <!-- BLOQUE 2: FECHAS DE CIERRE DE CÓDIGOS GENERALES Y DE ÁREA -->
              <section class="qz-card">
                <div class="qz-card-head">
                  <div class="qz-card-title-group">
                    <div class="qz-card-icon-squircle qz-icon--teal">
                      <ion-icon :icon="listOutline" />
                    </div>
                    <div>
                      <h2 class="qz-card-title">
                        Fechas de cierre de códigos generales y de área
                      </h2>
                      <p class="qz-card-sub">
                        Las observaciones (indicadores) se cierran al inicio y/o
                        al fin del año {{ year }}.
                      </p>
                    </div>
                  </div>
                </div>

                <div v-if="loadingAllBanks" class="qz-note">
                  Cargando bancos de códigos del año...
                </div>
                <div
                  v-else-if="!allYearBanks.length"
                  class="qz-empty-sheet-note"
                >
                  Aún no hay bancos de códigos generales o de área creados para
                  el año {{ year }}. Puedes crearlos desde las pestañas
                  <strong>Códigos del área</strong> o
                  <strong>Códigos generales</strong> dentro de cualquier
                  planilla.
                </div>
                <template v-else>
                  <!-- Aplicación rápida masiva por tipo (Generales / Área) -->
                  <div
                    v-if="canManage"
                    class="qz-deadlines-list"
                    style="margin-bottom: 14px"
                  >
                    <div class="qz-deadline-row">
                      <div class="qz-deadline-row-head">
                        <div class="qz-deadline-period-name">
                          Todos los códigos generales (221–420)
                        </div>
                        <span class="qz-summary-pill"
                          ><strong>{{ allGeneralBanks.length }}</strong>
                          bancos</span
                        >
                      </div>
                      <div class="qz-deadline-current">
                        Aplica la misma fecha límite de edición a todos los
                        bancos generales de {{ year }}.
                      </div>
                      <div class="qz-deadline-controls">
                        <div class="qz-picker-col">
                          <QzDatePicker
                            v-model="bulkGeneralDate"
                            placeholder="Fecha límite"
                            :clearable="true"
                          />
                        </div>
                        <div class="qz-picker-col qz-picker-col--time">
                          <QzTimePicker
                            v-model="bulkGeneralTime"
                            placeholder="Hora"
                            :clearable="true"
                            compact
                          />
                        </div>
                        <ion-button
                          size="small"
                          class="qz-btn qz-deadline-save-btn"
                          :disabled="
                            savingBulkGeneral ||
                            !allGeneralBanks.length ||
                            !bulkGeneralDate
                          "
                          @click="applyBulkBankDeadline('GENERAL')"
                        >
                          {{
                            savingBulkGeneral
                              ? "Aplicando..."
                              : "Aplicar a todos"
                          }}
                        </ion-button>
                      </div>
                    </div>

                    <div class="qz-deadline-row">
                      <div class="qz-deadline-row-head">
                        <div class="qz-deadline-period-name">
                          Todos los códigos de área (21–220)
                        </div>
                        <span class="qz-summary-pill"
                          ><strong>{{ allAreaBanks.length }}</strong>
                          bancos</span
                        >
                      </div>
                      <div class="qz-deadline-current">
                        Aplica la misma fecha límite de edición a todos los
                        bancos de área de {{ year }}.
                      </div>
                      <div class="qz-deadline-controls">
                        <div class="qz-picker-col">
                          <QzDatePicker
                            v-model="bulkAreaDate"
                            placeholder="Fecha límite"
                            :clearable="true"
                          />
                        </div>
                        <div class="qz-picker-col qz-picker-col--time">
                          <QzTimePicker
                            v-model="bulkAreaTime"
                            placeholder="Hora"
                            :clearable="true"
                            compact
                          />
                        </div>
                        <ion-button
                          size="small"
                          class="qz-btn qz-deadline-save-btn"
                          :disabled="
                            savingBulkArea ||
                            !allAreaBanks.length ||
                            !bulkAreaDate
                          "
                          @click="applyBulkBankDeadline('AREA')"
                        >
                          {{
                            savingBulkArea ? "Aplicando..." : "Aplicar a todos"
                          }}
                        </ion-button>
                      </div>
                    </div>
                  </div>

                  <p
                    v-if="bulkBankMsg"
                    class="qz-note qz-bank-msg"
                    style="margin-bottom: 12px"
                  >
                    {{ bulkBankMsg }}
                  </p>

                  <!-- Detalle individual por banco -->
                  <div class="qz-bank-type-pills" style="margin-bottom: 12px">
                    <button
                      type="button"
                      class="qz-chip qz-chip--sm"
                      :class="{ 'is-active': bankDeadlineFilter === 'ALL' }"
                      @click="bankDeadlineFilter = 'ALL'"
                    >
                      Todos ({{ allYearBanks.length }})
                    </button>
                    <button
                      type="button"
                      class="qz-chip qz-chip--sm"
                      :class="{ 'is-active': bankDeadlineFilter === 'GENERAL' }"
                      @click="bankDeadlineFilter = 'GENERAL'"
                    >
                      Generales ({{ allGeneralBanks.length }})
                    </button>
                    <button
                      type="button"
                      class="qz-chip qz-chip--sm"
                      :class="{ 'is-active': bankDeadlineFilter === 'AREA' }"
                      @click="bankDeadlineFilter = 'AREA'"
                    >
                      De área ({{ allAreaBanks.length }})
                    </button>
                  </div>

                  <div class="qz-deadlines-list">
                    <div
                      v-for="b in filteredYearBanks"
                      :key="'yb-' + b.id"
                      class="qz-deadline-row"
                    >
                      <div class="qz-deadline-row-head">
                        <div class="qz-deadline-period-name">
                          {{
                            b.type === "AREA" ? b.areaName || "Área" : "General"
                          }}
                          · {{ b.educationGradeLevelName || "Grado" }}
                        </div>
                        <span
                          class="qz-status-badge"
                          :class="
                            b.status === 'CLOSED' || isBankDeadlinePassed(b)
                              ? 'is-missing-badge'
                              : 'is-submitted'
                          "
                        >
                          {{
                            b.status === "CLOSED"
                              ? "Cerrado"
                              : isBankDeadlinePassed(b)
                              ? "Vencido"
                              : "Abierto"
                          }}
                        </span>
                      </div>

                      <div class="qz-deadline-current">
                        <template v-if="b.editableUntil">
                          Cierre actual:
                          <strong>{{ formatDateTime(b.editableUntil) }}</strong>
                        </template>
                        <template v-else>
                          Sin fecha límite de edición
                        </template>
                      </div>

                      <div
                        v-if="canManage && bankDeadlineEdits[b.id]"
                        class="qz-deadline-controls"
                      >
                        <div class="qz-picker-col">
                          <QzDatePicker
                            v-model="bankDeadlineEdits[b.id].date"
                            placeholder="Fecha límite"
                            :clearable="true"
                          />
                        </div>
                        <div class="qz-picker-col qz-picker-col--time">
                          <QzTimePicker
                            v-model="bankDeadlineEdits[b.id].time"
                            placeholder="Hora"
                            :clearable="true"
                            compact
                          />
                        </div>
                        <ion-button
                          size="small"
                          class="qz-btn qz-deadline-save-btn"
                          :disabled="bankDeadlineEdits[b.id].saving"
                          @click="saveSingleBankDeadline(b)"
                        >
                          {{
                            bankDeadlineEdits[b.id].saving ? "..." : "Guardar"
                          }}
                        </ion-button>
                        <ion-button
                          v-if="b.status !== 'CLOSED'"
                          size="small"
                          fill="outline"
                          color="warning"
                          class="qz-btn qz-deadline-save-btn"
                          @click="closeSingleBankFromConfig(b)"
                        >
                          Cerrar
                        </ion-button>
                      </div>
                    </div>
                  </div>
                </template>
              </section>
            </template>
          </div>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import { ref, computed, watch } from "vue";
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
  IonIcon,
  onIonViewWillEnter,
} from "@ionic/vue";
import {
  arrowBackOutline,
  calendarOutline,
  documentTextOutline,
  settingsOutline,
  lockClosedOutline,
  searchOutline,
  refreshOutline,
  timeOutline,
  listOutline,
  optionsOutline,
  addOutline,
  copyOutline,
} from "ionicons/icons";
import {
  adminOprofesor,
  adminOdirectivo,
  tokenHeader,
  usuarioGet,
  selectedYear,
  getPerformanceLevel,
  getAcademicConfigForYear,
} from "../globalService";
import { formatPersonName, syncNameOrder } from "../utils/nameFormat";
import QzDatePicker from "../components/common/QzDatePicker.vue";
import QzTimePicker from "../components/common/QzTimePicker.vue";

export default {
  name: "PlanillasPeriodoPage",
  components: {
    IonPage,
    IonContent,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonInput,
    IonButton,
    IonIcon,
    QzDatePicker,
    QzTimePicker,
  },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const usuario = ref(usuarioGet() || {});
    const mainTab = ref("planillas");
    const year = ref(selectedYear());
    const sedes = ref([]);
    const selectedSedeId = ref(null);
    const niveles = ref([]);
    const selectedLevelId = ref(null);
    const periodos = ref([]);
    const selectedPeriodId = ref(null);
    const cursos = ref([]);
    const loadingCourses = ref(false);
    const courseStatusMap = ref({});
    const selectedCourseId = ref(null);
    const status = ref({
      sheets: [],
      missingSubjectSnapshots: [],
      attendance: { hasLessonSessions: false, students: [] },
    });
    const loadingStatus = ref(false);
    const selectedSheetId = ref(null);
    const selectedMissing = ref(null);
    const missingStudents = ref([]);
    const activeRow = ref(null);
    const snapshotEdits = ref({});
    const originalEdits = ref({});
    const remedialEdits = ref({});
    const originalRemedialEdits = ref({});
    const codeEdits = ref({});
    const originalCodeEdits = ref({});
    const code2Edits = ref({});
    const originalCode2Edits = ref({});
    const savingSnapshot = ref(false);
    const generatingPlanillas = ref(false);
    const activeSheetTab = ref("planilla");
    const savingPersonalCodes = ref(false);
    const areaBanks = ref([]);
    const generalBanks = ref([]);
    const loadingBanks = ref(false);
    const bankMsg = ref("");
    const sheetBankSearch = ref("");

    // Estado de la sección unificada: Fechas de cierre
    const loadingDeadlines = ref(false);
    const periodDeadlines = ref({});
    const loadingAllBanks = ref(false);
    const allYearBanks = ref([]);
    const bankDeadlineFilter = ref("ALL");
    const bankDeadlineEdits = ref({});
    const bulkGeneralDate = ref("");
    const bulkGeneralTime = ref("23:59");
    const bulkAreaDate = ref("");
    const bulkAreaTime = ref("23:59");
    const savingBulkGeneral = ref(false);
    const savingBulkArea = ref(false);
    const bulkBankMsg = ref("");

    const canManage = computed(() => adminOdirectivo());
    const selectedSedeName = computed(
      () => sedes.value.find((s) => s.id === selectedSedeId.value)?.name || "",
    );
    const selectedPeriodName = computed(
      () =>
        periodos.value.find((p) => p.id === selectedPeriodId.value)?.name || "",
    );
    const cursosSede = computed(() => {
      let list = cursos.value;
      if (selectedSedeId.value)
        list = list.filter(
          (c) => (c.sede?.id ?? c.sedeId) === selectedSedeId.value,
        );
      if (selectedLevelId.value)
        list = list.filter(
          (c) =>
            c.educationGradeLevel?.educationLevel?.id === selectedLevelId.value,
        );
      return [...list].sort((a, b) => {
        const ao = a.educationGradeLevel?.order ?? 9999;
        const bo = b.educationGradeLevel?.order ?? 9999;
        if (ao !== bo) return ao - bo;
        const ag = a.educationGradeLevel?.name || "";
        const bg = b.educationGradeLevel?.name || "";
        const gcmp = ag.localeCompare(bg, "es", { sensitivity: "base" });
        if (gcmp !== 0) return gcmp;
        return String(a.name || "").localeCompare(String(b.name || ""), "es", {
          sensitivity: "base",
          numeric: true,
        });
      });
    });
    const selectedCourseName = computed(
      () =>
        cursos.value.find((c) => c.id === selectedCourseId.value)?.name || "",
    );
    const selectedGradeName = computed(
      () =>
        cursos.value.find((c) => c.id === selectedCourseId.value)
          ?.educationGradeLevel?.name || "",
    );
    const courseSheets = computed(() =>
      [...(status.value.sheets || [])].sort((a, b) =>
        String(a.areaName || "").localeCompare(String(b.areaName || ""), "es"),
      ),
    );
    const missingSheets = computed(
      () => status.value.missingSubjectSnapshots || [],
    );
    const selectedSheet = computed(
      () =>
        courseSheets.value.find((s) => s.id === selectedSheetId.value) || null,
    );
    const compararNombres = (a, b) =>
      (formatPersonName(a) || "").localeCompare(
        formatPersonName(b) || "",
        "es",
        { sensitivity: "base" },
      );
    const selectedSheetRows = computed(() => {
      if (selectedSheet.value)
        return [...(selectedSheet.value.students || [])].sort(compararNombres);
      if (selectedMissing.value) {
        const anySheet = courseSheets.value.find(
          (s) => (s.students || []).length,
        );
        const base = anySheet ? anySheet.students : missingStudents.value;
        return [...(base || [])]
          .map((s) => ({ ...s, reportedAverage: null, sourceAverage: null }))
          .sort(compararNombres);
      }
      return [];
    });

    const sheetStatusLabel = (st) =>
      ({
        LOCKED_BY_OFFICIAL: "Bloqueada",
        REOPENED_BY_AUTH: "Reabierta",
        SUBMITTED: "Enviada",
      }[st] ||
      st ||
      "Pendiente");
    const sheetStatusClass = (st) =>
      ({
        LOCKED_BY_OFFICIAL: "is-locked",
        REOPENED_BY_AUTH: "is-reopened",
        SUBMITTED: "is-submitted",
      }[st] || "is-pending");
    const cellKey = (sheetId, studentId) => `${sheetId}:${studentId}`;
    const getCellValue = (sheetId, studentId) =>
      snapshotEdits.value[cellKey(sheetId, studentId)];
    const setCellValue = (sheetId, studentId, value) => {
      snapshotEdits.value = {
        ...snapshotEdits.value,
        [cellKey(sheetId, studentId)]: value,
      };
    };
    const getRemedialValue = (sheetId, studentId) =>
      remedialEdits.value[cellKey(sheetId, studentId)];
    const setRemedialValue = (sheetId, studentId, value) => {
      remedialEdits.value = {
        ...remedialEdits.value,
        [cellKey(sheetId, studentId)]: value,
      };
    };
    const commitGradeValue = async (
      sheetId,
      studentId,
      rawValue,
      isRemedial = false,
    ) => {
      const setter = isRemedial ? setRemedialValue : setCellValue;
      if (rawValue === "" || rawValue === null || rawValue === undefined) {
        setter(sheetId, studentId, null);
        return;
      }
      const academicConfig = getAcademicConfigForYear(null, year.value);
      const minGrade = Number(academicConfig?.gradingScale?.min ?? 1);
      const maxGrade = Number(academicConfig?.gradingScale?.max ?? 5);
      const num = Number(rawValue);
      if (!Number.isFinite(num) || num < minGrade || num > maxGrade) {
        const k = cellKey(sheetId, studentId);
        const fallback = isRemedial
          ? (originalRemedialEdits.value[k] ?? null)
          : (originalEdits.value[k] ?? null);
        setter(sheetId, studentId, fallback);
        const a = await alertController.create({
          header: "Nota fuera de rango",
          message: `La nota debe estar entre ${minGrade.toFixed(2)} y ${maxGrade.toFixed(2)}.`,
          buttons: ["OK"],
        });
        await a.present();
        return;
      }
      setter(sheetId, studentId, Number(num.toFixed(2)));
    };
    const isRemedialDirty = (sheetId, studentId) => {
      const k = cellKey(sheetId, studentId);
      return (
        (remedialEdits.value[k] ?? null) !==
        (originalRemedialEdits.value[k] ?? null)
      );
    };
    const isCodeDirty = (sheetId, studentId) => {
      const k = cellKey(sheetId, studentId);
      const orig = originalCodeEdits.value[k];
      const curr = codeEdits.value[k];
      if (curr === undefined) return false;
      return String(curr ?? "") !== String(orig ?? "");
    };
    const isCode2Dirty = (sheetId, studentId) => {
      const k = cellKey(sheetId, studentId);
      const orig = originalCode2Edits.value[k];
      const curr = code2Edits.value[k];
      if (curr === undefined) return false;
      return String(curr ?? "") !== String(orig ?? "");
    };
    const isDirty = (sheetId, studentId) => {
      const k = cellKey(sheetId, studentId);
      return (
        snapshotEdits.value[k] !== originalEdits.value[k] ||
        isRemedialDirty(sheetId, studentId) ||
        isCodeDirty(sheetId, studentId) ||
        isCode2Dirty(sheetId, studentId)
      );
    };
    const formatGrade = (v) =>
      v == null || v === "" ? "—" : Number(v).toFixed(2);
    const formatDateTime = (v) => {
      if (!v) return "—";
      try {
        return new Date(v).toLocaleString("es-CO", {
          dateStyle: "medium",
          timeStyle: "short",
        });
      } catch {
        return String(v);
      }
    };
    const isBankDeadlinePassed = (bank) =>
      !!bank?.editableUntil &&
      new Date(bank.editableUntil).getTime() < Date.now();
    const toDateTimeLocal = (v) => {
      if (!v) return "";
      const d = new Date(v);
      if (isNaN(d.getTime())) return "";
      const p = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(
        d.getHours(),
      )}:${p(d.getMinutes())}`;
    };
    const onBankEditableUntil = (bank, val) => {
      bank.editableUntil = val ? new Date(val).toISOString() : null;
    };
    const getNivLabel = (grade) => {
      const lvl = getPerformanceLevel(grade, null, year.value);
      if (!lvl?.label || lvl.key === "pending") return "—";
      return String(lvl.label).replace(/^Desempeño\s+/i, "");
    };
    const CODE_RANGES = {
      PERSONAL: { min: 1, max: 20 },
      AREA: { min: 21, max: 220 },
      GENERAL: { min: 221, max: 420 },
    };
    const normalizeCodeItems = (codes, min = 1, max = 20) => {
      const list = Array.isArray(codes) ? codes : [];
      const byCode = new Map();
      for (const item of list) {
        const code = Number(item?.code);
        if (!Number.isFinite(code) || code < min || code > max) continue;
        byCode.set(Math.trunc(code), String(item?.label ?? ""));
      }
      const out = [];
      for (let code = min; code <= max; code++) {
        const fallback =
          min === 1 && max === 20 ? defaultCodeObservations[code] || "" : "";
        out.push({ code, label: byCode.get(code) ?? fallback });
      }
      return out;
    };
    const defaultCodeObservations = {
      1: "Alcanzó un desempeño superior en los logros propuestos.",
      2: "Alcanzó un desempeño alto en los logros propuestos.",
      3: "Alcanzó un desempeño básico en los logros propuestos.",
      4: "Presentó dificultades, pero logró superar los logros con actividades de apoyo.",
      5: "Presentó dificultades en el alcance de los logros propuestos.",
      6: "No alcanzó los logros propuestos a pesar de las actividades de apoyo.",
      7: "No alcanzó los logros por inasistencia.",
      8: "No se presentó a las actividades de evaluación/nivelación.",
    };
    const personalCodes = ref(
      Array.from({ length: 20 }, (_, i) => ({
        code: i + 1,
        label: defaultCodeObservations[i + 1] || "",
      })),
    );
    const codeObservations = computed(() => {
      const map = {};
      for (const c of personalCodes.value) {
        const n = Number(c.code);
        if (Number.isFinite(n) && n >= 1 && n <= 20)
          map[n] = String(c.label || "");
      }
      for (const bank of areaBanks.value || []) {
        for (const c of bank.codes || []) {
          const n = Number(c.code);
          if (Number.isFinite(n) && n >= 21 && n <= 220 && c.label)
            map[n] = String(c.label || "");
        }
      }
      for (const bank of generalBanks.value || []) {
        for (const c of bank.codes || []) {
          const n = Number(c.code);
          if (Number.isFinite(n) && n >= 221 && n <= 420 && c.label)
            map[n] = String(c.label || "");
        }
      }
      return map;
    });
    const legacyCodeMap = {
      91: 1,
      92: 2,
      93: 3,
      94: 4,
      95: 5,
      96: 6,
      97: 7,
      98: 8,
    };
    const normalizeCode = (code) => {
      const n = Number(code);
      if (!Number.isFinite(n)) return "";
      if (legacyCodeMap[n]) return legacyCodeMap[n];
      return n >= 1 && n <= 420 ? n : "";
    };
    const getDefaultCode = (grade) => {
      const lvl = getPerformanceLevel(grade, null, year.value);
      const mapped = legacyCodeMap[lvl?.l1Code];
      return mapped ?? "";
    };
    const getRowCode = (sheetId, row) => {
      const k = cellKey(sheetId, row.studentId);
      if (codeEdits.value[k] !== undefined) return codeEdits.value[k];
      const stored = normalizeCode(row.judgmentCode);
      if (stored !== "") return stored;
      return getDefaultCode(
        getCellValue(sheetId, row.studentId) ?? row.reportedAverage,
      );
    };
    const setRowCode = (sheetId, studentId, val) => {
      const k = cellKey(sheetId, studentId);
      if (val === "") {
        codeEdits.value = { ...codeEdits.value, [k]: "" };
        return;
      }
      const n = Number(val);
      codeEdits.value = {
        ...codeEdits.value,
        [k]: Number.isFinite(n) ? n : "",
      };
    };
    const getObservation = (code) => codeObservations.value[Number(code)] || "";
    const normalizeObservationText = (txt) => {
      let s = String(txt || "").trim();
      if (!s) return "";
      s = s.charAt(0).toUpperCase() + s.slice(1);
      if (!/[.!?]$/.test(s)) s += ".";
      return s;
    };
    const getRowCode2 = (sheetId, row) => {
      const k = cellKey(sheetId, row.studentId);
      if (code2Edits.value[k] !== undefined) return code2Edits.value[k];
      const stored = normalizeCode(row.judgmentCode2);
      return stored === "" ? "" : stored;
    };
    const setRowCode2 = (sheetId, studentId, val) => {
      const k = cellKey(sheetId, studentId);
      if (val === "") {
        code2Edits.value = { ...code2Edits.value, [k]: "" };
        return;
      }
      const n = Number(val);
      code2Edits.value = {
        ...code2Edits.value,
        [k]: Number.isFinite(n) ? n : "",
      };
    };
    const getObservationPair = (code1, code2) => {
      const parts = [getObservation(code1), getObservation(code2)]
        .map(normalizeObservationText)
        .filter(Boolean);
      return parts.join(" ");
    };
    const getFallas = (studentId) => {
      const att = status.value?.attendance;
      if (!att?.hasLessonSessions) return "—";
      const row = (att.students || []).find(
        (s) => Number(s.studentId) === Number(studentId),
      );
      const areaId = selectedSheet.value?.areaId;
      if (!row || !areaId) return "0";
      return String(row.fallByArea?.[areaId] ?? 0);
    };
    const selectedPeriodIndex = computed(() => {
      const p = periodos.value.find((x) => x.id === selectedPeriodId.value);
      const m = String(p?.name || "").match(/([1-4])/);
      return m ? Number(m[1]) : null;
    });
    const dirtySheetEntries = computed(() => {
      if (!selectedSheet.value) return [];
      return (selectedSheet.value.students || [])
        .filter((r) => isDirty(selectedSheet.value.id, r.studentId))
        .map((r) => {
          const k = cellKey(selectedSheet.value.id, r.studentId);
          const codeRaw = codeEdits.value[k];
          const code2Raw = code2Edits.value[k];
          return {
            sheetId: selectedSheet.value.id,
            studentId: r.studentId,
            value: getCellValue(selectedSheet.value.id, r.studentId),
            remedialGrade: isRemedialDirty(selectedSheet.value.id, r.studentId)
              ? getRemedialValue(selectedSheet.value.id, r.studentId)
              : undefined,
            judgmentCode:
              codeRaw === undefined
                ? undefined
                : codeRaw === ""
                ? null
                : Number(codeRaw),
            judgmentCode2:
              code2Raw === undefined
                ? undefined
                : code2Raw === ""
                ? null
                : Number(code2Raw),
          };
        });
    });

    const courseAlert = (courseId) => {
      const info = courseStatusMap.value[courseId];
      return !!info && (info.missingCount > 0 || info.error);
    };

    const loadSedes = async () => {
      try {
        const inst = usuario.value?.institute?.id;
        const { data } = await axios.get(
          `/sedes?instituteId=${inst}`,
          tokenHeader(),
        );
        sedes.value = Array.isArray(data) ? data : [];
        if (!selectedSedeId.value && sedes.value[0])
          selectedSedeId.value = sedes.value[0].id;
      } catch (e) {
        console.error(e);
      }
    };
    const loadNiveles = async () => {
      try {
        const { data } = await axios.get("/education-levels", tokenHeader());
        niveles.value = Array.isArray(data) ? data : [];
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
      } catch (e) {
        console.error(e);
      }
    };
    const loadCursos = async () => {
      loadingCourses.value = true;
      try {
        const inst = usuario.value?.institute?.id;
        const sedeQ = selectedSedeId.value
          ? `&sedeId=${selectedSedeId.value}`
          : "";
        const { data } = await axios.get(
          `/courses?instituteId=${inst}${sedeQ}`,
          tokenHeader(),
        );
        cursos.value = Array.isArray(data) ? data : [];
      } catch (e) {
        console.error(e);
      } finally {
        loadingCourses.value = false;
      }
    };

    const loadCourseStatuses = async () => {
      courseStatusMap.value = {};
      if (!selectedPeriodId.value) return;
      const list = cursosSede.value;
      const entries = await Promise.all(
        list.map(async (c) => {
          try {
            const { data } = await axios.get(
              `/period-reports/status?courseId=${c.id}&periodId=${selectedPeriodId.value}&year=${year.value}`,
              tokenHeader(),
            );
            return [
              c.id,
              {
                missingCount: (data?.missingSubjectSnapshots || []).length,
                sheets: data?.sheets?.length || 0,
                enrolledStudentsCount: data?.enrolledStudentsCount ?? null,
              },
            ];
          } catch (e) {
            return [c.id, { missingCount: 0, sheets: 0, error: true }];
          }
        }),
      );
      courseStatusMap.value = Object.fromEntries(entries);
    };

    const loadStatus = async () => {
      if (!selectedCourseId.value || !selectedPeriodId.value) return;
      loadingStatus.value = true;
      try {
        const { data } = await axios.get(
          `/period-reports/status?courseId=${selectedCourseId.value}&periodId=${selectedPeriodId.value}&year=${year.value}`,
          tokenHeader(),
        );
        status.value = data || {
          sheets: [],
          missingSubjectSnapshots: [],
          attendance: { hasLessonSessions: false, students: [] },
        };
        if (data?.nameOrder) syncNameOrder(data.nameOrder);
        const edits = {};
        const rEdits = {};
        const cEdits = {};
        const c2Edits = {};
        for (const sheet of status.value.sheets || []) {
          for (const st of sheet.students || []) {
            const k = cellKey(sheet.id, st.studentId);
            edits[k] =
              st.reportedAverage != null && st.reportedAverage !== ""
                ? Number(Number(st.reportedAverage).toFixed(2))
                : st.reportedAverage;
            rEdits[k] = st.remedialGrade ?? null;
            cEdits[k] = st.judgmentCode ?? null;
            c2Edits[k] = st.judgmentCode2 ?? null;
          }
        }
        snapshotEdits.value = edits;
        originalEdits.value = { ...edits };
        remedialEdits.value = rEdits;
        originalRemedialEdits.value = { ...rEdits };
        codeEdits.value = {};
        originalCodeEdits.value = cEdits;
        code2Edits.value = {};
        originalCode2Edits.value = c2Edits;
        activeRow.value = null;
        if (
          selectedSheetId.value &&
          !(status.value.sheets || []).some(
            (s) => s.id === selectedSheetId.value,
          )
        )
          selectedSheetId.value = null;
        if (selectedMissing.value) {
          const created = (status.value.sheets || []).find(
            (s) => s.areaId === selectedMissing.value.areaId,
          );
          if (created) {
            selectedSheetId.value = created.id;
            selectedMissing.value = null;
          }
        }
        courseStatusMap.value = {
          ...courseStatusMap.value,
          [selectedCourseId.value]: {
            missingCount: (status.value.missingSubjectSnapshots || []).length,
            sheets: (status.value.sheets || []).length,
            enrolledStudentsCount: status.value.enrolledStudentsCount ?? null,
          },
        };
        await loadSheetPersonalCodes();
        if (selectedSheet.value) await loadCodeBanks();
      } catch (e) {
        console.error(e);
      } finally {
        loadingStatus.value = false;
      }
    };

    const onYearOrSedeChange = async () => {
      selectedCourseId.value = null;
      selectedSheetId.value = null;
      selectedMissing.value = null;
      missingStudents.value = [];
      await loadCursos();
      await loadCourseStatuses();
      syncQuery();
    };
    const seleccionarPeriodo = async (id) => {
      selectedPeriodId.value = id;
      selectedCourseId.value = null;
      selectedSheetId.value = null;
      selectedMissing.value = null;
      missingStudents.value = [];
      await loadCourseStatuses();
      syncQuery();
    };
    const abrirCurso = async (id) => {
      selectedCourseId.value = id;
      selectedSheetId.value = null;
      selectedMissing.value = null;
      missingStudents.value = [];
      await loadStatus();
      syncQuery();
    };
    const abrirPlanilla = (id) => {
      selectedSheetId.value = id;
      selectedMissing.value = null;
      activeRow.value = null;
      syncQuery();
    };
    const abrirFaltante = async (m) => {
      selectedMissing.value = m;
      selectedSheetId.value = null;
      activeRow.value = null;
      syncQuery();
      const anySheet = courseSheets.value.find(
        (s) => (s.students || []).length,
      );
      if (!anySheet) {
        try {
          const { data } = await axios.get(
            `/courses/${selectedCourseId.value}/users?year=${year.value}`,
            tokenHeader(),
          );
          missingStudents.value = (Array.isArray(data) ? data : [])
            .filter(
              (u) =>
                u.rol === "student" &&
                (u.active == 1 || u.active === true || u.active === "1"),
            )
            .map((u) => ({
              studentId: u.user?.id || u.userId || u.id,
              name: u.user?.name || u.name,
              lastName: u.user?.lastName || u.lastName,
              studentName: u.user
                ? formatPersonName(u.user)
                : formatPersonName(u),
            }));
        } catch (e) {
          missingStudents.value = [];
        }
      } else {
        missingStudents.value = [];
      }
    };
    const volverACursos = () => {
      selectedCourseId.value = null;
      selectedSheetId.value = null;
      selectedMissing.value = null;
      missingStudents.value = [];
      syncQuery();
    };
    const volverAAsignaturas = () => {
      selectedSheetId.value = null;
      selectedMissing.value = null;
      missingStudents.value = [];
      syncQuery();
    };

    const loadSheetPersonalCodes = async () => {
      if (!selectedSheet.value?.id) {
        personalCodes.value = Array.from({ length: 20 }, (_, i) => ({
          code: i + 1,
          label: defaultCodeObservations[i + 1] || "",
        }));
        return;
      }
      try {
        const { data } = await axios.get(
          `/period-reports/sheet/${selectedSheet.value.id}/personal-codes`,
          tokenHeader(),
        );
        personalCodes.value = normalizeCodeItems(data?.codes || [], 1, 20);
      } catch (e) {
        console.error(e);
      }
    };

    const guardarPersonalCodes = async () => {
      if (!selectedSheet.value?.id) return;
      savingPersonalCodes.value = true;
      try {
        const codes = normalizeCodeItems(personalCodes.value, 1, 20);
        await axios.patch(
          `/period-reports/sheet/${selectedSheet.value.id}/personal-codes`,
          { codes },
          tokenHeader(),
        );
        personalCodes.value = codes;
        const a = await alertController.create({
          header: "Guardado",
          message: "Códigos personalizados guardados para esta planilla.",
          buttons: ["OK"],
        });
        await a.present();
      } catch (e) {
        const a = await alertController.create({
          header: "Error",
          message:
            e?.response?.data?.message ||
            "No se pudieron guardar los códigos personalizados",
          buttons: ["OK"],
        });
        await a.present();
      } finally {
        savingPersonalCodes.value = false;
      }
    };

    const selectedGradeLevelId = computed(
      () =>
        cursos.value.find((c) => c.id === selectedCourseId.value)
          ?.educationGradeLevel?.id || null,
    );
    const loadCodeBanks = async () => {
      if (!selectedGradeLevelId.value) return;
      loadingBanks.value = true;
      bankMsg.value = "";
      try {
        const inst = usuario.value?.institute?.id;
        const base = `/period-reports/code-banks?instituteId=${inst}&year=${year.value}&educationGradeLevelId=${selectedGradeLevelId.value}`;
        const [areaRes, genRes] = await Promise.all([
          axios.get(
            `${base}&type=AREA&areaId=${selectedSheet.value?.areaId || ""}`,
            tokenHeader(),
          ),
          axios.get(`${base}&type=GENERAL`, tokenHeader()),
        ]);
        areaBanks.value = Array.isArray(areaRes.data) ? areaRes.data : [];
        generalBanks.value = Array.isArray(genRes.data) ? genRes.data : [];
      } catch (e) {
        console.error(e);
        bankMsg.value =
          e?.response?.data?.message ||
          "No se pudieron cargar los bancos de códigos";
      } finally {
        loadingBanks.value = false;
      }
    };

    const saveCodeBank = async (bank, type) => {
      const payload = {
        id: bank.id,
        instituteId: usuario.value?.institute?.id,
        year: Number(year.value),
        type,
        areaId:
          type === "AREA"
            ? selectedSheet.value?.areaId || bank.areaId
            : undefined,
        educationGradeLevelId: selectedGradeLevelId.value,
        editableUntil: bank.editableUntil || null,
        codes: normalizeCodeItems(
          bank.codes,
          CODE_RANGES[type]?.min || 1,
          CODE_RANGES[type]?.max || 20,
        ),
      };
      try {
        const { data } = await axios.post(
          "/period-reports/code-banks",
          payload,
          tokenHeader(),
        );
        bank.id = data.id;
        bank.status = data.status;
        bankMsg.value = "Banco guardado.";
        await loadCodeBanks();
      } catch (e) {
        const msg = e?.response?.data?.message || "No se pudo guardar el banco";
        if (
          String(msg).toLowerCase().includes("autorización") ||
          String(msg).toLowerCase().includes("cerrado")
        ) {
          const prompt = await alertController.create({
            header: "Banco cerrado",
            message:
              "Ingresa el código de autorización para editar este banco cerrado.",
            inputs: [
              {
                name: "authCode",
                type: "text",
                placeholder: "Código de autorización",
              },
            ],
            buttons: [
              { text: "Cancelar", role: "cancel" },
              { text: "Autorizar y guardar", role: "confirm" },
            ],
          });
          await prompt.present();
          const res = await prompt.onDidDismiss();
          const authCode = res?.data?.values?.authCode;
          if (authCode) {
            try {
              const { data } = await axios.post(
                "/period-reports/code-banks",
                { ...payload, authCode },
                tokenHeader(),
              );
              bank.id = data.id;
              bank.status = data.status;
              bankMsg.value = "Banco guardado con autorización.";
              await loadCodeBanks();
              return;
            } catch (e2) {
              bankMsg.value = e2?.response?.data?.message || msg;
              return;
            }
          }
        }
        bankMsg.value = msg;
      }
    };

    const closeCodeBank = async (bank) => {
      try {
        await axios.post(
          "/period-reports/code-banks/close",
          { id: bank.id },
          tokenHeader(),
        );
        bankMsg.value = "Banco cerrado.";
        await loadCodeBanks();
      } catch (e) {
        bankMsg.value =
          e?.response?.data?.message || "No se pudo cerrar el banco";
      }
    };

    const copyCodeBank = async (bank) => {
      try {
        await axios.post(
          "/period-reports/code-banks/copy",
          {
            instituteId: usuario.value?.institute?.id,
            sourceId: bank.id,
            targetYear: Number(year.value),
          },
          tokenHeader(),
        );
        bankMsg.value = "Banco copiado al año seleccionado.";
        await loadCodeBanks();
      } catch (e) {
        bankMsg.value =
          e?.response?.data?.message || "No se pudo copiar el banco";
      }
    };

    const createEmptyBank = (type) => {
      const r = CODE_RANGES[type] || CODE_RANGES.PERSONAL;
      return {
        id: null,
        type,
        status: "OPEN",
        codes: normalizeCodeItems([], r.min, r.max),
      };
    };

    const filterBankCodes = (codes) => {
      const list = Array.isArray(codes) ? codes : [];
      const q = String(sheetBankSearch.value || "")
        .trim()
        .toLowerCase();
      if (!q) return list;
      return list.filter(
        (c) =>
          String(c.code).includes(q) ||
          String(c.label || "")
            .toLowerCase()
            .includes(q),
      );
    };

    watch(activeSheetTab, async (tab) => {
      sheetBankSearch.value = "";
      if ((tab === "area" || tab === "generales") && selectedSheet.value)
        await loadCodeBanks();
    });

    const selectedPeriodDeadline = computed(() =>
      selectedPeriodId.value
        ? periodDeadlines.value[selectedPeriodId.value] || null
        : null,
    );

    const splitDateTime = (iso) => {
      if (!iso) return { date: "", time: "" };
      const d = new Date(iso);
      if (isNaN(d.getTime())) return { date: "", time: "" };
      const pad = (n) => String(n).padStart(2, "0");
      return {
        date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
        time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
      };
    };

    const loadDeadlines = async () => {
      const inst = usuario.value?.institute?.id;
      if (!inst) return;
      loadingDeadlines.value = true;
      try {
        const { data } = await axios.get(
          `/period-reports/deadlines?instituteId=${inst}&year=${year.value}`,
          tokenHeader(),
        );
        const list = Array.isArray(data) ? data : [];
        const byPeriod = new Map(
          list.map((d) => [d.period?.id ?? d.periodId, d]),
        );
        const next = {};
        for (const p of periodos.value || []) {
          const existing = byPeriod.get(p.id);
          const { date, time } = splitDateTime(existing?.deadlineAt);
          next[p.id] = {
            deadlineAt: existing?.deadlineAt || null,
            date,
            time: time || "23:59",
            saving: false,
          };
        }
        periodDeadlines.value = next;
      } catch (e) {
        console.error(e);
      } finally {
        loadingDeadlines.value = false;
      }
    };

    const guardarPeriodDeadline = async (periodId) => {
      const entry = periodDeadlines.value[periodId];
      if (!entry || !entry.date || !entry.time) return;
      entry.saving = true;
      try {
        await axios.post(
          "/period-reports/deadlines",
          {
            instituteId: usuario.value?.institute?.id,
            periodId,
            year: Number(year.value),
            deadlineAt: new Date(
              `${entry.date}T${entry.time}:00`,
            ).toISOString(),
          },
          tokenHeader(),
        );
        await loadDeadlines();
      } catch (e) {
        const a = await alertController.create({
          header: "Error",
          message:
            e?.response?.data?.message || "No se pudo guardar la fecha límite",
          buttons: ["OK"],
        });
        await a.present();
      } finally {
        if (periodDeadlines.value[periodId])
          periodDeadlines.value[periodId].saving = false;
      }
    };

    const deadlineStatusLabel = (deadlineAt) => {
      if (!deadlineAt) return "Sin fecha";
      return new Date(deadlineAt).getTime() < Date.now() ? "Vencida" : "Activa";
    };
    const deadlineStatusClass = (deadlineAt) => {
      if (!deadlineAt) return "is-pending";
      return new Date(deadlineAt).getTime() < Date.now()
        ? "is-missing-badge"
        : "is-submitted";
    };

    const allGeneralBanks = computed(() =>
      allYearBanks.value.filter((b) => b.type === "GENERAL"),
    );
    const allAreaBanks = computed(() =>
      allYearBanks.value.filter((b) => b.type === "AREA"),
    );
    const filteredYearBanks = computed(() => {
      if (bankDeadlineFilter.value === "GENERAL") return allGeneralBanks.value;
      if (bankDeadlineFilter.value === "AREA") return allAreaBanks.value;
      return allYearBanks.value;
    });

    const loadAllYearBanks = async () => {
      const inst = usuario.value?.institute?.id;
      if (!inst) return;
      loadingAllBanks.value = true;
      bulkBankMsg.value = "";
      try {
        const { data } = await axios.get(
          `/period-reports/code-banks?instituteId=${inst}&year=${year.value}`,
          tokenHeader(),
        );
        const list = Array.isArray(data) ? data : [];
        list.sort((a, b) => {
          if (a.type !== b.type) return a.type === "GENERAL" ? -1 : 1;
          const ga = String(a.educationGradeLevelName || "");
          const gb = String(b.educationGradeLevelName || "");
          const gcmp = ga.localeCompare(gb, "es", { numeric: true });
          if (gcmp !== 0) return gcmp;
          return String(a.areaName || "").localeCompare(
            String(b.areaName || ""),
            "es",
          );
        });
        allYearBanks.value = list;
        const edits = {};
        for (const b of list) {
          const { date, time } = splitDateTime(b.editableUntil);
          edits[b.id] = {
            date,
            time: time || "23:59",
            saving: false,
          };
        }
        bankDeadlineEdits.value = edits;
      } catch (e) {
        console.error(e);
        bulkBankMsg.value =
          e?.response?.data?.message ||
          "No se pudieron cargar los bancos de códigos del año";
      } finally {
        loadingAllBanks.value = false;
      }
    };

    const buildIsoFromDateTime = (date, time) => {
      if (!date) return null;
      const d = new Date(`${date}T${time || "23:59"}:00`);
      return isNaN(d.getTime()) ? null : d.toISOString();
    };

    const updateBankEditableUntil = async (bank, editableUntilIso) => {
      const payload = {
        id: bank.id,
        instituteId: usuario.value?.institute?.id,
        year: Number(year.value),
        type: bank.type,
        areaId: bank.type === "AREA" ? bank.areaId : undefined,
        educationGradeLevelId: bank.educationGradeLevelId,
        editableUntil: editableUntilIso,
        codes: bank.codes,
      };
      await axios.post("/period-reports/code-banks", payload, tokenHeader());
    };

    const applyBulkBankDeadline = async (type) => {
      const date =
        type === "GENERAL" ? bulkGeneralDate.value : bulkAreaDate.value;
      const time =
        type === "GENERAL" ? bulkGeneralTime.value : bulkAreaTime.value;
      const iso = buildIsoFromDateTime(date, time);
      if (!iso) return;
      const targets = (
        type === "GENERAL" ? allGeneralBanks.value : allAreaBanks.value
      ).filter((b) => b.status !== "CLOSED");
      if (!targets.length) {
        bulkBankMsg.value =
          "No hay bancos abiertos de este tipo para actualizar.";
        return;
      }
      if (type === "GENERAL") savingBulkGeneral.value = true;
      else savingBulkArea.value = true;
      bulkBankMsg.value = "";
      try {
        await Promise.all(targets.map((b) => updateBankEditableUntil(b, iso)));
        bulkBankMsg.value = `Fecha límite aplicada a ${
          targets.length
        } banco(s) ${type === "GENERAL" ? "generales" : "de área"}.`;
        await loadAllYearBanks();
        if (selectedSheet.value) await loadCodeBanks();
      } catch (e) {
        bulkBankMsg.value =
          e?.response?.data?.message ||
          "Algunos bancos no pudieron actualizarse (pueden estar cerrados o vencidos).";
      } finally {
        if (type === "GENERAL") savingBulkGeneral.value = false;
        else savingBulkArea.value = false;
      }
    };

    const saveSingleBankDeadline = async (bank) => {
      const entry = bankDeadlineEdits.value[bank.id];
      if (!entry) return;
      entry.saving = true;
      bulkBankMsg.value = "";
      try {
        const iso = buildIsoFromDateTime(entry.date, entry.time);
        await updateBankEditableUntil(bank, iso);
        bulkBankMsg.value = "Fecha límite del banco actualizada.";
        await loadAllYearBanks();
        if (selectedSheet.value) await loadCodeBanks();
      } catch (e) {
        bulkBankMsg.value =
          e?.response?.data?.message ||
          "No se pudo actualizar la fecha del banco";
      } finally {
        if (bankDeadlineEdits.value[bank.id])
          bankDeadlineEdits.value[bank.id].saving = false;
      }
    };

    const closeSingleBankFromConfig = async (bank) => {
      if (!bank?.id) return;
      try {
        await axios.post(
          "/period-reports/code-banks/close",
          { id: bank.id },
          tokenHeader(),
        );
        bulkBankMsg.value = "Banco cerrado.";
        await loadAllYearBanks();
        if (selectedSheet.value) await loadCodeBanks();
      } catch (e) {
        bulkBankMsg.value =
          e?.response?.data?.message || "No se pudo cerrar el banco";
      }
    };

    const refreshConfigSection = async () => {
      await Promise.all([loadDeadlines(), loadAllYearBanks()]);
    };

    const onConfigYearChange = async () => {
      await loadCursos();
      await refreshConfigSection();
      syncQuery();
    };

    const switchMainTab = async (tab) => {
      mainTab.value = tab;
      syncQuery();
      if (tab === "config") {
        await refreshConfigSection();
      }
    };

    const goBack = () => {
      router.push("/admin/panel");
    };

    const guardarSnapshot = async () => {
      const entries = dirtySheetEntries.value;
      if (!entries.length) return;
      savingSnapshot.value = true;
      try {
        for (const entry of entries) {
          const raw = entry.value;
          const value = raw === "" || raw == null ? null : Number(raw);
          if (value != null && !Number.isFinite(value)) continue;
          const payload = { reportedAverage: value };
          if (entry.remedialGrade !== undefined) {
            const remRaw = entry.remedialGrade;
            const remVal =
              remRaw === "" || remRaw == null ? null : Number(remRaw);
            if (remVal == null || Number.isFinite(remVal))
              payload.remedialGrade = remVal;
          }
          if (entry.judgmentCode !== undefined)
            payload.judgmentCode = entry.judgmentCode;
          if (entry.judgmentCode2 !== undefined)
            payload.judgmentCode2 = entry.judgmentCode2;
          await axios.patch(
            `/period-reports/sheet/${entry.sheetId}/student/${entry.studentId}`,
            payload,
            tokenHeader(),
          );
        }
        await loadStatus();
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

    const generarPlanillasFaltantes = async () => {
      if (!selectedCourseId.value || !selectedPeriodId.value) return;
      const missingAreaId = selectedMissing.value?.areaId;
      generatingPlanillas.value = true;
      try {
        await axios.post(
          "/period-reports/generate",
          {
            courseId: selectedCourseId.value,
            periodId: selectedPeriodId.value,
            year: Number(year.value),
            allowMissingSnapshots: true,
            regenerate: missingSheets.value.length === 0,
          },
          tokenHeader(),
        );
        await loadStatus();
        if (missingAreaId) {
          const created = (status.value.sheets || []).find(
            (s) => s.areaId === missingAreaId,
          );
          if (created) {
            selectedSheetId.value = created.id;
            selectedMissing.value = null;
            syncQuery();
          }
        } else if (selectedMissing.value) {
          selectedMissing.value = null;
        }
      } catch (e) {
        const data = e?.response?.data;
        const a = await alertController.create({
          header: "Error",
          message:
            data?.message || "No se pudieron generar las planillas faltantes",
          buttons: ["OK"],
        });
        await a.present();
      } finally {
        generatingPlanillas.value = false;
      }
    };

    const onLevelChange = async () => {
      selectedCourseId.value = null;
      selectedSheetId.value = null;
      selectedMissing.value = null;
      missingStudents.value = [];
      syncQuery();
    };

    const syncQuery = () => {
      const query = {
        ...route.query,
        tab: mainTab.value === "config" ? "config" : undefined,
        year: String(year.value || ""),
        sedeId: selectedSedeId.value ? String(selectedSedeId.value) : undefined,
        levelId: selectedLevelId.value
          ? String(selectedLevelId.value)
          : undefined,
        periodId: selectedPeriodId.value
          ? String(selectedPeriodId.value)
          : undefined,
        courseId: selectedCourseId.value
          ? String(selectedCourseId.value)
          : undefined,
        sheetId: selectedSheetId.value
          ? String(selectedSheetId.value)
          : undefined,
      };
      Object.keys(query).forEach((k) => {
        if (query[k] === undefined || query[k] === "" || query[k] === "null")
          delete query[k];
      });
      router.replace({ query });
    };

    const limpiarFiltros = async () => {
      year.value = selectedYear();
      selectedSedeId.value = sedes.value[0]?.id ?? null;
      selectedLevelId.value = null;
      selectedPeriodId.value = null;
      selectedCourseId.value = null;
      selectedSheetId.value = null;
      selectedMissing.value = null;
      missingStudents.value = [];
      status.value = {
        sheets: [],
        missingSubjectSnapshots: [],
        attendance: { hasLessonSessions: false, students: [] },
      };
      courseStatusMap.value = {};
      await loadCursos();
      await loadDeadlines();
      syncQuery();
    };

    onIonViewWillEnter(async () => {
      if (!adminOprofesor()) return;
      const q = route.query;
      if (q.tab === "config") mainTab.value = "config";
      if (q.year) year.value = Number(q.year);
      await Promise.all([loadSedes(), loadNiveles(), loadPeriodos()]);
      if (q.sedeId) selectedSedeId.value = Number(q.sedeId);
      if (q.levelId) selectedLevelId.value = Number(q.levelId);
      await loadCursos();
      await loadDeadlines();
      if (mainTab.value === "config") await loadAllYearBanks();
      if (q.periodId) {
        selectedPeriodId.value = Number(q.periodId);
        await loadCourseStatuses();
      }
      if (q.courseId) {
        selectedCourseId.value = Number(q.courseId);
        await loadStatus();
      }
      if (q.sheetId) selectedSheetId.value = Number(q.sheetId);
      syncQuery();
    });

    return {
      courseStatusMap,
      mainTab,
      switchMainTab,
      goBack,
      year,
      sedes,
      selectedSedeId,
      niveles,
      selectedLevelId,
      periodos,
      selectedPeriodId,
      cursosSede,
      loadingCourses,
      selectedCourseId,
      selectedCourseName,
      selectedGradeName,
      selectedSedeName,
      selectedPeriodName,
      status,
      loadingStatus,
      selectedSheetId,
      selectedMissing,
      activeRow,
      savingSnapshot,
      generatingPlanillas,
      activeSheetTab,
      personalCodes,
      savingPersonalCodes,
      areaBanks,
      generalBanks,
      loadingBanks,
      bankMsg,
      sheetBankSearch,
      filterBankCodes,
      guardarPersonalCodes,
      loadCodeBanks,
      saveCodeBank,
      closeCodeBank,
      copyCodeBank,
      createEmptyBank,
      selectedGradeLevelId,
      loadingDeadlines,
      periodDeadlines,
      selectedPeriodDeadline,
      guardarPeriodDeadline,
      deadlineStatusLabel,
      deadlineStatusClass,
      loadingAllBanks,
      allYearBanks,
      allGeneralBanks,
      allAreaBanks,
      bankDeadlineFilter,
      filteredYearBanks,
      bankDeadlineEdits,
      bulkGeneralDate,
      bulkGeneralTime,
      bulkAreaDate,
      bulkAreaTime,
      savingBulkGeneral,
      savingBulkArea,
      bulkBankMsg,
      applyBulkBankDeadline,
      saveSingleBankDeadline,
      closeSingleBankFromConfig,
      refreshConfigSection,
      onConfigYearChange,
      canManage,
      courseSheets,
      missingSheets,
      selectedSheet,
      selectedSheetRows,
      dirtySheetEntries,
      selectedPeriodIndex,
      courseAlert,
      onYearOrSedeChange,
      onLevelChange,
      seleccionarPeriodo,
      abrirCurso,
      abrirPlanilla,
      abrirFaltante,
      volverACursos,
      volverAAsignaturas,
      limpiarFiltros,
      getCellValue,
      setCellValue,
      getRemedialValue,
      setRemedialValue,
      commitGradeValue,
      isDirty,
      formatGrade,
      formatDateTime,
      isBankDeadlinePassed,
      toDateTimeLocal,
      onBankEditableUntil,
      getNivLabel,
      getRowCode,
      setRowCode,
      getRowCode2,
      setRowCode2,
      getObservation,
      getObservationPair,
      getDefaultCode,
      getFallas,
      sheetStatusLabel,
      sheetStatusClass,
      guardarSnapshot,
      generarPlanillasFaltantes,
      formatPersonName,
      arrowBackOutline,
      calendarOutline,
      documentTextOutline,
      settingsOutline,
      lockClosedOutline,
      searchOutline,
      refreshOutline,
      timeOutline,
      listOutline,
      optionsOutline,
      addOutline,
      copyOutline,
    };
  },
};
</script>

<style scoped>
/* ==========================================================================
   QUEEZY DESIGN SYSTEM - PLANILLAS POR PERIODO
   ========================================================================== */

.qz-planillas-page {
  --background: var(--qz-color-purple-bg, #efeefc);
  background-color: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-planillas-content {
  --background: var(--qz-color-purple-bg, #efeefc);
}

.qz-planillas-wrapper {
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

/* CARDS Y HEADERS */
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

.qz-filters-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.qz-clear-btn {
  --color: var(--qz-color-text-muted);
  margin: 0;
  font-size: 0.78rem;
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

.qz-field--compact {
  min-width: 120px;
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
  margin: 8px 0 0;
  color: var(--qz-color-text-muted);
  font-size: 0.88rem;
}

.qz-label {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--qz-color-text-muted);
  margin-bottom: 8px;
}

.qz-period-block {
  margin-top: 14px;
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

.qz-chip--sm {
  padding: 7px 12px;
  font-size: 0.78rem;
}

.qz-chip.is-active {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  border-color: var(--ion-color-primary, #6a5ae0);
}

.qz-period-deadline-banner {
  margin-top: 14px;
  padding: 10px 14px;
  border-radius: 14px;
  background: var(--qz-color-bg);
  border: 1px solid var(--qz-color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.qz-period-deadline-info {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  color: var(--qz-color-text-muted);
}

.qz-period-deadline-info ion-icon {
  font-size: 16px;
  color: var(--ion-color-primary, #6a5ae0);
}

.qz-inline-link {
  border: 0;
  background: transparent;
  padding: 0;
  color: var(--ion-color-primary, #6a5ae0);
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}

.qz-flat-hint {
  background: var(--qz-color-card-bg);
  border-style: dashed;
}

.qz-flat-hint-inner {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--qz-color-text-muted);
}

.qz-flat-hint-icon {
  font-size: 28px;
  color: var(--ion-color-primary, #6a5ae0);
}

.qz-flat-hint-title {
  font-weight: 700;
  color: var(--qz-color-text-main);
}

.qz-nav-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
  margin-top: 12px;
}

.qz-nav-tile {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px 12px;
  min-height: 124px;
  border-radius: 16px;
  border: 1px solid var(--qz-color-border);
  background: var(--qz-color-bg);
  color: var(--qz-color-text-main);
  cursor: pointer;
  font: inherit;
  transition: transform 0.12s ease, border-color 0.12s ease;
}

.qz-nav-tile:hover {
  transform: translateY(-1px);
  border-color: rgba(106, 90, 224, 0.35);
}

.qz-nav-tile.is-missing {
  border-color: rgba(239, 68, 68, 0.35);
}

.qz-nav-tile.is-empty-sheet {
  border-color: rgba(245, 158, 11, 0.45);
}

.qz-nav-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: rgba(106, 90, 224, 0.1);
  color: var(--ion-color-primary, #6a5ae0);
  font-size: 24px;
}

.qz-nav-name {
  font-size: 0.86rem;
  font-weight: 600;
  text-align: center;
  line-height: 1.3;
  word-break: break-word;
}

.qz-nav-sub {
  font-size: 0.72rem;
  color: var(--qz-color-text-muted);
}

.qz-nav-teacher {
  font-size: 0.7rem;
  color: var(--qz-color-text-muted);
  text-align: center;
  line-height: 1.2;
}

.qz-alert-dot {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
}

.qz-card-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.qz-card-head .qz-actions {
  margin-top: 0;
}

.qz-back-row {
  margin-bottom: 4px;
}

.qz-back-link {
  --color: var(--qz-color-text-muted);
  --padding-start: 0;
  margin: 0;
  font-size: 0.82rem;
}

.qz-sheet-summary {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  margin-top: 8px;
}

.qz-summary-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--qz-color-bg);
  border: 1px solid var(--qz-color-border);
  font-size: 0.74rem;
  color: var(--qz-color-text-muted);
}

.qz-summary-pill strong {
  color: var(--qz-color-text-main);
}

.qz-status-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  background: var(--qz-color-bg);
  border: 1px solid var(--qz-color-border);
  color: var(--qz-color-text-muted);
}

.qz-status-badge.is-submitted,
.qz-status-badge.is-locked {
  color: #16a34a;
  border-color: rgba(34, 197, 94, 0.35);
  background: rgba(34, 197, 94, 0.08);
}

.qz-status-badge.is-reopened {
  color: #d97706;
  border-color: rgba(245, 158, 11, 0.35);
  background: rgba(245, 158, 11, 0.08);
}

.qz-status-badge.is-missing-badge {
  color: #dc2626;
  border-color: rgba(239, 68, 68, 0.35);
  background: rgba(239, 68, 68, 0.08);
}

.qz-empty-sheet-note {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(245, 158, 11, 0.08);
  color: var(--qz-color-text-main);
  font-size: 0.88rem;
}

.qz-empty-cell {
  text-align: center !important;
  color: var(--qz-color-text-muted);
  padding: 20px 12px !important;
}

.qz-sheet-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin: 14px 0 0;
  padding: 6px;
  border-radius: 16px;
  background: var(--qz-color-bg);
  border: 1px solid var(--qz-color-border);
}

.qz-sheet-tab {
  border: 0;
  background: transparent;
  color: var(--qz-color-text-muted);
  padding: 10px 8px;
  border-radius: 12px;
  font: inherit;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  text-align: center;
  line-height: 1.25;
  transition: all 0.16s ease;
}

.qz-sheet-tab.is-active {
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  box-shadow: 0 4px 10px -2px rgba(106, 90, 224, 0.35);
}

.qz-missing-box {
  margin-top: 12px;
  padding: 12px;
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
  font-size: 0.9rem;
  color: var(--qz-color-text-muted);
}

/* TABLA DE ESCRITORIO */
.qz-sheet-grid-wrap {
  overflow: auto;
  border: 1px solid var(--qz-color-border);
  border-radius: 14px;
  margin-top: 12px;
  max-height: 65vh;
  scrollbar-width: thin;
  scrollbar-color: var(--qz-color-text-muted) transparent;
}

.qz-sheet-grid {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.86rem;
  color: var(--qz-color-text-main);
}

.qz-sheet-grid th,
.qz-sheet-grid td {
  border-bottom: 1px solid var(--qz-color-border);
  border-right: 1px solid var(--qz-color-border);
  padding: 8px 10px;
  vertical-align: middle;
}

.qz-sheet-grid th:last-child,
.qz-sheet-grid td:last-child {
  border-right: 0;
}

.qz-sheet-grid thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  background: var(--qz-color-bg);
  font-weight: 700;
  font-size: 0.76rem;
  color: var(--qz-color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.03em;
  text-align: center;
  white-space: nowrap;
}

.qz-sheet-grid tbody tr:last-child td {
  border-bottom: 0;
}

.qz-sheet-grid tbody tr.is-row-active {
  background: rgba(106, 90, 224, 0.06);
}

.qz-sheet-grid tbody tr.is-dirty .qz-gcell-edit {
  background: rgba(245, 158, 11, 0.06);
}

.qz-gcol-num {
  width: 52px;
  min-width: 52px;
  text-align: center;
  color: var(--qz-color-text-muted);
  font-variant-numeric: tabular-nums;
}

.qz-gcol-name {
  min-width: 240px;
  text-align: left !important;
  font-weight: 500;
  white-space: nowrap;
}

.qz-gcol-sm {
  width: 72px;
  min-width: 72px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.qz-gcol-niv {
  min-width: 72px;
}

.qz-gcol-obs {
  min-width: 220px;
  text-align: left !important;
  font-size: 0.8rem;
  color: var(--qz-color-text-muted);
  white-space: normal;
}

.qz-gcell-readonly {
  color: var(--qz-color-text-muted);
}

.qz-gcell-edit {
  padding: 0 !important;
}

.qz-grid-input {
  width: 100%;
  height: 100%;
  min-height: 38px;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--qz-color-text-main);
  font: inherit;
  text-align: center;
  padding: 8px 6px;
  font-variant-numeric: tabular-nums;
}

.qz-grid-input:focus {
  background: rgba(106, 90, 224, 0.1);
  box-shadow: inset 0 0 0 2px var(--ion-color-primary, #6a5ae0);
}

/* TARJETAS MÓVILES DE ESTUDIANTES */
.qz-mobile-only {
  display: none;
}

.qz-mobile-student-list {
  margin-top: 12px;
  flex-direction: column;
  gap: 10px;
}

.qz-mobile-student-card {
  background: var(--qz-color-bg);
  border: 1px solid var(--qz-color-border);
  border-radius: 14px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qz-mobile-student-card.is-dirty {
  border-color: rgba(245, 158, 11, 0.55);
  background: rgba(245, 158, 11, 0.05);
}

.qz-mobile-student-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qz-mobile-num {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: rgba(106, 90, 224, 0.12);
  color: var(--ion-color-primary, #6a5ae0);
  font-size: 0.76rem;
  font-weight: 700;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.qz-mobile-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--qz-color-text-main);
  flex: 1;
  min-width: 0;
}

.qz-mobile-niv {
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--qz-color-text-muted);
  white-space: nowrap;
}

.qz-mobile-inputs-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.qz-mobile-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.qz-mobile-field span {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--qz-color-text-muted);
  text-transform: uppercase;
}

.qz-mobile-field input,
.qz-mobile-ro {
  width: 100%;
  min-height: 40px;
  border-radius: 10px;
  border: 1px solid var(--qz-color-border);
  background: var(--qz-color-card-bg);
  color: var(--qz-color-text-main);
  font: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  text-align: center;
  padding: 6px;
  display: grid;
  place-items: center;
}

.qz-mobile-obs {
  font-size: 0.78rem;
  color: var(--qz-color-text-muted);
  line-height: 1.35;
  padding-top: 4px;
  border-top: 1px dashed var(--qz-color-border);
}

/* SECCIÓN UNIFICADA: CIERRES Y CÓDIGOS */
.qz-config-context-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.qz-config-year-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.qz-deadlines-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 12px;
}

.qz-deadline-row {
  border: 1px solid var(--qz-color-border);
  border-radius: 16px;
  padding: 14px;
  background: var(--qz-color-bg);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qz-deadline-row-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.qz-deadline-period-name {
  font-weight: 700;
  font-size: 0.96rem;
  color: var(--qz-color-text-main);
}

.qz-deadline-current {
  font-size: 0.8rem;
  color: var(--qz-color-text-muted);
}

.qz-deadline-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.qz-picker-col {
  flex: 1 1 140px;
  min-width: 130px;
}

.qz-picker-col--time {
  flex: 0 1 120px;
  min-width: 110px;
}

.qz-deadline-save-btn {
  margin: 0;
  height: 40px;
}

.qz-bank-type-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.qz-bank-card {
  border: 1px solid var(--qz-color-border);
  border-radius: 16px;
  padding: 14px;
  background: var(--qz-color-bg);
}

.qz-bank-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  color: var(--qz-color-text-main);
}

.qz-bank-subinfo {
  margin-top: 4px;
  font-size: 0.8rem;
  color: var(--qz-color-text-muted);
}

.qz-bank-deadline-box {
  margin-top: 12px;
  padding: 12px;
  border-radius: 12px;
  background: var(--qz-color-card-bg);
  border: 1px solid var(--qz-color-border);
}

.qz-bank-msg {
  color: var(--ion-color-primary, #6a5ae0);
  font-weight: 600;
}

.qz-code-filter-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin: 12px 0;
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
  background: var(--qz-color-card-bg);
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

.qz-code-editor-list {
  max-height: 55vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-right: 2px;
}

.qz-code-editor-row {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--qz-color-card-bg);
  border: 1px solid var(--qz-color-border);
  border-radius: 12px;
  padding: 6px 10px;
}

.qz-code-badge {
  min-width: 42px;
  height: 30px;
  padding: 0 8px;
  border-radius: 8px;
  background: rgba(106, 90, 224, 0.12);
  color: var(--ion-color-primary, #6a5ae0);
  font-size: 0.8rem;
  font-weight: 700;
  display: grid;
  place-items: center;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.qz-code-input {
  width: 100%;
  min-height: 36px;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--qz-color-text-main);
  font: inherit;
  font-size: 0.88rem;
}

/* RESPONSIVE MÓVIL */
@media (max-width: 720px) {
  .qz-desktop-only {
    display: none;
  }
  .qz-mobile-only {
    display: flex;
  }
  .qz-sheet-tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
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
  .qz-nav-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  }
  .qz-deadlines-list {
    grid-template-columns: 1fr;
  }
}
</style>

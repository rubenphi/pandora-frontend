<template>
  <ion-page class="qz-informes-page">
    <ion-header class="ion-no-border">
      <ion-toolbar class="qz-toolbar">
        <ion-buttons slot="start">
          <ion-back-button default-href="/admin/panel" class="qz-back-btn" />
        </ion-buttons>
        <ion-title class="qz-title">Planillas por periodo</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="qz-content">
      <div class="qz-wrap">
        <section class="qz-card">
          <div class="qz-filters-head">
            <div class="qz-filters-title-row">
              <h2 class="qz-card-title" style="margin:0">Configuración</h2>
              <ion-button fill="clear" size="small" class="qz-clear-btn" @click="limpiarFiltros">Limpiar filtros</ion-button>
            </div>
            <div v-if="canManage" class="qz-deadline-capsule">
              <span class="qz-deadline-label">Fecha límite</span>
              <div class="qz-deadline-picker">
                <QzDatePicker v-model="deadlineDate" placeholder="Fecha" :disabled="!selectedPeriodId" :clearable="false" />
              </div>
              <div class="qz-deadline-picker qz-deadline-picker--time">
                <QzTimePicker v-model="deadlineTime" placeholder="Hora" :disabled="!selectedPeriodId" :clearable="false" compact />
              </div>
              <ion-button size="small" fill="clear" class="qz-deadline-save" @click="guardarDeadline" :disabled="savingDeadline || !selectedPeriodId || !deadlineDate || !deadlineTime">
                {{ savingDeadline ? '...' : 'Guardar' }}
              </ion-button>
            </div>
          </div>

          <div class="qz-grid">
            <ion-item lines="none" class="qz-field">
              <ion-label position="stacked">Año</ion-label>
              <ion-input v-model="year" type="number" @ionBlur="onYearOrSedeChange" />
            </ion-item>
            <ion-item lines="none" class="qz-field">
              <ion-label position="stacked">Sede</ion-label>
              <ion-select v-model="selectedSedeId" interface="popover" placeholder="Selecciona sede" @ionChange="onYearOrSedeChange">
                <ion-select-option v-for="s in sedes" :key="s.id" :value="s.id">{{ s.name }}</ion-select-option>
              </ion-select>
            </ion-item>
            <ion-item lines="none" class="qz-field">
              <ion-label position="stacked">Nivel</ion-label>
              <ion-select v-model="selectedLevelId" interface="popover" placeholder="Todos los niveles" @ionChange="onLevelChange">
                <ion-select-option :value="null">Todos los niveles</ion-select-option>
                <ion-select-option v-for="n in niveles" :key="n.id" :value="n.id">{{ n.name }}</ion-select-option>
              </ion-select>
            </ion-item>
          </div>

          <div class="qz-period-block">
            <div class="qz-label">Periodos</div>
            <div class="qz-period-chips" role="radiogroup" aria-label="Periodos">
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
          </div>
        </section>

        <section v-if="!selectedPeriodId" class="qz-card qz-flat-hint">
          <div class="qz-flat-hint-inner">
            <ion-icon :icon="calendarOutline" class="qz-flat-hint-icon" />
            <div>
              <div class="qz-flat-hint-title">Selecciona un periodo</div>
              <p class="qz-note">Elige un periodo para ver los cursos y planillas de la sede.</p>
            </div>
          </div>
        </section>

        <section v-else-if="!selectedCourseId" class="qz-card">
          <div class="qz-card-head">
            <div>
              <h2 class="qz-card-title">Cursos</h2>
              <p class="qz-note">{{ selectedSedeName || 'Sede' }} · {{ selectedPeriodName }} · {{ year }}</p>
            </div>
          </div>
          <div v-if="loadingCourses" class="qz-note">Cargando cursos...</div>
          <div v-else class="qz-nav-grid">
            <button
              v-for="c in cursosSede"
              :key="c.id"
              type="button"
              class="qz-nav-tile"
              @click="abrirCurso(c.id)"
            >
              <span v-if="courseAlert(c.id)" class="qz-alert-dot" title="Tiene planillas faltantes"></span>
              <div class="qz-nav-icon"><ion-icon :icon="documentTextOutline" /></div>
              <div class="qz-nav-name">{{ c.name }}</div>
            </button>
            <div v-if="!cursosSede.length" class="qz-note">No hay cursos para esta sede.</div>
          </div>
        </section>

        <section v-else-if="!selectedSheetId && !selectedMissing" class="qz-card">
          <div class="qz-card-head">
            <div>
              <div class="qz-back-row">
                <ion-button fill="clear" size="small" class="qz-back-link" @click="volverACursos">← Volver a cursos</ion-button>
              </div>
              <h2 class="qz-card-title">Asignaturas</h2>
              <p class="qz-note">{{ selectedCourseName }} · {{ selectedPeriodName }} · {{ year }}</p>
            </div>
          </div>
          <div v-if="loadingStatus" class="qz-note">Cargando planillas...</div>
          <div v-else class="qz-nav-grid">
            <button
              v-for="sheet in courseSheets"
              :key="sheet.id"
              type="button"
              class="qz-nav-tile"
              @click="abrirPlanilla(sheet.id)"
            >
              <div class="qz-nav-icon"><ion-icon :icon="documentTextOutline" /></div>
              <div class="qz-nav-name">{{ sheet.areaName || ('Área ' + sheet.areaId) }}</div>
              <div class="qz-nav-sub">{{ sheetStatusLabel(sheet.status) }}</div>
            </button>
            <button
              v-for="m in missingSheets"
              :key="'m-'+m.areaId+'-'+m.teacherId"
              type="button"
              class="qz-nav-tile is-missing"
              @click="abrirFaltante(m)"
            >
              <span class="qz-alert-dot" title="Planilla faltante"></span>
              <div class="qz-nav-icon"><ion-icon :icon="documentTextOutline" /></div>
              <div class="qz-nav-name">{{ m.areaName || ('Área ' + m.areaId) }}</div>
              <div class="qz-nav-sub">Faltante</div>
              <div v-if="m.teacherName" class="qz-nav-teacher">{{ m.teacherName }}</div>
            </button>
            <div v-if="!courseSheets.length && !missingSheets.length" class="qz-note">No hay asignaturas para este curso.</div>
          </div>

          <div v-if="canManage && missingSheets.length" class="qz-missing-box">
            <div class="qz-missing-title">Faltan planillas de asignaturas</div>
            <p class="qz-missing-text">Puedes generarlas desde las notas actuales del sistema.</p>
            <div class="qz-actions">
              <ion-button class="qz-btn" size="small" @click="generarPlanillasFaltantes" :disabled="generatingPlanillas">
                {{ generatingPlanillas ? 'Generando...' : 'Generar planillas faltantes' }}
              </ion-button>
            </div>
          </div>
        </section>

        <section v-else class="qz-card">
          <div class="qz-card-head">
            <div>
              <div class="qz-back-row">
                <ion-button fill="clear" size="small" class="qz-back-link" @click="volverAAsignaturas">← Volver a asignaturas</ion-button>
              </div>
              <h2 class="qz-card-title">Planilla del periodo</h2>
              <p class="qz-note">
                <strong>{{ (selectedSheet || selectedMissing)?.areaName }}</strong> · {{ selectedCourseName }} · {{ selectedPeriodName }} · {{ year }}
                <span v-if="(selectedSheet || selectedMissing)?.teacherName"> · Docente: {{ (selectedSheet || selectedMissing).teacherName }}</span>
              </p>
              <div class="qz-sheet-summary">
                <span v-if="selectedSheet" class="qz-status-badge" :class="sheetStatusClass(selectedSheet.status)">{{ sheetStatusLabel(selectedSheet.status) }}</span>
                <span v-else class="qz-status-badge is-missing-badge">Faltante</span>
                <span class="qz-summary-pill"><strong>{{ selectedSheetRows.length }}</strong> estudiantes</span>
              </div>
            </div>
            <div class="qz-actions">
              <ion-button v-if="selectedMissing && !selectedSheet" class="qz-btn" @click="generarPlanillasFaltantes" :disabled="generatingPlanillas">
                {{ generatingPlanillas ? 'Generando...' : 'Generar planilla' }}
              </ion-button>
              <ion-button v-else class="qz-btn" :disabled="savingSnapshot || !dirtySheetEntries.length" @click="guardarSnapshot">
                {{ savingSnapshot ? 'Guardando...' : `Guardar cambios${dirtySheetEntries.length ? ` (${dirtySheetEntries.length})` : ''}` }}
              </ion-button>
            </div>
          </div>

          <div class="qz-sheet-tabs">
            <button type="button" class="qz-sheet-tab" :class="{ 'is-active': activeSheetTab === 'planilla' }" @click="activeSheetTab = 'planilla'">Planilla de notas</button>
            <button type="button" class="qz-sheet-tab" :class="{ 'is-active': activeSheetTab === 'personalizados' }" @click="activeSheetTab = 'personalizados'">Códigos personalizados</button>
            <button type="button" class="qz-sheet-tab" :class="{ 'is-active': activeSheetTab === 'area' }" @click="activeSheetTab = 'area'">Códigos del área</button>
            <button type="button" class="qz-sheet-tab" :class="{ 'is-active': activeSheetTab === 'generales' }" @click="activeSheetTab = 'generales'">Códigos generales</button>
          </div>

          <template v-if="activeSheetTab === 'planilla'">
            <div v-if="selectedMissing && !selectedSheet" class="qz-empty-sheet-note">
              Esta asignatura no tiene planilla generada. Genera la planilla para cargar los estudiantes y notas calculadas.
            </div>

            <div class="qz-sheet-grid-wrap">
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
                    <td colspan="7" class="qz-empty-cell">No hay datos de planilla. Genera la planilla para ver los estudiantes.</td>
                  </tr>
                  <tr v-for="(row, idx) in selectedSheetRows" :key="row.studentId" :class="{ 'is-row-active': activeRow === idx, 'is-dirty': selectedSheet && isDirty(selectedSheet.id, row.studentId) }">
                    <td class="qz-gcol-num">{{ idx + 1 }}</td>
                    <td class="qz-gcol-name">{{ formatPersonName(row) || row.studentName }}</td>
                    <td class="qz-gcol-sm qz-gcell-edit">
                      <input
                        v-if="selectedSheet"
                        class="qz-grid-input"
                        type="number"
                        step="any"
                        min="1"
                        max="5"
                        :value="getCellValue(selectedSheet.id, row.studentId)"
                        @input="setCellValue(selectedSheet.id, row.studentId, $event.target.value === '' ? null : Number($event.target.value))"
                        @focus="activeRow = idx"
                        @click="activeRow = idx"
                      />
                      <span v-else class="qz-gcell-readonly">{{ formatGrade(row.reportedAverage) }}</span>
                    </td>
                    <td class="qz-gcol-sm qz-gcell-readonly qz-gcol-niv">{{ formatGrade(row.remedialGrade) }}</td>
                    <td class="qz-gcol-sm qz-gcell-edit">
                      <input
                        v-if="selectedSheet"
                        class="qz-grid-input"
                        type="number"
                        min="1"
                        max="420"
                        step="1"
                        :value="getRowCode(selectedSheet.id, row)"
                        @input="setRowCode(selectedSheet.id, row.studentId, $event.target.value)"
                        @focus="activeRow = idx"
                        @click="activeRow = idx"
                      />
                      <span v-else class="qz-gcell-readonly">{{ getDefaultCode(row.reportedAverage) || '—' }}</span>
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
                        @input="setRowCode2(selectedSheet.id, row.studentId, $event.target.value)"
                        @focus="activeRow = idx"
                        @click="activeRow = idx"
                      />
                      <span v-else class="qz-gcell-readonly">{{ row.judgmentCode2 ?? '—' }}</span>
                    </td>
                    <td class="qz-gcol-obs qz-gcell-readonly">{{ getObservationPair(selectedSheet ? getRowCode(selectedSheet.id, row) : getDefaultCode(row.reportedAverage), selectedSheet ? getRowCode2(selectedSheet.id, row) : (row.judgmentCode2 ?? '')) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>

          <template v-else-if="activeSheetTab === 'personalizados'">
            <div class="qz-code-bank">
              <p class="qz-note">Códigos personalizados de esta planilla/boletín (1-20). Por defecto se cargan los códigos base 1-8; puedes editar sus frases para esta planilla.</p>
              <div class="qz-actions" style="margin-bottom:12px">
                <ion-button size="small" class="qz-btn" :disabled="savingPersonalCodes || !selectedSheet" @click="guardarPersonalCodes">{{ savingPersonalCodes ? 'Guardando...' : 'Guardar códigos personalizados' }}</ion-button>
              </div>
              <div class="qz-sheet-grid-wrap">
                <table class="qz-sheet-grid">
                  <thead><tr><th class="qz-gcol-sm">Cod</th><th class="qz-gcol-obs">Observación / Indicador</th></tr></thead>
                  <tbody>
                    <tr v-for="c in personalCodes" :key="c.code">
                      <td class="qz-gcol-sm qz-gcell-readonly">{{ c.code }}</td>
                      <td class="qz-gcol-obs qz-gcell-edit">
                        <input class="qz-grid-input qz-grid-input-left" type="text" v-model="c.label" placeholder="Indicador de desempeño..." />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </template>

          <template v-else-if="activeSheetTab === 'area'">
            <div class="qz-code-bank">
              <p class="qz-note">
                Estos son los 200 códigos del área de <strong>{{ (selectedSheet || selectedMissing)?.areaName || '—' }}</strong>, del año {{ year }} para el grado {{ selectedGradeName || '—' }}.
                <template v-if="areaBanks[0]?.status === 'CLOSED' || isBankDeadlinePassed(areaBanks[0])">
                  Para modificar la descripción de un código pide código de autorización a tu coordinador.
                </template>
                <template v-else-if="areaBanks[0]?.editableUntil">
                  Tienes hasta la fecha {{ formatDateTime(areaBanks[0].editableUntil) }} para editarlos.
                </template>
                <template v-else>
                  Tienes hasta la fecha definida por coordinación para editarlos.
                </template>
              </p>
              <div class="qz-actions" style="margin-bottom:12px">
                <ion-button size="small" class="qz-btn" @click="loadCodeBanks" :disabled="loadingBanks">{{ loadingBanks ? 'Cargando...' : 'Recargar' }}</ion-button>
                <ion-button size="small" fill="outline" class="qz-btn" v-if="!areaBanks.length" @click="areaBanks.push(createEmptyBank('AREA'))">Crear banco del área</ion-button>
              </div>
              <p v-if="bankMsg" class="qz-note">{{ bankMsg }}</p>
              <div v-for="bank in areaBanks" :key="bank.id || 'new-area'" class="qz-bank-card">
                <div class="qz-bank-head">
                  <strong>{{ bank.areaName || (selectedSheet || selectedMissing)?.areaName || 'Área' }} · {{ bank.educationGradeLevelName || 'Grado' }} · {{ year }}</strong>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                    <label v-if="canManage" style="font-size:.75rem;color:var(--qz-color-text-muted);display:flex;align-items:center;gap:6px">Editar hasta <input type="datetime-local" class="qz-bank-date" :value="toDateTimeLocal(bank.editableUntil)" @change="onBankEditableUntil(bank,$event.target.value)" /></label>
                    <span class="qz-status-badge" :class="bank.status === 'CLOSED' ? 'is-locked' : 'is-submitted'">{{ bank.status === 'CLOSED' ? 'Cerrado' : 'Abierto' }}</span>
                  </div>
                </div>
                <div class="qz-actions" style="margin:8px 0">
                  <ion-button size="small" class="qz-btn" @click="saveCodeBank(bank, 'AREA')">Guardar</ion-button>
                  <ion-button size="small" fill="outline" class="qz-btn" v-if="bank.status !== 'CLOSED' && canManage" @click="closeCodeBank(bank)">Cerrar banco</ion-button>
                  <ion-button size="small" fill="clear" class="qz-btn" v-if="bank.id" @click="copyCodeBank(bank)">Duplicar a este año</ion-button>
                </div>
                <div class="qz-sheet-grid-wrap">
                  <table class="qz-sheet-grid">
                    <thead><tr><th class="qz-gcol-sm">Cod</th><th class="qz-gcol-obs">Indicador de desempeño</th></tr></thead>
                    <tbody>
                      <tr v-for="c in (bank.codes || [])" :key="c.code">
                        <td class="qz-gcol-sm qz-gcell-readonly">{{ c.code }}</td>
                        <td class="qz-gcol-obs qz-gcell-edit"><input class="qz-grid-input qz-grid-input-left" type="text" v-model="c.label" :disabled="bank.status === 'CLOSED'" /></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div v-if="!loadingBanks && !areaBanks.length" class="qz-empty-sheet-note">No hay banco de códigos del área para este grado/año. Puedes crearlo o duplicar uno existente.</div>
            </div>
          </template>

          <template v-else-if="activeSheetTab === 'generales'">
            <div class="qz-code-bank">
              <p class="qz-note">Códigos generales (221-420), por año + grado, accesibles desde cualquier asignatura del mismo grado. Editables hasta cierre por coordinación; después solo con autorización.</p>
              <div class="qz-actions" style="margin-bottom:12px">
                <ion-button size="small" class="qz-btn" @click="loadCodeBanks" :disabled="loadingBanks">{{ loadingBanks ? 'Cargando...' : 'Recargar' }}</ion-button>
                <ion-button size="small" fill="outline" class="qz-btn" v-if="!generalBanks.length" @click="generalBanks.push(createEmptyBank('GENERAL'))">Crear banco general</ion-button>
              </div>
              <p v-if="bankMsg" class="qz-note">{{ bankMsg }}</p>
              <div v-for="bank in generalBanks" :key="bank.id || 'new-general'" class="qz-bank-card">
                <div class="qz-bank-head">
                  <strong>General · {{ bank.educationGradeLevelName || 'Grado' }} · {{ year }}</strong>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                    <label v-if="canManage" style="font-size:.75rem;color:var(--qz-color-text-muted);display:flex;align-items:center;gap:6px">Editar hasta <input type="datetime-local" class="qz-bank-date" :value="toDateTimeLocal(bank.editableUntil)" @change="onBankEditableUntil(bank,$event.target.value)" /></label>
                    <span class="qz-status-badge" :class="bank.status === 'CLOSED' ? 'is-locked' : 'is-submitted'">{{ bank.status === 'CLOSED' ? 'Cerrado' : 'Abierto' }}</span>
                  </div>
                </div>
                <div class="qz-actions" style="margin:8px 0">
                  <ion-button size="small" class="qz-btn" @click="saveCodeBank(bank, 'GENERAL')">Guardar</ion-button>
                  <ion-button size="small" fill="outline" class="qz-btn" v-if="bank.status !== 'CLOSED' && canManage" @click="closeCodeBank(bank)">Cerrar banco</ion-button>
                  <ion-button size="small" fill="clear" class="qz-btn" v-if="bank.id" @click="copyCodeBank(bank)">Duplicar a este año</ion-button>
                </div>
                <div class="qz-sheet-grid-wrap">
                  <table class="qz-sheet-grid">
                    <thead><tr><th class="qz-gcol-sm">Cod</th><th class="qz-gcol-obs">Indicador de desempeño</th></tr></thead>
                    <tbody>
                      <tr v-for="c in (bank.codes || [])" :key="c.code">
                        <td class="qz-gcol-sm qz-gcell-readonly">{{ c.code }}</td>
                        <td class="qz-gcol-obs qz-gcell-edit"><input class="qz-grid-input qz-grid-input-left" type="text" v-model="c.label" :disabled="bank.status === 'CLOSED'" /></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div v-if="!loadingBanks && !generalBanks.length" class="qz-empty-sheet-note">No hay banco general para este grado/año. Puedes crearlo o duplicar uno existente.</div>
            </div>
          </template>
        </section>
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import { alertController, IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonItem, IonLabel, IonSelect, IonSelectOption, IonInput, IonButton, IonIcon } from '@ionic/vue';
import { calendarOutline, documentTextOutline } from 'ionicons/icons';
import { adminOprofesor, adminOdirectivo, tokenHeader, usuarioGet, selectedYear, getPerformanceLevel } from '../globalService';
import { formatPersonName, syncNameOrder } from '../utils/nameFormat';
import QzDatePicker from '../components/common/QzDatePicker.vue';
import QzTimePicker from '../components/common/QzTimePicker.vue';

export default {
  name: 'PlanillasPeriodoPage',
  components: { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonItem, IonLabel, IonSelect, IonSelectOption, IonInput, IonButton, IonIcon, QzDatePicker, QzTimePicker },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const usuario = ref(usuarioGet() || {});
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
    const status = ref({ sheets: [], missingSubjectSnapshots: [], attendance: { hasLessonSessions: false, students: [] } });
    const loadingStatus = ref(false);
    const selectedSheetId = ref(null);
    const selectedMissing = ref(null);
    const missingStudents = ref([]);
    const activeRow = ref(null);
    const snapshotEdits = ref({});
    const originalEdits = ref({});
    const codeEdits = ref({});
    const originalCodeEdits = ref({});
    const code2Edits = ref({});
    const originalCode2Edits = ref({});
    const savingSnapshot = ref(false);
    const savingDeadline = ref(false);
    const deadlineDate = ref('');
    const deadlineTime = ref('');
    const generatingPlanillas = ref(false);
    const activeSheetTab = ref('planilla');
    const savingPersonalCodes = ref(false);
    const areaBanks = ref([]);
    const generalBanks = ref([]);
    const loadingBanks = ref(false);
    const bankMsg = ref('');

    const canManage = computed(() => adminOdirectivo());
    const selectedSedeName = computed(() => sedes.value.find((s) => s.id === selectedSedeId.value)?.name || '');
    const selectedPeriodName = computed(() => periodos.value.find((p) => p.id === selectedPeriodId.value)?.name || '');
    const cursosSede = computed(() => {
      let list = cursos.value;
      if (selectedSedeId.value) list = list.filter((c) => (c.sede?.id ?? c.sedeId) === selectedSedeId.value);
      if (selectedLevelId.value) list = list.filter((c) => c.educationGradeLevel?.educationLevel?.id === selectedLevelId.value);
      return [...list].sort((a, b) => {
        const ao = a.educationGradeLevel?.order ?? 9999;
        const bo = b.educationGradeLevel?.order ?? 9999;
        if (ao !== bo) return ao - bo;
        const ag = a.educationGradeLevel?.name || '';
        const bg = b.educationGradeLevel?.name || '';
        const gcmp = ag.localeCompare(bg, 'es', { sensitivity: 'base' });
        if (gcmp !== 0) return gcmp;
        return String(a.name || '').localeCompare(String(b.name || ''), 'es', { sensitivity: 'base', numeric: true });
      });
    });
    const selectedCourseName = computed(() => cursos.value.find((c) => c.id === selectedCourseId.value)?.name || '');
    const selectedGradeName = computed(() => cursos.value.find((c) => c.id === selectedCourseId.value)?.educationGradeLevel?.name || '');
    const courseSheets = computed(() => [...(status.value.sheets || [])].sort((a,b)=>String(a.areaName||'').localeCompare(String(b.areaName||''),'es')));
    const missingSheets = computed(() => status.value.missingSubjectSnapshots || []);
    const selectedSheet = computed(() => courseSheets.value.find((s) => s.id === selectedSheetId.value) || null);
    const compararNombres = (a, b) => (formatPersonName(a) || '').localeCompare(formatPersonName(b) || '', 'es', { sensitivity: 'base' });
    const selectedSheetRows = computed(() => {
      if (selectedSheet.value) return [...(selectedSheet.value.students || [])].sort(compararNombres);
      if (selectedMissing.value) {
        const anySheet = courseSheets.value.find((s) => (s.students || []).length);
        const base = anySheet ? anySheet.students : missingStudents.value;
        return [...(base || [])].map((s) => ({ ...s, reportedAverage: null, sourceAverage: null })).sort(compararNombres);
      }
      return [];
    });

    const sheetStatusLabel = (st) => ({ LOCKED_BY_OFFICIAL: 'Bloqueada', REOPENED_BY_AUTH: 'Reabierta', SUBMITTED: 'Enviada' }[st] || st || 'Pendiente');
    const sheetStatusClass = (st) => ({ LOCKED_BY_OFFICIAL: 'is-locked', REOPENED_BY_AUTH: 'is-reopened', SUBMITTED: 'is-submitted' }[st] || 'is-pending');
    const cellKey = (sheetId, studentId) => `${sheetId}:${studentId}`;
    const getCellValue = (sheetId, studentId) => snapshotEdits.value[cellKey(sheetId, studentId)];
    const setCellValue = (sheetId, studentId, value) => { snapshotEdits.value = { ...snapshotEdits.value, [cellKey(sheetId, studentId)]: value }; };
    const isCodeDirty = (sheetId, studentId) => {
      const k = cellKey(sheetId, studentId);
      const orig = originalCodeEdits.value[k];
      const curr = codeEdits.value[k];
      if (curr === undefined) return false;
      return String(curr ?? '') !== String(orig ?? '');
    };
    const isCode2Dirty = (sheetId, studentId) => {
      const k = cellKey(sheetId, studentId);
      const orig = originalCode2Edits.value[k];
      const curr = code2Edits.value[k];
      if (curr === undefined) return false;
      return String(curr ?? '') !== String(orig ?? '');
    };
    const isDirty = (sheetId, studentId) => {
      const k = cellKey(sheetId, studentId);
      return snapshotEdits.value[k] !== originalEdits.value[k] || isCodeDirty(sheetId, studentId) || isCode2Dirty(sheetId, studentId);
    };
    const formatGrade = (v) => (v == null || v === '' ? '—' : Number(v).toFixed(2));
    const formatDateTime = (v) => {
      if (!v) return '—';
      try { return new Date(v).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }); } catch { return String(v); }
    };
    const isBankDeadlinePassed = (bank) => !!bank?.editableUntil && new Date(bank.editableUntil).getTime() < Date.now();
    const toDateTimeLocal = (v) => {
      if (!v) return '';
      const d = new Date(v); if (isNaN(d.getTime())) return '';
      const p = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
    };
    const onBankEditableUntil = (bank, val) => { bank.editableUntil = val ? new Date(val).toISOString() : null; };
    const getNivLabel = (grade) => {
      const lvl = getPerformanceLevel(grade, null, year.value);
      if (!lvl?.label || lvl.key === 'pending') return '—';
      return String(lvl.label).replace(/^Desempeño\s+/i, '');
    };
    const CODE_RANGES = { PERSONAL: { min: 1, max: 20 }, AREA: { min: 21, max: 220 }, GENERAL: { min: 221, max: 420 } };
    const normalizeCodeItems = (codes, min = 1, max = 20) => {
      const list = Array.isArray(codes) ? codes : [];
      const byCode = new Map();
      for (const item of list) {
        const code = Number(item?.code);
        if (!Number.isFinite(code) || code < min || code > max) continue;
        byCode.set(Math.trunc(code), String(item?.label ?? ''));
      }
      const out = [];
      for (let code = min; code <= max; code++) {
        const fallback = (min === 1 && max === 20) ? (defaultCodeObservations[code] || '') : '';
        out.push({ code, label: byCode.get(code) ?? fallback });
      }
      return out;
    };
    const defaultCodeObservations = {
      1: 'Alcanzó un desempeño superior en los logros propuestos.',
      2: 'Alcanzó un desempeño alto en los logros propuestos.',
      3: 'Alcanzó un desempeño básico en los logros propuestos.',
      4: 'Presentó dificultades, pero logró superar los logros con actividades de apoyo.',
      5: 'Presentó dificultades en el alcance de los logros propuestos.',
      6: 'No alcanzó los logros propuestos a pesar de las actividades de apoyo.',
      7: 'No alcanzó los logros por inasistencia.',
      8: 'No se presentó a las actividades de evaluación/nivelación.',
    };
    const personalCodes = ref(Array.from({ length: 20 }, (_, i) => ({ code: i + 1, label: defaultCodeObservations[i + 1] || '' })));
    const codeObservations = computed(() => {
      const map = {};
      for (const c of personalCodes.value) {
        const n = Number(c.code);
        if (Number.isFinite(n) && n >= 1 && n <= 20) map[n] = String(c.label || '');
      }
      for (const bank of areaBanks.value || []) {
        for (const c of bank.codes || []) {
          const n = Number(c.code);
          if (Number.isFinite(n) && n >= 21 && n <= 220 && c.label) map[n] = String(c.label || '');
        }
      }
      for (const bank of generalBanks.value || []) {
        for (const c of bank.codes || []) {
          const n = Number(c.code);
          if (Number.isFinite(n) && n >= 221 && n <= 420 && c.label) map[n] = String(c.label || '');
        }
      }
      return map;
    });
    const legacyCodeMap = { 91: 1, 92: 2, 93: 3, 94: 4, 95: 5, 96: 6, 97: 7, 98: 8 };
    const normalizeCode = (code) => {
      const n = Number(code);
      if (!Number.isFinite(n)) return '';
      if (legacyCodeMap[n]) return legacyCodeMap[n];
      return n >= 1 && n <= 20 ? n : '';
    };
    const getDefaultCode = (grade) => {
      const lvl = getPerformanceLevel(grade, null, year.value);
      const mapped = legacyCodeMap[lvl?.l1Code];
      return mapped ?? '';
    };
    const getRowCode = (sheetId, row) => {
      const k = cellKey(sheetId, row.studentId);
      if (codeEdits.value[k] !== undefined) return codeEdits.value[k];
      const stored = normalizeCode(row.judgmentCode);
      if (stored !== '') return stored;
      return getDefaultCode(getCellValue(sheetId, row.studentId) ?? row.reportedAverage);
    };
    const setRowCode = (sheetId, studentId, val) => {
      const k = cellKey(sheetId, studentId);
      if (val === '') { codeEdits.value = { ...codeEdits.value, [k]: '' }; return; }
      const n = Number(val);
      codeEdits.value = { ...codeEdits.value, [k]: Number.isFinite(n) ? n : '' };
    };
    const getObservation = (code) => codeObservations.value[Number(code)] || '';
    const normalizeObservationText = (txt) => {
      let s = String(txt || '').trim();
      if (!s) return '';
      s = s.charAt(0).toUpperCase() + s.slice(1);
      if (!/[.!?]$/.test(s)) s += '.';
      return s;
    };
    const getRowCode2 = (sheetId, row) => {
      const k = cellKey(sheetId, row.studentId);
      if (code2Edits.value[k] !== undefined) return code2Edits.value[k];
      const stored = normalizeCode(row.judgmentCode2);
      return stored === '' ? '' : stored;
    };
    const setRowCode2 = (sheetId, studentId, val) => {
      const k = cellKey(sheetId, studentId);
      if (val === '') { code2Edits.value = { ...code2Edits.value, [k]: '' }; return; }
      const n = Number(val);
      code2Edits.value = { ...code2Edits.value, [k]: Number.isFinite(n) ? n : '' };
    };
    const getObservationPair = (code1, code2) => {
      const parts = [getObservation(code1), getObservation(code2)].map(normalizeObservationText).filter(Boolean);
      return parts.join(' ');
    };
    const getFallas = (studentId) => {
      const att = status.value?.attendance;
      if (!att?.hasLessonSessions) return '—';
      const row = (att.students || []).find((s) => Number(s.studentId) === Number(studentId));
      const areaId = selectedSheet.value?.areaId;
      if (!row || !areaId) return '0';
      return String(row.fallByArea?.[areaId] ?? 0);
    };
    const selectedPeriodIndex = computed(() => {
      const p = periodos.value.find((x) => x.id === selectedPeriodId.value);
      const m = String(p?.name || '').match(/([1-4])/);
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
            judgmentCode: codeRaw === undefined ? undefined : (codeRaw === '' ? null : Number(codeRaw)),
            judgmentCode2: code2Raw === undefined ? undefined : (code2Raw === '' ? null : Number(code2Raw)),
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
        const { data } = await axios.get(`/sedes?instituteId=${inst}`, tokenHeader());
        sedes.value = Array.isArray(data) ? data : [];
        if (!selectedSedeId.value && sedes.value[0]) selectedSedeId.value = sedes.value[0].id;
      } catch (e) { console.error(e); }
    };
    const loadNiveles = async () => {
      try {
        const { data } = await axios.get('/education-levels', tokenHeader());
        niveles.value = Array.isArray(data) ? data : [];
      } catch (e) { console.error(e); }
    };
    const loadPeriodos = async () => {
      try {
        const inst = usuario.value?.institute?.id;
        const { data } = await axios.get(`/periods?instituteId=${inst}&exist=true`, tokenHeader());
        periodos.value = Array.isArray(data) ? data : [];
      } catch (e) { console.error(e); }
    };
    const loadCursos = async () => {
      loadingCourses.value = true;
      try {
        const inst = usuario.value?.institute?.id;
        const sedeQ = selectedSedeId.value ? `&sedeId=${selectedSedeId.value}` : '';
        const { data } = await axios.get(`/courses?instituteId=${inst}${sedeQ}`, tokenHeader());
        cursos.value = Array.isArray(data) ? data : [];
      } catch (e) { console.error(e); }
      finally { loadingCourses.value = false; }
    };

    const loadCourseStatuses = async () => {
      courseStatusMap.value = {};
      if (!selectedPeriodId.value) return;
      const list = cursosSede.value;
      const entries = await Promise.all(list.map(async (c) => {
        try {
          const { data } = await axios.get(`/period-reports/status?courseId=${c.id}&periodId=${selectedPeriodId.value}&year=${year.value}`, tokenHeader());
          return [c.id, { missingCount: (data?.missingSubjectSnapshots || []).length, sheets: data?.sheets?.length || 0 }];
        } catch (e) { return [c.id, { missingCount: 0, sheets: 0, error: true }]; }
      }));
      courseStatusMap.value = Object.fromEntries(entries);
    };

    const loadStatus = async () => {
      if (!selectedCourseId.value || !selectedPeriodId.value) return;
      loadingStatus.value = true;
      try {
        const { data } = await axios.get(`/period-reports/status?courseId=${selectedCourseId.value}&periodId=${selectedPeriodId.value}&year=${year.value}`, tokenHeader());
        status.value = data || { sheets: [], missingSubjectSnapshots: [], attendance: { hasLessonSessions: false, students: [] } };
        if (data?.nameOrder) syncNameOrder(data.nameOrder);
        const edits = {};
        const cEdits = {};
        const c2Edits = {};
        for (const sheet of status.value.sheets || []) {
          for (const st of sheet.students || []) {
            const k = cellKey(sheet.id, st.studentId);
            edits[k] = st.reportedAverage;
            cEdits[k] = st.judgmentCode ?? null;
            c2Edits[k] = st.judgmentCode2 ?? null;
          }
        }
        snapshotEdits.value = edits;
        originalEdits.value = { ...edits };
        codeEdits.value = {};
        originalCodeEdits.value = cEdits;
        code2Edits.value = {};
        originalCode2Edits.value = c2Edits;
        activeRow.value = null;
        if (selectedSheetId.value && !(status.value.sheets || []).some((s) => s.id === selectedSheetId.value)) selectedSheetId.value = null;
        if (selectedMissing.value) {
          const created = (status.value.sheets || []).find((s) => s.areaId === selectedMissing.value.areaId);
          if (created) { selectedSheetId.value = created.id; selectedMissing.value = null; }
        }
        if (status.value.deadline) {
          const d = new Date(status.value.deadline);
          const pad = (n) => String(n).padStart(2, '0');
          deadlineDate.value = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
          deadlineTime.value = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
        } else { deadlineDate.value = ''; deadlineTime.value = ''; }
        courseStatusMap.value = { ...courseStatusMap.value, [selectedCourseId.value]: { missingCount: (status.value.missingSubjectSnapshots || []).length, sheets: (status.value.sheets || []).length } };
        await loadSheetPersonalCodes();
        if (selectedSheet.value) await loadCodeBanks();
      } catch (e) { console.error(e); }
      finally { loadingStatus.value = false; }
    };

    const onYearOrSedeChange = async () => {
      selectedCourseId.value = null; selectedSheetId.value = null; selectedMissing.value = null; missingStudents.value = [];
      await loadCursos();
      await loadCourseStatuses();
      syncQuery();
    };
    const seleccionarPeriodo = async (id) => {
      selectedPeriodId.value = id; selectedCourseId.value = null; selectedSheetId.value = null; selectedMissing.value = null; missingStudents.value = [];
      await loadCourseStatuses();
      syncQuery();
    };
    const abrirCurso = async (id) => { selectedCourseId.value = id; selectedSheetId.value = null; selectedMissing.value = null; missingStudents.value = []; await loadStatus(); syncQuery(); };
    const abrirPlanilla = (id) => { selectedSheetId.value = id; selectedMissing.value = null; activeRow.value = null; syncQuery(); };
    const abrirFaltante = async (m) => {
      selectedMissing.value = m; selectedSheetId.value = null; activeRow.value = null; syncQuery();
      const anySheet = courseSheets.value.find((s) => (s.students || []).length);
      if (!anySheet) {
        try {
          const { data } = await axios.get(`/courses/${selectedCourseId.value}/users?year=${year.value}`, tokenHeader());
          missingStudents.value = (Array.isArray(data) ? data : [])
            .filter((u) => u.rol === 'student' && (u.active == 1 || u.active === true || u.active === '1'))
            .map((u) => ({ studentId: u.user?.id || u.userId || u.id, name: u.user?.name || u.name, lastName: u.user?.lastName || u.lastName, studentName: u.user ? formatPersonName(u.user) : formatPersonName(u) }));
        } catch (e) { missingStudents.value = []; }
      } else {
        missingStudents.value = [];
      }
    };
    const volverACursos = () => { selectedCourseId.value = null; selectedSheetId.value = null; selectedMissing.value = null; missingStudents.value = []; syncQuery(); };
    const volverAAsignaturas = () => { selectedSheetId.value = null; selectedMissing.value = null; missingStudents.value = []; syncQuery(); };

    const loadSheetPersonalCodes = async () => {
      if (!selectedSheet.value?.id) { personalCodes.value = Array.from({ length: 20 }, (_, i) => ({ code: i + 1, label: defaultCodeObservations[i + 1] || '' })); return; }
      try {
        const { data } = await axios.get(`/period-reports/sheet/${selectedSheet.value.id}/personal-codes`, tokenHeader());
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
        await axios.patch(`/period-reports/sheet/${selectedSheet.value.id}/personal-codes`, { codes }, tokenHeader());
        personalCodes.value = codes;
        const a = await alertController.create({ header: 'Guardado', message: 'Códigos personalizados guardados para esta planilla.', buttons: ['OK'] });
        await a.present();
      } catch (e) {
        const a = await alertController.create({ header: 'Error', message: e?.response?.data?.message || 'No se pudieron guardar los códigos personalizados', buttons: ['OK'] });
        await a.present();
      } finally { savingPersonalCodes.value = false; }
    };

    const selectedGradeLevelId = computed(() => cursos.value.find((c) => c.id === selectedCourseId.value)?.educationGradeLevel?.id || null);
    const loadCodeBanks = async () => {
      if (!selectedGradeLevelId.value) return;
      loadingBanks.value = true;
      bankMsg.value = '';
      try {
        const inst = usuario.value?.institute?.id;
        const base = `/period-reports/code-banks?instituteId=${inst}&year=${year.value}&educationGradeLevelId=${selectedGradeLevelId.value}`;
        const [areaRes, genRes] = await Promise.all([
          axios.get(`${base}&type=AREA&areaId=${selectedSheet.value?.areaId || ''}`, tokenHeader()),
          axios.get(`${base}&type=GENERAL`, tokenHeader()),
        ]);
        areaBanks.value = Array.isArray(areaRes.data) ? areaRes.data : [];
        generalBanks.value = Array.isArray(genRes.data) ? genRes.data : [];
      } catch (e) {
        console.error(e);
        bankMsg.value = e?.response?.data?.message || 'No se pudieron cargar los bancos de códigos';
      } finally { loadingBanks.value = false; }
    };

    const saveCodeBank = async (bank, type) => {
      const payload = {
        id: bank.id,
        instituteId: usuario.value?.institute?.id,
        year: Number(year.value),
        type,
        areaId: type === 'AREA' ? (selectedSheet.value?.areaId || bank.areaId) : undefined,
        educationGradeLevelId: selectedGradeLevelId.value,
        editableUntil: bank.editableUntil || null,
        codes: normalizeCodeItems(bank.codes, CODE_RANGES[type]?.min || 1, CODE_RANGES[type]?.max || 20),
      };
      try {
        const { data } = await axios.post('/period-reports/code-banks', payload, tokenHeader());
        bank.id = data.id;
        bank.status = data.status;
        bankMsg.value = 'Banco guardado.';
        await loadCodeBanks();
      } catch (e) {
        const msg = e?.response?.data?.message || 'No se pudo guardar el banco';
        if (String(msg).toLowerCase().includes('autorización') || String(msg).toLowerCase().includes('cerrado')) {
          const prompt = await alertController.create({
            header: 'Banco cerrado',
            message: 'Ingresa el código de autorización para editar este banco cerrado.',
            inputs: [{ name: 'authCode', type: 'text', placeholder: 'Código de autorización' }],
            buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Autorizar y guardar', role: 'confirm' }],
          });
          await prompt.present();
          const res = await prompt.onDidDismiss();
          const authCode = res?.data?.values?.authCode;
          if (authCode) {
            try {
              const { data } = await axios.post('/period-reports/code-banks', { ...payload, authCode }, tokenHeader());
              bank.id = data.id; bank.status = data.status; bankMsg.value = 'Banco guardado con autorización.'; await loadCodeBanks();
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
        await axios.post('/period-reports/code-banks/close', { id: bank.id }, tokenHeader());
        bankMsg.value = 'Banco cerrado.';
        await loadCodeBanks();
      } catch (e) {
        bankMsg.value = e?.response?.data?.message || 'No se pudo cerrar el banco';
      }
    };

    const copyCodeBank = async (bank) => {
      try {
        await axios.post('/period-reports/code-banks/copy', { instituteId: usuario.value?.institute?.id, sourceId: bank.id, targetYear: Number(year.value) }, tokenHeader());
        bankMsg.value = 'Banco copiado al año seleccionado.';
        await loadCodeBanks();
      } catch (e) {
        bankMsg.value = e?.response?.data?.message || 'No se pudo copiar el banco';
      }
    };

    const createEmptyBank = (type) => {
      const r = CODE_RANGES[type] || CODE_RANGES.PERSONAL;
      return { id: null, type, status: 'OPEN', codes: normalizeCodeItems([], r.min, r.max) };
    };

    watch(activeSheetTab, async (tab) => {
      if ((tab === 'area' || tab === 'generales') && selectedSheet.value) await loadCodeBanks();
    });

    const guardarSnapshot = async () => {
      const entries = dirtySheetEntries.value;
      if (!entries.length) return;
      savingSnapshot.value = true;
      try {
        for (const entry of entries) {
          const raw = entry.value;
          const value = raw === '' || raw == null ? null : Number(raw);
          if (value != null && !Number.isFinite(value)) continue;
          const payload = { reportedAverage: value };
          if (entry.judgmentCode !== undefined) payload.judgmentCode = entry.judgmentCode;
          if (entry.judgmentCode2 !== undefined) payload.judgmentCode2 = entry.judgmentCode2;
          await axios.patch(`/period-reports/sheet/${entry.sheetId}/student/${entry.studentId}`, payload, tokenHeader());
        }
        await loadStatus();
      } catch (e) {
        const a = await alertController.create({ header: 'Error', message: e?.response?.data?.message || 'No se pudo guardar la planilla', buttons: ['OK'] });
        await a.present();
      } finally { savingSnapshot.value = false; }
    };

    const guardarDeadline = async () => {
      if (!deadlineDate.value || !deadlineTime.value || !selectedPeriodId.value) return;
      savingDeadline.value = true;
      try {
        await axios.post('/period-reports/deadlines', {
          instituteId: usuario.value?.institute?.id,
          periodId: selectedPeriodId.value,
          year: Number(year.value),
          deadlineAt: new Date(`${deadlineDate.value}T${deadlineTime.value}:00`).toISOString(),
        }, tokenHeader());
        await loadStatus();
      } catch (e) {
        const a = await alertController.create({ header: 'Error', message: e?.response?.data?.message || 'No se pudo guardar la fecha límite', buttons: ['OK'] });
        await a.present();
      } finally { savingDeadline.value = false; }
    };

    const generarPlanillasFaltantes = async () => {
      if (!selectedCourseId.value || !selectedPeriodId.value) return;
      const missingAreaId = selectedMissing.value?.areaId;
      generatingPlanillas.value = true;
      try {
        await axios.post('/period-reports/generate', {
          courseId: selectedCourseId.value, periodId: selectedPeriodId.value, year: Number(year.value), allowMissingSnapshots: true,
        }, tokenHeader());
        await loadStatus();
        if (missingAreaId) {
          const created = (status.value.sheets || []).find((s) => s.areaId === missingAreaId);
          if (created) { selectedSheetId.value = created.id; selectedMissing.value = null; syncQuery(); }
        } else if (selectedMissing.value) {
          selectedMissing.value = null;
        }
      } catch (e) {
        const data = e?.response?.data;
        const a = await alertController.create({ header: 'Error', message: data?.message || 'No se pudieron generar las planillas faltantes', buttons: ['OK'] });
        await a.present();
      } finally { generatingPlanillas.value = false; }
    };

    const onLevelChange = async () => {
      selectedCourseId.value = null; selectedSheetId.value = null; selectedMissing.value = null; missingStudents.value = [];
      syncQuery();
    };

    const syncQuery = () => {
      const query = {
        ...route.query,
        year: String(year.value || ''),
        sedeId: selectedSedeId.value ? String(selectedSedeId.value) : undefined,
        levelId: selectedLevelId.value ? String(selectedLevelId.value) : undefined,
        periodId: selectedPeriodId.value ? String(selectedPeriodId.value) : undefined,
        courseId: selectedCourseId.value ? String(selectedCourseId.value) : undefined,
        sheetId: selectedSheetId.value ? String(selectedSheetId.value) : undefined,
      };
      Object.keys(query).forEach((k) => { if (query[k] === undefined || query[k] === '' || query[k] === 'null') delete query[k]; });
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
      status.value = { sheets: [], missingSubjectSnapshots: [], attendance: { hasLessonSessions: false, students: [] } };
      courseStatusMap.value = {};
      await loadCursos();
      syncQuery();
    };

    onMounted(async () => {
      if (!adminOprofesor()) return;
      const q = route.query;
      if (q.year) year.value = Number(q.year);
      await loadSedes();
      await loadNiveles();
      await loadPeriodos();
      if (q.sedeId) selectedSedeId.value = Number(q.sedeId);
      if (q.levelId) selectedLevelId.value = Number(q.levelId);
      await loadCursos();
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
      year, sedes, selectedSedeId, niveles, selectedLevelId, periodos, selectedPeriodId, cursosSede, loadingCourses,
      selectedCourseId, selectedCourseName, selectedGradeName, selectedSedeName, selectedPeriodName,
      status, loadingStatus, selectedSheetId, selectedMissing, activeRow, savingSnapshot, savingDeadline, deadlineDate, deadlineTime, generatingPlanillas, activeSheetTab, personalCodes,
      savingPersonalCodes, areaBanks, generalBanks, loadingBanks, bankMsg, guardarPersonalCodes, loadCodeBanks, saveCodeBank, closeCodeBank, copyCodeBank, createEmptyBank, selectedGradeLevelId,
      canManage, courseSheets, missingSheets, selectedSheet, selectedSheetRows, dirtySheetEntries, selectedPeriodIndex,
      courseAlert, onYearOrSedeChange, onLevelChange, seleccionarPeriodo, abrirCurso, abrirPlanilla, abrirFaltante, volverACursos, volverAAsignaturas, limpiarFiltros,
      getCellValue, setCellValue, isDirty, formatGrade, formatDateTime, isBankDeadlinePassed, toDateTimeLocal, onBankEditableUntil, getNivLabel, getRowCode, setRowCode, getRowCode2, setRowCode2, getObservation, getObservationPair, getDefaultCode, getFallas, sheetStatusLabel, sheetStatusClass,
      guardarSnapshot, guardarDeadline, generarPlanillasFaltantes, formatPersonName,
      calendarOutline, documentTextOutline,
    };
  },
};
</script>

<style scoped>
.qz-informes-page, .qz-content { --background: var(--qz-color-bg); }
.qz-toolbar { --background: var(--qz-color-card-bg); }
.qz-title { font-weight: 700; color: var(--qz-color-text-main); }
.qz-wrap { padding: 16px; display: grid; gap: 16px; max-width: 1200px; margin: 0 auto; }
.qz-card { background: var(--qz-color-card-bg); border-radius: 16px; padding: 16px; border: 1px solid var(--qz-color-border); }
.qz-card-title { margin: 0 0 12px; font-size: 1rem; font-weight: 700; color: var(--qz-color-text-main); }
.qz-grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.qz-field { --background: var(--qz-color-bg); --color: var(--qz-color-text-main); border-radius: 12px; }
.qz-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
.qz-btn { --border-radius: 10px; }
.qz-note { margin: 10px 0 0; color: var(--qz-color-text-muted); font-size: .9rem; }
.qz-label { font-size: .78rem; font-weight: 700; color: var(--qz-color-text-muted); margin-bottom: 8px; }
.qz-period-block { margin-top: 12px; }
.qz-period-chips { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 2px; -webkit-overflow-scrolling: touch; }
.qz-chip { border: 1px solid var(--qz-color-border); background: var(--qz-color-bg); color: var(--qz-color-text-main); border-radius: 999px; padding: 8px 14px; font: inherit; font-size: .88rem; white-space: nowrap; cursor: pointer; }
.qz-chip.is-active { background: var(--ion-color-primary, #6A5AE0); color: #fff; border-color: var(--ion-color-primary, #6A5AE0); }
.qz-filters-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.qz-filters-title-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.qz-clear-btn { --color: var(--qz-color-text-muted); margin: 0; font-size: .78rem; }
.qz-deadline-capsule { display: inline-flex; align-items: center; gap: 8px; padding: 4px 8px 4px 12px; border: 1px solid var(--qz-color-border); border-radius: 999px; background: var(--qz-color-bg); max-width: 100%; flex-wrap: wrap; }
.qz-deadline-label { font-size: .72rem; font-weight: 700; color: var(--qz-color-text-muted); white-space: nowrap; }
.qz-deadline-picker { width: 150px; }
.qz-deadline-picker--time { width: 120px; }
.qz-deadline-picker :deep(.qz-date-picker-container), .qz-deadline-picker :deep(.qz-time-picker-container) { gap: 0; }
.qz-deadline-picker :deep(.qz-date-display-box), .qz-deadline-picker :deep(.qz-time-picker-display) { height: 32px; min-height: 32px; border-radius: 8px; padding: 0 8px; font-size: .78rem; border-color: transparent; background: transparent; box-shadow: none; }
.qz-deadline-picker :deep(.qz-date-box-text), .qz-deadline-picker :deep(.qz-time-picker-text) { font-size: .78rem; }
.qz-deadline-save { --padding-start: 8px; --padding-end: 8px; margin: 0; height: 28px; font-size: .72rem; }
.qz-flat-hint { background: var(--qz-color-bg); border-style: dashed; }
.qz-flat-hint-inner { display: flex; align-items: center; gap: 12px; color: var(--qz-color-text-muted); }
.qz-flat-hint-icon { font-size: 28px; color: var(--ion-color-primary, #6A5AE0); }
.qz-flat-hint-title { font-weight: 700; color: var(--qz-color-text-main); }
.qz-nav-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 14px; margin-top: 12px; }
.qz-nav-tile { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 18px 12px; min-height: 128px; border-radius: 14px; border: 1px solid var(--qz-color-border); background: var(--qz-color-bg); color: var(--qz-color-text-main); cursor: pointer; font: inherit; transition: transform .12s ease, border-color .12s ease, background .12s ease; }
.qz-nav-tile:hover { transform: translateY(-1px); border-color: rgba(106,90,224,.35); }
.qz-nav-tile.is-missing { border-color: rgba(239,68,68,.35); }
.qz-nav-icon { width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: rgba(106,90,224,.10); color: var(--ion-color-primary, #6A5AE0); font-size: 24px; }
.qz-nav-name { font-size: .86rem; font-weight: 600; text-align: center; line-height: 1.3; word-break: break-word; }
.qz-nav-sub { font-size: .72rem; color: var(--qz-color-text-muted); }
.qz-nav-teacher { font-size: .7rem; color: var(--qz-color-text-muted); text-align: center; line-height: 1.2; }
.qz-alert-dot { position: absolute; top: 10px; right: 10px; width: 10px; height: 10px; border-radius: 50%; background: #ef4444; box-shadow: 0 0 0 3px rgba(239,68,68,.15); }
.qz-card-head { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; flex-wrap: wrap; margin-bottom: 12px; }
.qz-card-head .qz-card-title { margin-bottom: 2px; }
.qz-card-head .qz-actions { margin-top: 0; }
.qz-back-row { margin-bottom: 4px; }
.qz-back-link { --color: var(--qz-color-text-muted); --padding-start: 0; margin: 0; font-size: .82rem; }
.qz-sheet-summary { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
.qz-summary-pill { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 999px; background: var(--qz-color-bg); border: 1px solid var(--qz-color-border); font-size: .74rem; color: var(--qz-color-text-muted); }
.qz-summary-pill strong { color: var(--qz-color-text-main); }
.qz-status-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 999px; font-size: .72rem; font-weight: 700; background: var(--qz-color-bg); border: 1px solid var(--qz-color-border); color: var(--qz-color-text-muted); }
.qz-status-badge.is-submitted, .qz-status-badge.is-locked { color: #16a34a; border-color: rgba(34,197,94,.35); background: rgba(34,197,94,.08); }
.qz-status-badge.is-reopened { color: #d97706; border-color: rgba(245,158,11,.35); background: rgba(245,158,11,.08); }
.qz-status-badge.is-missing-badge { color: #dc2626; border-color: rgba(239,68,68,.35); background: rgba(239,68,68,.08); }
.qz-empty-sheet-note { margin-top: 12px; padding: 12px; border-radius: 10px; background: rgba(245,158,11,.08); color: var(--qz-color-text-main); font-size: .88rem; }
.qz-empty-cell { text-align: center !important; color: var(--qz-color-text-muted); padding: 20px 12px !important; }
.qz-sheet-tabs { display: flex; gap: 8px; margin: 12px 0 0; border-bottom: 1px solid var(--qz-color-border); }
.qz-sheet-tab { border: 0; background: transparent; color: var(--qz-color-text-muted); padding: 10px 4px; font: inherit; font-size: .86rem; font-weight: 600; border-bottom: 2px solid transparent; cursor: pointer; margin-bottom: -1px; }
.qz-sheet-tab.is-active { color: var(--ion-color-primary, #6A5AE0); border-bottom-color: var(--ion-color-primary, #6A5AE0); }
.qz-missing-box { margin-top: 12px; padding: 12px; border-radius: 12px; border: 1px solid var(--qz-color-gold, #d97706); background: var(--qz-color-gold-bg, rgba(245,158,11,.08)); }
.qz-missing-title { font-weight: 700; color: var(--qz-color-text-main); margin-bottom: 4px; }
.qz-missing-text { margin: 0 0 8px; font-size: .9rem; color: var(--qz-color-text-muted); }
.qz-sheet-grid-wrap { overflow: auto; border: 1px solid var(--qz-color-border); border-radius: 12px; margin-top: 12px; max-height: 65vh; scrollbar-width: thin; scrollbar-color: var(--qz-color-text-muted) transparent; }
.qz-sheet-grid { width: 100%; border-collapse: separate; border-spacing: 0; font-size: .86rem; color: var(--qz-color-text-main); }
.qz-sheet-grid th, .qz-sheet-grid td { border-bottom: 1px solid var(--qz-color-border); border-right: 1px solid var(--qz-color-border); padding: 8px 10px; vertical-align: middle; }
.qz-sheet-grid th:last-child, .qz-sheet-grid td:last-child { border-right: 0; }
.qz-sheet-grid thead th { position: sticky; top: 0; z-index: 2; background: var(--qz-color-bg); font-weight: 700; font-size: .76rem; color: var(--qz-color-text-muted); text-transform: uppercase; letter-spacing: .03em; text-align: center; white-space: nowrap; }
.qz-sheet-grid tbody tr:last-child td { border-bottom: 0; }
.qz-sheet-grid tbody tr:hover { background: color-mix(in srgb, var(--qz-color-bg) 65%, transparent); }
.qz-sheet-grid tbody tr.is-row-active { background: rgba(106, 90, 224, 0.06); }
.qz-sheet-grid tbody tr.is-dirty .qz-gcell-edit { background: rgba(245,158,11,.06); }
.qz-gcol-num { width: 52px; min-width: 52px; text-align: center; color: var(--qz-color-text-muted); font-variant-numeric: tabular-nums; }
.qz-gcol-name { min-width: 260px; text-align: left !important; font-weight: 500; white-space: nowrap; }
.qz-sheet-grid thead .qz-gcol-name { text-align: left !important; }
.qz-gcol-p { width: 64px; min-width: 64px; text-align: center; font-variant-numeric: tabular-nums; }
.qz-gcol-sm { width: 72px; min-width: 72px; text-align: center; font-variant-numeric: tabular-nums; }
.qz-gcol-niv { min-width: 72px; }
.qz-gcol-obs { min-width: 220px; text-align: left !important; font-size: .8rem; color: var(--qz-color-text-muted); white-space: normal; }
.qz-sheet-grid thead .qz-gcol-obs { text-align: left !important; }
.qz-gcell-current { background: rgba(106,90,224,.04); }
.qz-gcell-readonly { color: var(--qz-color-text-muted); }
.qz-gcell-def { font-weight: 700; background: color-mix(in srgb, var(--qz-color-bg) 55%, transparent); }
.qz-gcell-edit { padding: 0 !important; }
.qz-grid-input { width: 100%; height: 100%; min-height: 38px; border: 0; outline: none; background: transparent; color: var(--qz-color-text-main); font: inherit; text-align: center; padding: 8px 6px; font-variant-numeric: tabular-nums; }
.qz-grid-input-left { text-align: left; padding: 8px 10px; font-variant-numeric: normal; }
.qz-grid-input:focus { background: rgba(106, 90, 224, 0.10); box-shadow: inset 0 0 0 2px var(--ion-color-primary, #6A5AE0); }
.qz-code-bank { margin-top: 12px; }
.qz-code-bank .qz-note { margin-bottom: 12px; }
.qz-bank-card { border: 1px solid var(--qz-color-border); border-radius: 12px; padding: 12px; margin-bottom: 12px; background: var(--qz-color-bg); }
.qz-bank-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; color: var(--qz-color-text-main); }
.qz-bank-date { border: 1px solid var(--qz-color-border); background: var(--qz-color-card-bg); color: var(--qz-color-text-main); border-radius: 8px; padding: 4px 6px; font: inherit; font-size: .75rem; }
.qz-ret-check { width: 16px; height: 16px; accent-color: var(--ion-color-primary, #6A5AE0); }
@media (max-width: 700px) { .qz-gcol-name { min-width: 180px; } .qz-gcol-p, .qz-gcol-sm { width: 56px; min-width: 56px; } .qz-nav-grid { grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); } }
@media (max-width: 420px) { .qz-wrap { padding: 12px; } .qz-deadline-capsule { width: 100%; border-radius: 14px; justify-content: flex-start; } .qz-deadline-picker { width: 140px; flex: 1; } .qz-deadline-picker--time { width: 110px; } }
</style>

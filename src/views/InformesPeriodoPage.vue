<template>
  <ion-page class="qz-informes-page">
    <ion-header class="ion-no-border">
      <ion-toolbar class="qz-toolbar">
        <ion-buttons slot="start">
          <ion-back-button default-href="/admin/panel" class="qz-back-btn" />
        </ion-buttons>
        <ion-title class="qz-title">Informes por periodo</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="qz-content">
      <div class="qz-wrap">
        <section class="qz-mode-grid" aria-label="Tipo de informe">
          <button
            type="button"
            class="qz-mode-card"
            :class="{ 'is-active': mode === 'period' }"
            @click="cambiarModo('period')"
          >
            <span class="qz-mode-kicker">Boletines</span>
            <span class="qz-mode-title">Informe por periodos</span>
            <span class="qz-mode-desc">Boletín por estudiante, descarga masiva y tabla de promedios del periodo.</span>
          </button>
          <button
            type="button"
            class="qz-mode-card"
            :class="{ 'is-active': mode === 'annual' }"
            @click="cambiarModo('annual')"
          >
            <span class="qz-mode-kicker">Consolidado</span>
            <span class="qz-mode-title">Informe anual</span>
            <span class="qz-mode-desc">Promedios finales, puestos y reporte institucional del año completo.</span>
          </button>
        </section>

        <section class="qz-card">
          <h2 class="qz-card-title">Filtros</h2>
          <div class="qz-grid">
            <ion-item lines="none" class="qz-field">
              <ion-label position="stacked">Año</ion-label>
              <ion-input v-model="year" type="number" @ionBlur="recargarVista" />
            </ion-item>
            <ion-item lines="none" class="qz-field">
              <ion-label position="stacked">Grado</ion-label>
              <ion-select v-model="selectedGradeLevelId" interface="popover" @ionChange="onGradeLevelChange">
                <ion-select-option :value="null">Todos los grados</ion-select-option>
                <ion-select-option v-for="g in gradeLevels" :key="g.id" :value="g.id">
                  {{ g.name }}<template v-if="g.educationLevelName"> · {{ g.educationLevelName }}</template>
                </ion-select-option>
              </ion-select>
            </ion-item>
            <ion-item lines="none" class="qz-field">
              <ion-label position="stacked">Curso</ion-label>
              <ion-select v-model="selectedCourseId" interface="popover" @ionChange="onCourseChange">
                <ion-select-option :value="null">Seleccione el curso</ion-select-option>
                <ion-select-option :value="TODOS_LOS_CURSOS">Todos los cursos</ion-select-option>
                <ion-select-option v-for="c in cursosFiltrados" :key="c.id" :value="c.id">{{ c.name }}</ion-select-option>
              </ion-select>
            </ion-item>
          </div>

          <div v-if="mode === 'period'" class="qz-period-block">
            <div class="qz-label">Periodo</div>
            <div class="qz-period-chips" role="radiogroup" aria-label="Periodo">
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
          <p v-else class="qz-note">El informe anual consolida automáticamente los 4 periodos del año seleccionado.</p>
        </section>

        <!-- MODO PERIODO -->
        <template v-if="mode === 'period'">
          <section class="qz-card">
            <div class="qz-card-head">
              <div>
                <h2 class="qz-card-title">Informe por periodo</h2>
                <p class="qz-note" v-if="periodSummary?.period">Periodo {{ periodSummary.period.name }} · {{ year }}</p>
              </div>
              <div class="qz-actions">
                <ion-button class="qz-btn" fill="outline" @click="descargarTablaPromediosPeriodo" :disabled="!periodStudents.length">
                  Tabla de promedios
                </ion-button>
                <ion-button
                  class="qz-btn"
                  fill="outline"
                  @click="descargarTodosBoletines"
                  :disabled="loading || !esCursoEspecifico || !esPeriodoEspecifico || !sortedReports.length"
                >
                  Descargar todos los boletines
                </ion-button>
                <ion-button
                  v-if="canManage"
                  class="qz-btn"
                  @click="generarOficiales(false)"
                  :disabled="loading || !esCursoEspecifico || !esPeriodoEspecifico"
                >
                  Generar informes oficiales
                </ion-button>
              </div>
            </div>

            <div v-if="mostrarBannerRank(periodSummary)" class="qz-missing-box">
              <div class="qz-missing-title">Puestos por grado/institución no disponibles</div>
              <p class="qz-missing-text">
                {{ periodSummary.rankAvailability?.reason || 'Faltan planillas en otros cursos.' }}
                Los puestos por curso sí se muestran; los puestos por grado o institución quedan en “—” cuando faltan planillas en los cursos de ese alcance.
              </p>
            </div>

            <div v-if="canManage && status.missingSubjectSnapshots && status.missingSubjectSnapshots.length" class="qz-missing-box">
              <div class="qz-missing-title">Faltan planillas de asignaturas</div>
              <p class="qz-missing-text">Puedes generar el informe con las notas actuales del sistema, pero el puesto institucional puede quedar incompleto.</p>
              <ul class="qz-missing-list">
                <li v-for="m in status.missingSubjectSnapshots" :key="m.areaId + '-' + m.teacherId">
                  <strong>{{ m.areaName || ('Área ' + m.areaId) }}</strong> — a cargo de {{ m.teacherName || ('Docente ' + m.teacherId) }}
                </li>
              </ul>
            </div>

            <p v-if="status.deadline" class="qz-note">Fecha límite: {{ formatDate(status.deadline) }} <span v-if="status.deadlinePassed" class="qz-warn">(vencida)</span></p>

            <div v-if="loadingPeriodSummary || loading" class="qz-note">Cargando...</div>
            <div v-else-if="!esPeriodoEspecifico" class="qz-note">Selecciona un periodo para ver el consolidado.</div>
            <div v-else-if="!periodStudents.length" class="qz-note">No hay estudiantes para este filtro.</div>
            <div v-else class="qz-table-scroll">
              <table class="qz-annual-table">
                <thead>
                  <tr>
                    <th>Estudiante</th>
                    <th>Curso</th>
                    <th>Promedio</th>
                    <th>Puesto curso</th>
                    <th>Puesto grado</th>
                    <th>Puesto inst.</th>
                    <th>Inasist.</th>
                    <th>Aviso</th>
                    <th>Boletín</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="s in periodStudents" :key="s.studentId + '-' + s.cursoId">
                    <td>{{ formatPersonName(s) || s.nombre }}</td>
                    <td>{{ s.curso }}</td>
                    <td>{{ s.promedio == null ? '—' : Number(s.promedio).toFixed(2) }}</td>
                    <td>{{ s.puestoCurso ?? '—' }}</td>
                    <td :title="puestoGradoDisponible(s) ? '' : 'Requiere planillas de todos los cursos del mismo grado'">
                      {{ s.puestoGrado ?? '—' }}
                    </td>
                    <td :title="!periodSummary?.rankAvailability?.institution ? 'Requiere planillas de todos los cursos del periodo' : ''">
                      {{ s.puestoInstitucion ?? '—' }}
                    </td>
                    <td>{{ s.inasistencias?.total ?? '—' }}</td>
                    <td>{{ s.aviso || '—' }}</td>
                    <td>
                      <ion-button
                        size="small"
                        fill="clear"
                        @click="descargarBoletinPeriodo(s)"
                        :disabled="!reporteOficialDe(s)"
                      >
                        {{ reporteOficialDe(s) ? 'PDF' : 'Sin generar' }}
                      </ion-button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section v-if="canManage" class="qz-card">
            <h2 class="qz-card-title">Planillas</h2>
            <p class="qz-note">La corrección y edición de planillas se administra en una vista dedicada.</p>
            <div class="qz-actions">
              <ion-button class="qz-btn" fill="outline" router-link="/admin/planillas">Ir a Planillas</ion-button>
            </div>
          </section>

          <section class="qz-card" v-if="canManage && esCursoEspecifico && esPeriodoEspecifico">
            <h2 class="qz-card-title">Administración del periodo</h2>
            <div class="qz-grid">
              <ion-item lines="none" class="qz-field">
                <ion-label position="stacked">Fecha y hora límite</ion-label>
                <ion-input v-model="deadlineInput" type="datetime-local" />
              </ion-item>
            </div>
            <div class="qz-actions">
              <ion-button class="qz-btn" fill="outline" @click="guardarDeadline" :disabled="savingDeadline">Guardar fecha límite</ion-button>
              <ion-button
                v-if="status.pendingOfficialGeneration"
                class="qz-btn"
                fill="outline"
                @click="finalizarPeriodo"
                :disabled="loading"
              >
                Finalizar periodo vencido
              </ion-button>
            </div>
          </section>
        </template>

        <!-- MODO ANUAL -->
        <template v-else>
          <section class="qz-card">
            <div class="qz-card-head">
              <div>
                <h2 class="qz-card-title">Informe anual</h2>
                <p class="qz-note">Consolida los 4 periodos del año seleccionado. El periodo no aplica.</p>
              </div>
              <div class="qz-actions">
                <ion-button class="qz-btn" fill="outline" @click="abrirReporteAnual" :disabled="loadingAnnual || selectedCourseId === null">
                  {{ loadingAnnual ? 'Cargando...' : 'Cargar reporte' }}
                </ion-button>
                <ion-button class="qz-btn" fill="outline" @click="descargarAnualExcel" :disabled="!filteredAnnualStudents.length">Excel</ion-button>
                <ion-button class="qz-btn" @click="descargarAnualPdf" :disabled="!filteredAnnualStudents.length">PDF</ion-button>
              </div>
            </div>

            <p v-if="selectedCourseId === null" class="qz-note">Selecciona un curso o “Todos los cursos” para cargar el reporte anual.</p>

            <div v-if="annualReport" class="qz-note">
              {{ annualReport?.institute?.name }} · {{ annualReport?.totals?.students || 0 }} estudiantes ·
              {{ annualReport?.totals?.incomplete || 0 }} con notas incompletas ·
              {{ annualReport?.totals?.retired || 0 }} retirados excluidos
            </div>

            <div v-if="mostrarBannerRank(annualReport)" class="qz-missing-box">
              <div class="qz-missing-title">Puestos por grado/institución no disponibles</div>
              <p class="qz-missing-text">
                Faltan planillas en otros cursos. Los puestos por curso sí se muestran; los puestos por grado o institución quedan en “—” cuando faltan planillas en los cursos de ese alcance.
              </p>
            </div>

            <div v-if="annualReport?.missingGrades?.length" class="qz-missing-box">
              <div class="qz-missing-title">Notas faltantes en las planillas</div>
              <p class="qz-missing-text">Corrige la nota en la planilla del periodo correspondiente antes de generar el reporte definitivo.</p>
            </div>

            <div v-if="filteredAnnualStudents.length" class="qz-table-scroll">
              <table class="qz-annual-table">
                <thead>
                  <tr>
                    <th>Estudiante</th>
                    <th>Curso</th>
                    <th>Promedio</th>
                    <th>Puesto curso</th>
                    <th>Puesto grado</th>
                    <th>Puesto inst.</th>
                    <th>Inasist.</th>
                    <th>Aviso</th>
                    <th v-if="canManage">Estado matrícula</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="s in filteredAnnualStudents" :key="s.studentId + '-' + s.cursoId">
                    <td>{{ formatPersonName(s) || s.nombre }}</td>
                    <td>{{ s.curso }}</td>
                    <td>{{ s.promedio == null ? '—' : Number(s.promedio).toFixed(2) }}</td>
                    <td>{{ s.puestoCurso ?? '—' }}</td>
                    <td :title="puestoGradoDisponible(s) ? '' : 'Requiere planillas de todos los cursos del mismo grado'">
                      {{ s.puestoGrado ?? '—' }}
                    </td>
                    <td :title="!annualReport?.rankAvailability?.institution ? 'Requiere planillas de todos los cursos de la institución' : ''">
                      {{ s.puestoInstitucion ?? '—' }}
                    </td>
                    <td>{{ s.inasistencias?.total ?? '—' }}</td>
                    <td>{{ s.aviso || '—' }}</td>
                    <td v-if="canManage">
                      <ion-select
                        :value="s.enrollmentStatus"
                        interface="popover"
                        class="qz-status-select"
                        @ionChange="cambiarEstadoMatricula(s, $event)"
                      >
                        <ion-select-option value="MATRICULADO">Matriculado</ion-select-option>
                        <ion-select-option value="RETIRADO">Retirado</ion-select-option>
                        <ion-select-option value="DESERTOR">Desertor</ion-select-option>
                        <ion-select-option value="EGRESADO">Egresado</ion-select-option>
                      </ion-select>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </template>
      </div>

      <ion-modal :is-open="showMissingModal" class="qz-modal" @ionModalDidDismiss="showMissingModal = false">
        <div class="qz-modal-content">
          <h2 class="qz-card-title">Faltan planillas de asignaturas</h2>
          <p class="qz-missing-text">Las siguientes asignaturas no tienen planilla. Puedes generar el informe con las notas actuales del sistema.</p>
          <ul class="qz-missing-list">
            <li v-for="m in missingSnapshots" :key="m.areaId + '-' + m.teacherId">
              <strong>{{ m.areaName || 'Asignatura' }}</strong> — a cargo de {{ m.teacherName || 'Docente' }}
            </li>
          </ul>
          <div class="qz-actions">
            <ion-button fill="outline" @click="showMissingModal = false">Cancelar</ion-button>
            <ion-button @click="confirmarGeneracionConFaltantes">Generar de todos modos</ion-button>
          </div>
        </div>
      </ion-modal>

      <ion-modal :is-open="showAnnualModal" class="qz-modal qz-modal--annual" @ionModalDidDismiss="showAnnualModal = false">
        <div class="qz-modal-content qz-annual-content">
          <h2 class="qz-card-title">Reporte anual {{ annualReport?.year }}</h2>
          <p class="qz-note">
            {{ annualReport?.institute?.name }} · {{ annualReport?.totals?.students || 0 }} estudiantes ·
            {{ annualReport?.totals?.incomplete || 0 }} con notas incompletas ·
            {{ annualReport?.totals?.dropouts || 0 }} desertores ·
            {{ annualReport?.totals?.graduated || 0 }} egresados ·
            {{ annualReport?.totals?.retired || 0 }} retirados excluidos
          </p>

          <ion-item lines="none" class="qz-field">
            <ion-label position="stacked">Filtrar curso en el reporte</ion-label>
            <ion-select v-model="annualCourseId" interface="popover">
              <ion-select-option :value="0">Todos los cursos</ion-select-option>
              <ion-select-option v-for="c in annualReport?.courses || []" :key="c.id" :value="c.id">{{ c.name }}</ion-select-option>
            </ion-select>
          </ion-item>

          <div v-if="annualReport?.missingGrades?.length" class="qz-missing-box">
            <div class="qz-missing-title">Notas faltantes en las planillas</div>
            <p class="qz-missing-text">Corrige la nota en la planilla desde la vista Planillas por periodo y vuelve a abrir el reporte.</p>
            <ul class="qz-missing-list">
              <li v-for="(m, i) in annualReport.missingGrades" :key="i">
                {{ formatPersonName(m) || m.studentName }} · {{ m.courseName }} · {{ m.areaName }} · {{ m.periodName }}
              </li>
            </ul>
          </div>

          <div class="qz-table-scroll">
            <table class="qz-annual-table">
              <thead>
                <tr>
                  <th>N°</th><th>Estudiante</th><th>Curso</th><th>Promedio</th>
                  <th>Puesto curso</th><th>Puesto grado</th><th>Puesto inst.</th><th>Fallas / Tarde</th><th>Aviso</th><th>Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(s, i) in filteredAnnualStudents" :key="s.studentId">
                  <td>{{ i + 1 }}</td>
                  <td>{{ formatPersonName(s) }}</td>
                  <td>{{ s.curso }}</td>
                  <td>{{ s.promedio == null ? '—' : Number(s.promedio).toFixed(2) }}</td>
                  <td>{{ s.puestoCurso ? s.puestoCurso + '°' : '—' }}</td>
                  <td>{{ s.puestoGrado ? s.puestoGrado + '°' : '—' }}</td>
                  <td>{{ s.puestoInstitucion ? s.puestoInstitucion + '°' : '—' }}</td>
                  <td>{{ s.inasistencias?.total ?? '—' }} / {{ s.inasistencias?.llegadasTarde ?? '—' }}</td>
                  <td>{{ s.aviso || '—' }}</td>
                  <td>
                    <ion-select
                      class="qz-status-select"
                      :value="s.enrollmentStatus"
                      interface="popover"
                      @ionChange="cambiarEstadoMatricula(s, $event)"
                    >
                      <ion-select-option value="MATRICULADO">Matriculado</ion-select-option>
                      <ion-select-option value="DESERTOR">Desertor</ion-select-option>
                      <ion-select-option value="EGRESADO">Egresado</ion-select-option>
                      <ion-select-option value="RETIRADO">Retirado</ion-select-option>
                    </ion-select>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="qz-actions">
            <ion-button fill="outline" @click="showAnnualModal = false">Cerrar</ion-button>
            <ion-button fill="outline" @click="descargarAnualExcel" :disabled="!filteredAnnualStudents.length">Descargar Excel</ion-button>
            <ion-button @click="descargarAnualPdf" :disabled="!filteredAnnualStudents.length">Descargar PDF</ion-button>
          </div>
        </div>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { alertController, IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonItem, IonLabel, IonSelect, IonSelectOption, IonInput, IonButton, IonModal } from '@ionic/vue';
import {
  adminOprofesor, adminOdirectivo, tokenHeader, usuarioGet, selectedYear,
} from '../globalService';
import { resolveDocumentBranding } from '../utils/documentBranding';
import { formatPersonName, syncNameOrder } from '../utils/nameFormat';
import { descargarPdfReporteAnual } from '../components/reports/ReporteAnualPdf';
import { descargarReporteAnualExcel } from '../components/reports/reporteAnualExcel';

const TODOS_LOS_CURSOS = -1;
const TODO_EL_ANO = 0;

export default {
  name: 'InformesPeriodoPage',
  components: { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonItem, IonLabel, IonSelect, IonSelectOption, IonInput, IonButton, IonModal },
  setup() {
    const usuario = ref(usuarioGet() || {});
    const cursos = ref([]);
    const periodos = ref([]);
    const mode = ref('period'); // 'period' | 'annual'
    const selectedGradeLevelId = ref(null); // null = todos
    const selectedCourseId = ref(null);
    const selectedPeriodId = ref(null);
    const year = ref(selectedYear());
    const status = ref({ reports: [] });
    const loading = ref(false);
    const savingDeadline = ref(false);
    const deadlineInput = ref('');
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

    const canManage = computed(() => adminOdirectivo());
    const esCursoEspecifico = computed(() => Number(selectedCourseId.value) > 0);
    const esPeriodoEspecifico = computed(() => Number(selectedPeriodId.value) > 0);

    const gradeLevels = computed(() => {
      const seen = new Map();
      for (const c of cursos.value) {
        const gl = c.educationGradeLevel;
        if (gl?.id && !seen.has(gl.id)) {
          seen.set(gl.id, {
            id: gl.id,
            name: gl.name,
            order: gl.order ?? 0,
            educationLevelName: gl.educationLevel?.name || '',
          });
        }
      }
      return [...seen.values()].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'es'));
    });

    const cursosFiltrados = computed(() => {
      if (!selectedGradeLevelId.value) return cursos.value;
      return cursos.value.filter((c) => c.educationGradeLevel?.id === selectedGradeLevelId.value);
    });

    const nombreBaseAnual = computed(() => {
      const anio = Number(year.value) || 'year';
      if (!esCursoEspecifico.value) return `Reporte_Anual_${anio}`;
      const curso = cursos.value.find((c) => c.id === selectedCourseId.value);
      const slug = String(curso?.name || `curso${selectedCourseId.value}`)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9-]+/g, '_')
        .replace(/^_|_$/g, '');
      return `Reporte_Anual_${slug}_${anio}`;
    });

    const nombreBasePeriodo = computed(() => {
      const anio = Number(year.value) || 'year';
      const periodo = periodos.value.find((p) => p.id === selectedPeriodId.value);
      const p = String(periodo?.name || 'Periodo').replace(/[^a-zA-Z0-9-]+/g, '_');
      if (!esCursoEspecifico.value) return `Reporte_${p}_${anio}`;
      const curso = cursos.value.find((c) => c.id === selectedCourseId.value);
      const slug = String(curso?.name || `curso${selectedCourseId.value}`)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9-]+/g, '_')
        .replace(/^_|_$/g, '');
      return `Reporte_${slug}_${p}_${anio}`;
    });

    const filteredAnnualStudents = computed(() => {
      const todos = annualReport.value?.students || [];
      return annualCourseId.value
        ? todos.filter((s) => s.cursoId === annualCourseId.value)
        : todos;
    });

    const periodStudents = computed(() => periodSummary.value?.students || []);
    const compararNombres = (a, b) =>
      (formatPersonName(a) || "").localeCompare(
        formatPersonName(b) || "",
        "es",
        { sensitivity: "base" },
      );

    const selectedSheet = computed(() => {
      const sheet = (status.value.sheets || []).find((sh) => sh.id === selectedSheetId.value) || null;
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
      if (!d) return '—';
      try { return new Date(d).toLocaleString(); } catch { return d; }
    };

    const loadCursos = async () => {
      try {
        const inst = usuario.value?.institute?.id;
        const { data } = await axios.get(`/courses?instituteId=${inst}`, tokenHeader());
        cursos.value = Array.isArray(data) ? data : [];
      } catch (e) { console.error(e); }
    };
    const loadPeriodos = async () => {
      try {
        const inst = usuario.value?.institute?.id;
        const { data } = await axios.get(`/periods?instituteId=${inst}&exist=true`, tokenHeader());
        periodos.value = Array.isArray(data) ? data : [];
        if (!selectedPeriodId.value && periodos.value[0]) selectedPeriodId.value = periodos.value[0].id;
      } catch (e) { console.error(e); }
    };

    const loadStatus = async () => {
      if (!esCursoEspecifico.value || !esPeriodoEspecifico.value) {
        status.value = { reports: [] };
        return;
      }
      loading.value = true;
      try {
        const { data } = await axios.get(`/period-reports/status?courseId=${selectedCourseId.value}&periodId=${selectedPeriodId.value}&year=${year.value}`, tokenHeader());
        status.value = data || { reports: [] };
        if (data?.nameOrder) syncNameOrder(data.nameOrder);
        const sheets = status.value.sheets || [];
        if (sheets.length && !sheets.some((sh) => sh.id === selectedSheetId.value)) {
          selectedSheetId.value = sheets[0].id;
        }
        if (selectedSheet.value) {
          snapshotEdits.value = Object.fromEntries(
            (selectedSheet.value.students || []).map((r) => [r.studentId, r.reportedAverage]),
          );
        }
        if (status.value.deadline) {
          const d = new Date(status.value.deadline);
          const pad = (n) => String(n).padStart(2, '0');
          deadlineInput.value = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
        }
      } catch (e) {
        console.error(e);
      } finally {
        loading.value = false;
      }
    };

    const onGradeLevelChange = async () => {
      if (selectedCourseId.value !== null && selectedCourseId.value !== TODOS_LOS_CURSOS) {
        const ok = cursosFiltrados.value.some((c) => c.id === selectedCourseId.value);
        if (!ok) selectedCourseId.value = null;
      }
      await recargarVista();
    };

    const onCourseChange = async () => { await recargarVista(); };

    const recargarVista = async () => {
      if (mode.value === 'annual') {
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
          ...(esCursoEspecifico.value ? { courseId: Number(selectedCourseId.value) } : {}),
          ...(selectedGradeLevelId.value ? { gradeLevelId: Number(selectedGradeLevelId.value) } : {}),
        };
        const { data } = await axios.get('/period-reports/period-summary', {
          ...tokenHeader(),
          params,
        });
        periodSummary.value = data || { students: [], missingGrades: [], rankAvailability: {} };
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
        await axios.post('/period-reports/deadlines', {
          instituteId: usuario.value?.institute?.id,
          periodId: selectedPeriodId.value,
          year: Number(year.value),
          deadlineAt: new Date(deadlineInput.value).toISOString(),
        }, tokenHeader());
        await loadStatus();
      } catch (e) {
        const a = await alertController.create({ header: 'Error', message: e?.response?.data?.message || 'No se pudo guardar la fecha límite', buttons: ['OK'] });
        await a.present();
      } finally { savingDeadline.value = false; }
    };

    const generarOficiales = async (allowMissingSnapshots = false) => {
      if (!esCursoEspecifico.value || !esPeriodoEspecifico.value) return;
      loading.value = true;
      try {
        await axios.post('/period-reports/generate', {
          courseId: selectedCourseId.value,
          periodId: selectedPeriodId.value,
          year: Number(year.value),
          allowMissingSnapshots: !!allowMissingSnapshots,
        }, tokenHeader());
        await recargarVista();
      } catch (e) {
        const data = e?.response?.data;
        const missing = data?.missingSubjectSnapshots || data?.response?.missingSubjectSnapshots;
        if (data?.code === 'MISSING_SUBJECT_SNAPSHOTS' && Array.isArray(missing) && missing.length) {
          loading.value = false;
          missingSnapshots.value = missing;
          showMissingModal.value = true;
          return;
        }
        const a = await alertController.create({ header: 'Error', message: data?.message || 'No se pudo generar', buttons: ['OK'] });
        await a.present();
      } finally { loading.value = false; }
    };

    const confirmarGeneracionConFaltantes = async () => {
      showMissingModal.value = false;
      await generarOficiales(true);
    };

    const finalizarPeriodo = async () => {
      if (!esCursoEspecifico.value || !esPeriodoEspecifico.value) return;
      loading.value = true;
      try {
        await axios.post('/period-reports/finalize', {
          courseId: selectedCourseId.value,
          periodId: selectedPeriodId.value,
          year: Number(year.value),
        }, tokenHeader());
        await recargarVista();
      } catch (e) {
        const data = e?.response?.data;
        const missing = data?.missingSubjectSnapshots;
        if (data?.code === 'MISSING_SUBJECT_SNAPSHOTS' && Array.isArray(missing) && missing.length) {
          missingSnapshots.value = missing;
          showMissingModal.value = true;
        } else {
          const a = await alertController.create({ header: 'Error', message: data?.message || 'No se pudo finalizar el periodo', buttons: ['OK'] });
          await a.present();
        }
      } finally { loading.value = false; }
    };

    const onSheetChange = () => {
      snapshotEdits.value = Object.fromEntries(
        (selectedSheet.value?.students || []).map((r) => [r.studentId, r.reportedAverage]),
      );
    };

    const guardarSnapshot = async () => {
      if (!selectedSheet.value) return;
      savingSnapshot.value = true;
      try {
        for (const row of selectedSheet.value.students || []) {
          const raw = snapshotEdits.value[row.studentId];
          const value = raw === '' || raw == null ? null : Number(raw);
          if (value != null && !Number.isFinite(value)) continue;
          await axios.patch(
            `/period-reports/sheet/${selectedSheet.value.id}/student/${row.studentId}`,
            { reportedAverage: value },
            tokenHeader(),
          );
        }
        await recargarVista();
      } catch (e) {
        const a = await alertController.create({ header: 'Error', message: e?.response?.data?.message || 'No se pudo guardar la planilla', buttons: ['OK'] });
        await a.present();
      } finally { savingSnapshot.value = false; }
    };

    const cargarBrandingAnual = async () => {
      const inst = annualReport.value?.institute?.id || usuario.value?.institute?.id;
      if (!inst) return null;
      try {
        const { data } = await axios.get(`/institutes/${inst}/branding`, tokenHeader());
        return resolveDocumentBranding(data, {
          instituteName: annualReport.value?.institute?.name || '',
          type: 'annualReports',
        });
      } catch {
        return null;
      }
    };

    const paramsAnual = () => ({
      year: Number(year.value),
      ...(esCursoEspecifico.value ? { courseId: Number(selectedCourseId.value) } : {}),
    });

    const cargarAnual = async (resetFilter = true) => {
      if (selectedCourseId.value === null) return;
      loadingAnnual.value = true;
      try {
        const { data } = await axios.get('/period-reports/annual', {
          ...tokenHeader(),
          params: paramsAnual(),
        });
        annualReport.value = data || { students: [], courses: [], missingGrades: [], totals: {} };
        if (data?.institute?.nameOrder) syncNameOrder(data.institute.nameOrder);
        if (resetFilter) annualCourseId.value = 0;
      } catch (e) {
        const a = await alertController.create({
          header: 'Error',
          message: e?.response?.data?.message || 'No se pudo cargar el reporte anual',
          buttons: ['OK'],
        });
        await a.present();
      } finally {
        loadingAnnual.value = false;
      }
    };

    const cambiarModo = async (nuevoModo) => {
      mode.value = nuevoModo;
      if (nuevoModo === 'annual') {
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
      return (status.value?.reports || []).find((r) => r.studentId === student.studentId) || null;
    };

    const descargarBoletinPeriodo = async (student) => {
      const r = reporteOficialDe(student);
      if (!r) return;
      await descargar(r.id, r.fileName);
    };

    const puestoGradoDisponible = (student) => {
      const report = mode.value === 'annual' ? annualReport.value : periodSummary.value;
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

    const cambiarEstadoMatricula = async (estudiante, evento) => {
      const status = evento?.detail?.value;
      if (!status) return;
      try {
        await axios.patch('/period-reports/enrollment-status', {
          courseId: estudiante.cursoId,
          studentId: estudiante.studentId,
          year: Number(year.value),
          status,
        }, tokenHeader());
        await cargarAnual(false);
      } catch (e) {
        const a = await alertController.create({
          header: 'Error',
          message: e?.response?.data?.message || 'No se pudo actualizar el estado de matrícula',
          buttons: ['OK'],
        });
        await a.present();
      }
    };

    const descargarAnualPdf = async () => {
      const datos = annualReport.value;
      if (!datos) return;
      const branding = await cargarBrandingAnual();
      descargarPdfReporteAnual({
        institucion: datos.institute?.name,
        sede: filteredAnnualStudents.value[0]?.sede || '',
        anio: datos.year,
        fecha: new Date().toISOString().slice(0, 10),
        estudiantes: filteredAnnualStudents.value,
        performanceScale: datos.performanceScale,
        branding,
        nombreArchivo: `${nombreBaseAnual.value}.pdf`,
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
        const res = await axios.get(`/period-reports/${id}/download`, { ...tokenHeader(), responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
        const a = document.createElement('a');
        a.href = url; a.download = fileName || `informe-${id}.pdf`; a.click();
        window.URL.revokeObjectURL(url);
      } catch (e) {
        const a = await alertController.create({ header: 'Error', message: 'No se pudo descargar el informe', buttons: ['OK'] });
        await a.present();
      }
    };

    const descargarTodosBoletines = async () => {
      if (!esCursoEspecifico.value || !esPeriodoEspecifico.value) return;
      loading.value = true;
      try {
        const res = await axios.get('/period-reports/download-all', {
          ...tokenHeader(),
          responseType: 'blob',
          params: {
            courseId: Number(selectedCourseId.value),
            periodId: Number(selectedPeriodId.value),
            year: Number(year.value),
          },
        });
        const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = `${nombreBasePeriodo.value}_Todos.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      } catch (e) {
        const msg = e?.response?.data?.message || 'No se pudieron descargar los boletines. Verifica que estén generados.';
        const a = await alertController.create({ header: 'Error', message: msg, buttons: ['OK'] });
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

    onMounted(async () => {
      if (!adminOprofesor()) return;
      await loadCursos();
      await loadPeriodos();
      await recargarVista();
    });

    return {
      cursos, periodos, selectedCourseId, selectedPeriodId, year, status, loading, canManage,
      deadlineInput, savingDeadline, showMissingModal, missingSnapshots, selectedSheetId,
      selectedSheet, snapshotEdits, savingSnapshot, loadStatus, onCourseChange, guardarDeadline,
      generarOficiales, confirmarGeneracionConFaltantes, finalizarPeriodo, onSheetChange,
      guardarSnapshot, descargar, formatDate, formatPersonName, sortedReports,
      TODOS_LOS_CURSOS, TODO_EL_ANO, esCursoEspecifico, esPeriodoEspecifico,
      showAnnualModal, annualReport, annualCourseId, loadingAnnual, filteredAnnualStudents,
      abrirReporteAnual, cambiarEstadoMatricula, descargarAnualPdf, descargarAnualExcel,
      mode, selectedGradeLevelId, gradeLevels, cursosFiltrados,
      periodSummary, loadingPeriodSummary, periodStudents,
      nombreBasePeriodo, recargarVista, onGradeLevelChange,
      cambiarModo, seleccionarPeriodo, reporteOficialDe, descargarBoletinPeriodo,
      descargarTodosBoletines, descargarTablaPromediosPeriodo, puestoGradoDisponible, mostrarBannerRank,
    };
  },
};
</script>

<style scoped>
.qz-informes-page, .qz-content { --background: var(--qz-color-bg); }
.qz-toolbar { --background: var(--qz-color-card-bg); }
.qz-title { font-weight: 700; color: var(--qz-color-text-main); }
.qz-wrap { padding: 16px; display: grid; gap: 16px; max-width: 1100px; margin: 0 auto; }
.qz-card { background: var(--qz-color-card-bg); border-radius: 16px; padding: 16px; border: 1px solid var(--qz-color-border); }
.qz-card-title { margin: 0 0 12px; font-size: 1rem; font-weight: 700; color: var(--qz-color-text-main); }
.qz-grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.qz-field { --background: var(--qz-color-bg); --color: var(--qz-color-text-main); border-radius: 12px; }
.qz-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
.qz-btn { --border-radius: 10px; }
.qz-note { margin: 10px 0 0; color: var(--qz-color-text-muted); font-size: .9rem; }
.qz-warn { color: var(--qz-color-gold); font-weight: 600; }
.qz-missing-box { margin-top: 12px; padding: 12px; border-radius: 12px; border: 1px solid var(--qz-color-gold); background: var(--qz-color-gold-bg); }
.qz-missing-title { font-weight: 700; color: var(--qz-color-text-main); margin-bottom: 4px; }
.qz-missing-text { margin: 0 0 8px; font-size: .9rem; color: var(--qz-color-text-muted); }
.qz-missing-list { margin: 0; padding-left: 18px; color: var(--qz-color-text-main); font-size: .9rem; }
.qz-missing-list li + li { margin-top: 4px; }
.qz-snapshot-list { display: grid; gap: 8px; margin: 12px 0; }
.qz-snapshot-row { display: flex; gap: 12px; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 10px; background: var(--qz-color-bg); }
.qz-snapshot-name { font-size: .9rem; color: var(--qz-color-text-main); }
.qz-snapshot-input { max-width: 90px; --color: var(--qz-color-text-main); }
.qz-modal-content { padding: 16px; background: var(--qz-color-card-bg); color: var(--qz-color-text-main); }
.qz-list { display: grid; gap: 10px; }
.qz-report { display: flex; justify-content: space-between; gap: 12px; align-items: center; padding: 12px; border: 1px solid var(--qz-color-border); border-radius: 12px; background: var(--qz-color-bg); }
.qz-report-name { font-weight: 600; color: var(--qz-color-text-main); }
.qz-report-meta { font-size: .82rem; color: var(--qz-color-text-muted); }
.qz-modal--annual::part(content) { --width: min(1100px, 96vw); --height: 88vh; }
.qz-annual-content { max-height: 88vh; overflow: auto; }
.qz-table-scroll { overflow-x: auto; margin-top: 12px; border: 1px solid var(--qz-color-border); border-radius: 12px; }
.qz-annual-table { width: 100%; border-collapse: collapse; font-size: .82rem; color: var(--qz-color-text-main); }
.qz-annual-table th, .qz-annual-table td { padding: 8px 10px; border-bottom: 1px solid var(--qz-color-border); text-align: left; white-space: nowrap; }
.qz-annual-table th { background: var(--qz-color-bg); font-weight: 700; position: sticky; top: 0; }
.qz-status-select { max-width: 150px; --color: var(--qz-color-text-main); }
.qz-mode-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.qz-mode-card { text-align: left; border: 1px solid var(--qz-color-border); background: var(--qz-color-card-bg); border-radius: 16px; padding: 14px; cursor: pointer; display: grid; gap: 4px; }
.qz-mode-card.is-active { border-color: var(--ion-color-primary, #6A5AE0); box-shadow: inset 0 0 0 1px var(--ion-color-primary, #6A5AE0); }
.qz-mode-kicker { font-size: .72rem; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--qz-color-text-muted); }
.qz-mode-title { font-size: 1rem; font-weight: 700; color: var(--qz-color-text-main); }
.qz-mode-desc { font-size: .85rem; color: var(--qz-color-text-muted); line-height: 1.35; }
.qz-period-block { margin-top: 12px; }
.qz-label { font-size: .78rem; font-weight: 700; color: var(--qz-color-text-muted); margin-bottom: 8px; }
.qz-period-chips { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 2px; -webkit-overflow-scrolling: touch; }
.qz-chip { border: 1px solid var(--qz-color-border); background: var(--qz-color-bg); color: var(--qz-color-text-main); border-radius: 999px; padding: 8px 14px; font: inherit; font-size: .88rem; white-space: nowrap; cursor: pointer; }
.qz-chip.is-active { background: var(--ion-color-primary, #6A5AE0); color: #fff; border-color: var(--ion-color-primary, #6A5AE0); }
.qz-card-head { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; flex-wrap: wrap; }
.qz-card-head .qz-card-title { margin-bottom: 2px; }
.qz-card-head .qz-actions { margin-top: 0; }
@media (max-width: 420px) { .qz-wrap { padding: 12px; } .qz-report { flex-direction: column; align-items: stretch; } .qz-snapshot-row { flex-direction: column; align-items: stretch; } .qz-mode-grid { grid-template-columns: 1fr; } }
@media (max-width: 360px) { .qz-grid { grid-template-columns: 1fr; } .qz-actions ion-button { min-height: 44px; } .qz-annual-table { font-size: .76rem; } .qz-chip { padding: 8px 12px; } }
</style>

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
        <section class="qz-card">
          <h2 class="qz-card-title">Filtros</h2>
          <div class="qz-grid">
            <ion-item lines="none" class="qz-field">
              <ion-label position="stacked">Curso</ion-label>
              <ion-select v-model="selectedCourseId" interface="popover" @ionChange="onCourseChange">
                <ion-select-option :value="null">Seleccione el curso</ion-select-option>
                <ion-select-option :value="TODOS_LOS_CURSOS">Todos los cursos</ion-select-option>
                <ion-select-option v-for="c in cursos" :key="c.id" :value="c.id">{{ c.name }}</ion-select-option>
              </ion-select>
            </ion-item>
            <ion-item lines="none" class="qz-field">
              <ion-label position="stacked">Periodo</ion-label>
              <ion-select v-model="selectedPeriodId" interface="popover" @ionChange="loadStatus">
                <ion-select-option :value="TODO_EL_ANO">Todo el año</ion-select-option>
                <ion-select-option v-for="p in periodos" :key="p.id" :value="p.id">{{ p.name }}</ion-select-option>
              </ion-select>
            </ion-item>
            <ion-item lines="none" class="qz-field">
              <ion-label position="stacked">Año</ion-label>
              <ion-input v-model="year" type="number" @ionBlur="loadStatus" />
            </ion-item>
          </div>
          <div class="qz-actions">
            <ion-button class="qz-btn" fill="outline" @click="loadStatus" :disabled="loading">Actualizar</ion-button>
            <ion-button
              v-if="canManage"
              class="qz-btn"
              @click="generarOficiales(false)"
              :disabled="loading || !esCursoEspecifico || !esPeriodoEspecifico"
            >
              Generar informes oficiales
            </ion-button>
            <ion-button
              v-if="canManage"
              class="qz-btn"
              fill="outline"
              @click="abrirReporteAnual"
              :disabled="loadingAnnual || selectedCourseId === null"
            >
              {{ loadingAnnual ? 'Cargando anual...' : 'Reporte Anual' }}
            </ion-button>
            <ion-button
              v-if="canManage && status.pendingOfficialGeneration"
              class="qz-btn"
              fill="outline"
              @click="finalizarPeriodo"
              :disabled="loading"
            >
              Finalizar periodo vencido
            </ion-button>
          </div>
          <p class="qz-note">
            Reporte Anual: elija un curso para generarlo solo de ese curso o <strong>Todos los cursos</strong> para el listado completo.
            El filtro Periodo no afecta al reporte anual: siempre consolida el año completo.
          </p>
          <p v-if="status.deadline" class="qz-note">Fecha límite: {{ formatDate(status.deadline) }} <span v-if="status.deadlinePassed" class="qz-warn">(vencida)</span></p>
          <p v-if="status.hasOfficial" class="qz-note">Existe informe oficial generado. El último PDF vigente es el válido.</p>
          <div v-if="canManage && status.missingSubjectSnapshots && status.missingSubjectSnapshots.length" class="qz-missing-box">
            <div class="qz-missing-title">Faltan snapshots de asignaturas</div>
            <p class="qz-missing-text">No se han recibido planillas/snapshots de todas las asignaturas del curso. Puedes generar el informe, pero usará las notas/promedios que tenga el sistema actualmente.</p>
            <ul class="qz-missing-list">
              <li v-for="m in status.missingSubjectSnapshots" :key="m.areaId + '-' + m.teacherId">
                <strong>{{ m.areaName || ('Área ' + m.areaId) }}</strong> — a cargo de {{ m.teacherName || ('Docente ' + m.teacherId) }}
              </li>
            </ul>
          </div>
        </section>

        <section v-if="canManage && status.sheets && status.sheets.length" class="qz-card">
          <h2 class="qz-card-title">Corregir snapshots por asignatura</h2>
          <ion-item lines="none" class="qz-field">
            <ion-label position="stacked">Asignatura</ion-label>
            <ion-select v-model="selectedSheetId" interface="popover" @ionChange="onSheetChange">
              <ion-select-option v-for="sh in status.sheets" :key="sh.id" :value="sh.id">
                {{ sh.areaName || ('Área ' + sh.areaId) }}
              </ion-select-option>
            </ion-select>
          </ion-item>
          <div class="qz-snapshot-list">
            <div v-for="row in selectedSheet?.students || []" :key="row.studentId" class="qz-snapshot-row">
              <span class="qz-snapshot-name">{{ row.studentName }}</span>
              <ion-input
                class="qz-snapshot-input"
                type="number"
                step="any"
                min="1"
                max="5"
                v-model.number="snapshotEdits[row.studentId]"
              />
            </div>
          </div>
          <ion-button class="qz-btn" :disabled="savingSnapshot || !selectedSheet" @click="guardarSnapshot">
            {{ savingSnapshot ? 'Guardando...' : 'Guardar correcciones' }}
          </ion-button>
        </section>

        <section class="qz-card" v-if="canManage">
          <h2 class="qz-card-title">Fecha límite por periodo</h2>
          <div class="qz-grid">
            <ion-item lines="none" class="qz-field">
              <ion-label position="stacked">Fecha y hora límite</ion-label>
              <ion-input v-model="deadlineInput" type="datetime-local" />
            </ion-item>
          </div>
          <ion-button class="qz-btn" @click="guardarDeadline" :disabled="savingDeadline || !selectedPeriodId">Guardar fecha límite</ion-button>
        </section>

        <section class="qz-card">
          <h2 class="qz-card-title">Boletines</h2>
          <div v-if="loading" class="qz-note">Cargando...</div>
          <div v-else-if="!status.reports || !status.reports.length" class="qz-note">No hay informes generados para este filtro.</div>
          <div v-else class="qz-list">
            <article v-for="r in status.reports" :key="r.id" class="qz-report">
              <div>
                <div class="qz-report-name">{{ r.studentName || ('Estudiante ' + r.studentId) }}</div>
                <div class="qz-report-meta">{{ r.status }} · {{ formatDate(r.generatedAt) }}</div>
              </div>
              <div class="qz-report-actions">
                <ion-button size="small" fill="outline" @click="descargar(r.id, r.fileName)">Descargar</ion-button>
              </div>
            </article>
          </div>
        </section>
      </div>

      <ion-modal :is-open="showMissingModal" class="qz-modal" @ionModalDidDismiss="showMissingModal = false">
        <div class="qz-modal-content">
          <h2 class="qz-card-title">Faltan snapshots de asignaturas</h2>
          <p class="qz-missing-text">Las siguientes asignaturas no tienen snapshot. Puedes generar el informe con las notas actuales del sistema.</p>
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
            <div class="qz-missing-title">Notas faltantes en los snapshots</div>
            <p class="qz-missing-text">Corrige la nota en el snapshot desde la sección Corregir snapshots por asignatura y vuelve a abrir el reporte.</p>
            <ul class="qz-missing-list">
              <li v-for="(m, i) in annualReport.missingGrades" :key="i">
                {{ m.studentName }} · {{ m.courseName }} · {{ m.areaName }} · {{ m.periodName }}
              </li>
            </ul>
          </div>

          <div class="qz-table-scroll">
            <table class="qz-annual-table">
              <thead>
                <tr>
                  <th>N°</th><th>Estudiante</th><th>Curso</th><th>Promedio</th>
                  <th>Puesto curso</th><th>Puesto inst.</th><th>Fallas / Tarde</th><th>Aviso</th><th>Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(s, i) in filteredAnnualStudents" :key="s.studentId">
                  <td>{{ i + 1 }}</td>
                  <td>{{ s.nombre }}</td>
                  <td>{{ s.curso }}</td>
                  <td>{{ s.promedio == null ? '—' : Number(s.promedio).toFixed(2) }}</td>
                  <td>{{ s.puestoCurso ? s.puestoCurso + '°' : '—' }}</td>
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
    const canManage = computed(() => adminOdirectivo());
    const esCursoEspecifico = computed(() => Number(selectedCourseId.value) > 0);
    const esPeriodoEspecifico = computed(() => Number(selectedPeriodId.value) > 0);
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
    const filteredAnnualStudents = computed(() => {
      const todos = annualReport.value?.students || [];
      return annualCourseId.value
        ? todos.filter((s) => s.cursoId === annualCourseId.value)
        : todos;
    });
    const selectedSheet = computed(() =>
      (status.value.sheets || []).find((sh) => sh.id === selectedSheetId.value) || null,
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

    const onCourseChange = async () => { await loadStatus(); };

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
        await loadStatus();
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
        await loadStatus();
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
        await loadStatus();
      } catch (e) {
        const a = await alertController.create({ header: 'Error', message: e?.response?.data?.message || 'No se pudo guardar el snapshot', buttons: ['OK'] });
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

    const abrirReporteAnual = async () => {
      await cargarAnual(true);
      if (annualReport.value) showAnnualModal.value = true;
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

    onMounted(async () => {
      if (!adminOprofesor()) return;
      await loadCursos();
      await loadPeriodos();
      await loadStatus();
    });

    return {
      cursos, periodos, selectedCourseId, selectedPeriodId, year, status, loading, canManage,
      deadlineInput, savingDeadline, showMissingModal, missingSnapshots, selectedSheetId,
      selectedSheet, snapshotEdits, savingSnapshot, loadStatus, onCourseChange, guardarDeadline,
      generarOficiales, confirmarGeneracionConFaltantes, finalizarPeriodo, onSheetChange,
      guardarSnapshot, descargar, formatDate,
      TODOS_LOS_CURSOS, TODO_EL_ANO, esCursoEspecifico, esPeriodoEspecifico,
      showAnnualModal, annualReport, annualCourseId, loadingAnnual, filteredAnnualStudents,
      abrirReporteAnual, cambiarEstadoMatricula, descargarAnualPdf, descargarAnualExcel,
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
@media (max-width: 420px) { .qz-wrap { padding: 12px; } .qz-report { flex-direction: column; align-items: stretch; } .qz-snapshot-row { flex-direction: column; align-items: stretch; } }
@media (max-width: 360px) { .qz-grid { grid-template-columns: 1fr; } .qz-actions ion-button { min-height: 44px; } .qz-annual-table { font-size: .76rem; } }
</style>

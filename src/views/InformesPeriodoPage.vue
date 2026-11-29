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
                <ion-select-option v-for="c in cursos" :key="c.id" :value="c.id">{{ c.name }}</ion-select-option>
              </ion-select>
            </ion-item>
            <ion-item lines="none" class="qz-field">
              <ion-label position="stacked">Periodo</ion-label>
              <ion-select v-model="selectedPeriodId" interface="popover" @ionChange="loadStatus">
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
            <ion-button v-if="canManage" class="qz-btn" @click="generarOficiales(false)" :disabled="loading || !selectedCourseId || !selectedPeriodId">
              Generar informes oficiales
            </ion-button>
          </div>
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
    </ion-content>
  </ion-page>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { alertController, IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonItem, IonLabel, IonSelect, IonSelectOption, IonInput, IonButton } from '@ionic/vue';
import { adminOprofesor, adminOdirectivo, tokenHeader, usuarioGet } from '../globalService';

export default {
  name: 'InformesPeriodoPage',
  components: { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonItem, IonLabel, IonSelect, IonSelectOption, IonInput, IonButton },
  setup() {
    const usuario = ref(usuarioGet() || {});
    const cursos = ref([]);
    const periodos = ref([]);
    const selectedCourseId = ref(null);
    const selectedPeriodId = ref(null);
    const year = ref(new Date().getFullYear());
    const status = ref({ reports: [] });
    const loading = ref(false);
    const savingDeadline = ref(false);
    const deadlineInput = ref('');
    const canManage = computed(() => adminOdirectivo());

    const formatDate = (d) => {
      if (!d) return '—';
      try { return new Date(d).toLocaleString(); } catch { return d; }
    };

    const loadCursos = async () => {
      try {
        const inst = usuario.value?.institute?.id;
        const { data } = await axios.get(`/courses?instituteId=${inst}`, tokenHeader());
        cursos.value = Array.isArray(data) ? data : [];
        if (!selectedCourseId.value && cursos.value[0]) selectedCourseId.value = cursos.value[0].id;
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
      if (!selectedCourseId.value || !selectedPeriodId.value) return;
      loading.value = true;
      try {
        const { data } = await axios.get(`/period-reports/status?courseId=${selectedCourseId.value}&periodId=${selectedPeriodId.value}&year=${year.value}`, tokenHeader());
        status.value = data || { reports: [] };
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
      if (!deadlineInput.value) return;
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
          const msg = missing.map((m) => `• ${m.areaName || 'Asignatura'} — a cargo de ${m.teacherName || 'Docente'}`).join('\n');
          const alert = await alertController.create({
            header: 'Faltan snapshots de asignaturas',
            message: `Las siguientes asignaturas del curso no tienen reporte/snapshot:\n\n${msg}\n\n¿Desea generar el informe de todos modos con las notas que tengan los docentes en su sistema?`,
            buttons: [
              { text: 'Cancelar', role: 'cancel' },
              { text: 'Generar de todos modos', handler: () => { generarOficiales(true); } },
            ],
          });
          await alert.present();
          return;
        }
        const a = await alertController.create({ header: 'Error', message: data?.message || 'No se pudo generar', buttons: ['OK'] });
        await a.present();
      } finally { loading.value = false; }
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

    return { cursos, periodos, selectedCourseId, selectedPeriodId, year, status, loading, canManage, deadlineInput, savingDeadline, loadStatus, onCourseChange, guardarDeadline, generarOficiales, descargar, formatDate };
  },
};
</script>

<style scoped>
.qz-informes-page, .qz-content { --background: var(--ion-background-color, #f5f5fb); }
.qz-toolbar { --background: var(--ion-background-color, #fff); }
.qz-title { font-weight: 700; }
.qz-wrap { padding: 16px; display: grid; gap: 16px; max-width: 1100px; margin: 0 auto; }
.qz-card { background: var(--ion-card-background, #fff); border-radius: 16px; padding: 16px; box-shadow: 0 2px 10px rgba(0,0,0,.04); }
.qz-card-title { margin: 0 0 12px; font-size: 1rem; font-weight: 700; color: var(--ion-text-color); }
.qz-grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.qz-field { --background: var(--ion-color-light, #f4f5f8); border-radius: 12px; }
.qz-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
.qz-btn { --border-radius: 10px; }
.qz-note { margin: 10px 0 0; color: var(--ion-color-medium); font-size: .9rem; }
.qz-warn { color: var(--ion-color-danger); font-weight: 600; }
.qz-missing-box { margin-top: 12px; padding: 12px; border-radius: 12px; border: 1px solid rgba(var(--ion-color-warning-rgb,255,196,9),.35); background: rgba(var(--ion-color-warning-rgb,255,196,9),.10); }
.qz-missing-title { font-weight: 700; color: var(--ion-text-color); margin-bottom: 4px; }
.qz-missing-text { margin: 0 0 8px; font-size: .9rem; color: var(--ion-color-medium); }
.qz-missing-list { margin: 0; padding-left: 18px; color: var(--ion-text-color); font-size: .9rem; }
.qz-missing-list li + li { margin-top: 4px; }
.qz-list { display: grid; gap: 10px; }
.qz-report { display: flex; justify-content: space-between; gap: 12px; align-items: center; padding: 12px; border: 1px solid var(--ion-color-step-150, #ddd); border-radius: 12px; background: var(--ion-background-color, #fff); }
.qz-report-name { font-weight: 600; color: var(--ion-text-color); }
.qz-report-meta { font-size: .82rem; color: var(--ion-color-medium); }
@media (max-width: 420px) { .qz-wrap { padding: 12px; } .qz-report { flex-direction: column; align-items: stretch; } }
</style>

<template>
  <ion-page class="ion-page qz-panel-page">
    <ion-content class="qz-panel-content">
      <div class="qz-panel-wrapper">
        <!-- 1. CABECERA HERO QUEEZY -->
        <div class="qz-panel-hero">
          <div class="qz-hero-inner">
            <div class="qz-panel-header-titles">
              <span class="qz-panel-tag">
                {{ esEstudiante ? "ESTUDIANTE" : "ADMINISTRACIÓN" }}
              </span>
              <h1 class="qz-panel-title">
                {{ esEstudiante ? "Mi Panel" : "Panel de Control" }}
              </h1>
            </div>

            <div class="qz-admin-badge" v-if="admin">
              <span>{{ badgeLabel }}</span>
            </div>
            <div
              class="qz-admin-badge qz-badge--teacher"
              v-else-if="esProfesor"
            >
              <span>Docente</span>
            </div>
            <div
              class="qz-admin-badge qz-badge--student"
              v-else-if="esEstudiante"
            >
              <span>Estudiante</span>
            </div>
          </div>
        </div>

        <!-- 2. CUERPO: CUADRÍCULA DE TARJETAS QUEEZY (Estilo image9_1_2_375x812.png) -->
        <div class="qz-panel-body">
          <div class="qz-grid-container">
            <!-- Tarjeta 0: Mi Perfil (disponible para todos los usuarios autenticados) -->
            <div
              class="qz-panel-card"
              @click="navigateTo('/mi-perfil')"
            >
              <div class="qz-card-icon-squircle qz-icon--purple">
                <ion-icon :icon="personCircleOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Mi perfil</h3>
                <p class="qz-card-sub">
                  {{ esEstudiante ? "Cambiar contraseña" : "Mis datos y contraseña" }}
                </p>
              </div>
            </div>

            <!-- Tarjeta 1: Lecciones y Cuestionarios -->
            <div
              v-if="admin || esProfesor || esEstudiante"
              class="qz-panel-card"
              @click="
                navigateTo(
                  esEstudiante
                    ? cursoEstudiante?.id
                      ? '/areas/' + cursoEstudiante.id
                      : '/inicio'
                    : '/admin/cuestionarios'
                )
              "
            >
              <div class="qz-card-icon-squircle qz-icon--purple">
                <ion-icon :icon="helpCircleOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Lecciones</h3>
                <p class="qz-card-sub">
                  {{ esEstudiante ? "Mis áreas y cuestionarios" : "Cuestionarios y temas" }}
                </p>
              </div>
            </div>

            <!-- Tarjeta 2: Gestión Académica -->
            <div
              v-if="puede('gestion_academica', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/gestion-academica')"
            >
              <div class="qz-card-icon-squircle qz-icon--cyan">
                <ion-icon :icon="schoolOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Académica</h3>
                <p class="qz-card-sub">Gestión institucional</p>
              </div>
            </div>

            <!-- Tarjeta: Formatos del Planeador -->
            <div
              v-if="puede('planeador', 'editar')"
              class="qz-panel-card"
              @click="navigateTo('/admin/planeador-formato')"
            >
              <div class="qz-card-icon-squircle qz-icon--amber">
                <ion-icon :icon="clipboardOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Formato de planeador</h3>
                <p class="qz-card-sub">Formatos de clase</p>
              </div>
            </div>

            <!-- Tarjeta: Datos de la institución -->
            <div
              v-if="puede('personalizacion', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/personalizacion')"
            >
              <div class="qz-card-icon-squircle qz-icon--purple">
                <svg
                  viewBox="0 0 512 512"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="32"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                  style="width: 1em; height: 1em; display: block"
                >
                  <path d="M168 224L256 96l88 128" />
                  <path d="M48 224l48-80h100" />
                  <path d="M464 224l-48-80H316" />
                  <line x1="40" y1="224" x2="168" y2="224" />
                  <line x1="344" y1="224" x2="472" y2="224" />
                  <path d="M64 224v208a16 16 0 0 0 16 16h352a16 16 0 0 0 16-16V224" />
                  <circle cx="256" cy="200" r="24" />
                  <path d="M216 448V320a16 16 0 0 1 16-16h48a16 16 0 0 1 16 16v128" />
                  <line x1="256" y1="304" x2="256" y2="448" />
                  <rect x="108" y="288" width="44" height="60" rx="8" />
                  <rect x="360" y="288" width="44" height="60" rx="8" />
                </svg>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Datos de la institución</h3>
                <p class="qz-card-sub">Identidad, datos legales y documentos</p>
              </div>
            </div>

            <!-- Tarjeta 3: Gestionar Usuarios -->
            <div
              v-if="puede('usuarios', 'editar')"
              class="qz-panel-card"
              @click="navigateTo('/admin/gestionar/usuarios')"
            >
              <div class="qz-card-icon-squircle qz-icon--green">
                <ion-icon :icon="peopleCircleOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Usuarios</h3>
                <p class="qz-card-sub">Administrar cuentas</p>
              </div>
            </div>

            <!-- Tarjeta 4: Sistema de Evaluación -->
            <div
              v-if="puede('evaluacion_config', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/evaluacion')"
            >
              <div class="qz-card-icon-squircle qz-icon--purple">
                <ion-icon :icon="ribbonOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Evaluación</h3>
                <p class="qz-card-sub">Ponderación y escalas</p>
              </div>
            </div>

            <!-- Tarjeta 5: Configuraciones -->
            <div
              v-if="puede('configuraciones', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/configuraciones')"
            >
              <div class="qz-card-icon-squircle qz-icon--coral">
                <ion-icon :icon="settingsOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Ajustes</h3>
                <p class="qz-card-sub">Autorizaciones y config</p>
              </div>
            </div>

            <!-- Tarjeta 6: Herramientas -->
            <div
              v-if="puede('herramientas', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/herramientas')"
            >
              <div class="qz-card-icon-squircle qz-icon--gold-soft">
                <ion-icon :icon="constructOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Herramientas</h3>
                <p class="qz-card-sub">Dinámicas de clase</p>
              </div>
            </div>

            <!-- Tarjeta 7: Encuestas Imprimibles OMR -->
            <div
              v-if="puede('encuestas', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/plantillas-encuestas')"
            >
              <div class="qz-card-icon-squircle qz-icon--lilac">
                <ion-icon :icon="scanOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Encuestas Imprimibles</h3>
                <p class="qz-card-sub">Plantillas y escáner OMR</p>
              </div>
            </div>

            <!-- Tarjeta 8: Papelería y Formatos -->
            <div
              v-if="puede('papeleria', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/papeleria')"
            >
              <div class="qz-card-icon-squircle qz-icon--purple">
                <ion-icon :icon="printOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Papelería</h3>
                <p class="qz-card-sub">Formatos y listas</p>
              </div>
            </div>

            <!-- Tarjeta 9: Asistencia General -->
            <div
              v-if="puede('asistencia', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/asistencia')"
            >
              <div class="qz-card-icon-squircle qz-icon--green">
                <ion-icon :icon="checkmarkDoneOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Asistencia</h3>
                <p class="qz-card-sub">Control de jornada</p>
              </div>
            </div>

            <!-- Tarjeta 10: Informes por periodo -->
            <div
              v-if="puede('informes', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/informes')"
            >
              <div class="qz-card-icon-squircle qz-icon--cyan">
                <ion-icon :icon="documentTextOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Informes</h3>
                <p class="qz-card-sub">Boletines por periodo</p>
              </div>
            </div>

            <!-- Tarjeta 10a: Sábana de notas -->
            <div
              v-if="puede('informes', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/sabana-notas')"
            >
              <div class="qz-card-icon-squircle qz-icon--purple">
                <ion-icon :icon="gridOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Sábana de notas</h3>
                <p class="qz-card-sub">Tabla consolidada y fallas</p>
              </div>
            </div>

            <!-- Tarjeta 10c: Lista de puestos -->
            <div
              v-if="puede('informes', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/sabana-notas?vista=puestos')"
            >
              <div class="qz-card-icon-squircle qz-icon--amber">
                <ion-icon :icon="trophyOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Lista de puestos</h3>
                <p class="qz-card-sub">Ranking por promedio</p>
              </div>
            </div>

            <!-- Tarjeta 10d: Estadísticas gráficas -->
            <div
              v-if="puede('informes', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/estadisticas')"
            >
              <div class="qz-card-icon-squircle qz-icon--blue">
                <ion-icon :icon="barChartOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Estadísticas</h3>
                <p class="qz-card-sub">Gráficas académicas</p>
              </div>
            </div>

            <!-- Tarjeta 10b: Planillas por periodo -->
            <div
              v-if="puede('planillas', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/planillas')"
            >
              <div class="qz-card-icon-squircle qz-icon--cyan">
                <ion-icon :icon="createOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Planillas</h3>
                <p class="qz-card-sub">Editar y corregir planillas</p>
              </div>
            </div>

            <!-- Tarjeta 11: Observador del alumno -->
            <div
              v-if="puede('observador', 'crear')"
              class="qz-panel-card"
              @click="navigateTo('/admin/observador')"
            >
              <div class="qz-card-icon-squircle qz-icon--lilac">
                <ion-icon :icon="idCardOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Observador</h3>
                <p class="qz-card-sub">Convivencia y seguimiento</p>
              </div>
            </div>

            <!-- Tarjeta 11: Mis observaciones (Estudiante) -->
            <div
              v-if="esEstudiante"
              class="qz-panel-card"
              @click="navigateTo('/observador')"
            >
              <div class="qz-card-icon-squircle qz-icon--lilac">
                <ion-icon :icon="idCardOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Mis observaciones</h3>
                <p class="qz-card-sub">Descargos y compromisos</p>
              </div>
            </div>

            <!-- Tarjeta 12: Gobierno Escolar y Elecciones (Admin/Docente) -->
            <div
              v-if="puede('elecciones', 'ver')"
              class="qz-panel-card"
              @click="navigateTo('/admin/elecciones')"
            >
              <div class="qz-card-icon-squircle qz-icon--purple">
                <ion-icon :icon="ribbonOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Elecciones</h3>
                <p class="qz-card-sub">Gobierno escolar y OMR</p>
              </div>
            </div>

            <!-- Tarjeta 13: Cabina de Votación (Estudiante) -->
            <div
              v-if="esEstudiante"
              class="qz-panel-card"
              @click="navigateTo('/elecciones')"
            >
              <div class="qz-card-icon-squircle qz-icon--cyan">
                <ion-icon :icon="ribbonOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">
                  Votaciones
                  <span v-if="openStudentElectionsCount > 0" class="qz-live-dot">
                    {{ openStudentElectionsCount }}
                  </span>
                </h3>
                <p class="qz-card-sub">
                  {{ openStudentElectionsCount > 0 ? "Elecciones abiertas" : "Gobierno escolar" }}
                </p>
              </div>
            </div>

            <!-- Tarjeta 14: Modos de operación y sincronización (solo app local/Android/LAN) -->
            <div
              v-if="!directCloudWeb && (admin || esProfesor)"
              class="qz-panel-card"
              @click="navigateTo('/admin/sincronizacion')"
            >
              <div
                class="qz-card-icon-squircle"
                :class="
                  syncStatusSummary.code === 'offline' ||
                  syncStatusSummary.code === 'local'
                    ? 'qz-icon--gray'
                    : 'qz-icon--purple'
                "
              >
                <ion-icon :icon="syncOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Sincronización</h3>
                <p class="qz-card-sub">{{ syncStatusSummary.label }}</p>
              </div>
            </div>

            <!-- Tarjeta: Administración de planes y cuotas -->
            <div
              v-if="admin || esProfesor"
              class="qz-panel-card"
              @click="navigateTo('/admin/planes')"
            >
              <div class="qz-card-icon-squircle qz-icon--purple">
                <ion-icon :icon="layersOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Plan y Nube</h3>
                <p class="qz-card-sub">Suscripción, IA y espacio</p>
              </div>
            </div>

            <!-- Tarjeta 15: Plataforma Multi-Institución (Solo SuperAdmin) -->
            <div
              v-if="isPlatformSuperAdmin"
              class="qz-panel-card"
              @click="navigateTo('/admin/plataforma')"
            >
              <div class="qz-card-icon-squircle qz-icon--amber">
                <ion-icon :icon="businessOutline"></ion-icon>
              </div>
              <div class="qz-card-text">
                <h3 class="qz-card-name">Plataforma</h3>
                <p class="qz-card-sub">Instituciones y consumo</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import {
  esAdmin,
  esPlataformaSuperAdmin,
  normalizeRol,
  puede,
  selectedYear,
  tokenHeader,
  usuarioGet,
} from "../globalService";

import {
  helpCircleOutline,
  peopleCircleOutline,
  personAddOutline,
  personCircleOutline,
  settingsOutline,
  scanOutline,
  schoolOutline,
  constructOutline,
  printOutline,
  checkmarkDoneOutline,
  ribbonOutline,
  clipboardOutline,
  createOutline,
  documentTextOutline,
  gridOutline,
  trophyOutline,
  barChartOutline,
  idCardOutline,
  syncOutline,
  businessOutline,
  layersOutline,
} from "ionicons/icons";
import {
  syncStatusSummary,
  refreshSyncStatus,
  isDirectCloudWeb,
} from "../services/syncService";

import { onIonViewWillEnter, IonPage, IonContent, IonIcon } from "@ionic/vue";

export default {
  name: "PanelPage",
  components: {
    IonContent,
    IonPage,
    IonIcon,
  },
  setup() {
    const router = useRouter();
    const directCloudWeb = isDirectCloudWeb();
    const usuario = ref(usuarioGet() || {});
    const admin = ref(esAdmin());
    const isPlatformSuperAdmin = ref(esPlataformaSuperAdmin());
    const cursoEstudiante = ref(null);
    const openStudentElectionsCount = ref(0);

    const esProfesor = computed(() => {
      return normalizeRol(usuario.value?.rol) === "teacher";
    });

    const esEstudiante = computed(() => {
      const rol = normalizeRol(usuario.value?.rol);
      return rol === "student" || rol === "user";
    });

    const puedeConfigurarPlaneador = computed(() => {
      const rol = String(usuario.value?.rol || "")
        .trim()
        .toLowerCase();
      return (
        rol === "superadmin" ||
        rol === "admin" ||
        rol === "director" ||
        rol === "coordinator"
      );
    });

    const badgeLabel = computed(() => {
      const rol = String(usuario.value?.rol || "")
        .trim()
        .toLowerCase();
      if (rol === "superadmin") return "SuperAdmin";
      if (rol === "director") return "Rector";
      if (rol === "coordinator") return "Coordinador";
      if (rol === "teacher") return "Docente";
      if (rol === "guardian") return "Acudiente";
      if (rol === "admin" || rol === "") return "Admin";
      return "Admin";
    });

    onIonViewWillEnter(async () => {
      usuario.value = usuarioGet() || {};
      admin.value = esAdmin();
      isPlatformSuperAdmin.value = esPlataformaSuperAdmin();
      tokenHeader();
      if (esEstudiante.value) {
        const year = selectedYear();
        const cursos = JSON.parse(localStorage.getItem("cursosUsuario") || "[]");
        cursoEstudiante.value =
          cursos.find(
            (course) =>
              course.year == year &&
              (course.active == 1 || course.active === true || course.active)
          ) ||
          cursos.slice().sort((a, b) => b.year - a.year)[0] ||
          null;
      }
      if (esEstudiante.value && usuario.value?.institute?.id) {
        try {
          const res = await axios.get("/elections/eligible", {
            ...tokenHeader(),
            params: { instituteId: usuario.value.institute.id },
          });
          openStudentElectionsCount.value = Array.isArray(res.data) ? res.data.length : 0;
        } catch (e) {
          openStudentElectionsCount.value = 0;
        }
      }
      if (admin.value || esProfesor.value) {
        refreshSyncStatus();
      }
    });

    const navigateTo = (path) => {
      router.push(path);
    };

    return {
      usuario,
      admin,
      isPlatformSuperAdmin,
      esProfesor,
      esEstudiante,
      cursoEstudiante,
      openStudentElectionsCount,
      puedeConfigurarPlaneador,
      badgeLabel,
      puede,
      navigateTo,
      // Iconos
      helpCircleOutline,
      settingsOutline,
      personAddOutline,
      personCircleOutline,
      peopleCircleOutline,
      scanOutline,
      schoolOutline,
      constructOutline,
      printOutline,
      checkmarkDoneOutline,
      ribbonOutline,
      clipboardOutline,
      createOutline,
      documentTextOutline,
      gridOutline,
  trophyOutline,
  barChartOutline,
          idCardOutline,
          syncOutline,
          businessOutline,
          layersOutline,
          directCloudWeb,
          syncStatusSummary,
    };
  },
};
</script>

<style scoped>
.qz-panel-page {
  background-color: var(--qz-color-purple-bg, #efeefc);
}

.qz-panel-content {
  --background: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-panel-wrapper {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  padding-bottom: 70px;
}

/* 1. CABECERA HERO PÚRPURA QUEEZY */
.qz-panel-hero {
  background: linear-gradient(180deg, #6a5ae0 0%, #7668e3 85%, #efeefc 100%);
  padding-top: max(16px, env(safe-area-inset-top));
  padding-bottom: 14px;
  flex-shrink: 0;
}

.qz-hero-inner {
  max-width: 520px;
  margin: 0 auto;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.qz-panel-header-titles {
  display: flex;
  flex-direction: column;
}

.qz-panel-tag {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
  color: rgba(255, 255, 255, 0.85);
  text-transform: uppercase;
}

.qz-panel-title {
  margin: 2px 0 0 0;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 22px;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: -0.3px;
}

.qz-admin-badge {
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: var(--qz-radius-full, 9999px);
  padding: 4px 12px;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  backdrop-filter: blur(4px);
}

.qz-badge--teacher {
  background: rgba(112, 214, 245, 0.28);
  border-color: rgba(112, 214, 245, 0.5);
  color: #ffffff;
}

/* 2. CUERPO CON CUADRÍCULA QUEEZY (2 Columnas móvil, 3-4 en escritorio) */
.qz-panel-body {
  padding: 4px 16px 24px 16px;
  max-width: 520px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.qz-grid-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

@media (min-width: 720px) {
  .qz-hero-inner,
  .qz-panel-body {
    max-width: 1120px;
  }
  .qz-grid-container {
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
}

@media (min-width: 1024px) {
  .qz-grid-container {
    grid-template-columns: repeat(4, 1fr);
  }
}

/* TARJETAS ORGÁNICAS BUBBLY */
.qz-panel-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background-color: #ffffff;
  border-radius: var(--qz-radius-xl, 24px);
  padding: 18px 16px;
  min-height: 136px;
  border: 1px solid rgba(230, 230, 230, 0.6);
  box-shadow: 0 4px 16px rgba(12, 9, 42, 0.04);
  cursor: pointer;
  transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
  user-select: none;
  box-sizing: border-box;
}

.qz-panel-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(106, 90, 224, 0.12);
  border-color: rgba(106, 90, 224, 0.25);
}

.qz-panel-card:active {
  transform: scale(0.97);
}

/* SQUIRCLES DE ICONO CON COLORES PASTEL QUEEZY */
.qz-card-icon-squircle {
  width: 48px;
  height: 48px;
  border-radius: var(--qz-radius-md, 16px);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.qz-icon--purple {
  background-color: var(--qz-color-purple-bg, #efeefc);
  color: var(--qz-color-purple-primary, #6a5ae0);
}

.qz-icon--gray {
  background-color: #eef0f4;
  color: #64748b;
}

.qz-icon--cyan {
  background-color: var(--qz-color-cyan-bg, #e8f9fe);
  color: var(--qz-color-cyan, #70d6f5);
}

.qz-icon--green {
  background-color: var(--qz-color-green-bg, #eafbf1);
  color: var(--qz-color-green-correct, #53df83);
}

.qz-icon--gold {
  background-color: var(--qz-color-gold-bg, #fff6e7);
  color: var(--qz-color-gold, #ffae33);
}

.qz-icon--amber {
  background-color: #fff6e7;
  color: #d97706;
}

.qz-icon--coral {
  background-color: var(--qz-color-pink-bg, #fff0f3);
  color: var(--qz-color-pink-coral, #ff8fa2);
}

.qz-icon--gold-soft {
  background-color: #fff9ee;
  color: #e59822;
}

.qz-icon--lilac {
  background-color: var(--qz-color-purple-light, #e1def9);
  color: var(--qz-color-purple-soft, #9087e5);
}

/* TEXTOS DE LA TARJETA */
.qz-card-text {
  margin-top: 14px;
}

.qz-card-name {
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 15px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
  margin: 0 0 3px 0;
  letter-spacing: -0.1px;
}

.qz-card-sub {
  font-size: 12px;
  font-weight: 500;
  color: var(--qz-color-text-muted, #858494);
  margin: 0;
  line-height: 1.25;
}

/* PANTALLAS PEQUEÑAS */
@media (max-width: 340px) {
  .qz-grid-container {
    grid-template-columns: 1fr;
  }
}

/* Modo oscuro */
@media (prefers-color-scheme: dark) {
  body:not(.light) .qz-panel-page,
  body:not(.light) .qz-panel-content {
    --background: #120f24;
    background-color: #120f24;
  }

  body:not(.light) .qz-panel-hero {
    background: linear-gradient(180deg, #5a4ad1 0%, #352b6a 80%, #120f24 100%);
  }

  body:not(.light) .qz-panel-card {
    background-color: #1d1838;
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
  }

  body:not(.light) .qz-panel-card:hover {
    border-color: #7c6ef2;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.6);
  }

  body:not(.light) .qz-card-name {
    color: #f7f7fd;
  }

  body:not(.light) .qz-card-sub {
    color: #9e9bb8;
  }

  body:not(.light) .qz-icon--purple {
    background-color: rgba(124, 110, 242, 0.2);
    color: #a39bf0;
  }

  body:not(.light) .qz-icon--gray {
    background-color: rgba(148, 163, 184, 0.16);
    color: #94a3b8;
  }

  body:not(.light) .qz-icon--cyan {
    background-color: rgba(112, 214, 245, 0.2);
    color: #70d6f5;
  }

  body:not(.light) .qz-icon--green {
    background-color: rgba(83, 223, 131, 0.2);
    color: #53df83;
  }

  body:not(.light) .qz-icon--gold {
    background-color: rgba(255, 174, 51, 0.2);
    color: #ffae33;
  }

  body:not(.light) .qz-icon--coral {
    background-color: rgba(255, 143, 162, 0.2);
    color: #ff8fa2;
  }

  body:not(.light) .qz-icon--gold-soft {
    background-color: rgba(255, 174, 51, 0.2);
    color: #ffae33;
  }

  body:not(.light) .qz-icon--lilac {
    background-color: rgba(144, 135, 229, 0.2);
    color: #a39bf0;
  }
}

:global(body.dark) .qz-panel-page,
:global(body.dark) .qz-panel-content,
:global(html.dark) .qz-panel-page,
:global(html.dark) .qz-panel-content,
:global(.dark) .qz-panel-page,
:global(.dark) .qz-panel-content {
  --background: #120f24;
  background-color: #120f24;
}

:global(body.dark) .qz-panel-hero,
:global(html.dark) .qz-panel-hero,
:global(.dark) .qz-panel-hero {
  background: linear-gradient(180deg, #5a4ad1 0%, #352b6a 80%, #120f24 100%);
}

:global(body.dark) .qz-panel-card,
:global(html.dark) .qz-panel-card,
:global(.dark) .qz-panel-card {
  background-color: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
}

:global(body.dark) .qz-panel-card:hover,
:global(html.dark) .qz-panel-card:hover,
:global(.dark) .qz-panel-card:hover {
  border-color: #7c6ef2;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.6);
}

:global(body.dark) .qz-card-name,
:global(html.dark) .qz-card-name,
:global(.dark) .qz-card-name {
  color: #f7f7fd;
}

:global(body.dark) .qz-card-sub,
:global(html.dark) .qz-card-sub,
:global(.dark) .qz-card-sub {
  color: #9e9bb8;
}

:global(body.dark) .qz-icon--purple,
:global(html.dark) .qz-icon--purple,
:global(.dark) .qz-icon--purple {
  background-color: rgba(124, 110, 242, 0.2);
  color: #a39bf0;
}

:global(body.dark) .qz-icon--gray,
:global(html.dark) .qz-icon--gray,
:global(.dark) .qz-icon--gray {
  background-color: rgba(148, 163, 184, 0.16);
  color: #94a3b8;
}

:global(body.dark) .qz-icon--cyan,
:global(html.dark) .qz-icon--cyan,
:global(.dark) .qz-icon--cyan {
  background-color: rgba(112, 214, 245, 0.2);
  color: #70d6f5;
}

:global(body.dark) .qz-icon--green,
:global(html.dark) .qz-icon--green,
:global(.dark) .qz-icon--green {
  background-color: rgba(83, 223, 131, 0.2);
  color: #53df83;
}

:global(body.dark) .qz-icon--gold,
:global(html.dark) .qz-icon--gold,
:global(.dark) .qz-icon--gold {
  background-color: rgba(255, 174, 51, 0.2);
  color: #ffae33;
}

:global(body.dark) .qz-icon--coral,
:global(html.dark) .qz-icon--coral,
:global(.dark) .qz-icon--coral {
  background-color: rgba(255, 143, 162, 0.2);
  color: #ff8fa2;
}

:global(body.dark) .qz-icon--gold-soft,
:global(html.dark) .qz-icon--gold-soft,
:global(.dark) .qz-icon--gold-soft {
  background-color: rgba(255, 174, 51, 0.2);
  color: #ffae33;
}

:global(body.dark) .qz-icon--lilac,
:global(html.dark) .qz-icon--lilac,
:global(.dark) .qz-icon--lilac {
  background-color: rgba(144, 135, 229, 0.2);
  color: #a39bf0;
}

.qz-badge--student {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.qz-live-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  margin-left: 6px;
  border-radius: 9999px;
  background: #16a34a;
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
  vertical-align: middle;
}
</style>

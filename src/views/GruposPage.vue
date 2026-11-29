<template>
  <ion-page class="ion-page qz-groups-page">
    <ion-content :fullscreen="true" class="qz-groups-content">
      <div class="qz-groups-wrapper">
        <!-- 1. HERO HEADER QUEEZY -->
        <div class="qz-hero-header">
          <div class="qz-hero-top-row">
            <button class="qz-back-btn" @click="goBack" title="Regresar">
              <ion-icon :icon="arrowBackOutline"></ion-icon>
            </button>
            <span class="qz-hero-tag">GESTIÓN ACADÉMICA · GRUPOS</span>
          </div>

          <div class="qz-hero-title-row">
            <div>
              <h1 class="qz-hero-title">Grupos · {{ curso?.name || "Curso" }}</h1>
              <p class="qz-hero-subtitle">
                Organización de equipos de trabajo y asignación de estudiantes para actividades grupales.
              </p>
            </div>

            <!-- Acciones Principales -->
            <div v-if="canManageGroups" class="qz-hero-actions">
              <button
                class="qz-header-btn qz-btn-danger"
                @click="emptyAllGroups"
                title="Remover a todos los estudiantes de los grupos"
              >
                <ion-icon :icon="trashOutline"></ion-icon>
                <span>Vaciar Grupos</span>
              </button>

              <button
                class="qz-header-btn qz-btn-secondary"
                @click="shuffleAssignStudents"
                title="Distribuir aleatoriamente a los estudiantes sin grupo"
              >
                <ion-icon :icon="shuffleOutline"></ion-icon>
                <span>Asignar Aleatorio</span>
              </button>

              <button
                class="qz-header-btn qz-btn-primary"
                @click="openCreateGroupModal"
              >
                <ion-icon :icon="addCircleOutline"></ion-icon>
                <span>Crear Grupo</span>
              </button>
            </div>
          </div>

          <!-- Píldoras de Estadísticas del Curso -->
          <div class="qz-stats-row">
            <div class="qz-stat-pill">
              <span class="qz-stat-label">AÑO LECTIVO</span>
              <span class="qz-stat-value">{{ selectedYear }}</span>
            </div>
            <div class="qz-stat-pill">
              <span class="qz-stat-label">GRUPOS ACTIVOS</span>
              <span class="qz-stat-value">{{ gruposValidos.length }}</span>
            </div>
            <div class="qz-stat-pill">
              <span class="qz-stat-label">ESTUDIANTES ASIGNADOS</span>
              <span class="qz-stat-value">{{ totalAssignedStudents }}</span>
            </div>
            <div
              class="qz-stat-pill"
              :class="{ 'qz-stat-pill--warning': usersWithoutGroup.length > 0 }"
            >
              <span class="qz-stat-label">SIN GRUPO</span>
              <span class="qz-stat-value">{{ usersWithoutGroup.length }}</span>
            </div>
          </div>
        </div>

        <!-- 2. CUERPO DE LA PÁGINA -->
        <div class="qz-groups-body">
          <!-- BARRA DE BÚSQUEDA Y FILTRADO -->
          <div class="qz-search-bar-wrap">
            <div class="qz-search-input-box">
              <ion-icon :icon="searchOutline" class="qz-search-icon"></ion-icon>
              <input
                type="text"
                v-model="searchQuery"
                placeholder="Buscar estudiante por nombre, apellido o código..."
                class="qz-search-input"
              />
              <button
                v-if="searchQuery"
                class="qz-search-clear-btn"
                @click="searchQuery = ''"
              >
                <ion-icon :icon="closeOutline"></ion-icon>
              </button>
            </div>
          </div>

          <!-- SECCIÓN: ESTUDIANTES SIN GRUPO -->
          <div class="qz-unassigned-section" :class="{ 'qz-unassigned-section--empty': usersWithoutGroup.length === 0 }">
            <div class="qz-unassigned-header">
              <div class="qz-unassigned-title-wrap">
                <div class="qz-unassigned-icon-squircle" :class="{ 'is-ok': usersWithoutGroup.length === 0 }">
                  <ion-icon :icon="usersWithoutGroup.length === 0 ? checkmarkCircleOutline : alertCircleOutline"></ion-icon>
                </div>
                <div>
                  <h3 class="qz-unassigned-title">
                    Estudiantes sin Grupo
                    <span class="qz-count-badge" :class="usersWithoutGroup.length === 0 ? 'qz-count-badge--success' : 'qz-count-badge--warning'">
                      {{ filteredUsersWithoutGroup.length }}
                    </span>
                  </h3>
                  <p class="qz-unassigned-desc">
                    {{
                      usersWithoutGroup.length === 0
                        ? "Todos los estudiantes están asignados a un grupo de trabajo."
                        : "Estudiantes que aún no pertenecen a ningún grupo en este curso y año lectivo."
                    }}
                  </p>
                </div>
              </div>

              <div v-if="usersWithoutGroup.length > 0 && canManageGroups" class="qz-unassigned-actions">
                <button class="qz-btn-mini-shuffle" @click="shuffleAssignStudents">
                  <ion-icon :icon="shuffleOutline"></ion-icon>
                  <span>Distribuir Todos</span>
                </button>
              </div>
            </div>

            <!-- Chips de Estudiantes sin Grupo -->
            <div v-if="filteredUsersWithoutGroup.length > 0" class="qz-chips-container">
              <div
                v-for="student in filteredUsersWithoutGroup"
                :key="student.id"
                class="qz-student-chip qz-student-chip--unassigned"
              >
                <div class="qz-chip-avatar">{{ getInitials(student) }}</div>
                <div class="qz-chip-info">
                  <span class="qz-chip-name">{{ student.lastName }} {{ student.name }}</span>
                  <span class="qz-chip-code" v-if="student.code">{{ student.code }}</span>
                </div>
                <button
                  v-if="canManageGroups"
                  class="qz-chip-action-btn qz-chip-action-btn--assign"
                  title="Asignar a un grupo"
                  @click.stop="openModal(student.id)"
                >
                  <ion-icon :icon="addOutline"></ion-icon>
                  <span>Asignar</span>
                </button>
              </div>
            </div>
          </div>

          <!-- LISTA / GRID DE GRUPOS ACTIVOS -->
          <div class="qz-groups-section-header">
            <div>
              <h2 class="qz-section-title">Grupos de Trabajo</h2>
              <p class="qz-section-subtitle">
                Revisa los integrantes de cada grupo. Usa los botones rápidos para mover o retirar miembros.
              </p>
            </div>
          </div>

          <!-- Estado Vacío: No hay grupos creados -->
          <div v-if="gruposValidos.length === 0" class="qz-empty-card">
            <ion-icon :icon="peopleOutline" class="qz-empty-icon"></ion-icon>
            <h4 class="qz-empty-title">Aún no hay grupos creados</h4>
            <p class="qz-empty-desc">
              Crea los grupos de trabajo para este curso para comenzar a organizar a los estudiantes.
            </p>
            <button
              v-if="canManageGroups"
              class="qz-modal-btn qz-btn--confirm"
              style="width: auto; padding: 10px 24px;"
              @click="openCreateGroupModal"
            >
              <ion-icon :icon="addCircleOutline" style="margin-right: 6px;"></ion-icon>
              Crear Grupos
            </button>
          </div>

          <!-- Grid de Tarjetas de Grupo -->
          <div v-else class="qz-groups-grid">
            <div
              v-for="grupo in filteredGrupos"
              :key="grupo.id"
              class="qz-group-card"
            >
              <!-- Cabecera de la Tarjeta del Grupo -->
              <div class="qz-group-card-header">
                <div class="qz-group-header-info">
                  <div class="qz-group-avatar-squircle">
                    {{ getGroupBadge(grupo.name) }}
                  </div>
                  <div>
                    <h3 class="qz-group-name">{{ grupo.name }}</h3>
                    <div class="qz-group-meta">
                      <span
                        class="qz-members-count-pill"
                        :class="grupo.members && grupo.members.length > 0 ? 'is-active' : 'is-empty'"
                      >
                        {{ grupo.members ? grupo.members.length : 0 }}
                        {{ (grupo.members ? grupo.members.length : 0) === 1 ? "integrante" : "integrantes" }}
                      </span>
                    </div>
                  </div>
                </div>

                <!-- Botones de Acción de Grupo -->
                <div v-if="canManageGroups" class="qz-group-card-actions">
                  <button
                    class="qz-group-tool-btn qz-tool-btn--add"
                    title="Agregar estudiante a este grupo"
                    @click.stop="openAddStudentModal(grupo.id)"
                  >
                    <ion-icon :icon="addOutline"></ion-icon>
                    <span>Agregar</span>
                  </button>

                  <button
                    class="qz-group-tool-btn qz-tool-btn--edit"
                    title="Editar nombre del grupo"
                    @click.stop="openEditGroupModal(grupo)"
                  >
                    <ion-icon :icon="createOutline"></ion-icon>
                  </button>

                  <button
                    class="qz-group-tool-btn qz-tool-btn--delete"
                    title="Eliminar grupo"
                    @click.stop="deleteGroup(grupo)"
                  >
                    <ion-icon :icon="trashOutline"></ion-icon>
                  </button>
                </div>
              </div>

              <!-- Lista de Integrantes (Compacta y visible de un vistazo) -->
              <div class="qz-group-members-container">
                <div v-if="grupo.members && grupo.members.length > 0" class="qz-members-chips-grid">
                  <div
                    v-for="member in grupo.members"
                    :key="member.id"
                    class="qz-student-chip"
                    :class="{ 'is-match': searchQuery && matchesSearch(member) }"
                  >
                    <div class="qz-chip-avatar">{{ getInitials(member) }}</div>
                    <div class="qz-chip-info">
                      <span class="qz-chip-name">{{ member.lastName }} {{ member.name }}</span>
                      <span class="qz-chip-code" v-if="member.code">{{ member.code }}</span>
                    </div>
                    <div v-if="canManageGroups" class="qz-chip-actions">
                      <button
                        class="qz-chip-icon-btn qz-icon-btn--move"
                        title="Mover a otro grupo"
                        @click.stop="openModal(member.id)"
                      >
                        <ion-icon :icon="swapHorizontalOutline"></ion-icon>
                      </button>
                      <button
                        class="qz-chip-icon-btn qz-icon-btn--remove"
                        title="Sacar de este grupo"
                        @click.stop="removeMember(grupo.id, member.id)"
                      >
                        <ion-icon :icon="closeOutline"></ion-icon>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Empty state para grupo sin miembros -->
                <div v-else class="qz-group-empty-state">
                  <span class="qz-empty-text">Sin integrantes asignados todavía.</span>
                  <button
                    v-if="canManageGroups"
                    class="qz-btn-add-member-link"
                    @click="openAddStudentModal(grupo.id)"
                  >
                    + Asignar estudiante
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- =============================================================== -->
      <!-- MODAL 1: CAMBIO / ASIGNACIÓN DE GRUPO                           -->
      <!-- =============================================================== -->
      <ion-modal
        :is-open="isModalOpen"
        @didDismiss="closeModal"
        :breakpoints="[0.4, 0.65, 0.9]"
        :initial-breakpoint="0.65"
        class="qz-modal-modern"
      >
        <div class="qz-modal-container">
          <div class="qz-modal-header">
            <div>
              <span class="qz-modal-tag">REASIGNACIÓN DE EQUIPO</span>
              <h3 class="qz-modal-title">Mover a Nuevo Grupo</h3>
            </div>
            <button class="qz-modal-close-btn" @click="closeModal" title="Cerrar">
              <ion-icon :icon="closeOutline"></ion-icon>
            </button>
          </div>

          <div class="qz-modal-body">
            <!-- Tarjeta Resumen del Estudiante Seleccionado -->
            <div class="qz-selected-student-card" v-if="selectedStudentObj">
              <div class="qz-student-avatar-squircle">
                {{ getInitials(selectedStudentObj) }}
              </div>
              <div class="qz-student-card-details">
                <h4 class="qz-student-fullname">
                  {{ selectedStudentObj.lastName }} {{ selectedStudentObj.name }}
                </h4>
                <p class="qz-student-code-text">
                  Código: <strong>{{ selectedStudentObj.code || "S/C" }}</strong>
                </p>
              </div>
            </div>

            <div class="qz-modal-form">
              <div class="qz-field-group">
                <label class="qz-field-label">Seleccione el Grupo de Destino</label>
                <div class="qz-select-wrapper">
                  <ion-icon :icon="peopleOutline" class="qz-field-icon"></ion-icon>
                  <ion-select
                    v-model="grupoId"
                    interface="popover"
                    :interface-options="{ cssClass: 'qz-popover-filter' }"
                    placeholder="Seleccione un grupo..."
                    class="qz-compact-select"
                  >
                    <ion-select-option
                      v-for="grupoEnLista in gruposValidos"
                      :key="grupoEnLista.id"
                      :value="grupoEnLista.id"
                    >
                      {{ grupoEnLista.name }} ({{ grupoEnLista.members ? grupoEnLista.members.length : 0 }} integrantes)
                    </ion-select-option>
                  </ion-select>
                </div>
              </div>
            </div>

            <div class="qz-modal-footer">
              <button class="qz-modal-btn qz-btn--cancel" @click="closeModal">
                Cancelar
              </button>
              <button
                class="qz-modal-btn qz-btn--confirm"
                :disabled="!grupoId"
                @click="confirm"
              >
                Confirmar Traslado
              </button>
            </div>
          </div>
        </div>
      </ion-modal>

      <!-- =============================================================== -->
      <!-- MODAL 2: AGREGAR ESTUDIANTE A GRUPO ESPECÍFICO                  -->
      <!-- =============================================================== -->
      <ion-modal
        :is-open="isAddStudentModalOpen"
        @didDismiss="closeAddStudentModal"
        :breakpoints="[0.4, 0.7, 0.95]"
        :initial-breakpoint="0.7"
        class="qz-modal-modern"
      >
        <div class="qz-modal-container">
          <div class="qz-modal-header">
            <div>
              <span class="qz-modal-tag">ASIGNACIÓN DIRECTA</span>
              <h3 class="qz-modal-title">Agregar a {{ getTargetGroupName() }}</h3>
            </div>
            <button class="qz-modal-close-btn" @click="closeAddStudentModal" title="Cerrar">
              <ion-icon :icon="closeOutline"></ion-icon>
            </button>
          </div>

          <div class="qz-modal-body">
            <div class="qz-modal-form">
              <div class="qz-field-group">
                <label class="qz-field-label">Seleccionar Estudiante del Curso</label>
                <div class="qz-select-wrapper">
                  <ion-icon :icon="personCircleOutline" class="qz-field-icon"></ion-icon>
                  <ion-select
                    v-model="studentToAddId"
                    interface="popover"
                    :interface-options="{ cssClass: 'qz-popover-filter' }"
                    placeholder="Seleccione un estudiante..."
                    class="qz-compact-select"
                  >
                    <ion-select-option
                      v-for="student in studentsListForSelect"
                      :key="student.id"
                      :value="student.id"
                    >
                      {{ student.label }}
                    </ion-select-option>
                  </ion-select>
                </div>
              </div>

              <div class="qz-form-tip">
                Nota: Si el estudiante ya pertenecía a otro grupo, se trasladará automáticamente a este nuevo grupo.
              </div>
            </div>

            <div class="qz-modal-footer">
              <button class="qz-modal-btn qz-btn--cancel" @click="closeAddStudentModal">
                Cancelar
              </button>
              <button
                class="qz-modal-btn qz-btn--confirm"
                :disabled="!studentToAddId"
                @click="confirmAddStudent"
              >
                Agregar al Grupo
              </button>
            </div>
          </div>
        </div>
      </ion-modal>

      <!-- =============================================================== -->
      <!-- MODAL 3: CREAR NUEVOS GRUPOS EN LOTE                            -->
      <!-- =============================================================== -->
      <ion-modal
        :is-open="isCreateGroupModalOpen"
        @didDismiss="closeCreateGroupModal"
        :breakpoints="[0.3, 0.55, 0.8]"
        :initial-breakpoint="0.55"
        class="qz-modal-modern"
      >
        <div class="qz-modal-container">
          <div class="qz-modal-header">
            <div>
              <span class="qz-modal-tag">NUEVOS GRUPOS</span>
              <h3 class="qz-modal-title">Crear Grupos</h3>
            </div>
            <button class="qz-modal-close-btn" @click="closeCreateGroupModal" title="Cerrar">
              <ion-icon :icon="closeOutline"></ion-icon>
            </button>
          </div>

          <div class="qz-modal-body">
            <div class="qz-modal-form">
              <div class="qz-field-group">
                <label class="qz-field-label">Cantidad de grupos a crear</label>
                <div class="qz-native-input-wrapper">
                  <ion-icon :icon="peopleOutline" class="qz-field-icon"></ion-icon>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    v-model="numberOfGroupsToCreate"
                    placeholder="Ej. 5"
                    class="qz-native-input"
                  />
                </div>
              </div>

              <div class="qz-form-tip">
                Nota: Los grupos se nombrarán automáticamente siguiendo la secuencia (ej.
                <em>Grupo {{ gruposValidos.length + 1 }}</em>,
                <em>Grupo {{ gruposValidos.length + 2 }}</em>...).
              </div>
            </div>

            <div class="qz-modal-footer">
              <button class="qz-modal-btn qz-btn--cancel" @click="closeCreateGroupModal">
                Cancelar
              </button>
              <button class="qz-modal-btn qz-btn--confirm" @click="confirmCreateGroup">
                Crear Grupos
              </button>
            </div>
          </div>
        </div>
      </ion-modal>

      <!-- =============================================================== -->
      <!-- MODAL 4: EDITAR NOMBRE DE GRUPO                                 -->
      <!-- =============================================================== -->
      <ion-modal
        :is-open="isEditGroupModalOpen"
        @didDismiss="closeEditGroupModal"
        :breakpoints="[0.3, 0.55, 0.8]"
        :initial-breakpoint="0.55"
        class="qz-modal-modern"
      >
        <div class="qz-modal-container">
          <div class="qz-modal-header">
            <div>
              <span class="qz-modal-tag">CONFIGURACIÓN</span>
              <h3 class="qz-modal-title">Editar Grupo</h3>
            </div>
            <button class="qz-modal-close-btn" @click="closeEditGroupModal" title="Cerrar">
              <ion-icon :icon="closeOutline"></ion-icon>
            </button>
          </div>

          <div class="qz-modal-body">
            <div class="qz-modal-form">
              <div class="qz-field-group">
                <label class="qz-field-label">Nombre del grupo</label>
                <div class="qz-native-input-wrapper">
                  <ion-icon :icon="createOutline" class="qz-field-icon"></ion-icon>
                  <input
                    type="text"
                    v-model="editGroupName"
                    placeholder="Ingrese el nombre del grupo"
                    class="qz-native-input"
                  />
                </div>
              </div>
            </div>

            <div class="qz-modal-footer">
              <button class="qz-modal-btn qz-btn--cancel" @click="closeEditGroupModal">
                Cancelar
              </button>
              <button
                class="qz-modal-btn qz-btn--confirm"
                :disabled="!editGroupName.trim()"
                @click="confirmEditGroup"
              >
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script>
import axios from "axios";
import { ref, computed } from "vue";
import { QuizSinNotas, tokenHeader, usuarioGet } from "../globalService";
import { useRoute, useRouter } from "vue-router";
import {
  onIonViewWillEnter,
  IonPage,
  IonContent,
  IonIcon,
  IonModal,
  IonSelect,
  IonSelectOption,
  alertController,
} from "@ionic/vue";

import {
  addOutline,
  addCircleOutline,
  createOutline,
  peopleOutline,
  personCircleOutline,
  swapHorizontalOutline,
  trashOutline,
  shuffleOutline,
  searchOutline,
  closeOutline,
  arrowBackOutline,
  checkmarkCircleOutline,
  alertCircleOutline,
} from "ionicons/icons";

export default {
  components: {
    IonPage,
    IonContent,
    IonIcon,
    IonModal,
    IonSelect,
    IonSelectOption,
  },
  setup() {
    const router = useRouter();
    const mroute = useRoute();
    const logedUser = usuarioGet();
    const userCourses = JSON.parse(
      localStorage.getItem("cursosUsuario") || "[]",
    );
    const currentCourseId = parseInt(mroute.params.cursoId, 10);
    const { cursoId, selectedYear } = mroute.params;

    const canManageGroups = computed(() => {
      if (["admin", "director", "coordinator"].includes(logedUser.rol)) {
        return true;
      }
      const courseAssignment = userCourses.find(
        (course) => course.id === currentCourseId && course.active,
      );
      return courseAssignment && courseAssignment.rol === "admin";
    });

    const curso = ref(null);
    const usuario = ref(null);
    const grupos = ref([]);
    const allStudents = ref([]);
    const usersWithoutGroup = ref([]);
    const searchQuery = ref("");

    // Modales y formularios
    const isModalOpen = ref(false);
    const isCreateGroupModalOpen = ref(false);
    const isEditGroupModalOpen = ref(false);
    const isAddStudentModalOpen = ref(false);

    const grupoId = ref(null);
    const userId = ref(null);
    const studentToAddId = ref(null);
    const targetGroupId = ref(null);
    const numberOfGroupsToCreate = ref(1);
    const editGroupName = ref("");
    const currentEditingGroup = ref(null);

    const mensajeAlerta = ref({
      header: "",
      subHeader: "",
      message: "",
      active: false,
      buttons: [],
    });

    const goBack = () => {
      router.back();
    };

    const getInitials = (user) => {
      if (!user) return "EST";
      const first = (user.name || "").trim().charAt(0);
      const last = (user.lastName || "").trim().charAt(0);
      return (first + last).toUpperCase() || "EST";
    };

    const getGroupBadge = (name) => {
      if (!name) return "GR";
      const parts = name.split(" ");
      if (parts.length >= 2 && !isNaN(parts[1])) {
        return `G${parts[1]}`;
      }
      return name.substring(0, 2).toUpperCase();
    };

    const gruposValidos = computed(() => {
      return grupos.value.filter((g) => g.id !== 0 && (g.active === true || g.active == 1));
    });

    const totalAssignedStudents = computed(() => {
      return gruposValidos.value.reduce(
        (sum, g) => sum + (g.members ? g.members.length : 0),
        0,
      );
    });

    const matchesSearch = (user) => {
      if (!searchQuery.value) return true;
      const q = searchQuery.value.toLowerCase().trim();
      const fullName = `${user.lastName || ""} ${user.name || ""}`.toLowerCase();
      const code = (user.code || "").toLowerCase();
      return fullName.includes(q) || code.includes(q);
    };

    const filteredUsersWithoutGroup = computed(() => {
      if (!searchQuery.value) return usersWithoutGroup.value;
      return usersWithoutGroup.value.filter(matchesSearch);
    });

    const filteredGrupos = computed(() => {
      if (!searchQuery.value) return gruposValidos.value;
      // Si hay búsqueda, mostrar los grupos que coincidan en nombre o que contengan integrantes que coincidan
      const q = searchQuery.value.toLowerCase().trim();
      return gruposValidos.value.filter((grupo) => {
        const nameMatch = (grupo.name || "").toLowerCase().includes(q);
        const memberMatch = (grupo.members || []).some(matchesSearch);
        return nameMatch || memberMatch;
      });
    });

    const selectedStudentObj = computed(() => {
      if (!userId.value) return null;
      return (
        allStudents.value.find((s) => s.id === userId.value) ||
        usersWithoutGroup.value.find((s) => s.id === userId.value) ||
        null
      );
    });

    const studentsListForSelect = computed(() => {
      const list = [];
      usersWithoutGroup.value.forEach((s) => {
        list.push({
          id: s.id,
          label: `${s.lastName || ""} ${s.name || ""} (Sin grupo)`,
        });
      });
      const unassignedIds = new Set(usersWithoutGroup.value.map((s) => s.id));
      allStudents.value.forEach((s) => {
        if (!unassignedIds.has(s.id)) {
          list.push({
            id: s.id,
            label: `${s.lastName || ""} ${s.name || ""}`,
          });
        }
      });
      return list;
    });

    const getTargetGroupName = () => {
      if (!targetGroupId.value) return "Grupo";
      const found = gruposValidos.value.find((g) => g.id === targetGroupId.value);
      return found ? found.name : "Grupo";
    };

    // =========================================================================
    // MODAL CAMBIO DE GRUPO
    // =========================================================================
    const openModal = async (selectedUserId) => {
      if ((await QuizSinNotas(cursoId, usuario)).length > 0) {
        mensajeAlerta.value.header = "Hay cuestionarios grupales sin calificar";
        mensajeAlerta.value.subHeader = "¿Seguro que desea mover al estudiante?";
        mensajeAlerta.value.message = `<strong>Los cuestionarios pendientes son:</strong><br><ul><li>${(
          await QuizSinNotas(cursoId, usuario)
        )
          .map((quiz) => quiz.title)
          .join("<br></li></ul><ul><li>")}</li></ul>`;

        mensajeAlerta.value.buttons = [
          { text: "Cancelar", role: "cancel" },
          {
            text: "Continuar",
            role: "confirm",
            handler: () => {
              userId.value = selectedUserId;
              grupoId.value = null;
              isModalOpen.value = true;
            },
          },
        ];
        mensajeAlerta.value.active = true;
        await presentAlert();
        return;
      }

      userId.value = selectedUserId;
      grupoId.value = null;
      isModalOpen.value = true;
    };

    const closeModal = () => {
      isModalOpen.value = false;
      userId.value = null;
      grupoId.value = null;
    };

    const confirm = async () => {
      if (!grupoId.value || grupoId.value === 0) {
        alert("Por favor seleccione un grupo de destino válido.");
        return;
      }

      const data = {
        groupId: grupoId.value,
        userId: userId.value,
        code: "admin",
        year: parseInt(selectedYear, 10),
        active: true,
      };

      try {
        await axios.post(`/users/${userId.value}/groups`, data, {
          headers: tokenHeader(),
        });
        closeModal();
        await loadAllGroupData();
      } catch (error) {
        console.error("Error moving user to group:", error);
        alert("Error al mover el estudiante de grupo. Intente nuevamente.");
      }
    };

    // =========================================================================
    // MODAL AGREGAR ESTUDIANTE A GRUPO
    // =========================================================================
    const openAddStudentModal = (groupId) => {
      targetGroupId.value = groupId;
      studentToAddId.value = null;
      isAddStudentModalOpen.value = true;
    };

    const closeAddStudentModal = () => {
      isAddStudentModalOpen.value = false;
      targetGroupId.value = null;
      studentToAddId.value = null;
    };

    const confirmAddStudent = async () => {
      if (!studentToAddId.value || !targetGroupId.value) {
        alert("Por favor seleccione un estudiante.");
        return;
      }

      const data = {
        groupId: targetGroupId.value,
        userId: studentToAddId.value,
        code: "admin",
        year: parseInt(selectedYear, 10),
        active: true,
      };

      try {
        await axios.post(`/users/${studentToAddId.value}/groups`, data, {
          headers: tokenHeader(),
        });
        closeAddStudentModal();
        await loadAllGroupData();
      } catch (error) {
        console.error("Error adding student to group:", error);
        alert("Error al agregar el estudiante al grupo.");
      }
    };

    // =========================================================================
    // MODAL CREAR GRUPOS
    // =========================================================================
    const openCreateGroupModal = async () => {
      if ((await QuizSinNotas(cursoId, usuario, true)).length > 0) {
        mensajeAlerta.value.header = "Hay cuestionarios grupales sin calificar";
        mensajeAlerta.value.subHeader = "¿Seguro que desea crear un grupo?";
        mensajeAlerta.value.message = `Los cuestionarios sin calificar son:<br><ul><li>${(
          await QuizSinNotas(cursoId, usuario, true)
        )
          .map((quiz) => quiz.title)
          .join("<br></li></ul><ul><li>")}</li></ul>`;

        mensajeAlerta.value.buttons = [
          { text: "Cancelar", role: "cancel" },
          {
            text: "Crear",
            role: "confirm",
            handler: () => {
              numberOfGroupsToCreate.value = 1;
              isCreateGroupModalOpen.value = true;
            },
          },
        ];
        mensajeAlerta.value.active = true;
        await presentAlert();
        return;
      }

      numberOfGroupsToCreate.value = 1;
      isCreateGroupModalOpen.value = true;
    };

    const closeCreateGroupModal = () => {
      isCreateGroupModalOpen.value = false;
    };

    const confirmCreateGroup = async () => {
      const numGroups = parseInt(numberOfGroupsToCreate.value, 10);
      if (isNaN(numGroups) || numGroups < 1) {
        alert("Por favor ingrese una cantidad válida mayor a 0");
        return;
      }

      try {
        const baseGroupCount = gruposValidos.value.length;

        for (let i = 0; i < numGroups; i++) {
          const groupName = `Grupo ${baseGroupCount + i + 1}`;
          const data = {
            name: groupName,
            courseId: parseInt(cursoId, 10),
            instituteId: curso.value.institute.id,
            year: parseInt(selectedYear, 10),
            exist: true,
            active: true,
          };

          await axios.post("/groups", data, {
            headers: tokenHeader(),
          });
        }

        closeCreateGroupModal();
        await loadAllGroupData();
      } catch (error) {
        console.error("Error creating group:", error);
        alert("Error al crear los grupos. Por favor intente nuevamente.");
      }
    };

    // =========================================================================
    // MODAL EDITAR GRUPO
    // =========================================================================
    const openEditGroupModal = async (grupo) => {
      currentEditingGroup.value = grupo;
      editGroupName.value = grupo.name;

      if ((await QuizSinNotas(cursoId, usuario)).length > 0) {
        mensajeAlerta.value.header = "Hay cuestionarios grupales sin calificar";
        mensajeAlerta.value.subHeader = "¿Seguro que desea editar el grupo?";
        mensajeAlerta.value.message = `<strong>Los cuestionarios sin calificar son:</strong><br><ul><li>${(
          await QuizSinNotas(cursoId, usuario)
        )
          .map((quiz) => quiz.title)
          .join("<br></li></ul><ul><li>")}</li></ul>`;

        mensajeAlerta.value.buttons = [
          { text: "Cancelar", role: "cancel" },
          {
            text: "Editar",
            role: "confirm",
            handler: () => {
              isEditGroupModalOpen.value = true;
            },
          },
        ];
        mensajeAlerta.value.active = true;
        await presentAlert();
        return;
      }

      isEditGroupModalOpen.value = true;
    };

    const closeEditGroupModal = () => {
      isEditGroupModalOpen.value = false;
      currentEditingGroup.value = null;
      editGroupName.value = "";
    };

    const confirmEditGroup = async () => {
      if (!editGroupName.value.trim() || !currentEditingGroup.value) {
        alert("Por favor ingrese un nombre para el grupo");
        return;
      }

      try {
        const data = {
          name: editGroupName.value.trim(),
          courseId: parseInt(cursoId, 10),
          instituteId: curso.value.institute.id,
          year: parseInt(selectedYear, 10),
          exist: true,
          active: true,
        };

        await axios.patch(`/groups/${currentEditingGroup.value.id}`, data, {
          headers: tokenHeader(),
        });

        closeEditGroupModal();
        await loadAllGroupData();
      } catch (error) {
        console.error("Error updating group:", error);
        alert("Error al actualizar el grupo.");
      }
    };

    // =========================================================================
    // ELIMINAR GRUPO & REMOVER MIEMBRO
    // =========================================================================
    const removeMember = async (groupId, miembroId) => {
      try {
        await axios.patch(
          `/groups/${groupId}/users`,
          {
            userIdToUpdate: miembroId,
            active: false,
          },
          { headers: tokenHeader() },
        );
        await loadAllGroupData();
      } catch (error) {
        console.error("Error removing member from group:", error);
        alert("Error al remover el estudiante del grupo.");
      }
    };

    const deleteGroup = async (group) => {
      if ((await QuizSinNotas(cursoId, usuario)).length > 0) {
        mensajeAlerta.value.header = "Hay cuestionarios grupales sin calificar";
        mensajeAlerta.value.subHeader = "¿Seguro que desea eliminar el grupo?";
        mensajeAlerta.value.message = `<strong>Los cuestionarios sin calificar son:</strong><br><ul><li>${(
          await QuizSinNotas(cursoId, usuario)
        )
          .map((quiz) => quiz.title)
          .join("<br></li></ul><ul><li>")}</li></ul>`;

        mensajeAlerta.value.buttons = [
          { text: "Cancelar", role: "cancel" },
          {
            text: "Eliminar",
            role: "confirm",
            handler: () => {
              confirmDeleteGroup(group);
            },
          },
        ];
        mensajeAlerta.value.active = true;
        await presentAlert();
        return;
      }

      confirmDeleteGroup(group);
    };

    const confirmDeleteGroup = async (group) => {
      const alert = await alertController.create({
        header: "Eliminar Grupo",
        message: `¿Está seguro de que desea eliminar el grupo "${group.name}"? Los estudiantes volverán automáticamente a la lista de estudiantes sin grupo.`,
        buttons: [
          { text: "Cancelar", role: "cancel" },
          {
            text: "Eliminar",
            role: "destructive",
            handler: async () => {
              try {
                // Inactivar (borrado lógico seguro en backend)
                await axios.patch(
                  `/groups/${group.id}`,
                  {
                    name: group.name,
                    courseId: parseInt(cursoId, 10),
                    instituteId: curso.value?.institute?.id,
                    year: parseInt(selectedYear, 10),
                    active: false,
                    exist: false,
                  },
                  { headers: tokenHeader() },
                );

                await loadAllGroupData();
              } catch (error) {
                console.error("Error deleting group:", error);
                window.alert("Ocurrió un error al intentar eliminar el grupo.");
              }
            },
          },
        ],
      });

      await alert.present();
    };

    const emptyAllGroups = async () => {
      const alert = await alertController.create({
        header: "Vaciar Todos los Grupos",
        message:
          "¿Está seguro de que desea remover todos los estudiantes de todos los grupos? Quedarán en la lista de 'Sin grupo'.",
        buttons: [
          { text: "Cancelar", role: "cancel" },
          {
            text: "Vaciar Todo",
            role: "destructive",
            handler: async () => {
              try {
                const groupsToEmpty = gruposValidos.value;

                for (const group of groupsToEmpty) {
                  for (const member of group.members || []) {
                    await axios.patch(
                      `/groups/${group.id}/users`,
                      {
                        userIdToUpdate: member.id,
                        active: false,
                      },
                      { headers: tokenHeader() },
                    );
                  }
                }

                await loadAllGroupData();
              } catch (error) {
                console.error("Error emptying groups:", error);
                window.alert("Error al vaciar los grupos.");
              }
            },
          },
        ],
      });
      await alert.present();
    };

    // =========================================================================
    // ASIGNACIÓN ALEATORIA EQUITATIVA
    // =========================================================================
    const shuffleAssignStudents = async () => {
      if (gruposValidos.value.length === 0) {
        window.alert("No existen grupos creados para asignar estudiantes.");
        return;
      }

      if (usersWithoutGroup.value.length === 0) {
        window.alert("No hay estudiantes sin grupo pendientes por asignar.");
        return;
      }

      const confirmAlert = await alertController.create({
        header: "Asignación Aleatoria",
        message: `¿Desea asignar a los ${usersWithoutGroup.value.length} estudiantes sin grupo de forma equitativa entre los ${gruposValidos.value.length} grupos activos?`,
        buttons: [
          { text: "Cancelar", role: "cancel" },
          {
            text: "Asignar",
            role: "confirm",
            handler: async () => {
              try {
                const studentsToAssign = [...usersWithoutGroup.value].sort(
                  () => 0.5 - Math.random(),
                );

                const groupSizes = gruposValidos.value.map((g) => ({
                  id: g.id,
                  count: g.members ? g.members.length : 0,
                }));

                for (const student of studentsToAssign) {
                  groupSizes.sort((a, b) => a.count - b.count);
                  const targetGroup = groupSizes[0];

                  const data = {
                    groupId: targetGroup.id,
                    userId: student.id,
                    code: "admin",
                    year: parseInt(selectedYear, 10),
                    active: true,
                  };

                  await axios.post(`/users/${student.id}/groups`, data, {
                    headers: tokenHeader(),
                  });
                  targetGroup.count++;
                }

                await loadAllGroupData();
              } catch (error) {
                console.error("Error en asignación aleatoria:", error);
                window.alert("Ocurrió un error al asignar los estudiantes.");
              }
            },
          },
        ],
      });
      await confirmAlert.present();
    };

    const presentAlert = async () => {
      const alert = await alertController.create({
        header: mensajeAlerta.value.header || "Aviso",
        subHeader: mensajeAlerta.value.subHeader || "",
        message: mensajeAlerta.value.message || "",
        buttons: mensajeAlerta.value.buttons || [
          { text: "OK", role: "cancel" },
        ],
      });
      await alert.present();
    };

    // =========================================================================
    // CARGA DE DATOS CENTRALIZADA
    // =========================================================================
    const loadAllGroupData = async () => {
      try {
        // 1. Cargar datos del curso
        curso.value = (
          await axios.get(`/courses/${cursoId}`, { headers: tokenHeader() })
        ).data;
        usuario.value = usuarioGet();

        // 2. Cargar todos los estudiantes matriculados
        const studentsResp = await axios.get(
          `/courses/${cursoId}/users?year=${selectedYear}`,
          { headers: tokenHeader() },
        );
        const students = (studentsResp.data || [])
          .filter(
            (u) =>
              u.rol === "student" &&
              (u.active == 1 || u.active === true || u.active),
          )
          .map((u) => u.user);

        students.sort((a, b) => {
          const lA = (a.lastName || "").localeCompare(b.lastName || "");
          return lA !== 0 ? lA : (a.name || "").localeCompare(b.name || "");
        });
        allStudents.value = students;

        // 3. Cargar grupos del curso con sus integrantes
        const gruposResp = await axios.get(
          `/courses/${cursoId}/groups?year=${selectedYear}&active=true`,
          { headers: tokenHeader() },
        );

        const rawGrupos = (gruposResp.data || []).filter(
          (g) =>
            Number(g.year) === parseInt(selectedYear, 10) &&
            (g.active == 1 || g.active === true || g.active) &&
            g.exist !== false,
        );

        // Procesar miembros para cada grupo
        rawGrupos.forEach((grupo) => {
          const members = (grupo.usersToGroup || [])
            .filter((utg) => utg.active && utg.user)
            .map((utg) => utg.user);

          members.sort((a, b) => {
            const lA = (a.lastName || "").localeCompare(b.lastName || "");
            return lA !== 0 ? lA : (a.name || "").localeCompare(b.name || "");
          });

          grupo.members = members;
        });

        // Ordenar grupos naturalmente por nombre
        rawGrupos.sort((a, b) => {
          return (a.name || "").localeCompare(b.name || "", undefined, {
            numeric: true,
          });
        });

        grupos.value = rawGrupos;

        // 4. Cargar estudiantes sin grupo
        const noGroupResp = await axios.get(
          `/courses/${cursoId}/usersNoGroup?year=${selectedYear}`,
          { headers: tokenHeader() },
        );

        const unassigned = (noGroupResp.data || [])
          .filter(
            (item) =>
              (item.active == 1 || item.active === true || item.active) &&
              item.user &&
              (item.user.rol === "student" || item.user.rol === "user"),
          )
          .map((item) => item.user);

        unassigned.sort((a, b) => {
          const lA = (a.lastName || "").localeCompare(b.lastName || "");
          return lA !== 0 ? lA : (a.name || "").localeCompare(b.name || "");
        });

        usersWithoutGroup.value = unassigned;
      } catch (error) {
        console.error("Error loading group data:", error);
      }
    };

    onIonViewWillEnter(async () => {
      await loadAllGroupData();
    });

    return {
      router,
      goBack,
      getInitials,
      getGroupBadge,
      mroute,
      curso,
      usuario,
      grupos,
      gruposValidos,
      allStudents,
      usersWithoutGroup,
      totalAssignedStudents,
      searchQuery,
      matchesSearch,
      filteredUsersWithoutGroup,
      filteredGrupos,
      selectedStudentObj,
      studentsListForSelect,
      getTargetGroupName,
      canManageGroups,
      selectedYear,

      // Modales
      isModalOpen,
      isCreateGroupModalOpen,
      isEditGroupModalOpen,
      isAddStudentModalOpen,
      grupoId,
      userId,
      studentToAddId,
      targetGroupId,
      numberOfGroupsToCreate,
      editGroupName,

      // Handlers
      openModal,
      closeModal,
      confirm,
      openAddStudentModal,
      closeAddStudentModal,
      confirmAddStudent,
      openCreateGroupModal,
      closeCreateGroupModal,
      confirmCreateGroup,
      openEditGroupModal,
      closeEditGroupModal,
      confirmEditGroup,
      removeMember,
      deleteGroup,
      emptyAllGroups,
      shuffleAssignStudents,

      // Iconos
      addOutline,
      addCircleOutline,
      createOutline,
      peopleOutline,
      personCircleOutline,
      swapHorizontalOutline,
      trashOutline,
      shuffleOutline,
      searchOutline,
      closeOutline,
      arrowBackOutline,
      checkmarkCircleOutline,
      alertCircleOutline,
    };
  },
};
</script>

<style scoped>
/* ==========================================================================
   QUEEZY DESIGN SYSTEM: GESTIÓN DE GRUPOS (/admin/grupos)
   ========================================================================== */

.qz-groups-page {
  --background: #f9f9ff;
  background-color: #f9f9ff;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}

.qz-groups-content {
  --background: transparent;
}

.qz-groups-wrapper {
  max-width: 1040px;
  margin: 0 auto;
  padding-bottom: 80px;
  box-sizing: border-box;
}

/* 1. HERO HEADER QUEEZY */
.qz-hero-header {
  background: linear-gradient(135deg, #6a5ae0 0%, #8275f0 100%);
  padding: 34px 24px 28px;
  border-bottom-left-radius: 32px;
  border-bottom-right-radius: 32px;
  color: #ffffff;
  box-shadow: 0 10px 24px rgba(106, 90, 224, 0.2);
}

.qz-hero-top-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.qz-back-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: all 0.2s ease;
}

.qz-back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.qz-hero-tag {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1px;
  padding: 5px 12px;
  border-radius: 20px;
  backdrop-filter: blur(8px);
}

.qz-hero-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.qz-hero-title {
  font-size: 26px;
  font-weight: 800;
  margin: 0 0 6px;
  letter-spacing: -0.5px;
}

.qz-hero-subtitle {
  font-size: 14px;
  margin: 0;
  opacity: 0.9;
  line-height: 1.4;
  max-width: 600px;
}

.qz-hero-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.qz-header-btn {
  border: none;
  border-radius: 14px;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
}

.qz-header-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

.qz-btn-primary {
  background: #ffffff;
  color: #6a5ae0;
}

.qz-btn-primary:hover {
  background: #f4f3fd;
}

.qz-btn-secondary {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.35);
  backdrop-filter: blur(8px);
}

.qz-btn-secondary:hover {
  background: rgba(255, 255, 255, 0.32);
}

.qz-btn-danger {
  background: rgba(239, 68, 68, 0.25);
  color: #ffffff;
  border: 1px solid rgba(239, 68, 68, 0.4);
  backdrop-filter: blur(8px);
}

.qz-btn-danger:hover {
  background: rgba(239, 68, 68, 0.38);
}

/* Estadísticas en Hero */
.qz-stats-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.qz-stat-pill {
  background: rgba(255, 255, 255, 0.18);
  padding: 6px 14px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  backdrop-filter: blur(6px);
}

.qz-stat-pill--warning {
  background: rgba(245, 158, 11, 0.28);
  border: 1px solid rgba(245, 158, 11, 0.4);
}

.qz-stat-label {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.5px;
  opacity: 0.85;
}

.qz-stat-value {
  font-size: 14px;
  font-weight: 800;
}

/* 2. CUERPO DE LA PÁGINA */
.qz-groups-body {
  padding: 24px 20px 0;
}

/* BUSCADOR */
.qz-search-bar-wrap {
  margin-bottom: 20px;
}

.qz-search-input-box {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}

.qz-search-icon {
  position: absolute;
  left: 16px;
  font-size: 19px;
  color: #858494;
  pointer-events: none;
}

.qz-search-input {
  width: 100%;
  height: 48px;
  background: #ffffff;
  border: 1.5px solid rgba(106, 90, 224, 0.15);
  border-radius: 16px;
  padding: 0 42px 0 46px;
  font-size: 14px;
  font-weight: 500;
  color: #110d26;
  outline: none;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(106, 90, 224, 0.04);
}

.qz-search-input:focus {
  border-color: #6a5ae0;
  box-shadow: 0 6px 18px rgba(106, 90, 224, 0.12);
}

.qz-search-clear-btn {
  position: absolute;
  right: 14px;
  background: #efeefc;
  border: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  color: #6a5ae0;
  font-size: 12px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* SECCIÓN: ESTUDIANTES SIN GRUPO */
.qz-unassigned-section {
  background: #ffffff;
  border: 1.5px solid rgba(245, 158, 11, 0.28);
  border-radius: 20px;
  padding: 18px 20px;
  margin-bottom: 28px;
  box-shadow: 0 6px 18px rgba(245, 158, 11, 0.06);
}

.qz-unassigned-section--empty {
  border-color: rgba(16, 185, 129, 0.25);
  background: #f0fdf4;
  box-shadow: 0 6px 18px rgba(16, 185, 129, 0.04);
}

.qz-unassigned-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.qz-unassigned-title-wrap {
  display: flex;
  align-items: center;
  gap: 14px;
}

.qz-unassigned-icon-squircle {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: #fef3c7;
  color: #d97706;
  font-size: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.qz-unassigned-icon-squircle.is-ok {
  background: #d1fae5;
  color: #059669;
}

.qz-unassigned-title {
  margin: 0 0 2px;
  font-size: 16px;
  font-weight: 800;
  color: #110d26;
  display: flex;
  align-items: center;
  gap: 8px;
}

.qz-count-badge {
  font-size: 11px;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 10px;
}

.qz-count-badge--warning {
  background: #fef3c7;
  color: #b45309;
}

.qz-count-badge--success {
  background: #d1fae5;
  color: #047857;
}

.qz-unassigned-desc {
  margin: 0;
  font-size: 13px;
  color: #858494;
}

.qz-btn-mini-shuffle {
  background: #6a5ae0;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  padding: 8px 14px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 3px 10px rgba(106, 90, 224, 0.25);
  transition: all 0.2s ease;
}

.qz-btn-mini-shuffle:hover {
  background: #5b4cc9;
  transform: translateY(-1px);
}

/* CHIPS DE ESTUDIANTES (Estudiantes sin grupo) */
.qz-chips-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qz-student-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #f4f3fd;
  border: 1px solid rgba(106, 90, 224, 0.12);
  border-radius: 12px;
  padding: 5px 10px;
  box-sizing: border-box;
  transition: all 0.15s ease;
}

.qz-student-chip:hover {
  background: #eceafc;
  border-color: rgba(106, 90, 224, 0.25);
}

.qz-student-chip--unassigned {
  background: #fffbeb;
  border-color: #fde68a;
}

.qz-student-chip--unassigned:hover {
  background: #fef3c7;
}

.qz-student-chip.is-match {
  background: #e0e7ff;
  border-color: #6366f1;
  box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2);
}

.qz-chip-avatar {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: #6a5ae0;
  color: #ffffff;
  font-size: 10px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.qz-student-chip--unassigned .qz-chip-avatar {
  background: #d97706;
}

.qz-chip-info {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.qz-chip-name {
  font-size: 12px;
  font-weight: 700;
  color: #110d26;
  white-space: nowrap;
}

.qz-chip-code {
  font-size: 10px;
  color: #858494;
}

.qz-chip-action-btn {
  background: #6a5ae0;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  padding: 4px 8px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: 4px;
}

.qz-chip-action-btn:hover {
  background: #5b4cc9;
}

.qz-chip-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 2px;
}

.qz-chip-icon-btn {
  background: transparent;
  border: none;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  color: #6a5ae0;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
}

.qz-chip-icon-btn:hover {
  background: rgba(106, 90, 224, 0.15);
}

.qz-icon-btn--remove {
  color: #ef4444;
}

.qz-icon-btn--remove:hover {
  background: rgba(239, 68, 68, 0.15);
}

/* 3. SECCIÓN DE GRUPOS */
.qz-groups-section-header {
  margin-bottom: 16px;
}

.qz-section-title {
  font-size: 20px;
  font-weight: 800;
  color: #110d26;
  margin: 0 0 4px;
}

.qz-section-subtitle {
  font-size: 13px;
  color: #858494;
  margin: 0;
}

/* GRID DE GRUPOS */
.qz-groups-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.qz-group-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 16px 20px;
  border: 1.5px solid rgba(106, 90, 224, 0.12);
  box-shadow: 0 6px 18px rgba(106, 90, 224, 0.04);
  transition: all 0.2s ease;
}

.qz-group-card:hover {
  border-color: rgba(106, 90, 224, 0.25);
  box-shadow: 0 8px 24px rgba(106, 90, 224, 0.08);
}

/* Cabecera de Tarjeta */
.qz-group-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(106, 90, 224, 0.08);
  margin-bottom: 14px;
}

.qz-group-header-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qz-group-avatar-squircle {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #efeefc;
  color: #6a5ae0;
  font-size: 14px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.qz-group-name {
  font-size: 16px;
  font-weight: 800;
  color: #110d26;
  margin: 0 0 2px;
}

.qz-group-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qz-members-count-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 8px;
}

.qz-members-count-pill.is-active {
  background: #efeefc;
  color: #6a5ae0;
}

.qz-members-count-pill.is-empty {
  background: #fef3c7;
  color: #b45309;
}

.qz-group-card-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.qz-group-tool-btn {
  background: #f4f3fd;
  border: none;
  border-radius: 10px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 700;
  color: #6a5ae0;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: all 0.15s ease;
}

.qz-group-tool-btn:hover {
  background: #e8e6fc;
}

.qz-tool-btn--add {
  background: #efeefc;
  color: #6a5ae0;
}

.qz-tool-btn--delete {
  color: #ef4444;
  background: #fee2e2;
}

.qz-tool-btn--delete:hover {
  background: #fecaca;
}

/* Integrantes en Chips Flex / Grid */
.qz-members-chips-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qz-group-empty-state {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 0;
}

.qz-empty-text {
  font-size: 12px;
  color: #858494;
  font-style: italic;
}

.qz-btn-add-member-link {
  background: transparent;
  border: none;
  font-size: 12px;
  font-weight: 700;
  color: #6a5ae0;
  cursor: pointer;
  text-decoration: underline;
  padding: 0;
}

/* Estado Vacío General */
.qz-empty-card {
  background: #ffffff;
  border-radius: 24px;
  padding: 48px 24px;
  text-align: center;
  border: 1.5px dashed rgba(106, 90, 224, 0.2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.qz-empty-icon {
  font-size: 48px;
  color: #6a5ae0;
  opacity: 0.5;
}

.qz-empty-title {
  font-size: 18px;
  font-weight: 800;
  color: #110d26;
  margin: 0;
}

.qz-empty-desc {
  font-size: 13px;
  color: #858494;
  margin: 0 0 12px;
  max-width: 400px;
}

/* ==========================================================================
   MODALES MODERNOS (QUEEZY SYSTEM)
   ========================================================================== */

.qz-modal-modern {
  --background: #ffffff;
  --border-radius: 28px !important;
}

.qz-modal-modern::part(content) {
  border-radius: 28px !important;
  overflow: hidden !important;
}

.qz-modal-container {
  padding: 24px;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto;
  background: #ffffff;
  box-sizing: border-box;
  border-radius: 28px;
}

.qz-modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 20px;
}

.qz-modal-tag {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.5px;
  color: #6a5ae0;
  background: #efeefc;
  padding: 4px 10px;
  border-radius: 8px;
}

.qz-modal-title {
  margin: 6px 0 0;
  font-size: 18px;
  font-weight: 800;
  color: #110d26;
}

.qz-modal-close-btn {
  background: #f4f3fd;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  color: #858494;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qz-modal-close-btn:hover {
  background: #e8e6fc;
}

.qz-modal-body {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.qz-modal-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.qz-field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.qz-field-label {
  font-size: 12px;
  font-weight: 700;
  color: #6a5ae0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.qz-native-select-wrapper,
.qz-native-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}

.qz-field-icon {
  position: absolute;
  left: 14px;
  font-size: 18px;
  color: #6a5ae0;
  pointer-events: none;
  z-index: 2;
}

.qz-native-select {
  width: 100%;
  height: 48px;
  padding: 0 38px 0 44px;
  background-color: #f4f3fd;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Cpath fill='none' stroke='%236a5ae0' stroke-linecap='round' stroke-linejoin='round' stroke-width='48' d='M112 184l144 144 144-144'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 14px center;
  background-size: 16px;
  border: 1.5px solid rgba(106, 90, 224, 0.15);
  border-radius: 14px;
  font-size: 14px;
  font-weight: 600;
  color: #110d26;
  outline: none;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  box-sizing: border-box;
}

.qz-native-select option {
  background-color: #ffffff;
  color: #110d26;
  padding: 8px 12px;
}

.qz-native-select optgroup {
  background-color: #efeefc;
  color: #6a5ae0;
  font-weight: 700;
  padding: 6px 10px;
}

.qz-native-input {
  width: 100%;
  height: 48px;
  padding: 0 16px 0 44px;
  background-color: #f4f3fd;
  border: 1.5px solid rgba(106, 90, 224, 0.15);
  border-radius: 14px;
  font-size: 14px;
  font-weight: 600;
  color: #110d26;
  outline: none;
  box-sizing: border-box;
}

.qz-native-select:focus,
.qz-native-input:focus {
  border-color: #6a5ae0;
  background-color: #ffffff;
}

.qz-form-tip {
  font-size: 12px;
  color: #858494;
  line-height: 1.4;
  background: #f8f8fc;
  padding: 10px 14px;
  border-radius: 12px;
}

.qz-selected-student-card {
  background: #faf9ff;
  border: 1px solid rgba(106, 90, 224, 0.15);
  border-radius: 16px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.qz-student-avatar-squircle {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #6a5ae0;
  color: #ffffff;
  font-size: 14px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.qz-student-card-details {
  display: flex;
  flex-direction: column;
}

.qz-student-fullname {
  font-size: 14px;
  font-weight: 800;
  color: #110d26;
  margin: 0 0 2px;
}

.qz-student-code-text {
  font-size: 12px;
  color: #858494;
  margin: 0;
}

.qz-modal-footer {
  display: flex;
  gap: 12px;
  margin-top: auto;
}

.qz-modal-btn {
  flex: 1;
  padding: 13px 18px;
  border-radius: 14px;
  border: none;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.qz-btn--cancel {
  background: #f4f3fd;
  color: #858494;
}

.qz-btn--cancel:hover {
  background: #e8e6fc;
}

.qz-btn--confirm {
  background: #6a5ae0;
  color: #ffffff;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.3);
}

.qz-btn--confirm:hover {
  background: #5b4cc9;
}

.qz-btn--confirm:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

/* ==========================================================================
   SOPORTE PARA MODO OSCURO (DARK MODE)
   ========================================================================== */

@media (prefers-color-scheme: dark) {
  .qz-groups-page {
    --background: #110d26;
    background-color: #110d26;
  }
  .qz-hero-header {
    background: linear-gradient(135deg, #1d1838 0%, #29204d 100%);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.4);
  }
  .qz-search-input {
    background: #1c1638;
    border-color: rgba(255, 255, 255, 0.08);
    color: #ffffff;
  }
  .qz-unassigned-section {
    background: #1c1638;
    border-color: rgba(245, 158, 11, 0.35);
  }
  .qz-unassigned-section--empty {
    background: #13271f;
    border-color: rgba(16, 185, 129, 0.3);
  }
  .qz-unassigned-title,
  .qz-section-title,
  .qz-group-name,
  .qz-modal-title,
  .qz-student-fullname,
  .qz-empty-title {
    color: #f4f3ff;
  }
  .qz-group-card,
  .qz-empty-card {
    background: #1c1638;
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.2);
  }
  .qz-student-chip {
    background: #251f47;
    border-color: rgba(255, 255, 255, 0.08);
  }
  .qz-chip-name {
    color: #ffffff;
  }
  .qz-student-chip--unassigned {
    background: #2c2121;
    border-color: rgba(245, 158, 11, 0.3);
  }
  .qz-group-avatar-squircle {
    background: #2c2456;
    color: #b5a9ff;
  }
  .qz-group-tool-btn {
    background: #251f47;
    color: #b5a9ff;
  }
  .qz-group-tool-btn:hover {
    background: #322a61;
  }
  .qz-tool-btn--delete {
    background: #3b1d22;
    color: #f87171;
  }
  .qz-modal-modern {
    --background: #1c1638;
  }
  .qz-modal-container {
    background: #1c1638;
  }
  .qz-modal-close-btn,
  .qz-btn--cancel {
    background: #251f47;
    color: #a49fc4;
  }
  .qz-native-select,
  .qz-native-input {
    background-color: #241d42 !important;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Cpath fill='none' stroke='%23b5a9ff' stroke-linecap='round' stroke-linejoin='round' stroke-width='48' d='M112 184l144 144 144-144'/%3E%3C/svg%3E") !important;
    border-color: rgba(255, 255, 255, 0.12) !important;
    color: #ffffff !important;
  }
  .qz-native-select option {
    background-color: #1d1838 !important;
    color: #ffffff !important;
  }
  .qz-native-select optgroup {
    background-color: #181330 !important;
    color: #b5a9ff !important;
  }
  .qz-selected-student-card {
    background: #231c44;
    border-color: rgba(255, 255, 255, 0.08);
  }
  .qz-form-tip {
    background: #231c44;
    color: #a49fc4;
  }
}

:global(body.dark) .qz-groups-page,
:global(html.dark) .qz-groups-page,
:global(.dark) .qz-groups-page {
  --background: #110d26;
  background-color: #110d26;
}

:global(body.dark) .qz-hero-header,
:global(html.dark) .qz-hero-header,
:global(.dark) .qz-hero-header {
  background: linear-gradient(135deg, #1d1838 0%, #29204d 100%);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.4);
}

:global(body.dark) .qz-search-input,
:global(html.dark) .qz-search-input,
:global(.dark) .qz-search-input {
  background: #1c1638;
  border-color: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

:global(body.dark) .qz-unassigned-section,
:global(html.dark) .qz-unassigned-section,
:global(.dark) .qz-unassigned-section {
  background: #1c1638;
  border-color: rgba(245, 158, 11, 0.35);
}

:global(body.dark) .qz-unassigned-section--empty,
:global(html.dark) .qz-unassigned-section--empty,
:global(.dark) .qz-unassigned-section--empty {
  background: #13271f;
  border-color: rgba(16, 185, 129, 0.3);
}

:global(body.dark) .qz-unassigned-title,
:global(html.dark) .qz-unassigned-title,
:global(.dark) .qz-unassigned-title,
:global(body.dark) .qz-section-title,
:global(html.dark) .qz-section-title,
:global(.dark) .qz-section-title,
:global(body.dark) .qz-group-name,
:global(html.dark) .qz-group-name,
:global(.dark) .qz-group-name,
:global(body.dark) .qz-modal-title,
:global(html.dark) .qz-modal-title,
:global(.dark) .qz-modal-title,
:global(body.dark) .qz-student-fullname,
:global(html.dark) .qz-student-fullname,
:global(.dark) .qz-student-fullname,
:global(body.dark) .qz-empty-title,
:global(html.dark) .qz-empty-title,
:global(.dark) .qz-empty-title {
  color: #f4f3ff;
}

:global(body.dark) .qz-group-card,
:global(html.dark) .qz-group-card,
:global(.dark) .qz-group-card,
:global(body.dark) .qz-empty-card,
:global(html.dark) .qz-empty-card,
:global(.dark) .qz-empty-card {
  background: #1c1638;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.2);
}

:global(body.dark) .qz-student-chip,
:global(html.dark) .qz-student-chip,
:global(.dark) .qz-student-chip {
  background: #251f47;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-chip-name,
:global(html.dark) .qz-chip-name,
:global(.dark) .qz-chip-name {
  color: #ffffff;
}

:global(body.dark) .qz-student-chip--unassigned,
:global(html.dark) .qz-student-chip--unassigned,
:global(.dark) .qz-student-chip--unassigned {
  background: #2c2121;
  border-color: rgba(245, 158, 11, 0.3);
}

:global(body.dark) .qz-group-avatar-squircle,
:global(html.dark) .qz-group-avatar-squircle,
:global(.dark) .qz-group-avatar-squircle {
  background: #2c2456;
  color: #b5a9ff;
}

:global(body.dark) .qz-group-tool-btn,
:global(html.dark) .qz-group-tool-btn,
:global(.dark) .qz-group-tool-btn {
  background: #251f47;
  color: #b5a9ff;
}

:global(body.dark) .qz-tool-btn--delete,
:global(html.dark) .qz-tool-btn--delete,
:global(.dark) .qz-tool-btn--delete {
  background: #3b1d22;
  color: #f87171;
}

:global(body.dark) .qz-modal-modern,
:global(html.dark) .qz-modal-modern,
:global(.dark) .qz-modal-modern {
  --background: #1c1638;
}

:global(body.dark) .qz-modal-container,
:global(html.dark) .qz-modal-container,
:global(.dark) .qz-modal-container {
  background: #1c1638;
}

:global(body.dark) .qz-modal-close-btn,
:global(html.dark) .qz-modal-close-btn,
:global(.dark) .qz-modal-close-btn,
:global(body.dark) .qz-btn--cancel,
:global(html.dark) .qz-btn--cancel,
:global(.dark) .qz-btn--cancel {
  background: #251f47;
  color: #a49fc4;
}

:global(body.dark) .qz-native-select,
:global(html.dark) .qz-native-select,
:global(.dark) .qz-native-select,
:global(body.dark) .qz-native-input,
:global(html.dark) .qz-native-input,
:global(.dark) .qz-native-input {
  background-color: #241d42 !important;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Cpath fill='none' stroke='%23b5a9ff' stroke-linecap='round' stroke-linejoin='round' stroke-width='48' d='M112 184l144 144 144-144'/%3E%3C/svg%3E") !important;
  border-color: rgba(255, 255, 255, 0.12) !important;
  color: #ffffff !important;
}

:global(body.dark) .qz-native-select option,
:global(html.dark) .qz-native-select option,
:global(.dark) .qz-native-select option {
  background-color: #1d1838 !important;
  color: #ffffff !important;
}

:global(body.dark) .qz-native-select optgroup,
:global(html.dark) .qz-native-select optgroup,
:global(.dark) .qz-native-select optgroup {
  background-color: #181330 !important;
  color: #b5a9ff !important;
}

:global(body.dark) .qz-selected-student-card,
:global(html.dark) .qz-selected-student-card,
:global(.dark) .qz-selected-student-card {
  background: #231c44;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-form-tip,
:global(html.dark) .qz-form-tip,
:global(.dark) .qz-form-tip {
  background: #231c44;
  color: #a49fc4;
}
</style>

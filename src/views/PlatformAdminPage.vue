<template>
  <ion-page class="ion-page qz-panel-page">
    <ion-content class="qz-panel-content">
      <div class="qz-panel-wrapper">
        <!-- CABECERA HERO QUEEZY -->
        <div class="qz-panel-hero">
          <div class="qz-hero-inner">
            <div class="qz-panel-header-titles">
              <button
                type="button"
                class="qz-back-pill"
                @click="$router.back()"
                aria-label="Volver"
              >
                <ion-icon :icon="arrowBackOutline"></ion-icon>
                <span>Volver</span>
              </button>
              <span class="qz-panel-tag">PLATAFORMA MULTI-INSTITUCIÓN</span>
              <h1 class="qz-panel-title">Gestión de Instituciones</h1>
            </div>

            <div class="qz-admin-badge">
              <span>
                {{
                  activeInstituteId
                    ? `Contexto: Inst. #${activeInstituteId}`
                    : "Contexto: Propia"
                }}
              </span>
            </div>
          </div>
        </div>

        <div class="qz-panel-body">
          <div class="qz-sync-container">
            <!-- LISTA DE INSTITUCIONES -->
            <section class="qz-sync-card">
              <div class="qz-sync-card-header">
                <div class="qz-card-icon-squircle qz-icon--purple">
                  <ion-icon :icon="businessOutline"></ion-icon>
                </div>
                <div>
                  <h2 class="qz-sync-card-title">Instituciones registradas</h2>
                  <p class="qz-sync-card-sub">
                    Selecciona una institución para operar en su contexto aislado (X-Institute-Id).
                  </p>
                </div>
              </div>

              <div v-if="activeInstituteId" class="qz-actions-row">
                <button
                  type="button"
                  class="qz-btn-ghost"
                  @click="selectInstituteContext(null)"
                >
                  Restaurar mi institución por defecto
                </button>
              </div>

              <div class="qz-inst-list">
                <div
                  v-for="inst in institutes"
                  :key="inst.id"
                  class="qz-inst-card"
                  :class="{ 'is-active': Number(activeInstituteId) === inst.id }"
                >
                  <div class="qz-inst-item-row">
                    <div class="qz-inst-meta">
                      <div class="qz-inst-title-row">
                        <strong>#{{ inst.id }} — {{ inst.name }}</strong>
                        <span
                          class="qz-status-pill"
                          :class="inst.exist !== false ? 'is-on' : 'is-off'"
                        >
                          {{ inst.exist !== false ? "Activa" : "Suspendida" }}
                        </span>
                      </div>
                      <div class="qz-inst-stats">
                        <span>{{ inst.usersCount }} usuarios</span>
                        <span>•</span>
                        <span>{{ inst.coursesCount ?? 0 }} cursos</span>
                        <span>•</span>
                        <span>{{ inst.storageMB }} MB</span>
                      </div>
                      <div v-if="inst.owner" class="qz-inst-owner">
                        Rector/Owner: {{ inst.owner.name }} {{ inst.owner.lastName }}
                      </div>
                    </div>

                    <div class="qz-inst-actions">
                      <button
                        type="button"
                        class="qz-btn-secondary"
                        @click="selectInstituteContext(inst)"
                      >
                        {{
                          Number(activeInstituteId) === inst.id
                            ? "Activo"
                            : "Entrar"
                        }}
                      </button>
                      <button
                        type="button"
                        class="qz-btn-ghost"
                        @click="toggleEditInstitute(inst)"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        class="qz-btn-ghost"
                        @click="toggleAdminsPanel(inst)"
                      >
                        Admins
                      </button>
                    </div>
                  </div>

                  <!-- PANEL INLINE: EDITAR INSTITUCIÓN -->
                  <div v-if="editingInstId === inst.id" class="qz-inline-panel">
                    <div class="qz-form-grid">
                      <div class="qz-field-group">
                        <label class="qz-field-label">Nombre</label>
                        <input v-model="editForm.name" type="text" class="qz-input" />
                      </div>
                      <div class="qz-field-group">
                        <label class="qz-field-label">Orden de nombres</label>
                        <select v-model="editForm.nameOrder" class="qz-input">
                          <option value="lastName-first">Apellido y Nombre</option>
                          <option value="name-first">Nombre y Apellido</option>
                        </select>
                      </div>
                      <div class="qz-field-group">
                        <label class="qz-field-label">Estado</label>
                        <select v-model="editForm.exist" class="qz-input">
                          <option :value="true">Activa</option>
                          <option :value="false">Suspendida</option>
                        </select>
                      </div>
                    </div>
                    <div class="qz-inline-actions">
                      <button
                        type="button"
                        class="qz-btn-primary qz-btn-compact"
                        :disabled="isSavingEdit"
                        @click="saveInstituteEdit(inst.id)"
                      >
                        {{ isSavingEdit ? "Guardando..." : "Guardar cambios" }}
                      </button>
                      <button
                        type="button"
                        class="qz-btn-ghost"
                        @click="editingInstId = null"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>

                  <!-- PANEL INLINE: ADMINS DE LA INSTITUCIÓN -->
                  <div v-if="adminsInstId === inst.id" class="qz-inline-panel">
                    <div class="qz-inline-title">Administradores y rectores</div>
                    <div v-if="loadingAdmins" class="qz-inst-stats">Cargando...</div>
                    <div v-else class="qz-admins-list">
                      <div v-if="!instAdmins.length" class="qz-inst-stats">
                        Sin administradores registrados.
                      </div>
                      <div
                        v-for="adm in instAdmins"
                        :key="adm.id"
                        class="qz-admin-row"
                      >
                        <div>
                          <strong>{{ adm.name }} {{ adm.lastName }}</strong>
                          <span class="qz-inst-stats">
                            ({{ adm.rol }}) • Cód: {{ adm.code }}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div class="qz-inline-title qz-mt-sm">Agregar administrador</div>
                    <div class="qz-form-grid">
                      <div class="qz-field-group">
                        <label class="qz-field-label">Nombre</label>
                        <input v-model="newAdmin.name" type="text" class="qz-input" placeholder="Nombre" />
                      </div>
                      <div class="qz-field-group">
                        <label class="qz-field-label">Apellido</label>
                        <input v-model="newAdmin.lastName" type="text" class="qz-input" placeholder="Apellido" />
                      </div>
                      <div class="qz-field-group">
                        <label class="qz-field-label">Código / Documento</label>
                        <input v-model="newAdmin.code" type="text" class="qz-input" placeholder="Ej. 100200300" />
                      </div>
                      <div class="qz-field-group">
                        <label class="qz-field-label">Rol</label>
                        <select v-model="newAdmin.rol" class="qz-input">
                          <option value="admin">Admin</option>
                          <option value="director">Rector (Director)</option>
                        </select>
                      </div>
                      <div class="qz-field-group">
                        <label class="qz-field-label">Correo (opcional)</label>
                        <input v-model="newAdmin.email" type="email" class="qz-input" placeholder="admin@colegio.edu.co" />
                      </div>
                      <div class="qz-field-group">
                        <label class="qz-field-label">Contraseña</label>
                        <input v-model="newAdmin.password" type="password" class="qz-input" placeholder="Mínimo 6 caracteres" />
                      </div>
                    </div>
                    <div class="qz-inline-actions">
                      <button
                        type="button"
                        class="qz-btn-primary qz-btn-compact"
                        :disabled="isCreatingAdmin"
                        @click="handleCreateAdmin(inst.id)"
                      >
                        {{ isCreatingAdmin ? "Creando..." : "Crear administrador" }}
                      </button>
                      <button
                        type="button"
                        class="qz-btn-ghost"
                        @click="adminsInstId = null"
                      >
                        Cerrar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <!-- CREAR NUEVA INSTITUCIÓN + ADMIN -->
            <section class="qz-sync-card">
              <div class="qz-sync-card-header">
                <div class="qz-card-icon-squircle qz-icon--cyan">
                  <ion-icon :icon="addCircleOutline"></ion-icon>
                </div>
                <div>
                  <h2 class="qz-sync-card-title">Registrar nueva institución</h2>
                  <p class="qz-sync-card-sub">
                    Crea el colegio, su carpeta aislada uploads/inst_&lt;id&gt;/ y su administrador inicial.
                  </p>
                </div>
              </div>

              <div class="qz-form-grid">
                <div class="qz-field-group">
                  <label class="qz-field-label">Nombre de la institución</label>
                  <input
                    v-model="newInst.name"
                    type="text"
                    class="qz-input"
                    placeholder="Ej. I.E. Simón Bolívar"
                  />
                </div>
                <div class="qz-field-group">
                  <label class="qz-field-label">Nombre del Admin inicial</label>
                  <input
                    v-model="newInst.adminName"
                    type="text"
                    class="qz-input"
                    placeholder="Nombre"
                  />
                </div>
                <div class="qz-field-group">
                  <label class="qz-field-label">Apellido del Admin</label>
                  <input
                    v-model="newInst.adminLastName"
                    type="text"
                    class="qz-input"
                    placeholder="Apellido"
                  />
                </div>
                <div class="qz-field-group">
                  <label class="qz-field-label">Código / Documento del Admin</label>
                  <input
                    v-model="newInst.adminCode"
                    type="text"
                    class="qz-input"
                    placeholder="Ej. 100200300"
                  />
                </div>
                <div class="qz-field-group">
                  <label class="qz-field-label">Correo del Admin (opcional)</label>
                  <input
                    v-model="newInst.adminEmail"
                    type="email"
                    class="qz-input"
                    placeholder="admin@colegio.edu.co"
                  />
                </div>
                <div class="qz-field-group">
                  <label class="qz-field-label">Contraseña inicial</label>
                  <input
                    v-model="newInst.adminPassword"
                    type="password"
                    class="qz-input"
                    placeholder="Mínimo 6 caracteres"
                  />
                </div>
              </div>

              <button
                type="button"
                class="qz-btn-primary"
                :disabled="isCreating"
                @click="handleCreateInstitute"
              >
                <ion-icon :icon="addCircleOutline"></ion-icon>
                <span>{{ isCreating ? "Creando..." : "Crear institución" }}</span>
              </button>
            </section>
          </div>
        </div>
      </div>

      <ion-toast
        :is-open="toast.open"
        :message="toast.message"
        :color="toast.color"
        :duration="3000"
        position="top"
        @did-dismiss="toast.open = false"
      ></ion-toast>
    </ion-content>
  </ion-page>
</template>

<script>
import { reactive, ref } from "vue";
import axios from "axios";
import { IonPage, IonContent, IonIcon, IonToast, onIonViewWillEnter } from "@ionic/vue";
import {
  arrowBackOutline,
  businessOutline,
  addCircleOutline,
} from "ionicons/icons";
import { tokenHeader, usuarioGet } from "../globalService";

export default {
  name: "PlatformAdminPage",
  components: {
    IonPage,
    IonContent,
    IonIcon,
    IonToast,
  },
  setup() {
    const institutes = ref([]);
    const activeInstituteId = ref(localStorage.getItem("superadmin_institute_id") || null);
    const isCreating = ref(false);
    const editingInstId = ref(null);
    const isSavingEdit = ref(false);
    const editForm = reactive({
      name: "",
      nameOrder: "lastName-first",
      exist: true,
    });
    const adminsInstId = ref(null);
    const loadingAdmins = ref(false);
    const isCreatingAdmin = ref(false);
    const instAdmins = ref([]);
    const newAdmin = reactive({
      name: "",
      lastName: "",
      code: "",
      email: "",
      password: "",
      rol: "admin",
    });
    const toast = reactive({ open: false, message: "", color: "primary" });

    const newInst = reactive({
      name: "",
      adminName: "",
      adminLastName: "",
      adminCode: "",
      adminEmail: "",
      adminPassword: "",
    });

    function showToast(message, color = "primary") {
      toast.message = message;
      toast.color = color;
      toast.open = true;
    }

    async function loadInstitutes() {
      try {
        const { data } = await axios.get("/institutes/platform/overview", tokenHeader());
        institutes.value = Array.isArray(data) ? data : [];
      } catch (err) {
        showToast("No se pudo cargar el listado de instituciones", "danger");
      }
    }

    async function selectInstituteContext(inst) {
      const user = usuarioGet();
      const targetId = inst ? inst.id : null;
      try {
        const { data } = await axios.post(
          "/auth/switch-institute",
          { instituteId: targetId },
          tokenHeader(),
        );

        if (data?.accessToken) {
          localStorage.setItem("token", "Bearer " + data.accessToken);
        }

        if (user && data?.institute) {
          user.institute = data.institute;
          localStorage.setItem("usuario", JSON.stringify(user));
        }

        const mappedCourses = (Array.isArray(data?.courses) ? data.courses : []).map(
          (c) => ({
            id: c.id,
            name: c.name,
            active: true,
            areas: (c.courseAreas || []).map((ca) => ca.area).filter((a) => a && a.id),
          }),
        );
        localStorage.setItem("cursosUsuario", JSON.stringify(mappedCourses));
        localStorage.removeItem("teacherAssignments");
        localStorage.removeItem("courseSelected");

        const mappedPeriods = (Array.isArray(data?.periods) ? data.periods : []).map(
          (p) => ({ id: p.id, name: p.name }),
        );
        localStorage.setItem("periodos", JSON.stringify(mappedPeriods));
        if (mappedPeriods.length > 0) {
          localStorage.setItem("periodoSelected", JSON.stringify(mappedPeriods[0].id));
        } else {
          localStorage.removeItem("periodoSelected");
        }

        if (!inst || data?.isDefaultInstitute) {
          localStorage.removeItem("superadmin_institute_id");
          localStorage.removeItem("superadmin_origin_institute");
          activeInstituteId.value = null;
          tokenHeader();
          showToast("Contexto restaurado a tu institución por defecto", "success");
        } else {
          localStorage.setItem("superadmin_institute_id", String(data.institute.id));
          localStorage.setItem("adminView", "true");
          activeInstituteId.value = String(data.institute.id);
          tokenHeader();
          showToast(
            `Contexto cambiado a: ${data.institute.name} (#${data.institute.id})`,
            "success",
          );
        }
      } catch (err) {
        showToast(
          err?.response?.data?.message || "No se pudo cambiar el contexto institucional",
          "danger",
        );
      }
    }

    function toggleEditInstitute(inst) {
      if (editingInstId.value === inst.id) {
        editingInstId.value = null;
        return;
      }
      adminsInstId.value = null;
      editingInstId.value = inst.id;
      editForm.name = inst.name || "";
      editForm.nameOrder = inst.nameOrder || "lastName-first";
      editForm.exist = inst.exist !== false;
    }

    async function saveInstituteEdit(instId) {
      if (!editForm.name.trim()) {
        showToast("El nombre de la institución es requerido", "warning");
        return;
      }
      isSavingEdit.value = true;
      try {
        await axios.patch(
          `/institutes/platform/${instId}`,
          {
            name: editForm.name.trim(),
            nameOrder: editForm.nameOrder,
            exist: Boolean(editForm.exist),
          },
          tokenHeader(),
        );
        showToast("Institución actualizada correctamente", "success");
        editingInstId.value = null;
        await loadInstitutes();
      } catch (err) {
        showToast(
          err?.response?.data?.message || "No se pudo actualizar la institución",
          "danger",
        );
      } finally {
        isSavingEdit.value = false;
      }
    }

    async function toggleAdminsPanel(inst) {
      if (adminsInstId.value === inst.id) {
        adminsInstId.value = null;
        return;
      }
      editingInstId.value = null;
      adminsInstId.value = inst.id;
      await loadInstituteAdmins(inst.id);
    }

    async function loadInstituteAdmins(instId) {
      loadingAdmins.value = true;
      try {
        const { data } = await axios.get(
          `/institutes/platform/${instId}/admins`,
          tokenHeader(),
        );
        instAdmins.value = Array.isArray(data) ? data : [];
      } catch (err) {
        instAdmins.value = [];
        showToast("No se pudieron cargar los administradores", "danger");
      } finally {
        loadingAdmins.value = false;
      }
    }

    async function handleCreateAdmin(instId) {
      if (!newAdmin.code.trim() || !newAdmin.password || newAdmin.password.length < 6) {
        showToast("Código y contraseña (mínimo 6 caracteres) son requeridos", "warning");
        return;
      }
      isCreatingAdmin.value = true;
      try {
        await axios.post(
          `/institutes/platform/${instId}/admins`,
          { ...newAdmin },
          tokenHeader(),
        );
        newAdmin.name = "";
        newAdmin.lastName = "";
        newAdmin.code = "";
        newAdmin.email = "";
        newAdmin.password = "";
        newAdmin.rol = "admin";
        showToast("Administrador creado correctamente", "success");
        await loadInstituteAdmins(instId);
        await loadInstitutes();
      } catch (err) {
        showToast(
          err?.response?.data?.message || "No se pudo crear el administrador",
          "danger",
        );
      } finally {
        isCreatingAdmin.value = false;
      }
    }

    async function handleCreateInstitute() {
      if (!newInst.name.trim()) {
        showToast("Ingresa el nombre de la institución", "warning");
        return;
      }
      isCreating.value = true;
      try {
        await axios.post(
          "/institutes/platform/create",
          { ...newInst },
          tokenHeader(),
        );
        newInst.name = "";
        newInst.adminName = "";
        newInst.adminLastName = "";
        newInst.adminCode = "";
        newInst.adminEmail = "";
        newInst.adminPassword = "";
        showToast("Institución creada correctamente", "success");
        await loadInstitutes();
      } catch (err) {
        showToast(
          err?.response?.data?.message || "No se pudo crear la institución",
          "danger",
        );
      } finally {
        isCreating.value = false;
      }
    }

    onIonViewWillEnter(async () => {
      await loadInstitutes();
    });

    return {
      institutes,
      activeInstituteId,
      isCreating,
      editingInstId,
      isSavingEdit,
      editForm,
      adminsInstId,
      loadingAdmins,
      isCreatingAdmin,
      instAdmins,
      newAdmin,
      newInst,
      toast,
      selectInstituteContext,
      toggleEditInstitute,
      saveInstituteEdit,
      toggleAdminsPanel,
      handleCreateAdmin,
      handleCreateInstitute,
      arrowBackOutline,
      businessOutline,
      addCircleOutline,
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

.qz-panel-hero {
  background: linear-gradient(180deg, #6a5ae0 0%, #7668e3 85%, #efeefc 100%);
  padding-top: max(16px, env(safe-area-inset-top));
  padding-bottom: 18px;
  flex-shrink: 0;
}

.qz-hero-inner {
  max-width: 620px;
  margin: 0 auto;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.qz-panel-header-titles {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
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
}

.qz-admin-badge {
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 9999px;
  padding: 5px 12px;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  white-space: nowrap;
}

.qz-panel-body {
  padding: 6px 16px 24px 16px;
  max-width: 620px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.qz-back-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.32);
  border-radius: 999px;
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 10px;
  cursor: pointer;
}

.qz-sync-container {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-sync-card {
  background: #ffffff;
  border: 1px solid rgba(230, 230, 230, 0.7);
  border-radius: 24px;
  padding: 18px;
  box-shadow: 0 6px 20px rgba(12, 9, 42, 0.05);
}

.qz-sync-card-header {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 14px;
}

.qz-card-icon-squircle {
  width: 46px;
  height: 46px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}

.qz-icon--purple {
  background-color: #efeefc;
  color: #6a5ae0;
}

.qz-icon--cyan {
  background-color: #e8f9fe;
  color: #0284c7;
}

.qz-sync-card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-sync-card-sub {
  margin: 2px 0 0;
  font-size: 12.5px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-inst-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qz-inst-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-radius: 16px;
  border: 1.5px solid rgba(106, 90, 224, 0.14);
  background: #faf9ff;
}

.qz-inst-card.is-active {
  border-color: #6a5ae0;
  background: #efeefc;
}

.qz-inst-item-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.qz-inst-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.qz-status-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
}

.qz-status-pill.is-on {
  background: #dcfce7;
  color: #166534;
}

.qz-status-pill.is-off {
  background: #fee2e2;
  color: #991b1b;
}

.qz-inst-owner {
  font-size: 11.5px;
  color: var(--qz-color-text-muted, #858494);
  margin-top: 2px;
}

.qz-inst-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.qz-inline-panel {
  border-top: 1px solid rgba(106, 90, 224, 0.16);
  padding-top: 12px;
}

.qz-inline-title {
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 8px;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-mt-sm {
  margin-top: 12px;
}

.qz-admins-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.qz-admin-row {
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(106, 90, 224, 0.06);
  font-size: 13px;
}

.qz-inline-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.qz-btn-compact {
  width: auto;
  padding: 10px 16px;
}

.qz-inst-meta {
  min-width: 0;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-inst-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
  margin-top: 2px;
}

.qz-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 14px;
}

@media (max-width: 520px) {
  .qz-form-grid {
    grid-template-columns: 1fr;
  }
}

.qz-field-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.qz-field-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--qz-color-text-muted, #858494);
}

.qz-input {
  padding: 10px 12px;
  border-radius: 14px;
  border: 1.5px solid rgba(106, 90, 224, 0.22);
  background: #faf9ff;
  color: var(--qz-color-text-main, #0c092a);
  font-size: 13.5px;
  font-weight: 600;
}

.qz-actions-row {
  margin-bottom: 12px;
}

.qz-btn-secondary,
.qz-btn-ghost {
  padding: 8px 14px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
}

.qz-btn-secondary {
  border: 1.5px solid rgba(106, 90, 224, 0.35);
  background: #efeefc;
  color: #6a5ae0;
}

.qz-btn-ghost {
  border: 1.5px solid rgba(106, 90, 224, 0.2);
  background: #ffffff;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-btn-primary {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border: none;
  border-radius: 16px;
  background: linear-gradient(135deg, #6a5ae0 0%, #8375f2 100%);
  color: #ffffff;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(106, 90, 224, 0.28);
}

:global(body.dark) .qz-panel-page,
:global(html.dark) .qz-panel-page,
:global(.dark) .qz-panel-page,
:global(body.dark) .qz-panel-content,
:global(html.dark) .qz-panel-content,
:global(.dark) .qz-panel-content {
  background-color: #17132c;
  --background: #17132c;
}

:global(body.dark) .qz-panel-hero,
:global(html.dark) .qz-panel-hero,
:global(.dark) .qz-panel-hero {
  background: linear-gradient(180deg, #3c328a 0%, #241d42 85%, #17132c 100%);
}

:global(body.dark) .qz-sync-card,
:global(html.dark) .qz-sync-card,
:global(.dark) .qz-sync-card,
:global(body.dark) .qz-btn-ghost,
:global(html.dark) .qz-btn-ghost,
:global(.dark) .qz-btn-ghost {
  background: #241d42;
  border-color: rgba(255, 255, 255, 0.12);
  color: #f7f7fd;
}

:global(body.dark) .qz-inst-card,
:global(html.dark) .qz-inst-card,
:global(.dark) .qz-inst-card,
:global(body.dark) .qz-input,
:global(html.dark) .qz-input,
:global(.dark) .qz-input {
  background: #1d1738;
  border-color: rgba(255, 255, 255, 0.14);
  color: #f7f7fd;
}

:global(body.dark) .qz-inst-card.is-active,
:global(html.dark) .qz-inst-card.is-active,
:global(.dark) .qz-inst-card.is-active {
  background: #2b2354;
  border-color: #8375f2;
  color: #ffffff;
}

:global(body.dark) .qz-inline-panel,
:global(html.dark) .qz-inline-panel,
:global(.dark) .qz-inline-panel {
  background: #17122e;
  border-color: rgba(255, 255, 255, 0.12);
  color: #f7f7fd;
}

:global(body.dark) .qz-admin-row,
:global(html.dark) .qz-admin-row,
:global(.dark) .qz-admin-row {
  background: rgba(131, 117, 242, 0.16);
  color: #f7f7fd;
}

:global(body.dark) .qz-btn-secondary,
:global(html.dark) .qz-btn-secondary,
:global(.dark) .qz-btn-secondary {
  background: rgba(131, 117, 242, 0.22);
  border-color: rgba(131, 117, 242, 0.45);
  color: #e2defe;
}

:global(body.dark) .qz-sync-card-title,
:global(html.dark) .qz-sync-card-title,
:global(.dark) .qz-sync-card-title,
:global(body.dark) .qz-inst-meta,
:global(html.dark) .qz-inst-meta,
:global(.dark) .qz-inst-meta,
:global(body.dark) .qz-inline-title,
:global(html.dark) .qz-inline-title,
:global(.dark) .qz-inline-title {
  color: #ffffff;
}

:global(body.dark) .qz-inst-stats,
:global(html.dark) .qz-inst-stats,
:global(.dark) .qz-inst-stats,
:global(body.dark) .qz-inst-owner,
:global(html.dark) .qz-inst-owner,
:global(.dark) .qz-inst-owner,
:global(body.dark) .qz-field-label,
:global(html.dark) .qz-field-label,
:global(.dark) .qz-field-label,
:global(body.dark) .qz-sync-card-sub,
:global(html.dark) .qz-sync-card-sub,
:global(.dark) .qz-sync-card-sub {
  color: #b7b4d4;
}

@media (prefers-color-scheme: dark) {
  .qz-panel-page,
  .qz-panel-content {
    background-color: #17132c;
    --background: #17132c;
  }
  .qz-panel-hero {
    background: linear-gradient(180deg, #3c328a 0%, #241d42 85%, #17132c 100%);
  }
  .qz-sync-card,
  .qz-btn-ghost {
    background: #241d42;
    border-color: rgba(255, 255, 255, 0.12);
    color: #f7f7fd;
  }
  .qz-inst-card,
  .qz-input {
    background: #1d1738;
    border-color: rgba(255, 255, 255, 0.14);
    color: #f7f7fd;
  }
  .qz-inst-card.is-active {
    background: #2b2354;
    border-color: #8375f2;
    color: #ffffff;
  }
  .qz-inline-panel {
    background: #17122e;
    border-color: rgba(255, 255, 255, 0.12);
    color: #f7f7fd;
  }
  .qz-admin-row {
    background: rgba(131, 117, 242, 0.16);
    color: #f7f7fd;
  }
  .qz-btn-secondary {
    background: rgba(131, 117, 242, 0.22);
    border-color: rgba(131, 117, 242, 0.45);
    color: #e2defe;
  }
  .qz-sync-card-title,
  .qz-inst-meta,
  .qz-inline-title {
    color: #ffffff;
  }
  .qz-inst-stats,
  .qz-inst-owner,
  .qz-field-label,
  .qz-sync-card-sub {
    color: #b7b4d4;
  }
}
</style>

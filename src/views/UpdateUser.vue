<template>
  <ion-page class="ion-page qz-register-page">
    <ion-header class="qz-register-header">
      <ion-toolbar class="qz-register-toolbar">
        <ion-buttons slot="start">
          <ion-button
            @click="$router.push('/admin/gestionar/usuarios')"
            aria-label="Volver a usuarios"
          >
            <ion-icon :icon="arrowBackOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title>Actualizar Usuario</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="actualizarUsuario" aria-label="Guardar cambios">
            <ion-icon :icon="checkmarkOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="qz-register-content">
      <div class="qz-auth-wrapper">
        <div class="qz-auth-card">
          <div class="qz-auth-header">
            <div class="qz-badge-pill">
              <ion-icon :icon="createOutline"></ion-icon>
              <span>Administración</span>
            </div>
            <h2 class="qz-welcome-title">Editar datos del usuario</h2>
            <p class="qz-welcome-subtitle">
              Actualiza la información personal, documento y credenciales de acceso.
            </p>
          </div>

          <form class="qz-form" @submit.prevent="actualizarUsuario">
            <div class="qz-form-grid">
              <div class="qz-field-group">
                <label class="qz-field-label">Nombre <span class="qz-required">*</span></label>
                <div class="qz-input-box" :class="{ 'qz-input-box--focused': focusedField === 'name' }">
                  <ion-icon :icon="personOutline" class="qz-input-icon"></ion-icon>
                  <input
                    v-model="formData.name"
                    type="text"
                    placeholder="Nombre del usuario"
                    class="qz-native-input"
                    @focus="focusedField = 'name'"
                    @blur="focusedField = null"
                  />
                </div>
              </div>

              <div class="qz-field-group">
                <label class="qz-field-label">Apellido <span class="qz-required">*</span></label>
                <div class="qz-input-box" :class="{ 'qz-input-box--focused': focusedField === 'lastName' }">
                  <ion-icon :icon="personOutline" class="qz-input-icon"></ion-icon>
                  <input
                    v-model="formData.lastName"
                    type="text"
                    placeholder="Apellido del usuario"
                    class="qz-native-input"
                    @focus="focusedField = 'lastName'"
                    @blur="focusedField = null"
                  />
                </div>
              </div>
            </div>

            <div class="qz-field-group">
              <label class="qz-field-label">Correo electrónico</label>
              <div class="qz-input-box" :class="{ 'qz-input-box--focused': focusedField === 'email' }">
                <ion-icon :icon="mailOutline" class="qz-input-icon"></ion-icon>
                <input
                  v-model="formData.email"
                  type="email"
                  placeholder="Correo electrónico"
                  class="qz-native-input"
                  @focus="focusedField = 'email'"
                  @blur="focusedField = null"
                />
              </div>
            </div>

            <div class="qz-form-grid">
              <div class="qz-field-group">
                <label class="qz-field-label">Código</label>
                <div class="qz-input-box" :class="{ 'qz-input-box--focused': focusedField === 'code' }">
                  <ion-icon :icon="cardOutline" class="qz-input-icon"></ion-icon>
                  <input
                    v-model="formData.code"
                    type="text"
                    placeholder="Código único"
                    class="qz-native-input"
                    :disabled="!canEditDocument"
                    @focus="focusedField = 'code'"
                    @blur="focusedField = null"
                  />
                </div>
              </div>

              <div class="qz-field-group">
                <label class="qz-field-label">Teléfono</label>
                <div class="qz-input-box" :class="{ 'qz-input-box--focused': focusedField === 'telephone' }">
                  <ion-icon :icon="callOutline" class="qz-input-icon"></ion-icon>
                  <input
                    v-model="formData.telephone"
                    type="tel"
                    inputmode="numeric"
                    placeholder="Número de teléfono"
                    class="qz-native-input"
                    @input="filterNumericInput($event, formData, 'telephone')"
                    @focus="focusedField = 'telephone'"
                    @blur="focusedField = null"
                  />
                </div>
              </div>
            </div>

            <div class="qz-form-grid">
              <div class="qz-field-group">
                <label class="qz-field-label">Tipo de documento</label>
                <div class="qz-select-box">
                  <ion-icon :icon="idCardOutline" class="qz-input-icon"></ion-icon>
                  <ion-select
                    id="iTDoc"
                    v-model="formData.documentType"
                    interface="popover"
                    placeholder="Selecciona ..."
                    class="qz-ion-select"
                    :disabled="!canEditDocument"
                  >
                    <ion-select-option value="">Selecciona ...</ion-select-option>
                    <ion-select-option v-for="tipo in documentTypes" :key="tipo.value" :value="tipo.value">
                      {{ tipo.label }}
                    </ion-select-option>
                  </ion-select>
                </div>
              </div>

              <div class="qz-field-group">
                <label class="qz-field-label">Documento de identidad</label>
                <div class="qz-input-box" :class="{ 'qz-input-box--focused': focusedField === 'document' }">
                  <ion-icon :icon="cardOutline" class="qz-input-icon"></ion-icon>
                  <input
                    v-model="formData.document"
                    type="text"
                    placeholder="Número de documento"
                    class="qz-native-input"
                    :disabled="!canEditDocument"
                    @focus="focusedField = 'document'"
                    @blur="focusedField = null"
                  />
                </div>
              </div>
            </div>

            <div class="qz-form-grid">
              <div class="qz-field-group">
                <label class="qz-field-label">Invitación de la institución</label>
                <div class="qz-input-box" :class="{ 'qz-input-box--focused': focusedField === 'invite' }">
                  <ion-icon :icon="keyOutline" class="qz-input-icon"></ion-icon>
                  <input
                    v-model="formData.instituteInvitation"
                    type="text"
                    placeholder="Código de invitación"
                    class="qz-native-input"
                    @focus="focusedField = 'invite'"
                    @blur="focusedField = null"
                  />
                </div>
              </div>

              <div class="qz-field-group">
                <label class="qz-field-label">Nueva contraseña (opcional)</label>
                <div class="qz-input-box" :class="{ 'qz-input-box--focused': focusedField === 'password' }">
                  <ion-icon :icon="lockClosedOutline" class="qz-input-icon"></ion-icon>
                  <input
                    v-model="formData.password"
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="Dejar vacío para no cambiar"
                    class="qz-native-input"
                    @focus="focusedField = 'password'"
                    @blur="focusedField = null"
                  />
                  <button
                    type="button"
                    class="qz-eye-btn"
                    @click="showPassword = !showPassword"
                    aria-label="Mostrar u ocultar contraseña"
                  >
                    <ion-icon :icon="showPassword ? eyeOffOutline : eyeOutline"></ion-icon>
                  </button>
                </div>
              </div>
            </div>

            <div v-if="canEditRole" class="qz-field-group">
              <label class="qz-field-label">Rol del usuario</label>
              <div class="qz-select-box">
                <ion-icon :icon="shieldCheckmarkOutline" class="qz-input-icon"></ion-icon>
                <ion-select
                  v-model="formData.rol"
                  interface="popover"
                  placeholder="Selecciona un rol"
                  class="qz-ion-select"
                >
                  <ion-select-option
                    v-for="r in availableRoles"
                    :key="r.rol"
                    :value="r.rol"
                  >
                    {{ r.titulo }}
                  </ion-select-option>
                </ion-select>
              </div>
            </div>

            <div class="qz-actions-group">
              <button type="submit" class="qz-btn qz-btn--primary">
                <ion-icon :icon="checkmarkOutline"></ion-icon>
                <span>Guardar cambios</span>
              </button>
              <button
                type="button"
                class="qz-btn qz-btn--ghost"
                @click="$router.push('/admin/gestionar/usuarios')"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>

      <ion-toast
        :is-open="isSuccessToastOpen"
        position="middle"
        message="Usuario actualizado correctamente"
        :duration="3000"
        @didDismiss="setSuccessToastOpen(false)"
        color="success"
      ></ion-toast>
      <ion-toast
        :is-open="isErrorToastOpen"
        position="middle"
        :message="errorMessage"
        :duration="3000"
        @didDismiss="setErrorToastOpen(false)"
        color="danger"
      ></ion-toast>
    </ion-content>
  </ion-page>
</template>

<script>
import {
  IonSelect,
  IonSelectOption,
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonIcon,
  IonButton,
  IonButtons,
  IonToast,
  onIonViewWillEnter,
} from "@ionic/vue";
import { useRoute } from "vue-router";
import axios from "axios";
import {
  arrowBackOutline,
  checkmarkOutline,
  createOutline,
  personOutline,
  mailOutline,
  cardOutline,
  callOutline,
  idCardOutline,
  keyOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  shieldCheckmarkOutline,
} from "ionicons/icons";
import { ref, computed } from "vue";
import {
  tokenHeader,
  adminOdirectivo,
  esSuperAdmin,
  esPlataformaSuperAdmin,
} from "../globalService";
import {
  DOCUMENT_TYPES,
  DEFAULT_DOCUMENT_TYPE,
  normalizeDocumentType,
} from "../utils/documentTypes";

export default {
  components: {
    IonButton,
    IonButtons,
    IonIcon,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonPage,
    IonSelect,
    IonSelectOption,
    IonToast,
  },
  setup() {
    const route = useRoute();
    const isSuccessToastOpen = ref(false);
    const isErrorToastOpen = ref(false);
    const errorMessage = ref("");
    const userLoged = ref({});
    const focusedField = ref(null);
    const showPassword = ref(false);
    const canEditDocument = ref(!!esSuperAdmin());
    const isEditingSelf = computed(
      () => Number(route.params.id) === Number(userLoged.value?.id)
    );
    const canEditRole = computed(() => !!adminOdirectivo() && !isEditingSelf.value);

    const roleHierarchy = {
      superadmin: 100,
      admin: 80,
      director: 60,
      coordinator: 40,
      teacher: 20,
      guardian: 10,
      student: 10,
    };

    const availableRoles = computed(() => {
      const currentRol = userLoged.value?.rol || "";
      const currentLevel = roleHierarchy[currentRol] || 0;
      const allRoles = [
        { titulo: "Estudiante", rol: "student" },
        { titulo: "Acudiente", rol: "guardian" },
        { titulo: "Profesor", rol: "teacher" },
        { titulo: "Coordinador", rol: "coordinator" },
        { titulo: "Rector", rol: "director" },
        { titulo: "Administrador", rol: "admin" },
        { titulo: "SuperAdmin", rol: "superadmin" },
      ];
      if (esPlataformaSuperAdmin()) {
        return allRoles;
      }
      return allRoles.filter(
        (r) => (roleHierarchy[r.rol] || 0) < currentLevel
      );
    });

    const setSuccessToastOpen = (state) => {
      isSuccessToastOpen.value = state;
    };

    const setErrorToastOpen = (state) => {
      isErrorToastOpen.value = state;
    };

    onIonViewWillEnter(async () => {
      userLoged.value = JSON.parse(localStorage.getItem("usuario") || "{}");
      canEditDocument.value = !!esSuperAdmin();
    });

    return {
      arrowBackOutline,
      checkmarkOutline,
      createOutline,
      personOutline,
      mailOutline,
      cardOutline,
      callOutline,
      idCardOutline,
      keyOutline,
      lockClosedOutline,
      eyeOutline,
      eyeOffOutline,
      shieldCheckmarkOutline,
      focusedField,
      showPassword,
      canEditRole,
      canEditDocument,
      availableRoles,
      isSuccessToastOpen,
      isErrorToastOpen,
      setSuccessToastOpen,
      setErrorToastOpen,
      errorMessage,
      userLoged,
      route,
      documentTypes: DOCUMENT_TYPES,
    };
  },
  data() {
    return {
      formData: {
        name: "",
        lastName: "",
        email: "",
        code: "",
        document: "",
        documentType: DEFAULT_DOCUMENT_TYPE,
        telephone: "",
        instituteInvitation: "",
        password: "",
        rol: "",
      },
    };
  },
  methods: {
    filterNumericInput(event, item, field) {
      let value = event.target.value;
      if (value === null || value === undefined) {
        value = "";
      }
      const filteredValue = value.replace(/\D/g, "");
      if (value !== filteredValue) {
        event.target.value = filteredValue;
        item[field] = filteredValue;
      } else {
        item[field] = value;
      }
    },

    async loadUserData() {
      try {
        const response = await axios.get(
          `/users/${this.route.params.id}`,
          tokenHeader()
        );
        const userData = response.data;

        this.formData = {
          name: userData.name,
          lastName: userData.lastName,
          email: userData.email,
          code:
            userData.code !== undefined && userData.code !== null
              ? String(userData.code)
              : "",
          document:
            userData.document ||
            (userData.code !== undefined && userData.code !== null
              ? String(userData.code)
              : ""),
          documentType: normalizeDocumentType(userData.documentType),
          telephone: userData.telephone,
          instituteInvitation: "",
          password: "",
          rol: userData.rol || "student",
        };
      } catch (error) {
        this.errorMessage = "Error al cargar los datos del usuario";
        this.isErrorToastOpen = true;
      }
    },

    async actualizarUsuario() {
      if (this.formData.telephone && !/^\d+$/.test(this.formData.telephone)) {
        this.errorMessage = "El número de teléfono solo debe contener dígitos.";
        this.isErrorToastOpen = true;
        return;
      }

      try {
        const submitData = { ...this.formData };
        if (submitData.code !== undefined && submitData.code !== null) {
          submitData.code = String(submitData.code);
        }
        if (!submitData.password) {
          delete submitData.password;
        }
        if (!submitData.instituteInvitation) {
          delete submitData.instituteInvitation;
        }
        if (!this.canEditRole || !submitData.rol) {
          delete submitData.rol;
        }
        if (!this.canEditDocument) {
          delete submitData.document;
          delete submitData.documentType;
          delete submitData.code;
        }

        await axios.patch(
          `/users/${this.route.params.id}`,
          submitData,
          tokenHeader()
        );

        this.isSuccessToastOpen = true;
        setTimeout(() => {
          this.$router.push("/admin/gestionar/usuarios");
        }, 1200);
      } catch (error) {
        this.errorMessage =
          error.response?.data?.message || "Error al actualizar el usuario";
        this.isErrorToastOpen = true;
      }
    },
  },
  mounted() {
    this.loadUserData();
  },
};
</script>

<style scoped>
.qz-register-page {
  --background: var(--qz-color-purple-bg, #EFEEFC);
  background-color: var(--qz-color-purple-bg, #EFEEFC);
}

.qz-register-toolbar {
  --background: #FFFFFF;
  --color: #0C092A;
  --border-color: rgba(106, 90, 224, 0.12);
}

.qz-register-content {
  --background: var(--qz-color-purple-bg, #EFEEFC);
  font-family: var(--qz-font-family, 'Rubik', sans-serif);
}

.qz-register-content::part(scroll) {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100%;
}

.qz-auth-wrapper {
  margin: auto;
  width: 100%;
  max-width: 580px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px 40px;
  box-sizing: border-box;
}

.qz-auth-card {
  width: 100%;
  background: #FFFFFF;
  border-radius: var(--qz-radius-2xl, 28px);
  padding: 30px 26px;
  box-shadow: 0 16px 40px -8px rgba(106, 90, 224, 0.12), 0 2px 8px rgba(12, 9, 42, 0.04);
  border: 1px solid rgba(106, 90, 224, 0.08);
  box-sizing: border-box;
}

.qz-auth-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 24px;
}

.qz-badge-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 9999px;
  background: rgba(106, 90, 224, 0.1);
  color: #6A5AE0;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
  margin-bottom: 12px;
}

.qz-welcome-title {
  margin: 0;
  font-size: 21px;
  font-weight: 700;
  color: #0C092A;
  letter-spacing: -0.2px;
}

.qz-welcome-subtitle {
  margin: 6px 0 0;
  font-size: 13.5px;
  color: #858494;
  line-height: 1.45;
  max-width: 440px;
}

.qz-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.qz-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

@media (max-width: 540px) {
  .qz-form-grid {
    grid-template-columns: 1fr;
  }
  .qz-auth-card {
    padding: 24px 18px;
  }
}

.qz-field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.qz-field-label {
  font-size: 13px;
  font-weight: 600;
  color: #0C092A;
  margin-left: 4px;
}

.qz-required {
  color: #FF5656;
}

.qz-input-box,
.qz-select-box {
  display: flex;
  align-items: center;
  background: #FFFFFF;
  border: 1.5px solid #E6E6E6;
  border-radius: 16px;
  padding: 0 14px;
  height: 48px;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(12, 9, 42, 0.02);
}

.qz-input-box--focused {
  border-color: #6A5AE0;
  box-shadow: 0 0 0 4px rgba(106, 90, 224, 0.14);
}

.qz-input-icon {
  font-size: 19px;
  color: #858494;
  margin-right: 10px;
  flex-shrink: 0;
}

.qz-input-box--focused .qz-input-icon {
  color: #6A5AE0;
}

.qz-native-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: #0C092A;
  font-family: inherit;
}

.qz-native-input::placeholder {
  color: #A0A0B2;
}

.qz-eye-btn {
  background: transparent;
  border: none;
  color: #858494;
  font-size: 19px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  cursor: pointer;
}

.qz-eye-btn:hover {
  color: #6A5AE0;
}

.qz-ion-select {
  width: 100%;
  --padding-start: 0;
  --padding-end: 0;
  --background: transparent;
  background: transparent;
  font-size: 14px;
  color: #0C092A;
}

.qz-actions-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 8px;
}

.qz-btn {
  height: 50px;
  border-radius: 18px;
  font-size: 14.5px;
  font-weight: 700;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.qz-btn--primary {
  background: #6A5AE0;
  color: #FFFFFF;
  box-shadow: 0 8px 20px rgba(106, 90, 224, 0.28);
}

.qz-btn--primary:hover {
  background: #5B4BC8;
  transform: translateY(-1px);
}

.qz-btn--ghost {
  background: #F4F3FC;
  color: #6A5AE0;
  border: 1px solid rgba(106, 90, 224, 0.2);
}

.qz-btn--ghost:hover {
  background: #EAE7FB;
}

:global(body.dark) .qz-register-page,
:global(html.dark) .qz-register-page,
:global(.dark) .qz-register-page,
:global(:root[data-theme="dark"]) .qz-register-page,
:global(body.dark) .qz-register-content,
:global(html.dark) .qz-register-content,
:global(.dark) .qz-register-content,
:global(:root[data-theme="dark"]) .qz-register-content {
  --background: #110D26;
  background-color: #110D26;
}

:global(body.dark) .qz-register-toolbar,
:global(html.dark) .qz-register-toolbar,
:global(.dark) .qz-register-toolbar,
:global(:root[data-theme="dark"]) .qz-register-toolbar {
  --background: #1D1838 !important;
  --color: #F7F7FD !important;
  color: #F7F7FD !important;
  --border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-auth-card,
:global(html.dark) .qz-auth-card,
:global(.dark) .qz-auth-card,
:global(:root[data-theme="dark"]) .qz-auth-card {
  background: #1D1838;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 16px 40px -8px rgba(0, 0, 0, 0.55), 0 2px 8px rgba(0, 0, 0, 0.25);
}

:global(body.dark) .qz-badge-pill,
:global(html.dark) .qz-badge-pill,
:global(.dark) .qz-badge-pill,
:global(:root[data-theme="dark"]) .qz-badge-pill {
  background: rgba(124, 110, 242, 0.18);
  color: #A39BF0;
}

:global(body.dark) .qz-welcome-title,
:global(html.dark) .qz-welcome-title,
:global(.dark) .qz-welcome-title,
:global(:root[data-theme="dark"]) .qz-welcome-title,
:global(body.dark) .qz-field-label,
:global(html.dark) .qz-field-label,
:global(.dark) .qz-field-label,
:global(:root[data-theme="dark"]) .qz-field-label,
:global(body.dark) .qz-native-input,
:global(html.dark) .qz-native-input,
:global(.dark) .qz-native-input,
:global(:root[data-theme="dark"]) .qz-native-input,
:global(body.dark) .qz-ion-select,
:global(html.dark) .qz-ion-select,
:global(.dark) .qz-ion-select,
:global(:root[data-theme="dark"]) .qz-ion-select {
  color: #F7F7FD;
}

:global(body.dark) .qz-welcome-subtitle,
:global(html.dark) .qz-welcome-subtitle,
:global(.dark) .qz-welcome-subtitle,
:global(:root[data-theme="dark"]) .qz-welcome-subtitle {
  color: #9E9BB8;
}

:global(body.dark) .qz-input-box,
:global(html.dark) .qz-input-box,
:global(.dark) .qz-input-box,
:global(:root[data-theme="dark"]) .qz-input-box,
:global(body.dark) .qz-select-box,
:global(html.dark) .qz-select-box,
:global(.dark) .qz-select-box,
:global(:root[data-theme="dark"]) .qz-select-box {
  background: #17132E !important;
  border-color: rgba(255, 255, 255, 0.12) !important;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

:global(body.dark) .qz-input-box--focused,
:global(html.dark) .qz-input-box--focused,
:global(.dark) .qz-input-box--focused,
:global(:root[data-theme="dark"]) .qz-input-box--focused {
  border-color: #7C6EF2;
  box-shadow: 0 0 0 4px rgba(124, 110, 242, 0.22);
}

:global(body.dark) .qz-input-icon,
:global(html.dark) .qz-input-icon,
:global(.dark) .qz-input-icon,
:global(:root[data-theme="dark"]) .qz-input-icon,
:global(body.dark) .qz-eye-btn,
:global(html.dark) .qz-eye-btn,
:global(.dark) .qz-eye-btn,
:global(:root[data-theme="dark"]) .qz-eye-btn {
  color: #9E9BB8;
}

:global(body.dark) .qz-input-box--focused .qz-input-icon,
:global(html.dark) .qz-input-box--focused .qz-input-icon,
:global(.dark) .qz-input-box--focused .qz-input-icon,
:global(:root[data-theme="dark"]) .qz-input-box--focused .qz-input-icon,
:global(body.dark) .qz-eye-btn:hover,
:global(html.dark) .qz-eye-btn:hover,
:global(.dark) .qz-eye-btn:hover,
:global(:root[data-theme="dark"]) .qz-eye-btn:hover {
  color: #7C6EF2;
}

:global(body.dark) .qz-native-input,
:global(html.dark) .qz-native-input,
:global(.dark) .qz-native-input,
:global(:root[data-theme="dark"]) .qz-native-input,
:global(body.dark) .qz-ion-select,
:global(html.dark) .qz-ion-select,
:global(.dark) .qz-ion-select,
:global(:root[data-theme="dark"]) .qz-ion-select {
  color: #F7F7FD;
  color-scheme: dark;
  --placeholder-color: #6E6B8B;
  --placeholder-opacity: 1;
}

:global(body.dark) .qz-native-input::placeholder,
:global(html.dark) .qz-native-input::placeholder,
:global(.dark) .qz-native-input::placeholder,
:global(:root[data-theme="dark"]) .qz-native-input::placeholder {
  color: #6E6B8B;
}

:global(body.dark) .qz-native-input:-webkit-autofill,
:global(html.dark) .qz-native-input:-webkit-autofill,
:global(.dark) .qz-native-input:-webkit-autofill,
:global(:root[data-theme="dark"]) .qz-native-input:-webkit-autofill {
  -webkit-box-shadow: 0 0 0 1000px #17132E inset !important;
  -webkit-text-fill-color: #F7F7FD !important;
  caret-color: #F7F7FD;
}

:global(body.dark) .qz-btn--ghost,
:global(html.dark) .qz-btn--ghost,
:global(.dark) .qz-btn--ghost,
:global(:root[data-theme="dark"]) .qz-btn--ghost {
  background: rgba(124, 110, 242, 0.14);
  color: #C4B5FD;
  border-color: rgba(124, 110, 242, 0.25);
}

@media (prefers-color-scheme: dark) {
  :global(body:not(.light)) .qz-register-page,
  :global(body:not(.light)) .qz-register-content {
    --background: #110D26;
    background-color: #110D26;
  }

  :global(body:not(.light)) .qz-auth-card {
    background: #1D1838;
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: 0 16px 40px -8px rgba(0, 0, 0, 0.55), 0 2px 8px rgba(0, 0, 0, 0.25);
  }

  :global(body:not(.light)) .qz-badge-pill {
    background: rgba(124, 110, 242, 0.18);
    color: #A39BF0;
  }

  :global(body:not(.light)) .qz-welcome-title,
  :global(body:not(.light)) .qz-field-label {
    color: #F7F7FD;
  }

  :global(body:not(.light)) .qz-welcome-subtitle {
    color: #9E9BB8;
  }

  :global(body:not(.light)) .qz-input-box,
  :global(body:not(.light)) .qz-select-box {
    background: #17132E !important;
    border-color: rgba(255, 255, 255, 0.12) !important;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  }

  :global(body:not(.light)) .qz-input-box--focused {
    border-color: #7C6EF2;
    box-shadow: 0 0 0 4px rgba(124, 110, 242, 0.22);
  }

  :global(body:not(.light)) .qz-input-icon,
  :global(body:not(.light)) .qz-eye-btn {
    color: #9E9BB8;
  }

  :global(body:not(.light)) .qz-native-input,
  :global(body:not(.light)) .qz-ion-select {
    color: #F7F7FD;
    color-scheme: dark;
    --placeholder-color: #6E6B8B;
    --placeholder-opacity: 1;
  }

  :global(body:not(.light)) .qz-native-input::placeholder {
    color: #6E6B8B;
  }

  :global(body:not(.light)) .qz-native-input:-webkit-autofill {
    -webkit-box-shadow: 0 0 0 1000px #17132E inset !important;
    -webkit-text-fill-color: #F7F7FD !important;
    caret-color: #F7F7FD;
  }

  :global(body:not(.light)) .qz-btn--ghost {
    background: rgba(124, 110, 242, 0.14);
    color: #C4B5FD;
    border-color: rgba(124, 110, 242, 0.25);
  }
}
</style>

<style>
.qz-register-page ion-header.qz-register-header,
.qz-register-page ion-toolbar.qz-register-toolbar {
  background: #ffffff !important;
  --background: #ffffff !important;
  --color: #0c092a !important;
  color: #0c092a !important;
}

.qz-register-page ion-toolbar.qz-register-toolbar::part(background) {
  background: #ffffff !important;
}

body.dark .qz-register-page ion-header.qz-register-header,
html.dark .qz-register-page ion-header.qz-register-header,
.dark .qz-register-page ion-header.qz-register-header,
:root[data-theme="dark"] .qz-register-page ion-header.qz-register-header,
body.dark .qz-register-page ion-toolbar.qz-register-toolbar,
html.dark .qz-register-page ion-toolbar.qz-register-toolbar,
.dark .qz-register-page ion-toolbar.qz-register-toolbar,
:root[data-theme="dark"] .qz-register-page ion-toolbar.qz-register-toolbar {
  background: #1d1838 !important;
  --background: #1d1838 !important;
  --color: #f7f7fd !important;
  color: #f7f7fd !important;
  --border-color: rgba(255, 255, 255, 0.08) !important;
}

body.dark .qz-register-page ion-toolbar.qz-register-toolbar::part(background),
html.dark .qz-register-page ion-toolbar.qz-register-toolbar::part(background),
.dark .qz-register-page ion-toolbar.qz-register-toolbar::part(background),
:root[data-theme="dark"] .qz-register-page ion-toolbar.qz-register-toolbar::part(background) {
  background: #1d1838 !important;
}

body.dark .qz-register-page ion-toolbar.qz-register-toolbar ion-title,
html.dark .qz-register-page ion-toolbar.qz-register-toolbar ion-title,
.dark .qz-register-page ion-toolbar.qz-register-toolbar ion-title,
:root[data-theme="dark"] .qz-register-page ion-toolbar.qz-register-toolbar ion-title,
body.dark .qz-register-page ion-toolbar.qz-register-toolbar ion-button,
html.dark .qz-register-page ion-toolbar.qz-register-toolbar ion-button,
.dark .qz-register-page ion-toolbar.qz-register-toolbar ion-button,
:root[data-theme="dark"] .qz-register-page ion-toolbar.qz-register-toolbar ion-button {
  color: #f7f7fd !important;
  --color: #f7f7fd !important;
}

@media (prefers-color-scheme: dark) {
  body:not(.light) .qz-register-page ion-header.qz-register-header,
  body:not(.light) .qz-register-page ion-toolbar.qz-register-toolbar {
    background: #1d1838 !important;
    --background: #1d1838 !important;
    --color: #f7f7fd !important;
    color: #f7f7fd !important;
    --border-color: rgba(255, 255, 255, 0.08) !important;
  }

  body:not(.light) .qz-register-page ion-toolbar.qz-register-toolbar::part(background) {
    background: #1d1838 !important;
  }

  body:not(.light) .qz-register-page ion-toolbar.qz-register-toolbar ion-title,
  body:not(.light) .qz-register-page ion-toolbar.qz-register-toolbar ion-button {
    color: #f7f7fd !important;
    --color: #f7f7fd !important;
  }
}
</style>

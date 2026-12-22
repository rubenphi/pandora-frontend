<template>
  <ion-page class="ion-page qz-register-page qz-mi-perfil-page">
    <ion-header class="qz-register-header">
      <ion-toolbar class="qz-register-toolbar">
        <ion-buttons slot="start">
          <ion-button
            @click="$router.push('/panel')"
            aria-label="Volver al panel"
          >
            <ion-icon :icon="arrowBackOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title>Mi Perfil</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="qz-register-content">
      <div class="qz-auth-wrapper">
        <div class="qz-auth-card">
          <div class="qz-auth-header">
            <div class="qz-badge-pill">
              <ion-icon :icon="personCircleOutline"></ion-icon>
              <span>{{ roleLabel }}</span>
            </div>
            <h2 class="qz-welcome-title">Mis datos personales</h2>
            <p class="qz-welcome-subtitle">
              {{
                isStudentOnly
                  ? "Puedes actualizar tu contraseña de acceso."
                  : "Actualiza tu información de contacto o cambia tu contraseña."
              }}
            </p>
          </div>

          <div class="qz-readonly-banner">
            <ion-icon :icon="shieldCheckmarkOutline"></ion-icon>
            <div>
              <strong>Documento y rol: </strong>
              <span>
                {{ documentLabel }} · Rol: {{ roleLabel }}. Solo el
                administrador de la institución puede modificar el documento de
                identidad, código o rol.
              </span>
            </div>
          </div>

          <form
            v-if="!isStudentOnly"
            class="qz-form"
            @submit.prevent="guardarPerfil"
          >
            <div class="qz-form-grid">
              <div class="qz-field-group">
                <label class="qz-field-label"
                  >Nombre <span class="qz-required">*</span></label
                >
                <div
                  class="qz-input-box"
                  :class="{ 'qz-input-box--focused': focusedField === 'name' }"
                >
                  <ion-icon
                    :icon="personOutline"
                    class="qz-input-icon"
                  ></ion-icon>
                  <input
                    v-model="formData.name"
                    type="text"
                    required
                    placeholder="Tu nombre"
                    class="qz-native-input"
                    @focus="focusedField = 'name'"
                    @blur="focusedField = null"
                  />
                </div>
              </div>

              <div class="qz-field-group">
                <label class="qz-field-label"
                  >Apellido <span class="qz-required">*</span></label
                >
                <div
                  class="qz-input-box"
                  :class="{
                    'qz-input-box--focused': focusedField === 'lastName',
                  }"
                >
                  <ion-icon
                    :icon="personOutline"
                    class="qz-input-icon"
                  ></ion-icon>
                  <input
                    v-model="formData.lastName"
                    type="text"
                    required
                    placeholder="Tu apellido"
                    class="qz-native-input"
                    @focus="focusedField = 'lastName'"
                    @blur="focusedField = null"
                  />
                </div>
              </div>
            </div>

            <div class="qz-form-grid">
              <div class="qz-field-group">
                <label class="qz-field-label">Correo electrónico</label>
                <div
                  class="qz-input-box"
                  :class="{ 'qz-input-box--focused': focusedField === 'email' }"
                >
                  <ion-icon
                    :icon="mailOutline"
                    class="qz-input-icon"
                  ></ion-icon>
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

              <div class="qz-field-group">
                <label class="qz-field-label">Teléfono</label>
                <div
                  class="qz-input-box"
                  :class="{
                    'qz-input-box--focused': focusedField === 'telephone',
                  }"
                >
                  <ion-icon
                    :icon="callOutline"
                    class="qz-input-icon"
                  ></ion-icon>
                  <input
                    v-model="formData.telephone"
                    type="tel"
                    inputmode="numeric"
                    placeholder="Número de teléfono"
                    class="qz-native-input"
                    @input="filterNumericTelephone"
                    @focus="focusedField = 'telephone'"
                    @blur="focusedField = null"
                  />
                </div>
              </div>
            </div>

            <div class="qz-actions-group">
              <button
                type="submit"
                class="qz-btn qz-btn--primary"
                :disabled="savingProfile"
              >
                <ion-icon :icon="checkmarkOutline"></ion-icon>
                <span>{{
                  savingProfile ? "Guardando..." : "Guardar datos"
                }}</span>
              </button>
            </div>
          </form>

          <hr class="qz-divider" />

          <form class="qz-form" @submit.prevent="cambiarContrasena">
            <h3 class="qz-section-title">Cambiar contraseña</h3>
            <div class="qz-field-group">
              <label class="qz-field-label">Contraseña actual</label>
              <div
                class="qz-input-box"
                :class="{
                  'qz-input-box--focused': focusedField === 'currentPassword',
                }"
              >
                <ion-icon
                  :icon="lockClosedOutline"
                  class="qz-input-icon"
                ></ion-icon>
                <input
                  v-model="passwordForm.currentPassword"
                  :type="showCurrentPassword ? 'text' : 'password'"
                  placeholder="Ingresa tu contraseña actual"
                  class="qz-native-input"
                  @focus="focusedField = 'currentPassword'"
                  @blur="focusedField = null"
                />
                <button
                  type="button"
                  class="qz-eye-btn"
                  @click="showCurrentPassword = !showCurrentPassword"
                  aria-label="Mostrar u ocultar contraseña actual"
                >
                  <ion-icon
                    :icon="showCurrentPassword ? eyeOffOutline : eyeOutline"
                  ></ion-icon>
                </button>
              </div>
            </div>

            <div class="qz-form-grid">
              <div class="qz-field-group">
                <label class="qz-field-label">Nueva contraseña</label>
                <div
                  class="qz-input-box"
                  :class="{
                    'qz-input-box--focused': focusedField === 'newPassword',
                  }"
                >
                  <ion-icon
                    :icon="lockClosedOutline"
                    class="qz-input-icon"
                  ></ion-icon>
                  <input
                    v-model="passwordForm.newPassword"
                    :type="showNewPassword ? 'text' : 'password'"
                    placeholder="Mínimo 4 caracteres"
                    class="qz-native-input"
                    @focus="focusedField = 'newPassword'"
                    @blur="focusedField = null"
                  />
                  <button
                    type="button"
                    class="qz-eye-btn"
                    @click="showNewPassword = !showNewPassword"
                    aria-label="Mostrar u ocultar nueva contraseña"
                  >
                    <ion-icon
                      :icon="showNewPassword ? eyeOffOutline : eyeOutline"
                    ></ion-icon>
                  </button>
                </div>
              </div>

              <div class="qz-field-group">
                <label class="qz-field-label">Confirmar nueva contraseña</label>
                <div
                  class="qz-input-box"
                  :class="{
                    'qz-input-box--focused': focusedField === 'confirmPassword',
                  }"
                >
                  <ion-icon
                    :icon="lockClosedOutline"
                    class="qz-input-icon"
                  ></ion-icon>
                  <input
                    v-model="passwordForm.confirmPassword"
                    :type="showNewPassword ? 'text' : 'password'"
                    placeholder="Repite la nueva contraseña"
                    class="qz-native-input"
                    @focus="focusedField = 'confirmPassword'"
                    @blur="focusedField = null"
                  />
                </div>
              </div>
            </div>

            <div class="qz-actions-group">
              <button
                type="submit"
                class="qz-btn qz-btn--secondary"
                :disabled="savingPassword"
              >
                <ion-icon :icon="keyOutline"></ion-icon>
                <span>{{
                  savingPassword ? "Actualizando..." : "Actualizar contraseña"
                }}</span>
              </button>
              <button
                type="button"
                class="qz-btn qz-btn--ghost"
                @click="$router.push('/panel')"
              >
                Volver al panel
              </button>
            </div>
          </form>
        </div>
      </div>

      <ion-toast
        :is-open="isSuccessToastOpen"
        position="middle"
        :message="successMessage"
        :duration="2500"
        @didDismiss="isSuccessToastOpen = false"
        color="success"
      ></ion-toast>
      <ion-toast
        :is-open="isErrorToastOpen"
        position="middle"
        :message="errorMessage"
        :duration="3000"
        @didDismiss="isErrorToastOpen = false"
        color="danger"
      ></ion-toast>
    </ion-content>
  </ion-page>
</template>

<script>
import { ref, computed } from "vue";
import axios from "axios";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonToast,
  onIonViewWillEnter,
} from "@ionic/vue";
import {
  arrowBackOutline,
  checkmarkOutline,
  personOutline,
  personCircleOutline,
  mailOutline,
  callOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  keyOutline,
  shieldCheckmarkOutline,
} from "ionicons/icons";
import { tokenHeader, normalizeRol } from "../globalService";

const ROLE_LABELS = {
  superadmin: "SuperAdmin",
  admin: "Administrador",
  director: "Rector",
  coordinator: "Coordinador",
  teacher: "Docente",
  guardian: "Acudiente",
  student: "Estudiante",
  user: "Usuario",
};

export default {
  name: "MiPerfilPage",
  components: {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonButton,
    IonIcon,
    IonToast,
  },
  setup() {
    const focusedField = ref(null);
    const savingProfile = ref(false);
    const savingPassword = ref(false);
    const showCurrentPassword = ref(false);
    const showNewPassword = ref(false);
    const isSuccessToastOpen = ref(false);
    const isErrorToastOpen = ref(false);
    const successMessage = ref("");
    const errorMessage = ref("");

    const profileMeta = ref({
      rol: "user",
      document: "",
      code: "",
    });

    const formData = ref({
      name: "",
      lastName: "",
      email: "",
      telephone: "",
    });

    const passwordForm = ref({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    const isStudentOnly = computed(() => {
      const r = normalizeRol(profileMeta.value.rol);
      return r === "student" || r === "user";
    });

    const roleLabel = computed(() => {
      const r = normalizeRol(profileMeta.value.rol);
      return ROLE_LABELS[r] || profileMeta.value.rol || "Usuario";
    });

    const documentLabel = computed(() => {
      return (
        profileMeta.value.document || profileMeta.value.code || "Sin documento"
      );
    });

    const filterNumericTelephone = (event) => {
      const raw = event.target.value || "";
      const clean = raw.replace(/\D/g, "");
      if (raw !== clean) {
        event.target.value = clean;
      }
      formData.value.telephone = clean;
    };

    const loadMyProfile = async () => {
      try {
        const res = await axios.get("/users/me", tokenHeader());
        const u = res.data || {};
        profileMeta.value = {
          rol: u.rol || "user",
          document: u.document || "",
          code: u.code !== undefined && u.code !== null ? String(u.code) : "",
        };
        formData.value = {
          name: u.name || "",
          lastName: u.lastName || "",
          email: u.email || "",
          telephone: u.telephone || "",
        };
      } catch (error) {
        errorMessage.value =
          error.response?.data?.message || "No se pudo cargar tu perfil";
        isErrorToastOpen.value = true;
      }
    };

    const guardarPerfil = async () => {
      if (!formData.value.name.trim() || !formData.value.lastName.trim()) {
        errorMessage.value = "Nombre y apellido son obligatorios.";
        isErrorToastOpen.value = true;
        return;
      }
      if (formData.value.telephone && !/^\d+$/.test(formData.value.telephone)) {
        errorMessage.value = "El teléfono solo debe contener dígitos.";
        isErrorToastOpen.value = true;
        return;
      }

      savingProfile.value = true;
      try {
        const payload = {
          name: formData.value.name.trim(),
          lastName: formData.value.lastName.trim(),
          telephone: formData.value.telephone?.trim() || undefined,
        };
        if (formData.value.email?.trim()) {
          payload.email = formData.value.email.trim();
        }

        const res = await axios.patch("/users/me", payload, tokenHeader());
        const updated = res.data || {};
        try {
          const stored = JSON.parse(localStorage.getItem("usuario") || "{}");
          localStorage.setItem(
            "usuario",
            JSON.stringify({
              ...stored,
              name: updated.name ?? payload.name,
              lastName: updated.lastName ?? payload.lastName,
              email: updated.email ?? payload.email,
              telephone: updated.telephone ?? payload.telephone,
            }),
          );
        } catch (err) {
          console.warn("No se pudo sincronizar usuario en localStorage", err);
        }

        successMessage.value = "Datos actualizados correctamente";
        isSuccessToastOpen.value = true;
      } catch (error) {
        errorMessage.value =
          error.response?.data?.message || "Error al actualizar tus datos";
        isErrorToastOpen.value = true;
      } finally {
        savingProfile.value = false;
      }
    };

    const cambiarContrasena = async () => {
      if (
        !passwordForm.value.currentPassword ||
        !passwordForm.value.newPassword
      ) {
        errorMessage.value =
          "Ingresa tu contraseña actual y la nueva contraseña.";
        isErrorToastOpen.value = true;
        return;
      }
      if (passwordForm.value.newPassword.length < 4) {
        errorMessage.value =
          "La nueva contraseña debe tener al menos 4 caracteres.";
        isErrorToastOpen.value = true;
        return;
      }
      if (
        passwordForm.value.newPassword !== passwordForm.value.confirmPassword
      ) {
        errorMessage.value =
          "La confirmación de la nueva contraseña no coincide.";
        isErrorToastOpen.value = true;
        return;
      }

      savingPassword.value = true;
      try {
        await axios.patch(
          "/users/me/password",
          {
            currentPassword: passwordForm.value.currentPassword,
            newPassword: passwordForm.value.newPassword,
          },
          tokenHeader(),
        );
        passwordForm.value = {
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        };
        successMessage.value = "Contraseña actualizada correctamente";
        isSuccessToastOpen.value = true;
      } catch (error) {
        errorMessage.value =
          error.response?.data?.message || "No se pudo cambiar la contraseña";
        isErrorToastOpen.value = true;
      } finally {
        savingPassword.value = false;
      }
    };

    onIonViewWillEnter(() => {
      loadMyProfile();
    });

    return {
      arrowBackOutline,
      checkmarkOutline,
      personOutline,
      personCircleOutline,
      mailOutline,
      callOutline,
      lockClosedOutline,
      eyeOutline,
      eyeOffOutline,
      keyOutline,
      shieldCheckmarkOutline,
      focusedField,
      savingProfile,
      savingPassword,
      showCurrentPassword,
      showNewPassword,
      isSuccessToastOpen,
      isErrorToastOpen,
      successMessage,
      errorMessage,
      formData,
      passwordForm,
      isStudentOnly,
      roleLabel,
      documentLabel,
      filterNumericTelephone,
      guardarPerfil,
      cambiarContrasena,
    };
  },
};
</script>

<style scoped>
.qz-register-page {
  --background: var(--qz-color-purple-bg, #efeefc);
  background-color: var(--qz-color-purple-bg, #efeefc);
}

.qz-register-toolbar {
  --background: #ffffff;
  --color: #0c092a;
  --border-color: rgba(106, 90, 224, 0.12);
}

.qz-register-content {
  --background: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-auth-wrapper {
  margin: 0 auto;
  width: 100%;
  max-width: 600px;
  padding: 24px 16px 40px;
  box-sizing: border-box;
}

.qz-auth-card {
  width: 100%;
  background: #ffffff;
  border-radius: 24px;
  padding: 28px 24px;
  box-shadow: 0 10px 30px rgba(106, 90, 224, 0.08);
  border: 1px solid rgba(106, 90, 224, 0.1);
}

.qz-auth-header {
  text-align: center;
  margin-bottom: 20px;
}

.qz-badge-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(106, 90, 224, 0.1);
  color: #6a5ae0;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 10px;
}

.qz-welcome-title {
  margin: 0 0 6px;
  font-size: 22px;
  font-weight: 700;
  color: #0c092a;
}

.qz-welcome-subtitle {
  margin: 0;
  font-size: 14px;
  color: #64637b;
}

.qz-readonly-banner {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  margin-bottom: 18px;
  border-radius: 14px;
  background: #f6f5ff;
  border: 1px solid rgba(106, 90, 224, 0.18);
  color: #3d3960;
  font-size: 13px;
  line-height: 1.4;
}

.qz-readonly-banner ion-icon {
  font-size: 20px;
  color: #6a5ae0;
  flex-shrink: 0;
  margin-top: 2px;
}

.qz-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
}

.qz-field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.qz-field-label {
  font-size: 13px;
  font-weight: 600;
  color: #2c294b;
}

.qz-required {
  color: #e53935;
}

.qz-input-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  height: 46px;
  border-radius: 14px;
  background: #f7f7fc;
  border: 1.5px solid rgba(106, 90, 224, 0.15);
  transition: border-color 0.2s ease, background 0.2s ease;
}

.qz-input-box--focused {
  border-color: #6a5ae0;
  background: #ffffff;
}

.qz-input-icon {
  font-size: 18px;
  color: #6a5ae0;
  flex-shrink: 0;
}

.qz-native-input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: #0c092a;
}

.qz-eye-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: #64637b;
  display: flex;
  align-items: center;
  padding: 4px;
}

.qz-divider {
  border: none;
  border-top: 1px solid rgba(106, 90, 224, 0.14);
  margin: 22px 0;
}

.qz-section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #0c092a;
}

.qz-actions-group {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 6px;
}

.qz-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 18px;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 600;
  border: none;
  cursor: pointer;
}

.qz-btn--primary {
  background: #6a5ae0;
  color: #ffffff;
}

.qz-btn--secondary {
  background: #2c294b;
  color: #ffffff;
}

.qz-btn--ghost {
  background: transparent;
  color: #64637b;
  border: 1px solid rgba(100, 99, 123, 0.25);
}

.qz-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>

<style>
/* ==========================================================================
   MODO OSCURO ENCAPSULADO POR .qz-mi-perfil-page
   (Sin scoped para evitar que Vue CLI trunque :global(...) y
   para alcanzar los nodos Shadow DOM de ion-header / ion-toolbar)
   ========================================================================== */
.qz-mi-perfil-page ion-header.qz-register-header,
.qz-mi-perfil-page ion-toolbar.qz-register-toolbar {
  background: #ffffff !important;
  --background: #ffffff !important;
  --color: #0c092a !important;
  color: #0c092a !important;
}

.qz-mi-perfil-page ion-toolbar.qz-register-toolbar::part(background) {
  background: #ffffff !important;
}

body.dark .qz-mi-perfil-page,
html.dark .qz-mi-perfil-page,
.dark .qz-mi-perfil-page,
:root[data-theme="dark"] .qz-mi-perfil-page,
body.dark .qz-mi-perfil-page .qz-register-content,
html.dark .qz-mi-perfil-page .qz-register-content,
.dark .qz-mi-perfil-page .qz-register-content,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-register-content {
  --background: #110d26;
  background-color: #110d26;
}

body.dark .qz-mi-perfil-page ion-header.qz-register-header,
html.dark .qz-mi-perfil-page ion-header.qz-register-header,
.dark .qz-mi-perfil-page ion-header.qz-register-header,
:root[data-theme="dark"] .qz-mi-perfil-page ion-header.qz-register-header,
body.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar,
html.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar,
.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar,
:root[data-theme="dark"] .qz-mi-perfil-page ion-toolbar.qz-register-toolbar {
  background: #1d1838 !important;
  --background: #1d1838 !important;
  --color: #f7f7fd !important;
  color: #f7f7fd !important;
  --border-color: rgba(255, 255, 255, 0.08) !important;
}

body.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar::part(background),
html.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar::part(background),
.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar::part(background),
:root[data-theme="dark"]
  .qz-mi-perfil-page
  ion-toolbar.qz-register-toolbar::part(background) {
  background: #1d1838 !important;
}

body.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar ion-title,
html.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar ion-title,
.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar ion-title,
:root[data-theme="dark"]
  .qz-mi-perfil-page
  ion-toolbar.qz-register-toolbar
  ion-title,
body.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar .toolbar-title,
html.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar .toolbar-title,
.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar .toolbar-title,
:root[data-theme="dark"]
  .qz-mi-perfil-page
  ion-toolbar.qz-register-toolbar
  .toolbar-title,
body.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar ion-button,
html.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar ion-button,
.dark .qz-mi-perfil-page ion-toolbar.qz-register-toolbar ion-button,
:root[data-theme="dark"]
  .qz-mi-perfil-page
  ion-toolbar.qz-register-toolbar
  ion-button {
  color: #f7f7fd !important;
  --color: #f7f7fd !important;
}

body.dark .qz-mi-perfil-page .qz-auth-card,
html.dark .qz-mi-perfil-page .qz-auth-card,
.dark .qz-mi-perfil-page .qz-auth-card,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-auth-card {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow: 0 16px 40px -8px rgba(0, 0, 0, 0.55),
    0 2px 8px rgba(0, 0, 0, 0.25);
}

body.dark .qz-mi-perfil-page .qz-badge-pill,
html.dark .qz-mi-perfil-page .qz-badge-pill,
.dark .qz-mi-perfil-page .qz-badge-pill,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-badge-pill {
  background: rgba(124, 110, 242, 0.18);
  color: #a39bf0;
}

body.dark .qz-mi-perfil-page .qz-welcome-title,
html.dark .qz-mi-perfil-page .qz-welcome-title,
.dark .qz-mi-perfil-page .qz-welcome-title,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-welcome-title,
body.dark .qz-mi-perfil-page .qz-section-title,
html.dark .qz-mi-perfil-page .qz-section-title,
.dark .qz-mi-perfil-page .qz-section-title,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-section-title,
body.dark .qz-mi-perfil-page .qz-field-label,
html.dark .qz-mi-perfil-page .qz-field-label,
.dark .qz-mi-perfil-page .qz-field-label,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-field-label {
  color: #f7f7fd;
}

body.dark .qz-mi-perfil-page .qz-welcome-subtitle,
html.dark .qz-mi-perfil-page .qz-welcome-subtitle,
.dark .qz-mi-perfil-page .qz-welcome-subtitle,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-welcome-subtitle {
  color: #9e9bb8;
}

body.dark .qz-mi-perfil-page .qz-readonly-banner,
html.dark .qz-mi-perfil-page .qz-readonly-banner,
.dark .qz-mi-perfil-page .qz-readonly-banner,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-readonly-banner {
  background: #17132e;
  border-color: rgba(124, 110, 242, 0.28);
  color: #d7d4ee;
}

body.dark .qz-mi-perfil-page .qz-readonly-banner strong,
html.dark .qz-mi-perfil-page .qz-readonly-banner strong,
.dark .qz-mi-perfil-page .qz-readonly-banner strong,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-readonly-banner strong {
  color: #f7f7fd;
}

body.dark .qz-mi-perfil-page .qz-readonly-banner ion-icon,
html.dark .qz-mi-perfil-page .qz-readonly-banner ion-icon,
.dark .qz-mi-perfil-page .qz-readonly-banner ion-icon,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-readonly-banner ion-icon {
  color: #a39bf0;
}

body.dark .qz-mi-perfil-page .qz-input-box,
html.dark .qz-mi-perfil-page .qz-input-box,
.dark .qz-mi-perfil-page .qz-input-box,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-input-box {
  background: #17132e;
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

body.dark .qz-mi-perfil-page .qz-input-box--focused,
html.dark .qz-mi-perfil-page .qz-input-box--focused,
.dark .qz-mi-perfil-page .qz-input-box--focused,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-input-box--focused {
  background: #1e193c;
  border-color: #7c6ef2;
  box-shadow: 0 0 0 4px rgba(124, 110, 242, 0.22);
}

body.dark .qz-mi-perfil-page .qz-input-icon,
html.dark .qz-mi-perfil-page .qz-input-icon,
.dark .qz-mi-perfil-page .qz-input-icon,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-input-icon,
body.dark .qz-mi-perfil-page .qz-eye-btn,
html.dark .qz-mi-perfil-page .qz-eye-btn,
.dark .qz-mi-perfil-page .qz-eye-btn,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-eye-btn {
  color: #9e9bb8;
}

body.dark .qz-mi-perfil-page .qz-input-box--focused .qz-input-icon,
html.dark .qz-mi-perfil-page .qz-input-box--focused .qz-input-icon,
.dark .qz-mi-perfil-page .qz-input-box--focused .qz-input-icon,
:root[data-theme="dark"]
  .qz-mi-perfil-page
  .qz-input-box--focused
  .qz-input-icon,
body.dark .qz-mi-perfil-page .qz-eye-btn:hover,
html.dark .qz-mi-perfil-page .qz-eye-btn:hover,
.dark .qz-mi-perfil-page .qz-eye-btn:hover,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-eye-btn:hover {
  color: #7c6ef2;
}

body.dark .qz-mi-perfil-page .qz-native-input,
html.dark .qz-mi-perfil-page .qz-native-input,
.dark .qz-mi-perfil-page .qz-native-input,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-native-input {
  color: #f7f7fd;
  color-scheme: dark;
}

body.dark .qz-mi-perfil-page .qz-native-input::placeholder,
html.dark .qz-mi-perfil-page .qz-native-input::placeholder,
.dark .qz-mi-perfil-page .qz-native-input::placeholder,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-native-input::placeholder {
  color: #6e6b8b;
}

body.dark .qz-mi-perfil-page .qz-native-input:-webkit-autofill,
html.dark .qz-mi-perfil-page .qz-native-input:-webkit-autofill,
.dark .qz-mi-perfil-page .qz-native-input:-webkit-autofill,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-native-input:-webkit-autofill {
  -webkit-box-shadow: 0 0 0 1000px #17132e inset !important;
  -webkit-text-fill-color: #f7f7fd !important;
  caret-color: #f7f7fd;
}

body.dark .qz-mi-perfil-page .qz-divider,
html.dark .qz-mi-perfil-page .qz-divider,
.dark .qz-mi-perfil-page .qz-divider,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-divider {
  border-top-color: rgba(255, 255, 255, 0.1);
}

body.dark .qz-mi-perfil-page .qz-btn--primary,
html.dark .qz-mi-perfil-page .qz-btn--primary,
.dark .qz-mi-perfil-page .qz-btn--primary,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-btn--primary {
  background: #7c6ef2;
}

body.dark .qz-mi-perfil-page .qz-btn--secondary,
html.dark .qz-mi-perfil-page .qz-btn--secondary,
.dark .qz-mi-perfil-page .qz-btn--secondary,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-btn--secondary {
  background: rgba(124, 110, 242, 0.22);
  color: #f7f7fd;
  border: 1px solid rgba(124, 110, 242, 0.35);
}

body.dark .qz-mi-perfil-page .qz-btn--ghost,
html.dark .qz-mi-perfil-page .qz-btn--ghost,
.dark .qz-mi-perfil-page .qz-btn--ghost,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-btn--ghost {
  background: #252048;
  color: #f7f7fd;
  border-color: rgba(255, 255, 255, 0.14);
}

body.dark .qz-mi-perfil-page .qz-btn--ghost:hover,
html.dark .qz-mi-perfil-page .qz-btn--ghost:hover,
.dark .qz-mi-perfil-page .qz-btn--ghost:hover,
:root[data-theme="dark"] .qz-mi-perfil-page .qz-btn--ghost:hover {
  background: #2c2654;
  border-color: #7c6ef2;
  color: #a39bf0;
}

@media (prefers-color-scheme: dark) {
  body:not(.light) .qz-mi-perfil-page,
  body:not(.light) .qz-mi-perfil-page .qz-register-content {
    --background: #110d26;
    background-color: #110d26;
  }

  body:not(.light) .qz-mi-perfil-page ion-header.qz-register-header,
  body:not(.light) .qz-mi-perfil-page ion-toolbar.qz-register-toolbar {
    background: #1d1838 !important;
    --background: #1d1838 !important;
    --color: #f7f7fd !important;
    color: #f7f7fd !important;
    --border-color: rgba(255, 255, 255, 0.08) !important;
  }

  body:not(.light)
    .qz-mi-perfil-page
    ion-toolbar.qz-register-toolbar::part(background) {
    background: #1d1838 !important;
  }

  body:not(.light) .qz-mi-perfil-page ion-toolbar.qz-register-toolbar ion-title,
  body:not(.light)
    .qz-mi-perfil-page
    ion-toolbar.qz-register-toolbar
    .toolbar-title,
  body:not(.light)
    .qz-mi-perfil-page
    ion-toolbar.qz-register-toolbar
    ion-button {
    color: #f7f7fd !important;
    --color: #f7f7fd !important;
  }

  body:not(.light) .qz-mi-perfil-page .qz-auth-card {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: 0 16px 40px -8px rgba(0, 0, 0, 0.55),
      0 2px 8px rgba(0, 0, 0, 0.25);
  }

  body:not(.light) .qz-mi-perfil-page .qz-badge-pill {
    background: rgba(124, 110, 242, 0.18);
    color: #a39bf0;
  }

  body:not(.light) .qz-mi-perfil-page .qz-welcome-title,
  body:not(.light) .qz-mi-perfil-page .qz-section-title,
  body:not(.light) .qz-mi-perfil-page .qz-field-label {
    color: #f7f7fd;
  }

  body:not(.light) .qz-mi-perfil-page .qz-welcome-subtitle {
    color: #9e9bb8;
  }

  body:not(.light) .qz-mi-perfil-page .qz-readonly-banner {
    background: #17132e;
    border-color: rgba(124, 110, 242, 0.28);
    color: #d7d4ee;
  }

  body:not(.light) .qz-mi-perfil-page .qz-readonly-banner strong {
    color: #f7f7fd;
  }

  body:not(.light) .qz-mi-perfil-page .qz-readonly-banner ion-icon {
    color: #a39bf0;
  }

  body:not(.light) .qz-mi-perfil-page .qz-input-box {
    background: #17132e;
    border-color: rgba(255, 255, 255, 0.12);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  }

  body:not(.light) .qz-mi-perfil-page .qz-input-box--focused {
    background: #1e193c;
    border-color: #7c6ef2;
    box-shadow: 0 0 0 4px rgba(124, 110, 242, 0.22);
  }

  body:not(.light) .qz-mi-perfil-page .qz-input-icon,
  body:not(.light) .qz-mi-perfil-page .qz-eye-btn {
    color: #9e9bb8;
  }

  body:not(.light) .qz-mi-perfil-page .qz-input-box--focused .qz-input-icon,
  body:not(.light) .qz-mi-perfil-page .qz-eye-btn:hover {
    color: #7c6ef2;
  }

  body:not(.light) .qz-mi-perfil-page .qz-native-input {
    color: #f7f7fd;
    color-scheme: dark;
  }

  body:not(.light) .qz-mi-perfil-page .qz-native-input::placeholder {
    color: #6e6b8b;
  }

  body:not(.light) .qz-mi-perfil-page .qz-native-input:-webkit-autofill {
    -webkit-box-shadow: 0 0 0 1000px #17132e inset !important;
    -webkit-text-fill-color: #f7f7fd !important;
    caret-color: #f7f7fd;
  }

  body:not(.light) .qz-mi-perfil-page .qz-divider {
    border-top-color: rgba(255, 255, 255, 0.1);
  }

  body:not(.light) .qz-mi-perfil-page .qz-btn--primary {
    background: #7c6ef2;
  }

  body:not(.light) .qz-mi-perfil-page .qz-btn--secondary {
    background: rgba(124, 110, 242, 0.22);
    color: #f7f7fd;
    border: 1px solid rgba(124, 110, 242, 0.35);
  }

  body:not(.light) .qz-mi-perfil-page .qz-btn--ghost {
    background: #252048;
    color: #f7f7fd;
    border-color: rgba(255, 255, 255, 0.14);
  }

  body:not(.light) .qz-mi-perfil-page .qz-btn--ghost:hover {
    background: #2c2654;
    border-color: #7c6ef2;
    color: #a39bf0;
  }
}
</style>

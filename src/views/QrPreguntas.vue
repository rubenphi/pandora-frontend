<template>
  <ion-page class="ion-page qz-qr-page">
    <ion-content :fullscreen="true" class="qz-qr-content">
      <div class="qz-page-wrapper">
        <!-- 1. CABECERA HERO QUEEZY PÚRPURA -->
        <header class="qz-hero-header">
          <div class="qz-hero-top">
            <button
              type="button"
              class="qz-back-btn"
              title="Volver"
              @click="$router.push(backUrl)"
            >
              <ion-icon :icon="arrowBackOutline"></ion-icon>
            </button>

            <div class="qz-hero-pill">
              <ion-icon :icon="scanOutline"></ion-icon>
              <span>ESCÁNER QR</span>
            </div>

            <div class="qz-hero-actions-placeholder"></div>
          </div>

          <div class="qz-hero-titles">
            <span class="qz-hero-tag">RESPUESTAS</span>
            <h1 class="qz-hero-title">Escáner de respuestas</h1>
            <p class="qz-hero-subtitle">
              Escanee los marcadores de los estudiantes para registrar sus respuestas.
            </p>
          </div>
        </header>

        <!-- 2. CUERPO PRINCIPAL -->
        <main class="qz-main-body">
          <div class="qz-container">
            <!-- Aviso si es cuestionario grupal y ningún estudiante tiene grupo -->
            <div
              v-if="
                lessonQuizType === 'group' &&
                studentGroupsLoaded &&
                students.length > 0 &&
                Object.keys(studentGroupsMap).length === 0
              "
              class="qz-card qz-warning-card"
            >
              <strong>Cuestionario grupal sin grupos asignados</strong>
              <p>
                Ningún estudiante del curso pertenece a un grupo activo. Para
                registrar respuestas, marque el cuestionario como individual o
                asigne a los estudiantes a un grupo en concreto.
              </p>
            </div>

            <!-- Resumen -->
            <div class="qz-card qz-info-card">
              <div class="qz-info-row">
                <h2 class="qz-info-title">
                  Respuestas escaneadas: {{ scannedCodes.length }}
                </h2>
              </div>
              <p v-if="scannedCodes.length === 0" class="empty-message">
                No hay respuestas escaneadas aún. Presione "Escanear Marcador" para
                comenzar.
              </p>
              <p v-if="isScanning" class="processing-message">
                <ion-spinner name="dots"></ion-spinner> Procesando códigos...
              </p>
            </div>

            <!-- Lista de códigos escaneados -->
            <ion-list class="qz-scan-list">
              <ion-item
                v-for="(code, index) in scannedCodes"
                :key="index"
                class="qz-scan-item"
              >
                <ion-label class="ion-text-wrap">
                  <p class="code-number">Respuesta #{{ index + 1 }}</p>
                  <h3 v-if="code.lessonQuizType === 'individual'">
                    {{ formatPersonName(code.user) }}:
                    {{ code.optionSelected.identifier }}
                  </h3>
                  <h3 v-else-if="code.lessonQuizType === 'group'">
                    {{ code.group.name }}: {{ code.optionSelected.identifier }}
                  </h3>
                  <h3 v-else>
                    {{ formatPersonName(code.user) }} (Individual):
                    {{ code.optionSelected.identifier }}
                  </h3>
                </ion-label>
                <button
                  type="button"
                  class="qz-remove-btn"
                  @click="removeCode(index)"
                  title="Eliminar"
                >
                  <ion-icon :icon="trashOutline"></ion-icon>
                </button>
              </ion-item>
            </ion-list>
          </div>
        </main>
      </div>
    </ion-content>

    <!-- Barra inferior flotante estilo Queezy -->
    <div class="qz-bottom-bar">
      <button
        type="button"
        class="qz-btn-submit"
        :disabled="isScanning"
        @click="openScanner"
      >
        <ion-spinner v-if="isScanning" name="crescent" class="qz-btn-spinner"></ion-spinner>
        <template v-else>
          <ion-icon :icon="scanOutline"></ion-icon>
          <span>{{ isScanning ? "Procesando..." : "Escanear Marcador" }}</span>
        </template>
      </button>

      <button
        v-if="scannedCodes.length > 0"
        type="button"
        class="qz-btn-submit qz-btn-submit--danger"
        @click="clearCodes"
      >
        <ion-icon :icon="trashOutline"></ion-icon>
        <span>Limpiar Todo ({{ scannedCodes.length }})</span>
      </button>

      <button
        v-if="scannedCodes.length > 0"
        type="button"
        class="qz-btn-submit qz-btn-submit--success"
        :disabled="scannedCodes.length === 0 || isSubmitting"
        @click="submitAnswersBulk"
      >
        <ion-spinner v-if="isSubmitting" name="crescent" class="qz-btn-spinner"></ion-spinner>
        <template v-else>
          <ion-icon :icon="checkmarkOutline"></ion-icon>
          <span>Enviar respuestas escaneadas</span>
        </template>
      </button>
    </div>

    <!-- Toast para mostrar errores o notificaciones de batch -->
    <ion-toast
      :is-open="showToast"
      :message="toastMessage"
      :duration="3000"
      position="top"
      :color="toastColor"
      @didDismiss="showToast = false"
    ></ion-toast>

    <!-- Full-screen matrix scanner overlay -->
    <div v-if="isShowingScanner" class="scanner-overlay-container">
      <matrix-scanner
        :students="students"
        :options="scannerOptions"
        :quiz-type="lessonQuizType"
        :student-groups="studentGroupsMap"
        :student-groups-loaded="studentGroupsLoaded"
        @scan-complete="onMultiScanComplete"
        @scan-submit="onMultiScanSubmit"
        @scan-cancelled="isShowingScanner = false"
      ></matrix-scanner>
    </div>
  </ion-page>
</template>

<script>
import {
  IonPage,
  IonContent,
  alertController,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonToast,
  IonSpinner,
} from "@ionic/vue";

import { trashOutline, arrowBackOutline, scanOutline, checkmarkOutline } from "ionicons/icons";
import MatrixScanner from "@/components/MatrixScanner.vue";
import axios from "axios";
import { tokenHeader, selectedYear } from "../globalService";
import { getEffectiveOptions, QUIZ_MODES } from "../utils/quizModeAdapter";

import { formatPersonName } from "../utils/nameFormat.js";
export default {
  name: "QrScannerMultiple",
  components: {
    IonPage,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
    IonToast,
    IonSpinner,
    MatrixScanner,
  },
  data() {
    return {
      formatPersonName,
      scannedCodes: [],
      isScanning: false,
      isShowingScanner: false,
      showToast: false,
      toastMessage: "",
      toastColor: "success",
      trashOutline,
      arrowBackOutline,
      scanOutline,
      checkmarkOutline,
      qrCount: 0,
      isSubmitting: false,
      questionId: null,
      question: null,
      lessonQuizType: "individual",
      questionCourseId: null,
      students: [],
      studentGroupsMap: {},
      studentGroupsLoaded: false,
    };
  },
  computed: {
    backUrl() {
      return `/resultado/${this.questionId}`;
    },
    scannerOptions() {
      const options = (this.question?.options || [])
        .map((option) => String(option.identifier || ""))
        .filter((option) => option.length > 0)
        .sort((a, b) =>
          a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
        )
        .slice(0, 4);
      return options.length > 0 ? options : ["A", "B", "C", "D"];
    },
  },
  mounted() {
    this.questionId = this.$route.params.d;

    this.fetchQuestionDetails();
  },
  methods: {
    // ─── Data fetching ─────────────────────────────────────────────
    async fetchQuestionDetails() {
      try {
        tokenHeader();
        const response = await axios.get(`/questions/${this.questionId}`);
        const rawQuestion = response.data;
        const quizId =
          rawQuestion.quiz?.id || rawQuestion.lesson?.quiz?.id || null;
        const activeQuizMode = quizId
          ? sessionStorage.getItem("pandora_quiz_mode_" + quizId) ||
            QUIZ_MODES.CARDS
          : QUIZ_MODES.CARDS;

        // Adapt options so the 4 canonical options (A, B, C, D) exactly match what was projected
        const adaptedOptions = getEffectiveOptions(
          rawQuestion.options || [],
          activeQuizMode
        );

        this.question = {
          ...rawQuestion,
          options: adaptedOptions,
        };
        this.lessonQuizType =
          this.question.lesson?.quizType ||
          this.question.quiz?.quizType ||
          "individual";

        await this.fetchAndCacheQuestionCourseId();
      } catch (error) {
        console.error("Error fetching question details:", error);
        const alert = await alertController.create({
          header: "Error",
          message: "No se pudo cargar los detalles de la pregunta.",
          buttons: ["OK"],
        });
        await alert.present();
      }
    },

    async fetchAndCacheQuestionCourseId() {
      if (this.questionCourseId) return;
      try {
        const lessonId =
          this.question?.quiz?.lesson?.id ||
          this.question?.lesson?.id ||
          this.question?.quiz?.lessonId;
        if (!lessonId) return;
        const res = await axios.get(`/lessons/${lessonId}`);
        this.questionCourseId = res.data.course?.id ?? null;

        // Load the grade roster so the scanner can highlight students not yet scanned
        if (this.questionCourseId) {
          await this.fetchRoster(this.questionCourseId);
        }
      } catch (e) {
        console.error("Could not cache questionCourseId:", e);
      }
    },

    async fetchRoster(courseId) {
      if (!courseId) return;
      try {
        tokenHeader();
        const year = selectedYear();
        const res = await axios.get(
          `/courses/${courseId}/users?active=true&year=${year}`
        );
        const users = res.data || [];
        // The API returns enrollment objects { user, rol, ... }; keep the student users
        this.students = users
          .filter(
            (u) =>
              u.rol === "student" ||
              u.user?.rol === "student" ||
              u.rol === "user" ||
              u.user?.rol === "user"
          )
          .map((u) => u.user || u);

        if (this.lessonQuizType === "group") {
          await this.fetchCourseGroups(courseId, year);
        }
      } catch (e) {
        console.error("Error fetching grade roster:", e);
      }
    },

    async fetchCourseGroups(courseId, year) {
      try {
        tokenHeader();
        const gruposResp = await axios.get(
          `/courses/${courseId}/groups?year=${year}&active=true`
        );
        const rawGrupos = (gruposResp.data || []).filter(
          (g) =>
            Number(g.year) === parseInt(year, 10) &&
            Boolean(g.active) &&
            g.exist !== false
        );
        const map = {};
        for (const grupo of rawGrupos) {
          for (const utg of grupo.usersToGroup || []) {
            if (utg.active && utg.user?.id !== undefined && utg.user?.id !== null) {
              map[String(utg.user.id)] = {
                id: grupo.id,
                name: grupo.name || `Grupo ${grupo.id}`,
              };
            }
          }
        }
        this.studentGroupsMap = map;
        this.studentGroupsLoaded = true;
      } catch (e) {
        console.error("Error fetching course groups:", e);
        this.studentGroupsLoaded = false;
      }
    },

    // ─── Scanner lifecycle ─────────────────────────────────────────
    openScanner() {
      this.isShowingScanner = true;
    },

    async processScanCodes(rawCodes) {
      const errors = [];
      let processed = 0;
      let hasMissingGroupError = false;
      const uniqueCodes = [];
      const seenStudents = new Set();

      for (const raw of rawCodes || []) {
        const studentKey = String(raw).split(":")[0]?.trim();
        if (!studentKey || seenStudents.has(studentKey)) continue;
        seenStudents.add(studentKey);
        uniqueCodes.push(raw);
      }

      if (uniqueCodes.length === 0) {
        return { errors, processed, hasMissingGroupError };
      }

      if (!this.questionCourseId) {
        await this.fetchAndCacheQuestionCourseId();
      }

      for (const raw of uniqueCodes) {
        const parts = raw.split(":");
        if (parts.length < 2) {
          errors.push(`Formato inválido: "${raw}"`);
          continue;
        }

        const studentCodeOrId = parts[0]?.trim();
        const opcion          = parts[1]?.trim();

        if (!studentCodeOrId || !opcion) {
          errors.push(`Datos no válidos en: "${raw}"`);
          continue;
        }

        const validOptions = this.scannerOptions;
        if (!validOptions.includes(opcion)) {
          errors.push(`Opción "${opcion}" no existe para el estudiante (${studentCodeOrId})`);
          continue;
        }

        const result = await this.processStudentCode(studentCodeOrId, opcion);
        if (result.ignored) {
          // Silently omit codes not registered in this course (false positives, etc.)
          continue;
        }
        if (result.error) {
          errors.push(result.error);
          if (result.missingGroup) hasMissingGroupError = true;
        } else if (!result.duplicate) {
          processed += 1;
        }
      }

      return { errors, processed, hasMissingGroupError };
    },

    async presentScanErrorsAlert(result) {
      const header = result.hasMissingGroupError
        ? "Estudiante(s) sin grupo asignado"
        : `${result.errors.length} código(s) no procesado(s)`;
      const guidance = result.hasMissingGroupError
        ? "\n\nEste cuestionario es grupal. Marque el cuestionario como individual o asigne a los estudiantes sin grupo a un grupo en concreto."
        : "";
      const alert = await alertController.create({
        header,
        message: result.errors.join("\n") + guidance,
        buttons: ["OK"],
      });
      await alert.present();
    },

    // Called by MatrixScanner when the user presses "Capturar"
    // rawCodes: string[] — each entry is "{studentId}:{opcion}" e.g. "42:A"
    async onMultiScanComplete(rawCodes) {
      this.isShowingScanner = false;
      if (!rawCodes || rawCodes.length === 0) return;

      this.isScanning = true;
      let result = { errors: [], processed: 0, hasMissingGroupError: false };
      try {
        result = await this.processScanCodes(rawCodes);
      } catch (error) {
        result.errors.push(error?.message || "No se pudieron procesar los códigos escaneados.");
      } finally {
        this.isScanning = false;
      }

      if (result.errors.length > 0) {
        await this.presentScanErrorsAlert(result);
      } else if (result.processed > 0) {
        this.toastMessage = `✓ ${result.processed} código(s) procesado(s)`;
        this.toastColor   = "success";
        this.showToast    = true;
      }
    },

    async onMultiScanSubmit(rawCodes) {
      if (this.isScanning || this.isSubmitting) return;
      if (!rawCodes || rawCodes.length === 0) return;

      this.isScanning = true;
      try {
        const result = await this.processScanCodes(rawCodes);
        if (result.errors.length > 0) {
          await this.presentScanErrorsAlert(result);
          return;
        }

        if (this.scannedCodes.length === 0) return;
        const submitted = await this.submitAnswersBulk();
        if (submitted) this.isShowingScanner = false;
      } catch (error) {
        const alert = await alertController.create({
          header: "Error al procesar",
          message: error?.message || "No se pudieron procesar los códigos escaneados.",
          buttons: ["OK"],
        });
        await alert.present();
      } finally {
        this.isScanning = false;
      }
    },

    // Fetches student by numeric ID OR string code, validates course enrollment and group.
    async processStudentCode(studentCodeOrId, opcion) {
      try {
        tokenHeader();
        let student = null;

        // Fast-path: check against preloaded course roster if available
        if (this.students && this.students.length > 0) {
          student = this.students.find(
            (s) =>
              String(s.id) === String(studentCodeOrId) ||
              (s.code !== null && s.code !== undefined && String(s.code) === String(studentCodeOrId))
          );
          if (!student) {
            // Silently omit false positives or codes not in this course
            return { ignored: true };
          }
        }

        // 1. Try numeric ID first if digits only
        if (!student && /^\d+$/.test(String(studentCodeOrId))) {
          try {
            const studentRes = await axios.get(`/users/${studentCodeOrId}`);
            student = studentRes.data;
          } catch (_) { /* fallback to search by code */ }
        }

        // 2. Fallback search by code property
        if (!student || !student.id) {
          const searchRes = await axios.get(`/users?code=${encodeURIComponent(studentCodeOrId)}`);
          if (searchRes.data && searchRes.data.length > 0) {
            student = searchRes.data[0];
          }
        }

        if (!student || !student.id) {
          // Code does not exist on the platform: silently omit without annoying errors
          return { ignored: true };
        }

        // Validate course enrollment
        if (this.questionCourseId) {
          const coursesRes = await axios.get(`/users/${student.id}/courses`);
          const enrollments = Array.isArray(coursesRes.data) ? coursesRes.data : [];
          const isEnrolled = enrollments.some(
            (uc) =>
              uc.active &&
              (uc.course?.id === this.questionCourseId ||
                uc.courseId === this.questionCourseId)
          );
          if (!isEnrolled) {
            // Student is registered on the platform but does not belong to this course: silently omit
            return { ignored: true };
          }
        }

        // Resolve active group (if group quiz)
        let activeGroup = { id: null, name: "" };
        if (this.lessonQuizType === "group") {
          if (this.studentGroupsLoaded) {
            const mappedGroup = this.studentGroupsMap[String(student.id)];
            if (mappedGroup?.id) {
              activeGroup = mappedGroup;
            }
          } else {
            const groupsRes = await axios.get(
              `/users/${student.id}/groups?active=true`
            );
            const activeUserToGroup = groupsRes.data.find((g) => g.active);
            if (activeUserToGroup?.group?.id) {
              activeGroup = activeUserToGroup.group;
            }
          }

          if (!activeGroup?.id) {
            return {
              error: `La respuesta a nombre de ${formatPersonName(student)} no tiene grupo asignado y por tanto no se puede enviar.`,
              missingGroup: true,
            };
          }
        }

        const isDuplicate =
          this.lessonQuizType === "individual"
            ? this.scannedCodes.some(
                (item) => String(item.user?.id) === String(student.id)
              )
            : activeGroup.id !== null &&
              activeGroup.id !== undefined &&
              this.scannedCodes.some(
                (item) => String(item.group?.id) === String(activeGroup.id)
              );

        if (isDuplicate) {
          return { success: true, duplicate: true };
        }

        // Add to scanned codes
        this.scannedCodes.unshift({
          user: {
            id:       student.id,
            name:     student.name,
            lastName: student.lastName,
          },
          group: { ...activeGroup },
          optionSelected: { identifier: opcion },
          lessonQuizType: this.lessonQuizType,
        });
        this.qrCount++;

        return { success: true };
      } catch (error) {
        console.error(`Error processing student "${studentCodeOrId}":`, error);
        return { error: `Error al procesar estudiante "${studentCodeOrId}"` };
      }
    },

    // ─── List management ───────────────────────────────────────────
    removeCode(index) {
      this.scannedCodes.splice(index, 1);
      this.qrCount--;
    },

    async clearCodes() {
      const alert = await alertController.create({
        header: "Confirmar",
        message: `¿Desea eliminar todos los ${this.scannedCodes.length} códigos escaneados?`,
        buttons: [
          { text: "Cancelar", role: "cancel" },
          {
            text: "Eliminar Todo",
            role: "destructive",
            handler: () => {
              this.scannedCodes = [];
              this.qrCount      = 0;
            },
          },
        ],
      });
      await alert.present();
    },

    // ─── Submit ────────────────────────────────────────────────────
    async submitAnswersBulk() {
      if (this.isSubmitting) return false;
      if (this.scannedCodes.length === 0) {
        const alert = await alertController.create({
          header:  "Sin respuestas",
          message: "No hay ninguna respuesta escaneada para enviar.",
          buttons: ["OK"],
        });
        await alert.present();
        return false;
      }

      if (this.lessonQuizType === "group") {
        const withoutGroup = this.scannedCodes.filter((item) => !item.group?.id);
        if (withoutGroup.length > 0) {
          const names = withoutGroup
            .map((item) => formatPersonName(item.user))
            .join(", ");
          const alert = await alertController.create({
            header: "Estudiante(s) sin grupo asignado",
            message:
              `La respuesta a nombre de ${names} no tiene grupo asignado y por tanto no se puede enviar.\n\n` +
              "Marque el cuestionario como individual o asigne a los estudiantes sin grupo a un grupo en concreto.",
            buttons: ["OK"],
          });
          await alert.present();
          return false;
        }
      }

      this.isSubmitting = true;
      try {
        const answersPayload = await Promise.all(
          this.scannedCodes.map(async (scannedCode) => {
            const option = this.question.options.find(
              (opt) => opt.identifier === scannedCode.optionSelected.identifier
            );
            if (!option) {
              throw new Error(
                `Opción "${scannedCode.optionSelected.identifier}" no encontrada en la pregunta.`
              );
            }
            return {
              optionId:    option.id,
              questionId:  this.question.id,
              quizId:
                this.question.quiz?.id || this.question.lesson?.quiz?.id,
              instituteId:
                this.question.institute?.id ||
                this.question.lesson?.institute?.id,
              userId:  scannedCode.user.id,
              groupId: scannedCode.group?.id || null,
              exist:   true,
            };
          })
        );

        await axios.post("/answers/bulk", answersPayload);

        const alert = await alertController.create({
          header:  "Éxito",
          message: "Las respuestas se han guardado correctamente.",
          buttons: [
            {
              text: "OK",
              handler: () => {
                this.scannedCodes = [];
                this.qrCount      = 0;
                this.$router.push(this.backUrl);
              },
            },
          ],
        });
        await alert.present();
        return true;
      } catch (error) {
        console.error("Error al guardar respuestas en bulk:", error);
        const message =
          error.response?.data?.message ||
          "Ocurrió un error al guardar las respuestas: " +
            JSON.stringify(error);
        const alert = await alertController.create({
          header:  "Error al Guardar",
          message: message,
          buttons: ["OK"],
        });
        await alert.present();
        return false;
      } finally {
        this.isSubmitting = false;
      }
    },
  },
};
</script>

<style scoped>
.qz-qr-page {
  background-color: var(--qz-color-purple-bg, #efeefc);
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
}

.qz-qr-content {
  --background: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-page-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

/* 1. HERO HEADER */
.qz-hero-header {
  background: linear-gradient(180deg, #6a5ae0 0%, #7668e3 85%, var(--qz-color-purple-bg, #efeefc) 100%);
  padding-top: max(16px, env(safe-area-inset-top));
  padding-bottom: 22px;
  flex-shrink: 0;
}

.qz-hero-top {
  max-width: 680px;
  margin: 0 auto;
  padding: 8px 18px 12px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.qz-back-btn {
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #ffffff;
  border-radius: var(--qz-radius-full, 9999px);
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  outline: none;
  transition: transform 0.15s ease;
}

.qz-back-btn:active {
  transform: scale(0.92);
}

.qz-hero-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #ffffff;
  padding: 6px 14px;
  border-radius: var(--qz-radius-full, 9999px);
  font-size: 13px;
  font-weight: 700;
}

.qz-hero-actions-placeholder {
  width: 40px;
}

.qz-hero-titles {
  max-width: 680px;
  margin: 0 auto;
  padding: 0 20px;
}

.qz-hero-tag {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.8px;
  color: rgba(255, 255, 255, 0.85);
  text-transform: uppercase;
}

.qz-hero-title {
  margin: 4px 0 0 0;
  font-size: 24px;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: -0.4px;
}

.qz-hero-subtitle {
  margin: 6px 0 0 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
}

/* 2. BODY */
.qz-main-body {
  flex: 1;
  padding: 0 18px 30px 18px;
}

.qz-container {
  max-width: 680px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* TARJETAS BASE */
.qz-card {
  background: #ffffff;
  border-radius: var(--qz-radius-xl, 22px);
  padding: 16px 18px;
  box-shadow: 0 4px 16px rgba(106, 90, 224, 0.08);
  border: 1px solid rgba(106, 90, 224, 0.08);
}

.qz-info-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-warning-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: #fff4e5;
  border: 1px solid #ffb74d;
  color: #663c00;
}

.qz-warning-card strong {
  font-size: 15px;
  font-weight: 700;
}

.qz-warning-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.4;
}

.qz-info-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #0c092a;
}

.qz-info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.qz-scan-list {
  background: transparent;
}

.qz-scan-item {
  --background: #ffffff;
  border-radius: var(--qz-radius-lg, 18px);
  margin-bottom: 8px;
  box-shadow: 0 2px 8px rgba(106, 90, 224, 0.05);
}

.qz-remove-btn {
  background: transparent;
  border: none;
  color: #ff5656;
  font-size: 20px;
  cursor: pointer;
  padding: 6px;
  border-radius: 50%;
  transition: background 0.15s ease;
}

.qz-remove-btn:hover {
  background: rgba(255, 86, 86, 0.1);
}

.empty-message {
  color: var(--ion-color-medium);
  font-size: 0.95em;
  padding: 4px 0;
}

.processing-message {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--ion-color-primary);
  font-size: 0.95em;
}

.code-number {
  font-size: 0.85em;
  color: var(--ion-color-medium);
  margin-bottom: 5px;
}

.content-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.info-section {
  padding: 20px 0;
  text-align: center;
}

.info-section h2 {
  font-size: 1.5em;
  margin-bottom: 10px;
  color: var(--ion-color-primary);
}

.empty-message {
  color: var(--ion-color-medium);
  font-size: 0.95em;
  padding: 0 20px;
}

.processing-message {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--ion-color-primary);
  font-size: 0.95em;
}

.code-number {
  font-size: 0.85em;
  color: var(--ion-color-medium);
  margin-bottom: 5px;
}

ion-list {
  flex: 1;
  overflow-y: auto;
}

ion-item h3 {
  font-family: monospace;
  font-size: 0.9em;
  word-break: break-all;
}

/* Barra inferior flotante Queezy */
.qz-bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(239, 238, 252, 0.94);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  padding: 14px 20px calc(env(safe-area-inset-bottom, 0px) + 14px);
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  z-index: 20;
  border-top: 1px solid rgba(230, 230, 230, 0.6);
}

.qz-btn-submit {
  flex: 1 1 100%;
  max-width: 680px;
  min-height: 52px;
  border: none;
  border-radius: var(--qz-radius-lg, 20px);
  background-color: var(--qz-color-purple-primary, #6a5ae0);
  color: #ffffff;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 15px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 10px 24px -2px rgba(106, 90, 224, 0.38);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.qz-btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.qz-btn-submit:hover:not(:disabled) {
  background-color: var(--qz-color-purple-dark, #5a33d6);
}

.qz-btn-submit:active:not(:disabled) {
  transform: scale(0.98);
}

.qz-btn-submit--danger {
  background-color: #ff5656;
  box-shadow: 0 10px 24px -2px rgba(255, 86, 86, 0.38);
}

.qz-btn-submit--danger:hover:not(:disabled) {
  background-color: #e04040;
}

.qz-btn-submit--success {
  background-color: #10b981;
  box-shadow: 0 10px 24px -2px rgba(16, 185, 129, 0.38);
}

.qz-btn-submit--success:hover:not(:disabled) {
  background-color: #0ea371;
}

.qz-btn-spinner {
  width: 20px;
  height: 20px;
  --color: #ffffff;
}

.scanner-overlay-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  background: #000;
}
</style>

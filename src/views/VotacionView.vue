<template>
  <ion-page class="ion-page qz-vote-page">
    <ion-content class="qz-vote-content">
      <div class="qz-vote-wrapper">
        <header class="qz-hero-header">
          <div class="qz-hero-inner">
            <div class="qz-hero-top">
              <button type="button" class="qz-back-btn" @click="handleBack" aria-label="Volver">
                <ion-icon :icon="arrowBackOutline"></ion-icon>
              </button>
              <span class="qz-hero-tag">
                {{ activeElection ? "TARJETÓN ELECTORAL" : "CABINA VIRTUAL" }}
              </span>
            </div>
            <h1 class="qz-hero-title">
              {{ activeElection ? activeElection.title : "Elecciones Escolares" }}
            </h1>
            <p class="qz-hero-subtitle">
              {{
                activeElection
                  ? `${scopeLabel(activeElection)} • Año ${activeElection.year}`
                  : "Selecciona una elección para abrir su tarjetón individual"
              }}
            </p>
          </div>
        </header>

        <main class="qz-vote-body">
          <div v-if="loading" class="qz-card qz-state-card">
            <ion-spinner name="crescent" color="primary"></ion-spinner>
            <p class="qz-state-text">Cargando tarjetones...</p>
          </div>

          <div v-else-if="openElections.length === 0" class="qz-card qz-state-card">
            <h3 class="qz-card-title">No hay elecciones abiertas</h3>
            <p class="qz-state-text">
              Cuando se habilite una jornada electoral aparecerá aquí.
            </p>
          </div>

          <!-- VISTA 1: LISTA DE ELECCIONES DISPONIBLES -->
          <template v-else-if="!activeElection">
            <div
              v-for="el in openElections"
              :key="el.id"
              class="qz-card qz-election-summary-card"
              @click="openBallot(el.id)"
            >
              <div class="qz-summary-top">
                <span class="qz-mode-badge">
                  {{ el.isOfficialRole ? el.roleCatalog?.name || "Cargo oficial" : "Elección libre" }}
                  • {{ scopeLabel(el) }} • Año {{ el.year }}
                </span>
                <span
                  class="qz-vote-pill"
                  :class="voteStatus[el.id]?.hasVoted ? 'qz-vote-pill--done' : 'qz-vote-pill--pending'"
                >
                  {{ voteStatus[el.id]?.hasVoted ? "Voto registrado" : "Pendiente" }}
                </span>
              </div>
              <h2 class="qz-card-title">{{ el.title }}</h2>
              <p class="qz-card-sub" v-if="el.description">{{ el.description }}</p>
              <div class="qz-summary-footer">
                <span class="qz-card-meta">
                  {{ (el.candidates || []).filter((c) => !c.isBlankVote).length }} candidatos
                </span>
                <button
                  type="button"
                  class="qz-open-ballot-btn"
                  @click.stop="openBallot(el.id)"
                >
                  {{ voteStatus[el.id]?.hasVoted ? "Ver comprobante" : "Abrir tarjetón" }}
                </button>
              </div>
            </div>
          </template>

          <!-- VISTA 2: VISTA COMPLETA DEDICADA A UNA SOLA ELECCIÓN -->
          <div v-else class="qz-card qz-ballot-full-card">
            <div class="qz-ballot-meta-row">
              <span class="qz-mode-badge">
                {{
                  activeElection.isOfficialRole
                    ? activeElection.roleCatalog?.name || "Cargo oficial"
                    : "Elección libre"
                }}
              </span>
              <button
                type="button"
                class="qz-list-back-link"
                @click="closeBallot"
              >
                ← Todas las elecciones
              </button>
            </div>

            <p class="qz-card-sub" v-if="activeElection.description">
              {{ activeElection.description }}
            </p>

            <!-- Comprobante si ya votó -->
            <div v-if="voteStatus[activeElection.id]?.hasVoted" class="qz-receipt-full">
              <div class="qz-receipt-box">
                <ion-icon :icon="checkmarkCircleOutline" class="qz-receipt-icon"></ion-icon>
                <div>
                  <strong>Voto registrado exitosamente</strong>
                  <div class="qz-card-meta">
                    Comprobante: {{ voteStatus[activeElection.id].receiptCode }}
                  </div>
                </div>
              </div>
              <button
                type="button"
                class="qz-secondary-btn"
                @click="closeBallot"
              >
                Volver a la lista de elecciones
              </button>
            </div>

            <!-- Tarjetón digital completo -->
            <div v-else class="qz-ballot-stage">
              <p class="qz-ballot-instruction">
                Elige una sola opción y confirma tu voto secreto:
              </p>

              <div class="qz-candidates-grid">
                <button
                  v-for="cand in (activeElection.candidates || []).filter((c) => !c.isBlankVote)"
                  :key="cand.id"
                  type="button"
                  class="qz-candidate-card"
                  :class="{
                    'qz-candidate-card--selected':
                      selection[activeElection.id] === `C:${cand.id}`,
                  }"
                  :style="
                    selection[activeElection.id] === `C:${cand.id}`
                      ? {
                          borderTopWidth: '5px',
                          borderTopColor: cand.partyColor || '#6a5ae0',
                          borderColor: cand.partyColor || '#6a5ae0',
                          '--qz-x-color': cand.partyColor || '#6a5ae0',
                        }
                      : cand.partyColor
                      ? { borderTopWidth: '5px', borderTopColor: cand.partyColor }
                      : {}
                  "
                  @click="selection[activeElection.id] = `C:${cand.id}`"
                >
                  <div class="qz-cand-card-media">
                    <img
                      v-if="cand.photoUrl"
                      :src="cand.photoUrl"
                      alt="Foto candidato"
                      class="qz-cand-photo-lg"
                    />
                    <div
                      v-else
                      class="qz-cand-avatar-lg"
                      :style="{ backgroundColor: cand.partyColor || '#6a5ae0' }"
                    >
                      {{ String(cand.ballotNumber).padStart(2, "0") }}
                    </div>
                    <span
                      class="qz-ballot-num-badge"
                      :style="cand.partyColor ? { backgroundColor: cand.partyColor } : {}"
                    >
                      {{ String(cand.ballotNumber).padStart(2, "0") }}
                    </span>
                  </div>

                  <div class="qz-cand-card-body">
                    <strong class="qz-cand-name">
                      <span v-if="cand.partySymbol" class="qz-cand-symbol">
                        {{ cand.partySymbol }}
                      </span>
                      {{ cand.displayName }}
                    </strong>
                    <span v-if="cand.slogan" class="qz-cand-slogan">{{ cand.slogan }}</span>
                    <p v-if="cand.proposal" class="qz-cand-proposal">{{ cand.proposal }}</p>
                  </div>

                  <div
                    v-if="selection[activeElection.id] === `C:${cand.id}`"
                    class="qz-selected-x-overlay"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 120 120" class="qz-selected-x-svg">
                      <line x1="22" y1="22" x2="98" y2="98" class="qz-x-halo" />
                      <line x1="98" y1="22" x2="22" y2="98" class="qz-x-halo" />
                      <line x1="22" y1="22" x2="98" y2="98" class="qz-x-stroke" />
                      <line x1="98" y1="22" x2="22" y2="98" class="qz-x-stroke" />
                    </svg>
                  </div>
                </button>

                <button
                  v-if="activeElection.allowBlankVote"
                  type="button"
                  class="qz-candidate-card qz-candidate-card--blank"
                  :class="{
                    'qz-candidate-card--selected': selection[activeElection.id] === 'BLANK',
                  }"
                  :style="
                    selection[activeElection.id] === 'BLANK'
                      ? { borderColor: '#475569', '--qz-x-color': '#475569' }
                      : {}
                  "
                  @click="selection[activeElection.id] = 'BLANK'"
                >
                  <div class="qz-cand-card-media qz-cand-card-media--blank">
                    <div class="qz-cand-avatar-lg qz-cand-avatar-lg--blank">00</div>
                  </div>
                  <div class="qz-cand-card-body">
                    <strong class="qz-cand-name">Voto en blanco</strong>
                    <span class="qz-cand-slogan">Ninguna de las opciones anteriores</span>
                  </div>

                  <div
                    v-if="selection[activeElection.id] === 'BLANK'"
                    class="qz-selected-x-overlay"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 120 120" class="qz-selected-x-svg">
                      <line x1="22" y1="22" x2="98" y2="98" class="qz-x-halo" />
                      <line x1="98" y1="22" x2="22" y2="98" class="qz-x-halo" />
                      <line x1="22" y1="22" x2="98" y2="98" class="qz-x-stroke" />
                      <line x1="98" y1="22" x2="22" y2="98" class="qz-x-stroke" />
                    </svg>
                  </div>
                </button>
              </div>

              <button
                type="button"
                class="qz-submit-vote-btn"
                :disabled="!selection[activeElection.id] || submittingId === activeElection.id"
                @click="castVote(activeElection.id)"
              >
                {{
                  submittingId === activeElection.id
                    ? "Registrando voto..."
                    : "Confirmar Voto Secreto"
                }}
              </button>
            </div>
          </div>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import {
  IonPage,
  IonContent,
  IonIcon,
  IonSpinner,
  alertController,
  onIonViewWillEnter,
} from "@ionic/vue";
import { ref, reactive, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { arrowBackOutline, checkmarkCircleOutline } from "ionicons/icons";
import axios from "axios";
import { tokenHeader, usuarioGet } from "../globalService";

export default {
  name: "VotacionView",
  components: { IonPage, IonContent, IonIcon, IonSpinner },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const loading = ref(false);
    const elections = ref([]);
    const voteStatus = reactive({});
    const selection = reactive({});
    const submittingId = ref(null);
    const activeElectionId = ref(route.params.id ? Number(route.params.id) : null);

    const openElections = computed(() =>
      elections.value.filter((e) => e.status === "OPEN")
    );

    const activeElection = computed(() =>
      openElections.value.find((e) => e.id === activeElectionId.value) || null
    );

    watch(
      () => route.params.id,
      (newId) => {
        activeElectionId.value = newId ? Number(newId) : null;
      }
    );

    const openBallot = (electionId) => {
      activeElectionId.value = electionId;
      if (String(route.params.id || "") !== String(electionId)) {
        router.push(`/elecciones/${electionId}`);
      }
    };

    const closeBallot = () => {
      activeElectionId.value = null;
      if (route.params.id) {
        router.push("/elecciones");
      }
    };

    const loadElections = async () => {
      if (loading.value) return;
      loading.value = true;
      try {
        const usuario = usuarioGet();
        const res = await axios.get("/elections/eligible", {
          ...tokenHeader(),
          params: usuario?.institute?.id
            ? { instituteId: usuario.institute.id }
            : {},
        });
        elections.value = res.data || [];

        for (const el of openElections.value) {
          const st = await axios.get(`/elections/${el.id}/my-vote`, tokenHeader());
          voteStatus[el.id] = st.data;
        }
      } catch (err) {
        console.error("Error cargando elecciones:", err);
      } finally {
        loading.value = false;
      }
    };

    onMounted(loadElections);
    onIonViewWillEnter(loadElections);

    const castVote = async (electionId) => {
      const choice = selection[electionId];
      if (!choice) return;
      submittingId.value = electionId;
      try {
        const payload =
          choice === "BLANK"
            ? { isBlankVote: true }
            : { candidateId: Number(choice.slice(2)) };
        const res = await axios.post(
          `/elections/${electionId}/vote`,
          payload,
          tokenHeader()
        );
        voteStatus[electionId] = {
          hasVoted: true,
          receiptCode: res.data.receiptCode,
        };
      } catch (err) {
        const msg = err.response?.data?.message || "No se pudo registrar el voto.";
        const modal = await alertController.create({
          header: "No se pudo registrar",
          message: Array.isArray(msg) ? msg.join("\n") : String(msg),
          buttons: ["Entendido"],
        });
        await modal.present();
      } finally {
        submittingId.value = null;
      }
    };

    const scopeLabel = (el) => {
      if (el.scope === "INSTITUTE") return "Toda la institución";
      if (el.scope === "SEDE") return el.sede?.name ? `Sede ${el.sede.name}` : "Sede";
      if (el.scope === "GRADE_LEVEL")
        return el.educationGradeLevel?.name ? `Grado ${el.educationGradeLevel.name}` : "Grado";
      if (el.scope === "COUNCIL") return "Consejo Estudiantil";
      return el.course?.name ? `Curso ${el.course.name}` : "Curso";
    };

    const handleBack = () => {
      if (activeElectionId.value) {
        closeBallot();
        return;
      }
      if (window.history.length > 1) router.back();
      else router.push("/panel");
    };

    return {
      loading,
      openElections,
      activeElectionId,
      activeElection,
      openBallot,
      closeBallot,
      voteStatus,
      selection,
      submittingId,
      castVote,
      scopeLabel,
      handleBack,
      arrowBackOutline,
      checkmarkCircleOutline,
    };
  },
};
</script>

<style scoped>
.qz-vote-page,
.qz-vote-content {
  --background: var(--qz-color-purple-bg, #efeefc);
  background-color: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-vote-wrapper {
  min-height: 100%;
  padding-bottom: 72px;
}

.qz-hero-header {
  background: linear-gradient(135deg, #6a5ae0 0%, #8275f0 100%);
  padding: max(20px, env(safe-area-inset-top)) 20px 26px;
  border-bottom-left-radius: 30px;
  border-bottom-right-radius: 30px;
  color: #ffffff;
}

.qz-hero-inner {
  max-width: 680px;
  margin: 0 auto;
}

.qz-hero-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.qz-back-btn {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
}

.qz-hero-tag {
  background: rgba(255, 255, 255, 0.2);
  font-size: 11px;
  font-weight: 800;
  padding: 5px 12px;
  border-radius: 9999px;
}

.qz-hero-title {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
}

.qz-hero-subtitle {
  margin: 4px 0 0;
  font-size: 13.5px;
  color: rgba(255, 255, 255, 0.88);
}

.qz-vote-body {
  max-width: 680px;
  margin: 0 auto;
  padding: 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-card {
  background: #ffffff;
  border-radius: 24px;
  padding: 18px;
  box-shadow: 0 4px 16px rgba(12, 9, 42, 0.04);
}

.qz-state-card {
  text-align: center;
  padding: 32px 18px;
}

.qz-mode-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 9999px;
  background: #efeefc;
  color: #6a5ae0;
  margin-bottom: 8px;
}

.qz-card-title {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 800;
  color: #0c092a;
}

.qz-card-sub {
  margin: 0 0 12px;
  font-size: 13.5px;
  color: #5b5970;
}

.qz-candidates-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 10px;
}

.qz-candidate-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  text-align: left;
  padding: 12px 14px;
  border-radius: 16px;
  border: 2px solid #e7e5f8;
  background: #faf9ff;
  cursor: pointer;
}

.qz-candidate-btn--selected {
  border-color: #6a5ae0;
  background: #efeefc;
}

.qz-ballot-num {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: #6a5ae0;
  color: #ffffff;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.qz-cand-text {
  display: flex;
  flex-direction: column;
}

.qz-cand-photo {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  object-fit: cover;
  flex-shrink: 0;
}

.qz-cand-symbol {
  margin-right: 4px;
}

.qz-cand-slogan {
  font-size: 12px;
  color: #6f6e7d;
}

.qz-election-summary-card {
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.qz-election-summary-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(106, 90, 224, 0.12);
}

.qz-summary-top,
.qz-summary-footer,
.qz-ballot-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.qz-summary-top {
  margin-bottom: 6px;
}

.qz-summary-footer {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid #f0eefc;
}

.qz-vote-pill {
  font-size: 11px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 9999px;
}

.qz-vote-pill--done {
  background: #eafbf1;
  color: #16a34a;
}

.qz-vote-pill--pending {
  background: #fef3c7;
  color: #b45309;
}

.qz-open-ballot-btn {
  border: none;
  border-radius: 12px;
  padding: 8px 14px;
  background: #6a5ae0;
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.qz-list-back-link {
  border: none;
  background: transparent;
  color: #6a5ae0;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  padding: 4px 0;
}

.qz-ballot-instruction {
  margin: 4px 0 12px;
  font-size: 13.5px;
  font-weight: 600;
  color: #5b5970;
}

.qz-candidates-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 560px) {
  .qz-candidates-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.qz-candidate-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  text-align: center;
  padding: 12px;
  border-radius: 18px;
  border: 2px solid #e7e5f8;
  background: #faf9ff;
  cursor: pointer;
  gap: 10px;
  transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.12s ease;
}

.qz-candidate-card--selected {
  border-color: var(--qz-x-color, #6a5ae0);
  background: #f5f3ff;
  box-shadow: 0 6px 18px rgba(106, 90, 224, 0.18);
}

.qz-selected-x-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 4;
  background: rgba(15, 23, 42, 0.04);
  border-radius: 16px;
}

.qz-selected-x-svg {
  width: 110px;
  height: 110px;
  filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.25));
}

.qz-x-halo {
  stroke: rgba(255, 255, 255, 0.92);
  stroke-width: 22;
  stroke-linecap: round;
}

.qz-x-stroke {
  stroke: var(--qz-x-color, #6a5ae0);
  stroke-width: 15;
  stroke-linecap: round;
}

.qz-candidate-card--blank {
  border-style: dashed;
}

.qz-cand-card-media {
  position: relative;
  width: 100%;
  height: 130px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e7e5f8;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 6px;
  box-sizing: border-box;
}

.qz-cand-photo-lg {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.qz-cand-avatar-lg {
  width: 64px;
  height: 64px;
  border-radius: 9999px;
  color: #ffffff;
  font-size: 22px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qz-cand-avatar-lg--blank {
  background: #cbd5e1;
  color: #334155;
}

.qz-ballot-num-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 3px 8px;
  border-radius: 9999px;
  background: #6a5ae0;
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
}

.qz-cand-card-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.qz-cand-name {
  font-size: 14.5px;
  font-weight: 800;
  color: #0c092a;
}

.qz-cand-proposal {
  margin: 4px 0 0;
  font-size: 12px;
  color: #5b5970;
  line-height: 1.35;
}

.qz-receipt-full {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 8px;
}

.qz-secondary-btn {
  border: none;
  border-radius: 14px;
  padding: 12px;
  background: #efeefc;
  color: #6a5ae0;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.qz-submit-vote-btn {
  margin-top: 16px;
  width: 100%;
  border: none;
  border-radius: 14px;
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 800;
  background: #6a5ae0;
  color: #ffffff;
  cursor: pointer;
}

.qz-submit-vote-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.qz-receipt-box {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  background: #eafbf1;
  color: #16a34a;
}

.qz-receipt-icon {
  font-size: 28px;
}

@media (prefers-color-scheme: dark) {
  .qz-vote-page,
  .qz-vote-content {
    --background: #121124;
    background-color: #121124;
  }
  .qz-card {
    background: #1d1b38;
    color: #f3f2ff;
  }
  .qz-card-title {
    color: #ffffff;
  }
  .qz-candidate-btn {
    background: #141229;
    border-color: #36335e;
    color: #ffffff;
  }
  .qz-candidate-btn--selected {
    background: #2b255a;
    border-color: #8275f0;
  }
}

:global(body.dark) .qz-vote-page,
:global(body.dark) .qz-vote-content,
:global(html.dark) .qz-vote-page,
:global(html.dark) .qz-vote-content,
:global(.dark) .qz-vote-page,
:global(.dark) .qz-vote-content {
  --background: #121124;
  background-color: #121124;
}

:global(body.dark) .qz-card,
:global(html.dark) .qz-card,
:global(.dark) .qz-card {
  background: #1d1b38;
  color: #f3f2ff;
}

:global(body.dark) .qz-card-title,
:global(html.dark) .qz-card-title,
:global(.dark) .qz-card-title {
  color: #ffffff;
}

:global(body.dark) .qz-card-sub,
:global(html.dark) .qz-card-sub,
:global(.dark) .qz-card-sub,
:global(body.dark) .qz-card-meta,
:global(html.dark) .qz-card-meta,
:global(.dark) .qz-card-meta,
:global(body.dark) .qz-cand-slogan,
:global(html.dark) .qz-cand-slogan,
:global(.dark) .qz-cand-slogan,
:global(body.dark) .qz-state-text,
:global(html.dark) .qz-state-text,
:global(.dark) .qz-state-text {
  color: #b8b6d1;
}

:global(body.dark) .qz-mode-badge,
:global(html.dark) .qz-mode-badge,
:global(.dark) .qz-mode-badge {
  background: rgba(106, 90, 224, 0.22);
  color: #c4b5fd;
}

:global(body.dark) .qz-candidate-btn,
:global(html.dark) .qz-candidate-btn,
:global(.dark) .qz-candidate-btn,
:global(body.dark) .qz-candidate-card,
:global(html.dark) .qz-candidate-card,
:global(.dark) .qz-candidate-card {
  background: #141229;
  border-color: #36335e;
  color: #ffffff;
}

:global(body.dark) .qz-candidate-btn--selected,
:global(html.dark) .qz-candidate-btn--selected,
:global(.dark) .qz-candidate-btn--selected,
:global(body.dark) .qz-candidate-card--selected,
:global(html.dark) .qz-candidate-card--selected,
:global(.dark) .qz-candidate-card--selected {
  background: #2b255a;
}

:global(body.dark) .qz-cand-card-media,
:global(html.dark) .qz-cand-card-media,
:global(.dark) .qz-cand-card-media {
  background: #1d1b38;
  border-color: #36335e;
}

:global(body.dark) .qz-cand-name,
:global(html.dark) .qz-cand-name,
:global(.dark) .qz-cand-name {
  color: #ffffff;
}

:global(body.dark) .qz-cand-proposal,
:global(html.dark) .qz-cand-proposal,
:global(.dark) .qz-cand-proposal,
:global(body.dark) .qz-ballot-instruction,
:global(html.dark) .qz-ballot-instruction,
:global(.dark) .qz-ballot-instruction {
  color: #b8b6d1;
}

:global(body.dark) .qz-summary-footer,
:global(html.dark) .qz-summary-footer,
:global(.dark) .qz-summary-footer {
  border-top-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-secondary-btn,
:global(html.dark) .qz-secondary-btn,
:global(.dark) .qz-secondary-btn {
  background: rgba(106, 90, 224, 0.22);
  color: #d6d0ff;
}

:global(body.dark) .qz-receipt-box,
:global(html.dark) .qz-receipt-box,
:global(.dark) .qz-receipt-box {
  background: rgba(34, 197, 94, 0.16);
  color: #4ade80;
}
</style>

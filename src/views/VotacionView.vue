<template>
  <ion-page class="ion-page qz-vote-page">
    <ion-content class="qz-vote-content">
      <div class="qz-vote-wrapper">
        <header class="qz-hero-header">
          <div class="qz-hero-inner">
            <div class="qz-hero-top">
              <button type="button" class="qz-back-btn" @click="goBack" aria-label="Volver">
                <ion-icon :icon="arrowBackOutline"></ion-icon>
              </button>
              <span class="qz-hero-tag">CABINA VIRTUAL</span>
            </div>
            <h1 class="qz-hero-title">Elecciones Escolares</h1>
            <p class="qz-hero-subtitle">
              Tu voto es secreto y único por elección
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

          <div v-for="el in openElections" :key="el.id" class="qz-card">
            <span class="qz-mode-badge">
              {{ el.isOfficialRole ? el.roleCatalog?.name || "Cargo oficial" : "Elección de curso" }} • Año {{ el.year }}
            </span>
            <h2 class="qz-card-title">{{ el.title }}</h2>
            <p class="qz-card-sub" v-if="el.description">{{ el.description }}</p>

            <!-- Comprobante si ya votó -->
            <div v-if="voteStatus[el.id]?.hasVoted" class="qz-receipt-box">
              <ion-icon :icon="checkmarkCircleOutline" class="qz-receipt-icon"></ion-icon>
              <div>
                <strong>Voto registrado</strong>
                <div class="qz-card-meta">
                  Comprobante: {{ voteStatus[el.id].receiptCode }}
                </div>
              </div>
            </div>

            <!-- Tarjetón digital -->
            <div v-else class="qz-candidates-list">
              <button
                v-for="cand in (el.candidates || []).filter((c) => !c.isBlankVote)"
                :key="cand.id"
                type="button"
                class="qz-candidate-btn"
                :class="{ 'qz-candidate-btn--selected': selection[el.id] === `C:${cand.id}` }"
                :style="cand.partyColor ? { borderLeftWidth: '6px', borderLeftColor: cand.partyColor } : {}"
                @click="selection[el.id] = `C:${cand.id}`"
              >
                <span
                  class="qz-ballot-num"
                  :style="cand.partyColor ? { backgroundColor: cand.partyColor } : {}"
                >
                  {{ String(cand.ballotNumber).padStart(2, "0") }}
                </span>
                <img
                  v-if="cand.photoUrl"
                  :src="cand.photoUrl"
                  alt="Foto candidato"
                  class="qz-cand-photo"
                />
                <div class="qz-cand-text">
                  <strong>
                    <span v-if="cand.partySymbol" class="qz-cand-symbol">{{ cand.partySymbol }}</span>
                    {{ cand.displayName }}
                  </strong>
                  <span v-if="cand.slogan" class="qz-cand-slogan">{{ cand.slogan }}</span>
                </div>
              </button>

              <button
                v-if="el.allowBlankVote"
                type="button"
                class="qz-candidate-btn"
                :class="{ 'qz-candidate-btn--selected': selection[el.id] === 'BLANK' }"
                @click="selection[el.id] = 'BLANK'"
              >
                <span class="qz-ballot-num">00</span>
                <div class="qz-cand-text">
                  <strong>Voto en blanco</strong>
                </div>
              </button>

              <button
                type="button"
                class="qz-submit-vote-btn"
                :disabled="!selection[el.id] || submittingId === el.id"
                @click="castVote(el.id)"
              >
                {{ submittingId === el.id ? "Registrando..." : "Confirmar Voto Secreto" }}
              </button>
            </div>
          </div>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import { IonPage, IonContent, IonIcon, IonSpinner, onIonViewWillEnter } from "@ionic/vue";
import { ref, reactive, computed } from "vue";
import { useRouter } from "vue-router";
import { arrowBackOutline, checkmarkCircleOutline } from "ionicons/icons";
import axios from "axios";
import { tokenHeader, usuarioGet, currentServerYear } from "../globalService";

export default {
  name: "VotacionView",
  components: { IonPage, IonContent, IonIcon, IonSpinner },
  setup() {
    const router = useRouter();
    const loading = ref(false);
    const elections = ref([]);
    const voteStatus = reactive({});
    const selection = reactive({});
    const submittingId = ref(null);

    const openElections = computed(() =>
      elections.value.filter((e) => e.status === "OPEN")
    );

    const loadElections = async () => {
      loading.value = true;
      try {
        const usuario = await usuarioGet();
        const year = currentServerYear() || new Date().getFullYear();
        const res = await axios.get("/elections/eligible", {
          ...tokenHeader(),
          params: { instituteId: usuario?.institute?.id, year: Number(year) },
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
        alert(err.response?.data?.message || "No se pudo registrar el voto.");
      } finally {
        submittingId.value = null;
      }
    };

    const goBack = () => {
      if (window.history.length > 1) router.back();
      else router.push("/inicio");
    };

    return {
      loading,
      openElections,
      voteStatus,
      selection,
      submittingId,
      castVote,
      goBack,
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

.qz-submit-vote-btn {
  margin-top: 6px;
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
</style>

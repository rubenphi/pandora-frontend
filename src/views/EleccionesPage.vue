<template>
  <ion-page class="ion-page qz-elections-page">
    <ion-content class="qz-elections-content">
      <div class="qz-elections-wrapper">
        <!-- HERO HEADER QUEEZY -->
        <header class="qz-hero-header">
          <div class="qz-hero-inner">
            <div class="qz-hero-top">
              <div class="qz-hero-top-left">
                <button
                  type="button"
                  class="qz-back-btn"
                  @click="goBack"
                  aria-label="Volver"
                >
                  <ion-icon :icon="arrowBackOutline"></ion-icon>
                </button>
                <span class="qz-hero-tag">
                  {{ selectedAdminElection ? statusLabel(selectedAdminElection.status).toUpperCase() : "GOBIERNO ESCOLAR" }}
                </span>
              </div>
              <div class="qz-hero-actions">
                <button
                  v-if="selectedAdminElection"
                  type="button"
                  class="qz-create-hero-btn qz-create-hero-btn--ghost"
                  @click="closeElectionAdminView"
                >
                  <ion-icon :icon="arrowBackOutline"></ion-icon>
                  <span>Todas las elecciones</span>
                </button>
                <button
                  v-else
                  type="button"
                  class="qz-create-hero-btn"
                  @click="openCreateElectionModal"
                >
                  <ion-icon :icon="addOutline"></ion-icon>
                  <span>Nueva elección</span>
                </button>
              </div>
            </div>
            <h1 class="qz-hero-title">
              {{ selectedAdminElection ? selectedAdminElection.title : "Elecciones y Cargos" }}
            </h1>
            <p class="qz-hero-subtitle">
              {{
                selectedAdminElection
                  ? `Año ${selectedAdminElection.year} • ${
                      selectedAdminElection.isOfficialRole
                        ? selectedAdminElection.roleCatalog?.name || "Cargo oficial"
                        : "Elección libre"
                    }`
                  : "Votación virtual, tarjetones y roles estudiantiles"
              }}
            </p>
          </div>
        </header>

        <!-- TABS PRINCIPALES Y CLASIFICACIÓN POR AÑO -->
        <main class="qz-elections-body">
          <div v-if="!selectedAdminElection" class="qz-controls-row">
            <div class="qz-tabs-bar">
              <button
                type="button"
                class="qz-tab-pill"
                :class="{ 'qz-tab-pill--active': activeTab === 'elections' }"
                @click="activeTab = 'elections'"
              >
                Elecciones
              </button>
              <button
                type="button"
                class="qz-tab-pill"
                :class="{ 'qz-tab-pill--active': activeTab === 'roles' }"
                @click="activeTab = 'roles'"
              >
                Cargos Activos
              </button>
            </div>

            <div class="qz-year-filter">
              <div class="qz-select-wrapper qz-year-select-wrap">
                <ion-icon :icon="calendarOutline" class="qz-field-icon"></ion-icon>
                <ion-select
                  v-model="selectedYear"
                  interface="popover"
                  :interface-options="{ cssClass: 'qz-popover-filter' }"
                  placeholder="Año"
                  class="qz-compact-select"
                  @ionChange="onYearChange($event)"
                >
                  <ion-select-option :value="null">Todos los años</ion-select-option>
                  <ion-select-option v-for="yr in availableYears" :key="yr" :value="yr">
                    Año {{ yr }}
                  </ion-select-option>
                </ion-select>
              </div>
            </div>
          </div>

          <!-- TAB 1: ELECCIONES -->
          <section v-if="activeTab === 'elections'" class="qz-section-stack">
            <div v-if="loading" class="qz-card qz-state-card">
              <ion-spinner name="crescent" color="primary"></ion-spinner>
              <p class="qz-state-text">Cargando elecciones...</p>
            </div>

            <!-- VISTA DETALLE DEDICADA PARA UNA ELECCIÓN -->
            <template v-else-if="selectedAdminElection">
              <!-- Tarjeta 1: Información y acciones -->
              <div class="qz-card qz-election-card">
                <div class="qz-election-head">
                  <div>
                    <div class="qz-badges-row">
                      <span
                        class="qz-status-badge"
                        :class="`qz-status--${selectedAdminElection.status.toLowerCase()}`"
                      >
                        {{ statusLabel(selectedAdminElection.status) }}
                      </span>
                      <span class="qz-mode-badge">
                        {{
                          selectedAdminElection.isOfficialRole
                            ? selectedAdminElection.roleCatalog?.name || "Cargo oficial"
                            : "Elección libre"
                        }}
                      </span>
                    </div>
                    <h3 class="qz-card-title">{{ selectedAdminElection.title }}</h3>
                    <p class="qz-card-sub" v-if="selectedAdminElection.description">
                      {{ selectedAdminElection.description }}
                    </p>
                    <p class="qz-card-meta">
                      Año {{ selectedAdminElection.year }} •
                      {{
                        (selectedAdminElection.candidates || []).filter((c) => !c.isBlankVote).length
                      }}
                      candidatos
                      <span v-if="selectedAdminElection.sede">
                        • Sede {{ selectedAdminElection.sede.name }}
                      </span>
                      <span v-if="selectedAdminElection.educationGradeLevel">
                        • Grado {{ selectedAdminElection.educationGradeLevel.name }}
                      </span>
                      <span v-if="selectedAdminElection.course">
                        • Curso {{ selectedAdminElection.course.name }}
                      </span>
                      <span v-if="selectedAdminElection.closesAt">
                        • Cierra: {{ formatDateTime(selectedAdminElection.closesAt) }}
                      </span>
                    </p>
                  </div>
                </div>

                <div class="qz-actions-row">
                  <button
                    v-if="selectedAdminElection.status === 'DRAFT'"
                    type="button"
                    class="qz-action-btn qz-action-btn--primary"
                    @click="openElection(selectedAdminElection.id)"
                  >
                    <ion-icon :icon="playOutline"></ion-icon>
                    <span>Abrir votación</span>
                  </button>
                  <button
                    v-if="
                      selectedAdminElection.status === 'CLOSED' &&
                      (selectedAdminElection.createdBy?.id === usuario?.id || esDirectivo)
                    "
                    type="button"
                    class="qz-action-btn qz-action-btn--primary"
                    @click="reopenElection(selectedAdminElection.id)"
                  >
                    <ion-icon :icon="refreshOutline"></ion-icon>
                    <span>Reabrir votación</span>
                  </button>
                  <button
                    v-if="
                      selectedAdminElection.status !== 'CLOSED' &&
                      (selectedAdminElection.createdBy?.id === usuario?.id || esDirectivo)
                    "
                    type="button"
                    class="qz-action-btn qz-action-btn--soft"
                    @click="openEditElectionModal(selectedAdminElection)"
                  >
                    <ion-icon :icon="createOutline"></ion-icon>
                    <span>Editar elección</span>
                  </button>
                  <button
                    v-if="
                      selectedAdminElection.status !== 'CLOSED' &&
                      selectedAdminElection.createdBy?.id === usuario?.id
                    "
                    type="button"
                    class="qz-action-btn qz-action-btn--soft"
                    @click="openScheduleModal(selectedAdminElection)"
                  >
                    <ion-icon :icon="calendarOutline"></ion-icon>
                    <span>Fecha de cierre</span>
                  </button>
                  <button
                    type="button"
                    class="qz-action-btn qz-action-btn--soft"
                    :disabled="downloadingPdfId === selectedAdminElection.id"
                    @click="downloadSingleBallotPdf(selectedAdminElection)"
                  >
                    <ion-icon :icon="printOutline"></ion-icon>
                    <span>
                      {{
                        downloadingPdfId === selectedAdminElection.id
                          ? "Generando..."
                          : "Descargar papeletas PDF"
                      }}
                    </span>
                  </button>
                  <button
                    v-if="
                      selectedAdminElection.status === 'OPEN' &&
                      selectedAdminElection.createdBy?.id === usuario?.id
                    "
                    type="button"
                    class="qz-action-btn qz-action-btn--danger"
                    @click="closeElection(selectedAdminElection.id)"
                  >
                    <ion-icon :icon="lockClosedOutline"></ion-icon>
                    <span>Cerrar y asignar rol</span>
                  </button>
                </div>
              </div>

              <!-- Tarjeta 2: Estadísticas / Escrutinio -->
              <div class="qz-card">
                <div class="qz-election-head">
                  <div>
                    <h3 class="qz-card-title">Estadísticas y Escrutinio</h3>
                    <p class="qz-card-sub">Resultados acumulados (virtual + OMR)</p>
                  </div>
                  <button
                    type="button"
                    class="qz-action-btn qz-action-btn--soft"
                    @click="loadResults(selectedAdminElection.id)"
                  >
                    <ion-icon :icon="refreshOutline"></ion-icon>
                    <span>Actualizar</span>
                  </button>
                </div>

                <div v-if="resultsByElection[selectedAdminElection.id]" class="qz-results-box">
                  <div class="qz-results-summary">
                    <span>Total: <strong>{{ resultsByElection[selectedAdminElection.id].totalBallots }}</strong></span>
                    <span>Virtual: <strong>{{ resultsByElection[selectedAdminElection.id].virtualVotes }}</strong></span>
                    <span>OMR: <strong>{{ resultsByElection[selectedAdminElection.id].omrVotes }}</strong></span>
                    <span>Blanco: <strong>{{ resultsByElection[selectedAdminElection.id].blankVotes }}</strong></span>
                    <span>Nulos: <strong>{{ resultsByElection[selectedAdminElection.id].nullVotes }}</strong></span>
                  </div>
                  <div
                    v-for="(cand, cIdx) in resultsByElection[selectedAdminElection.id].candidates"
                    :key="cand.candidateId"
                    class="qz-result-row qz-result-row--bar"
                  >
                    <div class="qz-result-row-top">
                      <span>
                        #{{ cand.ballotNumber }} {{ cand.displayName }}
                        <span v-if="cIdx === 0 && cand.votes > 0" class="qz-leader-tag">
                          Líder
                        </span>
                      </span>
                      <strong>
                        {{ cand.votes }} votos
                        ({{ resultPercent(cand.votes, resultsByElection[selectedAdminElection.id].totalBallots) }}%)
                      </strong>
                    </div>
                    <div class="qz-result-progress">
                      <div
                        class="qz-result-progress-fill"
                        :style="{ width: `${resultPercent(cand.votes, resultsByElection[selectedAdminElection.id].totalBallots)}%` }"
                      ></div>
                    </div>
                  </div>
                </div>
                <p v-else class="qz-state-text">Cargando estadísticas...</p>
              </div>

              <!-- Tarjeta 3: Candidaturas -->
              <div class="qz-card">
                <div class="qz-election-head">
                  <div>
                    <h3 class="qz-card-title">Candidaturas</h3>
                    <p class="qz-card-sub">
                      {{
                        (selectedAdminElection.candidates || []).filter((c) => !c.isBlankVote).length
                      }}
                      postulados registrados
                    </p>
                  </div>
                  <button
                    v-if="selectedAdminElection.status !== 'CLOSED'"
                    type="button"
                    class="qz-action-btn qz-action-btn--primary"
                    @click="openCandidateModal(selectedAdminElection)"
                  >
                    <ion-icon :icon="personAddOutline"></ion-icon>
                    <span>Agregar candidato</span>
                  </button>
                </div>

                <div
                  v-if="(selectedAdminElection.candidates || []).filter((c) => !c.isBlankVote).length === 0"
                  class="qz-card-meta"
                >
                  Aún no hay candidatos registrados en esta elección.
                </div>
                <div v-else class="qz-cand-chips-list">
                  <div
                    v-for="cand in selectedAdminElection.candidates.filter((c) => !c.isBlankVote)"
                    :key="cand.id"
                    class="qz-cand-chip"
                    :style="cand.partyColor ? { borderLeftColor: cand.partyColor, borderLeftWidth: '4px' } : {}"
                  >
                    <div class="qz-cand-chip-info">
                      <img v-if="cand.photoUrl" :src="cand.photoUrl" alt="" class="qz-cand-chip-img" />
                      <span
                        v-else
                        class="qz-cand-chip-avatar"
                        :style="{ background: cand.partyColor || '#6a5ae0' }"
                      >
                        {{ String(cand.ballotNumber || 0).padStart(2, '0') }}
                      </span>
                      <div>
                        <div>
                          <strong>#{{ cand.ballotNumber }}</strong>
                          <span v-if="cand.partySymbol"> {{ cand.partySymbol }}</span>
                          {{ cand.displayName }}
                        </div>
                        <div v-if="cand.slogan" class="qz-card-meta">{{ cand.slogan }}</div>
                      </div>
                    </div>
                    <div v-if="selectedAdminElection.status !== 'CLOSED'" class="qz-cand-chip-actions">
                      <button
                        type="button"
                        class="qz-mini-icon-btn"
                        @click="openEditCandidateModal(selectedAdminElection, cand)"
                        title="Editar candidatura"
                      >
                        <ion-icon :icon="createOutline"></ion-icon>
                      </button>
                      <button
                        type="button"
                        class="qz-mini-icon-btn qz-mini-icon-btn--danger"
                        @click="deleteCandidate(selectedAdminElection.id, cand.id)"
                        title="Eliminar candidatura"
                      >
                        <ion-icon :icon="trashOutline"></ion-icon>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Tarjeta 4: Escrutinio OMR (Cámara en tiempo real / PDF o Fotos) -->
              <div class="qz-card">
                <div class="qz-election-head">
                  <div>
                    <h3 class="qz-card-title">Escrutinio OMR (Papeletas físicas)</h3>
                    <p class="qz-card-sub">
                      Escanea con cámara en tiempo real o sube fotos / PDF multipágina (detecta a cualquier ángulo)
                    </p>
                  </div>
                </div>

                <div class="qz-actions-row">
                  <button
                    type="button"
                    class="qz-action-btn qz-action-btn--primary"
                    :disabled="processingOmr"
                    @click="openOmrCamera"
                  >
                    <ion-icon :icon="cameraOutline"></ion-icon>
                    <span>Escanear con cámara</span>
                  </button>
                </div>

                <label
                  class="qz-file-dropzone"
                  :class="{ 'qz-file-dropzone--disabled': processingOmr }"
                  style="margin-top: 10px"
                >
                  <input
                    type="file"
                    multiple
                    accept="image/*,application/pdf"
                    @change="onBatchFilesSelected"
                    class="qz-hidden-file-input"
                    :disabled="processingOmr"
                  />
                  <ion-icon :icon="cloudUploadOutline" class="qz-dropzone-icon"></ion-icon>
                  <span class="qz-dropzone-title">
                    {{ processingOmr ? "Procesando lote..." : "Seleccionar fotos o PDF multipágina" }}
                  </span>
                  <span class="qz-dropzone-sub">
                    Recomendado: máximo 4 papeletas por foto, página o escaneo de cámara
                  </span>
                </label>

                <p v-if="processingOmr" class="qz-state-text">
                  {{ omrProgressText }}
                </p>

                <div v-if="detectedBallots.length > 0" style="margin-top: 14px">
                  <div class="qz-election-head">
                    <div>
                      <h4 class="qz-card-title" style="font-size: 15px">
                        Papeletas detectadas: {{ detectedBallots.length }}
                      </h4>
                      <p class="qz-card-meta">
                        Por revisar (dudosas/nulas): {{ reviewPendingCount }}
                      </p>
                    </div>
                    <div class="qz-actions-row">
                      <button
                        type="button"
                        class="qz-action-btn qz-action-btn--soft"
                        @click="detectedBallots = []"
                      >
                        Limpiar
                      </button>
                      <button
                        type="button"
                        class="qz-action-btn qz-action-btn--primary"
                        :disabled="submittingBatch"
                        @click="submitOmrBatch"
                      >
                        {{ submittingBatch ? "Enviando..." : "Confirmar lote al escrutinio" }}
                      </button>
                    </div>
                  </div>

                  <div class="qz-ballots-grid">
                    <div
                      v-for="b in detectedBallots"
                      :key="b.id"
                      class="qz-ballot-preview-card"
                      :class="{ 'qz-ballot--review': b.needsReview }"
                    >
                      <img :src="b.previewDataUrl" alt="Vista previa tarjetón" class="qz-ballot-img" />
                      <div class="qz-ballot-info">
                        <span class="qz-card-meta">{{ b.sourceLabel }}</span>
                        <div
                          v-for="sec in b.sections"
                          :key="sec.electionId"
                          class="qz-ballot-sec-row"
                        >
                          <strong>{{ sec.title }}:</strong>
                          <div class="qz-select-wrapper qz-select-wrapper--sm">
                            <ion-select
                              v-model="sec.overrideKey"
                              interface="popover"
                              :interface-options="{ cssClass: 'qz-popover-filter' }"
                              :placeholder="`${sec.status} (${sec.selectedLabel || 'Sin marca'})`"
                              class="qz-compact-select"
                              @ionChange="applyManualOverride(b, sec)"
                            >
                              <ion-select-option
                                v-for="cand in candidatesForElection(sec.electionId)"
                                :key="cand.id"
                                :value="`C:${cand.id}`"
                              >
                                #{{ cand.ballotNumber }} {{ cand.displayName }}
                              </ion-select-option>
                              <ion-select-option value="BLANK">Voto en blanco</ion-select-option>
                              <ion-select-option value="NULL">Voto nulo</ion-select-option>
                            </ion-select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <!-- VISTA LISTA DE ELECCIONES -->
            <template v-else>
              <div v-if="elections.length === 0" class="qz-card qz-state-card">
                <h3 class="qz-empty-title">Sin elecciones registradas</h3>
                <p class="qz-state-text">
                  Crea una elección de Gobierno Escolar, Consejo Estudiantil o interna de curso.
                </p>
              </div>

              <template v-else>
                <!-- Resumen rápido y filtros -->
                <div class="qz-kpi-strip">
                  <div class="qz-kpi-pill">
                    <span class="qz-kpi-num">{{ electionsStats.total }}</span>
                    <span class="qz-kpi-lbl">Elecciones</span>
                  </div>
                  <div class="qz-kpi-pill qz-kpi-pill--open">
                    <span class="qz-kpi-num">{{ electionsStats.open }}</span>
                    <span class="qz-kpi-lbl">Abiertas</span>
                  </div>
                  <div class="qz-kpi-pill qz-kpi-pill--draft">
                    <span class="qz-kpi-num">{{ electionsStats.draft }}</span>
                    <span class="qz-kpi-lbl">Borrador</span>
                  </div>
                  <div class="qz-kpi-pill qz-kpi-pill--closed">
                    <span class="qz-kpi-num">{{ electionsStats.closed }}</span>
                    <span class="qz-kpi-lbl">Cerradas</span>
                  </div>
                </div>

                <div class="qz-filter-bar">
                  <div class="qz-search-input-wrap qz-filter-search">
                    <ion-icon :icon="searchOutline" class="qz-field-icon"></ion-icon>
                    <input
                      v-model="electionSearchQuery"
                      class="qz-input qz-input--with-icon"
                      placeholder="Buscar elección, curso, sede o cargo..."
                    />
                  </div>
                  <div class="qz-select-wrapper qz-select-wrapper--sm qz-status-filter-wrap">
                    <ion-select
                      v-model="electionStatusFilter"
                      interface="popover"
                      :interface-options="{ cssClass: 'qz-popover-filter' }"
                      class="qz-compact-select"
                    >
                      <ion-select-option value="ALL">Todos los estados</ion-select-option>
                      <ion-select-option value="OPEN">Abiertas</ion-select-option>
                      <ion-select-option value="DRAFT">Borradores</ion-select-option>
                      <ion-select-option value="CLOSED">Cerradas</ion-select-option>
                    </ion-select>
                  </div>
                </div>

                <div v-if="filteredElections.length === 0" class="qz-card qz-state-card">
                  <h3 class="qz-empty-title">Sin coincidencias</h3>
                  <p class="qz-state-text">
                    Prueba limpiando el buscador o cambiando el filtro de estado.
                  </p>
                </div>

                <div
                  v-for="el in filteredElections"
                  :key="el.id"
                  class="qz-card qz-election-card qz-election-summary-item"
                  @click="openElectionAdminView(el)"
                >
                  <div class="qz-election-head">
                    <div>
                      <div class="qz-badges-row">
                        <span
                          class="qz-status-badge"
                          :class="`qz-status--${el.status.toLowerCase()}`"
                        >
                          {{ statusLabel(el.status) }}
                        </span>
                        <span class="qz-mode-badge">
                          {{ el.isOfficialRole ? el.roleCatalog?.name || "Cargo oficial" : "Elección libre" }}
                        </span>
                      </div>
                      <h3 class="qz-card-title">{{ el.title }}</h3>
                      <p class="qz-card-sub" v-if="el.description">{{ el.description }}</p>
                      <p class="qz-card-meta">
                        Año {{ el.year }} • {{ (el.candidates || []).filter((c) => !c.isBlankVote).length }} candidatos
                        <span v-if="el.sede"> • Sede {{ el.sede.name }}</span>
                        <span v-if="el.educationGradeLevel"> • Grado {{ el.educationGradeLevel.name }}</span>
                        <span v-if="el.course"> • Curso {{ el.course.name }}</span>
                        <span v-if="el.closesAt"> • Cierra: {{ formatDateTime(el.closesAt) }}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      class="qz-action-btn qz-action-btn--primary"
                      @click.stop="openElectionAdminView(el)"
                    >
                      <span>Administrar →</span>
                    </button>
                  </div>
                </div>
              </template>
            </template>
          </section>

          <!-- TAB 3: CARGOS ACTIVOS Y DESIGNACIONES -->
          <section v-if="activeTab === 'roles'" class="qz-section-stack">
            <div class="qz-card">
              <h3 class="qz-card-title">Roles Estudiantiles Activos</h3>
              <p class="qz-card-sub" v-if="governanceRoles.length === 0">
                Aún no hay estudiantes vinculados a cargos en este año lectivo.
              </p>
              <div
                v-for="role in governanceRoles"
                :key="role.id"
                class="qz-result-row"
              >
                <div>
                  <strong>{{ role.user?.name }} {{ role.user?.lastName }}</strong>
                  <div class="qz-card-meta">
                    {{ role.roleCatalog?.name }}
                    <span v-if="role.course"> • Curso {{ role.course.name }}</span>
                  </div>
                </div>
                <button
                  type="button"
                  class="qz-action-btn qz-action-btn--danger"
                  @click="revokeRole(role.id)"
                >
                  Revocar
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>

      <!-- MODAL CREAR ELECCIÓN -->
      <ion-modal :is-open="showCreateModal" @didDismiss="showCreateModal = false">
        <div class="qz-modal-sheet qz-modal-body">
          <div class="qz-modal-top-bar">
            <h2>{{ editingElectionId ? "Editar Elección" : "Nueva Elección" }}</h2>
            <button type="button" class="qz-close-btn" @click="showCreateModal = false">×</button>
          </div>
          <div class="qz-modal-scroll-body">
            <div class="qz-modal-form">
              <label class="qz-field-label">Título</label>
              <input v-model="newElection.title" class="qz-input" placeholder="Ej. Personero Estudiantil 2026" />

              <label class="qz-field-label">Año lectivo</label>
              <input v-model.number="newElection.year" type="number" class="qz-input" />

              <label class="qz-field-label">Fecha y hora de cierre (opcional)</label>
              <div class="qz-datetime-grid">
                <QzDatePicker
                  v-model="newElection.closesDate"
                  placeholder="Fecha de cierre"
                />
                <QzTimePicker
                  v-model="newElection.closesTime"
                  placeholder="Hora (23:59)"
                />
              </div>

              <label class="qz-field-label">Descripción</label>
              <textarea v-model="newElection.description" class="qz-input" rows="2"></textarea>

              <label class="qz-field-label">Alcance</label>
              <div class="qz-select-wrapper">
                <ion-icon :icon="layersOutline" class="qz-field-icon"></ion-icon>
                <ion-select
                  v-model="newElection.scope"
                  interface="popover"
                  :interface-options="{ cssClass: 'qz-popover-filter' }"
                  class="qz-compact-select"
                >
                  <template v-if="esDirectivo">
                    <ion-select-option value="INSTITUTE">Todo el colegio</ion-select-option>
                    <ion-select-option value="SEDE">Sede / Jornada</ion-select-option>
                    <ion-select-option value="GRADE_LEVEL">Grado / Grupo</ion-select-option>
                    <ion-select-option value="COUNCIL">Consejo Estudiantil</ion-select-option>
                  </template>
                  <ion-select-option value="COURSE">Curso específico</ion-select-option>
                  <ion-select-option value="CUSTOM_COURSE">Actividad interna libre (curso)</ion-select-option>
                </ion-select>
              </div>

              <div v-if="newElection.scope === 'SEDE'">
                <label class="qz-field-label">Sede / Jornada</label>
                <div class="qz-select-wrapper">
                  <ion-icon :icon="schoolOutline" class="qz-field-icon"></ion-icon>
                  <ion-select
                    v-model="newElection.sedeId"
                    interface="popover"
                    :interface-options="{ cssClass: 'qz-popover-filter' }"
                    placeholder="Selecciona una sede"
                    class="qz-compact-select"
                  >
                    <ion-select-option v-for="s in sedes" :key="s.id" :value="s.id">
                      {{ s.name }}
                    </ion-select-option>
                  </ion-select>
                </div>
              </div>

              <div v-if="newElection.scope === 'GRADE_LEVEL'">
                <label class="qz-field-label">Grado</label>
                <div class="qz-select-wrapper">
                  <ion-icon :icon="schoolOutline" class="qz-field-icon"></ion-icon>
                  <ion-select
                    v-model="newElection.educationGradeLevelId"
                    interface="popover"
                    :interface-options="{ cssClass: 'qz-popover-filter' }"
                    placeholder="Selecciona un grado"
                    class="qz-compact-select"
                  >
                    <ion-select-option v-for="g in gradeLevels" :key="g.id" :value="g.id">
                      {{ g.name }}
                    </ion-select-option>
                  </ion-select>
                </div>
              </div>

              <div v-if="newElection.scope === 'COURSE' || newElection.scope === 'CUSTOM_COURSE'">
                <label class="qz-field-label">Curso / Salón</label>
                <div class="qz-select-wrapper">
                  <ion-icon :icon="schoolOutline" class="qz-field-icon"></ion-icon>
                  <ion-select
                    v-model="newElection.courseId"
                    interface="popover"
                    :interface-options="{ cssClass: 'qz-popover-filter' }"
                    placeholder="Selecciona un curso"
                    class="qz-compact-select"
                  >
                    <ion-select-option v-for="c in courses" :key="c.id" :value="c.id">
                      {{ c.name }}
                    </ion-select-option>
                  </ion-select>
                </div>
              </div>

              <label class="qz-check-item">
                <input type="checkbox" v-model="newElection.isOfficialRole" />
                <span>¿Corresponde a un cargo oficial de Gobierno Escolar, Mesa Directiva o Monitoría?</span>
              </label>

              <div v-if="newElection.isOfficialRole">
                <label class="qz-field-label">Cargo oficial</label>
                <div class="qz-select-wrapper">
                  <ion-icon :icon="ribbonOutline" class="qz-field-icon"></ion-icon>
                  <ion-select
                    v-model="newElection.roleCatalogId"
                    interface="popover"
                    :interface-options="{ cssClass: 'qz-popover-filter' }"
                    class="qz-compact-select"
                  >
                    <ion-select-option v-for="c in catalog" :key="c.id" :value="c.id">
                      {{ c.name }} ({{ c.category }})
                    </ion-select-option>
                  </ion-select>
                </div>
              </div>
            </div>
          </div>
          <div class="qz-modal-footer">
            <button type="button" class="qz-action-btn qz-action-btn--primary" @click="createElection">
              {{ editingElectionId ? "Guardar Cambios" : "Crear Elección" }}
            </button>
          </div>
        </div>
      </ion-modal>


      <!-- MODAL FECHA DE CIERRE -->
      <ion-modal :is-open="showScheduleModal" @didDismiss="showScheduleModal = false">
        <div class="qz-modal-sheet qz-modal-body">
          <div class="qz-modal-top-bar">
            <h2>Fecha y Hora de Cierre</h2>
            <button type="button" class="qz-close-btn" @click="showScheduleModal = false">×</button>
          </div>
          <div class="qz-modal-scroll-body">
            <div class="qz-modal-form">
              <label class="qz-field-label">Fecha y hora límite para votar</label>
              <div class="qz-datetime-grid">
                <QzDatePicker
                  v-model="scheduleClosesDate"
                  placeholder="Fecha de cierre"
                />
                <QzTimePicker
                  v-model="scheduleClosesTime"
                  placeholder="Hora (23:59)"
                />
              </div>
            </div>
          </div>
          <div class="qz-modal-footer">
            <button type="button" class="qz-action-btn qz-action-btn--primary" @click="saveSchedule">
              Guardar Fecha
            </button>
          </div>
        </div>
      </ion-modal>

      <!-- MODAL AGREGAR CANDIDATO -->
      <ion-modal :is-open="showCandidateModal" @didDismiss="showCandidateModal = false">
        <div class="qz-modal-sheet qz-modal-body">
          <div class="qz-modal-top-bar">
            <h2>{{ editingCandidateId ? "Editar Candidatura" : "Postular Candidato" }}</h2>
            <button type="button" class="qz-close-btn" @click="showCandidateModal = false">×</button>
          </div>
          <div class="qz-modal-scroll-body">
            <div class="qz-modal-form">
              <template v-if="!editingCandidateId">
                <label class="qz-field-label">Buscar estudiante (nombre, código o documento)</label>
              <div v-if="selectedCandidateUser" class="qz-selected-user-pill">
                <div>
                  <strong>{{ selectedCandidateUser.name }} {{ selectedCandidateUser.lastName }}</strong>
                  <div class="qz-card-meta">
                    Cód: {{ selectedCandidateUser.code || "N/A" }}
                    <span v-if="selectedCandidateUser.document"> • Doc: {{ selectedCandidateUser.document }}</span>
                  </div>
                </div>
                <button type="button" class="qz-action-btn qz-action-btn--soft" @click="clearSelectedCandidate">
                  Cambiar
                </button>
              </div>
              <div v-else class="qz-user-picker-box">
                <div class="qz-picker-filters-grid">
                  <div class="qz-select-wrapper qz-select-wrapper--sm">
                    <ion-select
                      v-model="studentFilterSedeId"
                      interface="popover"
                      :interface-options="{ cssClass: 'qz-popover-filter' }"
                      placeholder="Todas las sedes"
                      class="qz-compact-select"
                    >
                      <ion-select-option :value="null">Todas las sedes</ion-select-option>
                      <ion-select-option v-for="s in sedes" :key="s.id" :value="s.id">
                        {{ s.name }}
                      </ion-select-option>
                    </ion-select>
                  </div>
                  <div class="qz-select-wrapper qz-select-wrapper--sm">
                    <ion-select
                      v-model="studentFilterGradeId"
                      interface="popover"
                      :interface-options="{ cssClass: 'qz-popover-filter' }"
                      placeholder="Todos los grados"
                      class="qz-compact-select"
                    >
                      <ion-select-option :value="null">Todos los grados</ion-select-option>
                      <ion-select-option v-for="g in gradeLevels" :key="g.id" :value="g.id">
                        {{ g.name }}
                      </ion-select-option>
                    </ion-select>
                  </div>
                  <div class="qz-select-wrapper qz-select-wrapper--sm">
                    <ion-select
                      v-model="studentFilterCourseId"
                      interface="popover"
                      :interface-options="{ cssClass: 'qz-popover-filter' }"
                      placeholder="Todos los cursos"
                      class="qz-compact-select"
                    >
                      <ion-select-option :value="null">Todos los cursos</ion-select-option>
                      <ion-select-option v-for="c in filteredPickerCourses" :key="c.id" :value="c.id">
                        {{ c.name }}
                      </ion-select-option>
                    </ion-select>
                  </div>
                </div>
                <div class="qz-search-input-wrap">
                  <ion-icon :icon="searchOutline" class="qz-field-icon"></ion-icon>
                  <input
                    v-model="studentSearchQuery"
                    class="qz-input qz-input--with-icon"
                    placeholder="Escribe nombre, apellido, código o documento..."
                  />
                </div>
                <div v-if="loadingStudents" class="qz-card-meta qz-picker-hint">
                  Cargando estudiantes...
                </div>
                <div v-else class="qz-user-results-list">
                  <button
                    v-for="stu in filteredStudents"
                    :key="stu.id"
                    type="button"
                    class="qz-user-result-item"
                    @click="selectCandidateStudent(stu)"
                  >
                    <strong>{{ stu.name }} {{ stu.lastName }}</strong>
                    <span class="qz-card-meta">
                      Cód: {{ stu.code || "N/A" }}
                      <span v-if="stu.document"> • Doc: {{ stu.document }}</span>
                      <span v-if="stu.courseName"> • {{ stu.courseName }}</span>
                      <span v-if="stu.sedeName"> • {{ stu.sedeName }}</span>
                    </span>
                  </button>
                  <div v-if="filteredStudents.length === 0" class="qz-card-meta qz-picker-hint">
                    No se encontraron estudiantes con ese criterio (puedes escribir un nombre libre abajo).
                  </div>
                </div>
              </div>
              </template>

              <label class="qz-field-label">Nombre visible en tarjetón</label>
              <input v-model="newCandidate.displayName" class="qz-input" placeholder="Nombre del candidato" />

              <label class="qz-field-label">Foto del candidato (opcional)</label>
              <div class="qz-photo-upload-row">
                <div
                  class="qz-cand-avatar-preview"
                  :style="{ borderColor: newCandidate.partyColor || '#6a5ae0' }"
                >
                  <img
                    v-if="newCandidate.photoUrl"
                    :src="newCandidate.photoUrl"
                    alt="Foto candidato"
                    class="qz-cand-avatar-img"
                  />
                  <span v-else class="qz-cand-avatar-empty">
                    {{ newCandidate.partySymbol || "👤" }}
                  </span>
                </div>
                <div class="qz-photo-actions">
                  <label class="qz-action-btn qz-action-btn--soft qz-file-btn">
                    <input
                      type="file"
                      accept="image/*"
                      @change="onCandidatePhotoSelected"
                      class="qz-hidden-file-input"
                    />
                    <ion-icon :icon="imageOutline"></ion-icon>
                    <span>{{ newCandidate.photoUrl ? "Cambiar foto" : "Subir foto" }}</span>
                  </label>
                  <button
                    v-if="newCandidate.photoUrl"
                    type="button"
                    class="qz-action-btn qz-action-btn--danger"
                    @click="newCandidate.photoUrl = ''"
                  >
                    Quitar foto
                  </button>
                </div>
              </div>

              <label class="qz-field-label">Color del partido</label>
              <div class="qz-color-row">
                <button
                  v-for="col in partyColorPresets"
                  :key="col"
                  type="button"
                  class="qz-color-swatch"
                  :class="{ 'qz-color-swatch--active': newCandidate.partyColor === col }"
                  :style="{ backgroundColor: col }"
                  @click="newCandidate.partyColor = col"
                  :aria-label="`Color ${col}`"
                ></button>
                <input
                  type="color"
                  v-model="newCandidate.partyColor"
                  class="qz-color-picker"
                  title="Color personalizado"
                />
              </div>

              <label class="qz-field-label">Símbolo / emblema del partido</label>
              <div class="qz-symbol-row">
                <button
                  v-for="sym in partySymbolPresets"
                  :key="sym"
                  type="button"
                  class="qz-symbol-chip"
                  :class="{ 'qz-symbol-chip--active': newCandidate.partySymbol === sym }"
                  @click="newCandidate.partySymbol = sym"
                >
                  {{ sym }}
                </button>
                <input
                  v-model="newCandidate.partySymbol"
                  class="qz-input qz-symbol-custom"
                  maxlength="6"
                  placeholder="Otro"
                />
              </div>

              <label class="qz-field-label">Número en tarjetón</label>
              <input v-model.number="newCandidate.ballotNumber" type="number" class="qz-input" />

              <label class="qz-field-label">Lema</label>
              <input v-model="newCandidate.slogan" class="qz-input" />

              <label class="qz-field-label">Propuesta</label>
              <textarea v-model="newCandidate.proposal" class="qz-input" rows="2"></textarea>
            </div>
          </div>
          <div class="qz-modal-footer">
            <button type="button" class="qz-action-btn qz-action-btn--primary" @click="submitCandidate">
              Guardar Candidato
            </button>
          </div>
        </div>
      </ion-modal>

      <!-- MODAL CÁMARA OMR MULTI-PAPELETA -->
      <ion-modal :is-open="showCameraModal" @didDismiss="closeOmrCamera">
        <div class="qz-modal-sheet qz-modal-body qz-camera-sheet">
          <div class="qz-modal-top-bar">
            <h2>Escáner OMR Multi-papeleta</h2>
            <button type="button" class="qz-close-btn" @click="closeOmrCamera">×</button>
          </div>
          <div class="qz-camera-stage">
            <video
              ref="omrCameraVideo"
              playsinline
              autoplay
              muted
              class="qz-camera-video"
            ></video>
            <div v-if="cameraError" class="qz-camera-error">
              {{ cameraError }}
            </div>
            <div v-if="cameraLastStatus" class="qz-camera-toast">
              {{ cameraLastStatus }}
            </div>
          </div>
          <div v-if="pendingCameraBallots.length > 0" class="qz-camera-confirm-bar">
            <div class="qz-camera-confirm-info">
              <strong>{{ pendingCameraBallots.length }} papeleta(s) detectada(s):</strong>
              <span>
                {{
                  pendingCameraBallots
                    .map((b, i) => `#${i + 1}: ${b.sections.map((s) => s.selectedLabel || s.status).join(", ")}`)
                    .join(" • ")
                }}
              </span>
            </div>
            <div class="qz-camera-confirm-actions">
              <button
                type="button"
                class="qz-action-btn qz-action-btn--primary"
                @click="confirmPendingCameraBallots"
              >
                ✓ Confirmar y agregar ({{ pendingCameraBallots.length }})
              </button>
              <button
                type="button"
                class="qz-action-btn qz-action-btn--soft"
                @click="discardPendingCameraBallots"
              >
                Descartar
              </button>
            </div>
          </div>
          <div class="qz-modal-footer qz-camera-footer">
            <button
              v-if="cameraTorchSupported"
              type="button"
              class="qz-action-btn qz-action-btn--soft"
              @click="toggleCameraTorch"
            >
              <ion-icon :icon="flashlightOutline"></ion-icon>
              <span>{{ cameraTorchOn ? "Apagar luz" : "Luz" }}</span>
            </button>
            <button
              type="button"
              class="qz-action-btn"
              :class="autoScanEnabled ? 'qz-action-btn--primary' : 'qz-action-btn--soft'"
              @click="toggleAutoScan"
            >
              <span>{{ autoScanEnabled ? "Auto: ON" : "Auto: OFF" }}</span>
            </button>
            <button
              type="button"
              class="qz-action-btn qz-action-btn--soft"
              :disabled="capturingFrame || Boolean(cameraError)"
              @click="captureCameraBallots"
            >
              <ion-icon :icon="cameraOutline"></ion-icon>
              <span>{{ capturingFrame ? "Detectando..." : "Capturar ahora" }}</span>
            </button>
            <button
              type="button"
              class="qz-action-btn qz-action-btn--soft"
              @click="closeOmrCamera"
            >
              Listo ({{ detectedBallots.length }})
            </button>
          </div>
        </div>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script>
import {
  IonPage,
  IonContent,
  IonIcon,
  IonSpinner,
  IonModal,
  IonSelect,
  IonSelectOption,
  alertController,
  onIonViewWillEnter,
} from "@ionic/vue";
import { ref, reactive, computed, watch, onUnmounted, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  addOutline,
  arrowBackOutline,
  printOutline,
  calendarOutline,
  layersOutline,
  ribbonOutline,
  schoolOutline,
  searchOutline,
  cloudUploadOutline,
  imageOutline,
  cameraOutline,
  flashlightOutline,
  createOutline,
  trashOutline,
  personAddOutline,
  playOutline,
  lockClosedOutline,
  barChartOutline,
  refreshOutline,
} from "ionicons/icons";
import axios from "axios";
import { tokenHeader, usuarioGet, currentServerYear } from "../globalService";
import QzDatePicker from "../components/common/QzDatePicker.vue";
import QzTimePicker from "../components/common/QzTimePicker.vue";

import {
  buildBallotLayout,
  generateCompactBallotsPDF,
} from "../components/functions/omr/electionBallotPdfGenerator.js";
import {
  detectBallotsInCanvas,
  processOmrBatchFiles,
} from "../components/functions/omr/omrBatchProcessor.js";

export default {
  name: "EleccionesPage",
  components: {
    IonPage,
    IonContent,
    IonIcon,
    IonSpinner,
    IonModal,
    IonSelect,
    IonSelectOption,
    QzDatePicker,
    QzTimePicker,
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const activeTab = ref("elections");

    const showAlert = async (message, header = "Elecciones") => {
      const text = Array.isArray(message) ? message.join("\n") : String(message || "");
      const modal = await alertController.create({
        header,
        message: text,
        buttons: ["Entendido"],
      });
      await modal.present();
    };

    const showConfirm = async (message, header = "Confirmar acción") => {
      let confirmed = false;
      const modal = await alertController.create({
        header,
        message,
        buttons: [
          { text: "Cancelar", role: "cancel" },
          {
            text: "Confirmar",
            handler: () => {
              confirmed = true;
            },
          },
        ],
      });
      await modal.present();
      await modal.onDidDismiss();
      return confirmed;
    };
    const loading = ref(false);
    const elections = ref([]);
    const catalog = ref([]);
    const governanceRoles = ref([]);
    const courses = ref([]);
    const gradeLevels = ref([]);
    const sedes = ref([]);
    const resultsByElection = reactive({});

    const usuario = ref(null);
    const currentYear = ref(new Date().getFullYear());
    const selectedYear = ref(new Date().getFullYear());
    const availableYears = ref([new Date().getFullYear()]);

    const showCreateModal = ref(false);
    const editingElectionId = ref(null);
    const newElection = reactive({
      title: "",
      description: "",
      year: new Date().getFullYear(),
      closesDate: "",
      closesTime: "",
      scope: "INSTITUTE",
      sedeId: null,
      educationGradeLevelId: null,
      courseId: null,
      isOfficialRole: true,
      roleCatalogId: null,
    });

    const showScheduleModal = ref(false);
    const scheduleElectionId = ref(null);
    const scheduleClosesDate = ref("");
    const scheduleClosesTime = ref("");

    const showCandidateModal = ref(false);
    const targetElectionId = ref(null);
    const editingCandidateId = ref(null);
    const studentUsers = ref([]);

    const esDirectivo = computed(() =>
      ["superadmin", "admin", "director", "coordinator"].includes(usuario.value?.rol)
    );
    const loadingStudents = ref(false);
    const studentSearchQuery = ref("");
    const studentFilterSedeId = ref(null);
    const studentFilterGradeId = ref(null);
    const studentFilterCourseId = ref(null);
    const selectedCandidateUser = ref(null);
    const partyColorPresets = [
      "#6a5ae0",
      "#ff5656",
      "#22c55e",
      "#ffae33",
      "#0ea5e9",
      "#ec4899",
      "#14b8a6",
      "#8b5cf6",
    ];
    const partySymbolPresets = ["⭐", "🕊️", "🌱", "🔥", "⚡", "🦁", "🛡️", "📚", "☀️", "🎯"];

    const newCandidate = reactive({
      studentId: null,
      displayName: "",
      ballotNumber: 1,
      slogan: "",
      proposal: "",
      photoUrl: "",
      partyColor: "#6a5ae0",
      partySymbol: "⭐",
    });

    const filteredPickerCourses = computed(() => {
      let list = courses.value || [];
      if (studentFilterSedeId.value) {
        list = list.filter((c) => c.sede?.id === studentFilterSedeId.value);
      }
      if (studentFilterGradeId.value) {
        list = list.filter(
          (c) => c.educationGradeLevel?.id === studentFilterGradeId.value
        );
      }
      return list;
    });

    watch([studentFilterSedeId, studentFilterGradeId], () => {
      if (
        studentFilterCourseId.value &&
        !filteredPickerCourses.value.some((c) => c.id === studentFilterCourseId.value)
      ) {
        studentFilterCourseId.value = null;
      }
    });

    const filteredStudents = computed(() => {
      const q = studentSearchQuery.value.trim().toLowerCase();
      let list = studentUsers.value || [];
      if (studentFilterSedeId.value) {
        list = list.filter((u) => u.sedeId === studentFilterSedeId.value);
      }
      if (studentFilterGradeId.value) {
        list = list.filter((u) => u.gradeLevelId === studentFilterGradeId.value);
      }
      if (studentFilterCourseId.value) {
        list = list.filter((u) => u.courseId === studentFilterCourseId.value);
      }
      if (!q) return list.slice(0, 20);
      return list
        .filter((u) => {
          const fullName = `${u.name || ""} ${u.lastName || ""}`.toLowerCase();
          const code = String(u.code || "").toLowerCase();
          const doc = String(u.document || "").toLowerCase();
          return fullName.includes(q) || code.includes(q) || doc.includes(q);
        })
        .slice(0, 25);
    });

    const selectedOmrElectionIds = ref([]);
    const omrFilterStatus = ref("ALL");
    const omrFilterScope = ref("ALL");
    const omrSearchQuery = ref("");
    const processingOmr = ref(false);
    const omrProgressText = ref("");
    const detectedBallots = ref([]);
    const submittingBatch = ref(false);

    const showCameraModal = ref(false);
    const omrCameraVideo = ref(null);
    const cameraStream = ref(null);
    const cameraError = ref("");
    const cameraLastStatus = ref("");
    const capturingFrame = ref(false);
    const cameraTorchSupported = ref(false);
    const cameraTorchOn = ref(false);
    const autoScanEnabled = ref(true);
    const pendingCameraBallots = ref([]);
    const electionSearchQuery = ref("");
    const electionStatusFilter = ref("ALL");
    const downloadingPdfId = ref(null);
    const selectedAdminElectionId = ref(
      route.params.id ? Number(route.params.id) : null
    );

    const selectedAdminElection = computed(
      () =>
        (elections.value || []).find((e) => e.id === selectedAdminElectionId.value) ||
        null
    );

    const openElectionAdminView = (el) => {
      if (!el) return;
      selectedAdminElectionId.value = el.id;
      activeTab.value = "elections";
      loadResults(el.id);
      if (String(route.params.id || "") !== String(el.id)) {
        router.push(`/admin/elecciones/${el.id}`);
      }
    };

    const closeElectionAdminView = () => {
      selectedAdminElectionId.value = null;
      if (route.params.id) {
        router.push("/admin/elecciones");
      }
    };

    const electionsStats = computed(() => {
      const list = elections.value || [];
      return {
        total: list.length,
        open: list.filter((e) => e.status === "OPEN").length,
        draft: list.filter((e) => e.status === "DRAFT").length,
        closed: list.filter((e) => e.status === "CLOSED").length,
      };
    });

    const filteredElections = computed(() => {
      const q = electionSearchQuery.value.trim().toLowerCase();
      return (elections.value || []).filter((e) => {
        if (
          electionStatusFilter.value !== "ALL" &&
          e.status !== electionStatusFilter.value
        ) {
          return false;
        }
        if (!q) return true;
        const haystack = [
          e.title,
          e.description,
          e.roleCatalog?.name,
          e.sede?.name,
          e.educationGradeLevel?.name,
          e.course?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });
    });

    const resultPercent = (votes, total) => {
      if (!total) return 0;
      return Math.round((Number(votes || 0) / Number(total)) * 100);
    };

    const openElections = computed(() =>
      elections.value.filter((e) => e.status === "OPEN")
    );

    const filteredOmrElections = computed(() => {
      const q = omrSearchQuery.value.trim().toLowerCase();
      return (elections.value || []).filter((e) => {
        if (e.status === "CLOSED") return false;
        if (omrFilterStatus.value !== "ALL" && e.status !== omrFilterStatus.value) {
          return false;
        }
        if (omrFilterScope.value !== "ALL") {
          const matchesScope =
            e.scope === omrFilterScope.value ||
            (omrFilterScope.value === "COURSE" && e.scope === "CUSTOM_COURSE");
          if (!matchesScope) return false;
        }
        if (q && !(e.title || "").toLowerCase().includes(q)) return false;
        return true;
      });
    });

    const selectAllFilteredOmr = () => {
      const ids = new Set(selectedOmrElectionIds.value);
      for (const el of filteredOmrElections.value) {
        ids.add(el.id);
      }
      selectedOmrElectionIds.value = Array.from(ids);
    };

    const reviewPendingCount = computed(
      () => detectedBallots.value.filter((b) => b.needsReview).length
    );

    const statusLabel = (status) => {
      if (status === "OPEN") return "Abierta";
      if (status === "CLOSED") return "Cerrada";
      return "Borrador";
    };

    const loadAll = async () => {
      loading.value = true;
      try {
        usuario.value = await usuarioGet();
        const serverYear = currentServerYear();
        if (serverYear) {
          currentYear.value = Number(serverYear);
          if (!availableYears.value.includes(currentYear.value)) {
            selectedYear.value = currentYear.value;
            newElection.year = currentYear.value;
          }
        }

        const instituteId = usuario.value?.institute?.id;
        const yearParam = selectedYear.value ? Number(selectedYear.value) : undefined;
        const [elRes, catRes, rolesRes, yearsRes, coursesRes, gradesRes, sedesRes] = await Promise.all([
          axios.get("/elections", {
            ...tokenHeader(),
            params: { instituteId, ...(yearParam ? { year: yearParam } : {}) },
          }),
          axios.get("/elections/catalog", tokenHeader()),
          instituteId
            ? axios.get(`/elections/governance-roles/institute/${instituteId}`, {
                ...tokenHeader(),
                params: yearParam ? { year: yearParam } : {},
              })
            : Promise.resolve({ data: [] }),
          axios.get("/elections/years", {
            ...tokenHeader(),
            params: { instituteId },
          }),
          instituteId
            ? axios.get(`/courses?instituteId=${instituteId}&exist=true`, tokenHeader()).catch(() => ({ data: [] }))
            : Promise.resolve({ data: [] }),
          axios.get("/education-levels/grade-levels", tokenHeader()).catch(() => ({ data: [] })),
          instituteId
            ? axios.get(`/sedes?instituteId=${instituteId}`, tokenHeader()).catch(() => ({ data: [] }))
            : Promise.resolve({ data: [] }),
        ]);

        elections.value = elRes.data || [];
        catalog.value = catRes.data || [];
        governanceRoles.value = rolesRes.data || [];
        courses.value = (coursesRes.data || []).slice().sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        gradeLevels.value = (gradesRes.data || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        sedes.value = sedesRes.data || [];
        if (Array.isArray(yearsRes.data) && yearsRes.data.length > 0) {
          availableYears.value = yearsRes.data;
        }
        if (!newElection.roleCatalogId && catalog.value.length > 0) {
          newElection.roleCatalogId = catalog.value[0].id;
        }
        if (!esDirectivo.value && !["COURSE", "CUSTOM_COURSE"].includes(newElection.scope)) {
          newElection.scope = "COURSE";
        }
      } catch (err) {
        console.error("Error cargando elecciones:", err);
      } finally {
        loading.value = false;
      }
    };

    const onYearChange = (event) => {
      if (event?.detail !== undefined) {
        selectedYear.value = event.detail.value;
      }
      if (selectedYear.value) {
        newElection.year = Number(selectedYear.value);
      }
      loadAll();
    };

    onIonViewWillEnter(loadAll);

    const openCreateElectionModal = () => {
      editingElectionId.value = null;
      newElection.title = "";
      newElection.description = "";
      newElection.year = Number(selectedYear.value || currentYear.value);
      newElection.scope = esDirectivo.value ? "INSTITUTE" : "COURSE";
      newElection.sedeId = null;
      newElection.educationGradeLevelId = null;
      newElection.courseId = null;
      newElection.isOfficialRole = true;
      newElection.roleCatalogId = catalog.value[0]?.id || null;
      newElection.closesDate = "";
      newElection.closesTime = "";
      showCreateModal.value = true;
    };

    const openEditElectionModal = (el) => {
      editingElectionId.value = el.id;
      newElection.title = el.title || "";
      newElection.description = el.description || "";
      newElection.year = Number(el.year || currentYear.value);
      newElection.scope = el.scope || (esDirectivo.value ? "INSTITUTE" : "COURSE");
      newElection.sedeId = el.sede?.id || null;
      newElection.educationGradeLevelId = el.educationGradeLevel?.id || null;
      newElection.courseId = el.course?.id || null;
      newElection.isOfficialRole = Boolean(el.isOfficialRole);
      newElection.roleCatalogId = el.roleCatalog?.id || catalog.value[0]?.id || null;
      if (el.closesAt) {
        const d = new Date(el.closesAt);
        newElection.closesDate = d.toISOString().slice(0, 10);
        newElection.closesTime = d.toTimeString().slice(0, 5);
      } else {
        newElection.closesDate = "";
        newElection.closesTime = "";
      }
      showCreateModal.value = true;
    };

    const createElection = async () => {
      if (newElection.scope === "SEDE" && !newElection.sedeId) {
        await showAlert("Selecciona la sede correspondiente.", "Campo requerido");
        return;
      }
      if (newElection.scope === "GRADE_LEVEL" && !newElection.educationGradeLevelId) {
        await showAlert("Selecciona el grado correspondiente.", "Campo requerido");
        return;
      }
      if (
        (newElection.scope === "COURSE" || newElection.scope === "CUSTOM_COURSE") &&
        !newElection.courseId
      ) {
        await showAlert("Selecciona el curso correspondiente.", "Campo requerido");
        return;
      }
      try {
        const payload = {
          title: newElection.title,
          description: newElection.description || undefined,
          scope: newElection.scope,
          isOfficialRole: newElection.isOfficialRole,
          roleCatalogId: newElection.isOfficialRole
            ? newElection.roleCatalogId
            : undefined,
          sedeId: newElection.scope === "SEDE" ? newElection.sedeId : undefined,
          educationGradeLevelId:
            newElection.scope === "GRADE_LEVEL"
              ? newElection.educationGradeLevelId
              : undefined,
          courseId:
            newElection.scope === "COURSE" || newElection.scope === "CUSTOM_COURSE"
              ? newElection.courseId
              : undefined,
          year: Number(newElection.year || currentYear.value),
          closesAt: newElection.closesDate
            ? new Date(
                `${newElection.closesDate}T${newElection.closesTime || "23:59"}:00`
              ).toISOString()
            : editingElectionId.value
            ? null
            : undefined,
        };

        if (editingElectionId.value) {
          await axios.patch(
            `/elections/${editingElectionId.value}`,
            payload,
            tokenHeader()
          );
        } else {
          await axios.post(
            "/elections",
            { ...payload, instituteId: usuario.value?.institute?.id },
            tokenHeader()
          );
        }
        showCreateModal.value = false;
        editingElectionId.value = null;
        newElection.title = "";
        newElection.description = "";
        newElection.closesDate = "";
        newElection.closesTime = "";
        newElection.sedeId = null;
        newElection.educationGradeLevelId = null;
        newElection.courseId = null;
        await loadAll();
      } catch (err) {
        await showAlert(
          err.response?.data?.message || "No se pudo guardar la elección.",
          "Error"
        );
      }
    };

    const loadStudentUsers = async (year) => {
      if (!usuario.value?.institute?.id) return;
      loadingStudents.value = true;
      try {
        const res = await axios.get("/elections/students", {
          ...tokenHeader(),
          params: {
            instituteId: usuario.value.institute.id,
            year: year || currentYear.value,
          },
        });
        studentUsers.value = Array.isArray(res.data) ? res.data : [];
      } catch (err) {
        console.error("Error cargando estudiantes:", err);
      } finally {
        loadingStudents.value = false;
      }
    };

    const openCandidateModal = (el) => {
      targetElectionId.value = el.id;
      editingCandidateId.value = null;
      newCandidate.studentId = null;
      newCandidate.displayName = "";
      newCandidate.ballotNumber = (el.candidates?.length || 0) + 1;
      newCandidate.slogan = "";
      newCandidate.proposal = "";
      newCandidate.photoUrl = "";
      newCandidate.partyColor = partyColorPresets[0];
      newCandidate.partySymbol = partySymbolPresets[0];
      studentSearchQuery.value = "";
      studentFilterSedeId.value = el.sede?.id || null;
      studentFilterGradeId.value = el.educationGradeLevel?.id || null;
      studentFilterCourseId.value = el.course?.id || null;
      selectedCandidateUser.value = null;
      showCandidateModal.value = true;
      loadStudentUsers(el.year);
    };

    const openEditCandidateModal = (el, cand) => {
      targetElectionId.value = el.id;
      editingCandidateId.value = cand.id;
      newCandidate.studentId = cand.student?.id || null;
      newCandidate.displayName = cand.displayName || "";
      newCandidate.ballotNumber = cand.ballotNumber || 1;
      newCandidate.slogan = cand.slogan || "";
      newCandidate.proposal = cand.proposal || "";
      newCandidate.photoUrl = cand.photoUrl || "";
      newCandidate.partyColor = cand.partyColor || partyColorPresets[0];
      newCandidate.partySymbol = cand.partySymbol || partySymbolPresets[0];
      showCandidateModal.value = true;
    };

    const deleteCandidate = async (electionId, candidateId) => {
      try {
        await axios.delete(
          `/elections/${electionId}/candidates/${candidateId}`,
          tokenHeader()
        );
        await loadAll();
      } catch (err) {
        await showAlert(
          err.response?.data?.message || "No se pudo eliminar la candidatura.",
          "Error"
        );
      }
    };

    const onCandidatePhotoSelected = (event) => {
      const file = event.target?.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxSide = 220;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          newCandidate.photoUrl = canvas.toDataURL("image/jpeg", 0.82);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    };

    const selectCandidateStudent = (stu) => {
      selectedCandidateUser.value = stu;
      newCandidate.studentId = stu.id;
      newCandidate.displayName = `${stu.name || ""} ${stu.lastName || ""}`.trim();
    };

    const clearSelectedCandidate = () => {
      selectedCandidateUser.value = null;
      newCandidate.studentId = null;
    };

    const submitCandidate = async () => {
      try {
        if (editingCandidateId.value) {
          await axios.patch(
            `/elections/${targetElectionId.value}/candidates/${editingCandidateId.value}`,
            {
              displayName: newCandidate.displayName,
              ballotNumber: newCandidate.ballotNumber,
              slogan: newCandidate.slogan,
              proposal: newCandidate.proposal,
              photoUrl: newCandidate.photoUrl,
              partyColor: newCandidate.partyColor,
              partySymbol: newCandidate.partySymbol,
            },
            tokenHeader()
          );
        } else {
          await axios.post(
            `/elections/${targetElectionId.value}/candidates`,
            newCandidate,
            tokenHeader()
          );
        }
        showCandidateModal.value = false;
        await loadAll();
      } catch (err) {
        await showAlert(
          err.response?.data?.message || "Error al guardar candidatura.",
          "Error"
        );
      }
    };

    const openElection = async (id) => {
      try {
        await axios.patch(`/elections/${id}/open`, {}, tokenHeader());
        await loadAll();
      } catch (err) {
        await showAlert(
          err.response?.data?.message || "No se pudo abrir la elección.",
          "Error"
        );
      }
    };

    const closeElection = async (id) => {
      try {
        await axios.patch(`/elections/${id}/close`, {}, tokenHeader());
        await loadResults(id);
        await loadAll();
      } catch (err) {
        await showAlert(
          err.response?.data?.message || "No se pudo cerrar la elección.",
          "Error"
        );
      }
    };

    const reopenElection = async (id) => {
      const ok = await showConfirm(
        "¿Deseas reabrir esta elección? Si se había asignado un rol estudiantil al cerrar, se liberará hasta volver a cerrarla.",
        "Reabrir votación"
      );
      if (!ok) return;
      try {
        await axios.patch(`/elections/${id}/reopen`, {}, tokenHeader());
        await loadAll();
      } catch (err) {
        await showAlert(
          err.response?.data?.message || "No se pudo reabrir la elección.",
          "Error"
        );
      }
    };

    const loadResults = async (id) => {
      try {
        const res = await axios.get(`/elections/${id}/results`, tokenHeader());
        resultsByElection[id] = res.data;
      } catch (err) {
        console.error("Error consultando escrutinio:", err);
      }
    };

    watch(
      () => route.params.id,
      (newId) => {
        const parsed = newId ? Number(newId) : null;
        selectedAdminElectionId.value = parsed;
        if (parsed) {
          activeTab.value = "elections";
          loadResults(parsed);
        }
      },
      { immediate: true }
    );

    const selectedOmrSections = () => {
      if (selectedAdminElection.value) {
        const e = selectedAdminElection.value;
        return [
          {
            electionId: e.id,
            title: e.title,
            allowBlankVote: e.allowBlankVote,
            candidates: e.candidates || [],
          },
        ];
      }
      const base = selectedOmrElectionIds.value.length > 0
        ? elections.value.filter((e) => selectedOmrElectionIds.value.includes(e.id))
        : elections.value.filter((e) => selectedYear.value == null || e.year == selectedYear.value);
      return base.map((e) => ({
        electionId: e.id,
        title: e.title,
        allowBlankVote: e.allowBlankVote,
        candidates: e.candidates || [],
      }));
    };

    const downloadSingleBallotPdf = async (el) => {
      if (!el || downloadingPdfId.value) return;
      downloadingPdfId.value = el.id;
      try {
        const yearVal = el.year || currentYear.value;
        const slug = (el.title || "eleccion").replace(/[^a-zA-Z0-9_-]+/g, "_");
        await generateCompactBallotsPDF(
          [
            {
              electionId: el.id,
              title: el.title,
              allowBlankVote: el.allowBlankVote,
              candidates: el.candidates || [],
            },
          ],
          {
            institutionName: usuario.value?.institute?.name || "GOBIERNO ESCOLAR",
            year: yearVal,
            fileName: `tarjeton-${slug}-${yearVal}`,
          }
        );
      } finally {
        downloadingPdfId.value = null;
      }
    };

    const downloadBallotsPdf = async () => {
      const sections = selectedOmrSections();
      if (sections.length === 0 || downloadingPdfId.value) return;
      downloadingPdfId.value = "ALL";
      try {
        for (const sec of sections) {
          await generateCompactBallotsPDF([sec], {
            institutionName: usuario.value?.institute?.name || "GOBIERNO ESCOLAR",
            year: currentYear.value,
            fileName: `tarjeton-${(sec.title || "eleccion").replace(/[^a-zA-Z0-9_-]+/g, "_")}-${currentYear.value}`,
          });
        }
      } finally {
        downloadingPdfId.value = null;
      }
    };

    const onBatchFilesSelected = async (event) => {
      const files = event.target?.files;
      if (!files || files.length === 0) return;
      processingOmr.value = true;
      omrProgressText.value = "Procesando imágenes/PDF...";
      try {
        const layout = buildBallotLayout(selectedOmrSections());
        const ballots = await processOmrBatchFiles(files, layout, (p) => {
          omrProgressText.value = `Archivo ${p.fileIndex}/${p.totalFiles}${
            p.pageNum ? ` (pág. ${p.pageNum}/${p.totalPages})` : ""
          } • ${p.detectedCount} papeletas detectadas`;
        });
        detectedBallots.value = ballots.map((b) => ({
          ...b,
          sections: b.sections.map((s) => ({ ...s, overrideKey: "" })),
        }));
      } catch (err) {
        console.error("Error procesando lote OMR:", err);
        await showAlert("No se pudo procesar el lote OMR.", "Error");
      } finally {
        processingOmr.value = false;
        event.target.value = "";
      }
    };

    const candidatesForElection = (electionId) => {
      const el = elections.value.find((e) => e.id === electionId);
      return (el?.candidates || []).filter((c) => !c.isBlankVote);
    };

    const applyManualOverride = (ballot, sec) => {
      if (!sec.overrideKey) return;
      if (sec.overrideKey === "BLANK") {
        sec.status = "BLANK";
        sec.selectedCandidateId = null;
        sec.isBlankVote = true;
        sec.isNullVote = false;
      } else if (sec.overrideKey === "NULL") {
        sec.status = "NULL";
        sec.selectedCandidateId = null;
        sec.isBlankVote = false;
        sec.isNullVote = true;
      } else if (sec.overrideKey.startsWith("C:")) {
        const cid = Number(sec.overrideKey.slice(2));
        sec.status = "VALID";
        sec.selectedCandidateId = cid;
        sec.isBlankVote = false;
        sec.isNullVote = false;
      }
      ballot.needsReview = ballot.sections.some((s) => s.status === "AMBIGUOUS");
    };

    let autoScanTimer = null;
    let lastStableSignature = "";
    let lastCapturedSignature = "";
    let stableStreak = 0;
    let cooldownUntil = 0;
    let waitingSceneClear = false;

    const buildFrameSignature = (found) =>
      found
        .map((b) =>
          b.sections
            .map((s) => `${s.electionId}:${s.status}:${s.selectedCandidateId || 0}`)
            .join(",")
        )
        .join("|");

    const stopAutoScanLoop = () => {
      if (autoScanTimer) {
        clearTimeout(autoScanTimer);
        autoScanTimer = null;
      }
      lastStableSignature = "";
      stableStreak = 0;
    };

    const runAutoScanTick = async () => {
      if (!showCameraModal.value || !autoScanEnabled.value || !cameraStream.value) {
        return;
      }
      if (pendingCameraBallots.value.length > 0) {
        autoScanTimer = setTimeout(runAutoScanTick, 320);
        return;
      }
      const video = omrCameraVideo.value;
      if (video && video.videoWidth && !capturingFrame.value && Date.now() >= cooldownUntil) {
        try {
          const maxW = 1280;
          const scale = video.videoWidth > maxW ? maxW / video.videoWidth : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(video.videoWidth * scale);
          canvas.height = Math.round(video.videoHeight * scale);
          canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);

          const layout = buildBallotLayout(selectedOmrSections());
          const found = await detectBallotsInCanvas(canvas, layout, "Cámara");

          if (found.length === 0) {
            stableStreak = 0;
            lastStableSignature = "";
            waitingSceneClear = false;
            cameraLastStatus.value =
              "Escaneo automático activo: apunta hasta 4 papeletas por escaneo.";
          } else {
            const sig = buildFrameSignature(found);
            if (waitingSceneClear && sig === lastCapturedSignature) {
              cameraLastStatus.value =
                `✓ Confirmadas (Total: ${detectedBallots.value.length}) • Retira o cambia las papeletas`;
            } else {
              waitingSceneClear = false;
              if (sig === lastStableSignature) {
                stableStreak++;
              } else {
                lastStableSignature = sig;
                stableStreak = 1;
              }

              if (stableStreak >= 2) {
                pendingCameraBallots.value = found.map((b) => ({
                  ...b,
                  sections: b.sections.map((s) => ({ ...s, overrideKey: "" })),
                }));
                lastCapturedSignature = sig;
                stableStreak = 0;
                cameraLastStatus.value = `✓ ${found.length} papeleta(s) detectada(s) • Presiona Confirmar para agregarlas`;
              } else {
                cameraLastStatus.value = `Detectando ${found.length} papeleta(s)... mantén estable`;
              }
            }
          }
        } catch (err) {
          console.error("Error en auto-escaneo OMR:", err);
        }
      }

      if (showCameraModal.value && autoScanEnabled.value) {
        autoScanTimer = setTimeout(runAutoScanTick, 320);
      }
    };

    const confirmPendingCameraBallots = () => {
      if (pendingCameraBallots.value.length === 0) return;
      const added = pendingCameraBallots.value.length;
      detectedBallots.value = [...detectedBallots.value, ...pendingCameraBallots.value];
      pendingCameraBallots.value = [];
      waitingSceneClear = true;
      cooldownUntil = Date.now() + 1200;
      stableStreak = 0;
      lastStableSignature = "";
      cameraLastStatus.value = `✓ ${added} papeleta(s) agregada(s) (Total: ${detectedBallots.value.length}) • Retira o cambia las papeletas`;
    };

    const discardPendingCameraBallots = () => {
      pendingCameraBallots.value = [];
      waitingSceneClear = false;
      stableStreak = 0;
      lastStableSignature = "";
      cameraLastStatus.value = "Captura descartada. Apunta nuevamente hasta 4 papeletas.";
    };

    const toggleAutoScan = () => {
      autoScanEnabled.value = !autoScanEnabled.value;
      if (autoScanEnabled.value && showCameraModal.value && cameraStream.value) {
        waitingSceneClear = false;
        stopAutoScanLoop();
        autoScanTimer = setTimeout(runAutoScanTick, 300);
      } else {
        stopAutoScanLoop();
        cameraLastStatus.value = "Modo manual: presiona 'Capturar ahora'.";
      }
    };

    const stopCameraStream = () => {
      stopAutoScanLoop();
      waitingSceneClear = false;
      lastCapturedSignature = "";
      cooldownUntil = 0;
      pendingCameraBallots.value = [];
      if (cameraStream.value) {
        cameraStream.value.getTracks().forEach((t) => t.stop());
        cameraStream.value = null;
      }
      cameraTorchOn.value = false;
      cameraTorchSupported.value = false;
    };

    const openOmrCamera = async () => {
      if (selectedOmrSections().length === 0) return;
      cameraError.value = "";
      pendingCameraBallots.value = [];
      cameraLastStatus.value = autoScanEnabled.value
        ? "Escaneo automático activo: apunta hasta 4 papeletas por escaneo."
        : "Apunta hasta 4 papeletas sobre la mesa y presiona Capturar.";
      showCameraModal.value = true;
      await nextTick();
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          cameraError.value = "Este navegador no permite acceso a la cámara.";
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
        cameraStream.value = stream;
        if (omrCameraVideo.value) {
          omrCameraVideo.value.srcObject = stream;
          await omrCameraVideo.value.play().catch(() => {});
        }
        const track = stream.getVideoTracks()[0];
        const caps = track?.getCapabilities ? track.getCapabilities() : {};
        cameraTorchSupported.value = Boolean(caps.torch);
        if (autoScanEnabled.value) {
          stopAutoScanLoop();
          autoScanTimer = setTimeout(runAutoScanTick, 450);
        }
      } catch (err) {
        console.error("Error abriendo cámara OMR:", err);
        cameraError.value = "No se pudo iniciar la cámara. Verifica los permisos.";
      }
    };

    const closeOmrCamera = () => {
      stopCameraStream();
      showCameraModal.value = false;
    };

    const toggleCameraTorch = async () => {
      const track = cameraStream.value?.getVideoTracks?.()[0];
      if (!track?.applyConstraints) return;
      try {
        const nextVal = !cameraTorchOn.value;
        await track.applyConstraints({ advanced: [{ torch: nextVal }] });
        cameraTorchOn.value = nextVal;
      } catch (e) {
        /* ignore */
      }
    };

    const captureCameraBallots = async () => {
      const video = omrCameraVideo.value;
      if (!video || !video.videoWidth || capturingFrame.value) return;
      capturingFrame.value = true;
      cameraLastStatus.value = "Analizando papeletas...";
      // Ceder un frame al navegador para pintar el estado antes de ejecutar OpenCV
      await new Promise((r) => setTimeout(r, 30));
      try {
        const maxW = 1400;
        const scale = video.videoWidth > maxW ? maxW / video.videoWidth : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);

        const layout = buildBallotLayout(selectedOmrSections());
        const found = await detectBallotsInCanvas(canvas, layout, "Cámara");
        if (found.length === 0) {
          cameraLastStatus.value =
            "No se detectaron papeletas. Asegúrate de que los marcos negros se vean completos.";
        } else {
          pendingCameraBallots.value = found.map((b) => ({
            ...b,
            sections: b.sections.map((s) => ({ ...s, overrideKey: "" })),
          }));
          cameraLastStatus.value = `✓ ${found.length} papeleta(s) detectada(s) • Presiona Confirmar para agregarlas`;
        }
      } catch (err) {
        console.error("Error analizando captura OMR:", err);
        cameraLastStatus.value = "Error al procesar la imagen de la cámara.";
      } finally {
        capturingFrame.value = false;
      }
    };

    onUnmounted(stopCameraStream);

    const submitOmrBatch = async () => {
      submittingBatch.value = true;
      try {
        const grouped = new Map();
        for (const b of detectedBallots.value) {
          for (const sec of b.sections) {
            if (!grouped.has(sec.electionId)) grouped.set(sec.electionId, []);
            grouped.get(sec.electionId).push({
              candidateId: sec.selectedCandidateId,
              isBlankVote: sec.isBlankVote,
              isNullVote: sec.isNullVote,
            });
          }
        }
        for (const [electionId, ballots] of grouped.entries()) {
          await axios.post(
            `/elections/${electionId}/omr-batch`,
            { ballots },
            tokenHeader()
          );
        }
        detectedBallots.value = [];
        await showAlert("Lote OMR importado correctamente al escrutinio.", "Éxito");
        await loadAll();
        if (selectedAdminElectionId.value) {
          await loadResults(selectedAdminElectionId.value);
        }
      } catch (err) {
        await showAlert(
          err.response?.data?.message || "Error importando lote OMR.",
          "Error"
        );
      } finally {
        submittingBatch.value = false;
      }
    };

    const revokeRole = async (roleId) => {
      try {
        await axios.delete(`/elections/governance-roles/${roleId}`, tokenHeader());
        await loadAll();
      } catch (err) {
        await showAlert(
          err.response?.data?.message || "No se pudo revocar el rol.",
          "Error"
        );
      }
    };

    const formatDateTime = (val) => {
      if (!val) return "";
      const d = new Date(val);
      return Number.isNaN(d.getTime()) ? "" : d.toLocaleString();
    };

    const toLocalDateTimeInput = (val) => {
      if (!val) return "";
      const d = new Date(val);
      if (Number.isNaN(d.getTime())) return "";
      const pad = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    const openScheduleModal = (el) => {
      scheduleElectionId.value = el.id;
      const localStr = toLocalDateTimeInput(el.closesAt);
      if (localStr) {
        const [d, t] = localStr.split("T");
        scheduleClosesDate.value = d || "";
        scheduleClosesTime.value = t || "";
      } else {
        scheduleClosesDate.value = "";
        scheduleClosesTime.value = "";
      }
      showScheduleModal.value = true;
    };

    const saveSchedule = async () => {
      try {
        const isoClosesAt = scheduleClosesDate.value
          ? new Date(
              `${scheduleClosesDate.value}T${scheduleClosesTime.value || "23:59"}:00`
            ).toISOString()
          : null;
        await axios.patch(
          `/elections/${scheduleElectionId.value}/schedule`,
          {
            closesAt: isoClosesAt,
          },
          tokenHeader()
        );
        showScheduleModal.value = false;
        await loadAll();
      } catch (err) {
        await showAlert(
          err.response?.data?.message || "No se pudo actualizar la fecha.",
          "Error"
        );
      }
    };

    const goBack = () => {
      if (selectedAdminElectionId.value) {
        closeElectionAdminView();
        return;
      }
      if (window.history.length > 1) router.back();
      else router.push("/admin/panel");
    };

    return {
      activeTab,
      loading,
      elections,
      openElections,
      catalog,
      governanceRoles,
      courses,
      gradeLevels,
      sedes,
      resultsByElection,
      selectedYear,
      availableYears,
      onYearChange,
      showCreateModal,
      editingElectionId,
      openCreateElectionModal,
      openEditElectionModal,
      newElection,
      showScheduleModal,
      scheduleClosesDate,
      scheduleClosesTime,
      openScheduleModal,
      saveSchedule,
      formatDateTime,
      usuario,
      esDirectivo,
      showCandidateModal,
      editingCandidateId,
      newCandidate,
      openEditCandidateModal,
      deleteCandidate,
      partyColorPresets,
      partySymbolPresets,
      onCandidatePhotoSelected,
      loadingStudents,
      studentSearchQuery,
      studentFilterSedeId,
      studentFilterGradeId,
      studentFilterCourseId,
      selectedCandidateUser,
      filteredPickerCourses,
      filteredStudents,
      selectCandidateStudent,
      clearSelectedCandidate,
      selectedOmrElectionIds,
      omrFilterStatus,
      omrFilterScope,
      omrSearchQuery,
      filteredOmrElections,
      selectAllFilteredOmr,
      processingOmr,
      omrProgressText,
      detectedBallots,
      reviewPendingCount,
      submittingBatch,
      showCameraModal,
      omrCameraVideo,
      cameraError,
      cameraLastStatus,
      capturingFrame,
      cameraTorchSupported,
      cameraTorchOn,
      autoScanEnabled,
      pendingCameraBallots,
      confirmPendingCameraBallots,
      discardPendingCameraBallots,
      electionSearchQuery,
      electionStatusFilter,
      downloadingPdfId,
      selectedAdminElectionId,
      selectedAdminElection,
      openElectionAdminView,
      closeElectionAdminView,
      electionsStats,
      filteredElections,
      resultPercent,
      downloadSingleBallotPdf,
      openOmrCamera,
      closeOmrCamera,
      toggleCameraTorch,
      toggleAutoScan,
      captureCameraBallots,
      statusLabel,
      createElection,
      openCandidateModal,
      submitCandidate,
      openElection,
      closeElection,
      reopenElection,
      loadResults,
      downloadBallotsPdf,
      onBatchFilesSelected,
      candidatesForElection,
      applyManualOverride,
      submitOmrBatch,
      revokeRole,
      goBack,
      addOutline,
      arrowBackOutline,
      printOutline,
      calendarOutline,
      layersOutline,
      ribbonOutline,
      schoolOutline,
      searchOutline,
      cloudUploadOutline,
      imageOutline,
      cameraOutline,
      flashlightOutline,
      createOutline,
      trashOutline,
      personAddOutline,
      playOutline,
      lockClosedOutline,
      barChartOutline,
      refreshOutline,
    };
  },
};
</script>

<style scoped>
.qz-elections-page,
.qz-elections-content {
  --background: var(--qz-color-purple-bg, #efeefc);
  background-color: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-elections-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding-bottom: 72px;
}

.qz-hero-header {
  background: linear-gradient(135deg, #6a5ae0 0%, #8275f0 100%);
  padding: max(20px, env(safe-area-inset-top)) 20px 26px;
  border-bottom-left-radius: 30px;
  border-bottom-right-radius: 30px;
  color: #ffffff;
  box-shadow: 0 10px 24px rgba(106, 90, 224, 0.2);
}

.qz-hero-inner {
  max-width: 820px;
  margin: 0 auto;
}

.qz-hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.qz-hero-top-left {
  display: flex;
  align-items: center;
  gap: 12px;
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
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.9px;
  padding: 5px 12px;
  border-radius: 9999px;
}

.qz-hero-actions {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.qz-create-hero-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #ffffff;
  color: #6a5ae0;
  border: none;
  border-radius: 12px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.qz-create-hero-btn--ghost {
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.35);
}

.qz-create-hero-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.qz-kpi-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.qz-kpi-pill {
  background: #ffffff;
  border-radius: 16px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.07);
  border: 1px solid rgba(106, 90, 224, 0.1);
}

.qz-kpi-num {
  font-size: 20px;
  font-weight: 800;
  color: #1e1b4b;
  line-height: 1.1;
}

.qz-kpi-lbl {
  font-size: 11.5px;
  font-weight: 600;
  color: #6b7280;
}

.qz-kpi-pill--open .qz-kpi-num {
  color: #16a34a;
}

.qz-kpi-pill--draft .qz-kpi-num {
  color: #d97706;
}

.qz-kpi-pill--closed .qz-kpi-num {
  color: #64748b;
}

.qz-filter-bar {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.qz-filter-search {
  flex: 1 1 240px;
}

.qz-status-filter-wrap {
  min-width: 175px;
}

.qz-cand-chip-avatar {
  width: 24px;
  height: 24px;
  border-radius: 9999px;
  color: #ffffff;
  font-size: 10px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.qz-result-row--bar {
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
}

.qz-result-row-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.qz-result-progress {
  width: 100%;
  height: 7px;
  border-radius: 9999px;
  background: rgba(106, 90, 224, 0.12);
  overflow: hidden;
}

.qz-election-summary-item {
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.14s ease;
}

.qz-election-summary-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(106, 90, 224, 0.12);
}

.qz-leader-tag {
  display: inline-block;
  margin-left: 6px;
  padding: 2px 8px;
  border-radius: 9999px;
  background: #dcfce7;
  color: #15803d;
  font-size: 10.5px;
  font-weight: 800;
}

.qz-result-progress-fill {
  height: 100%;
  border-radius: 9999px;
  background: linear-gradient(90deg, #6a5ae0, #8b7cf6);
  transition: width 0.25s ease;
}

@media (max-width: 600px) {
  .qz-kpi-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.qz-hero-title {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  color: #ffffff;
}

.qz-hero-subtitle {
  margin: 4px 0 0;
  font-size: 13.5px;
  color: rgba(255, 255, 255, 0.88);
}

.qz-elections-body {
  padding: 18px 16px 24px;
  max-width: 820px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-controls-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.qz-year-filter {
  display: flex;
  align-items: center;
}

.qz-year-select-wrap {
  min-width: 165px;
}

.qz-select-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: #f4f3fd;
  border: 1.5px solid rgba(106, 90, 224, 0.15);
  border-radius: 12px;
  height: 42px;
  width: 100%;
  padding: 0 10px 0 36px;
  transition: all 0.2s ease;
  box-sizing: border-box;
  overflow: hidden;
}

.qz-select-wrapper--sm {
  height: 36px;
  padding: 0 10px;
}

.qz-select-wrapper:hover,
.qz-select-wrapper:focus-within {
  border-color: #6a5ae0;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(106, 90, 224, 0.12);
}

.qz-field-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #6a5ae0;
  pointer-events: none;
  z-index: 2;
}

.qz-compact-select {
  width: 100%;
  height: 100%;
  min-height: 100%;
  display: flex;
  align-items: center;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 0;
  --padding-bottom: 0;
  font-size: 13.5px;
  font-weight: 600;
  color: #0c092a;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-compact-select::part(container) {
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
}

.qz-compact-select::part(text) {
  display: flex;
  align-items: center;
  font-weight: 600;
  color: #0c092a;
}

.qz-tabs-bar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.qz-tab-pill {
  border: none;
  border-radius: 9999px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 700;
  background: #ffffff;
  color: #5b5970;
  cursor: pointer;
}

.qz-tab-pill--active {
  background: #6a5ae0;
  color: #ffffff;
}

.qz-section-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-card {
  background: #ffffff;
  border-radius: 24px;
  padding: 18px;
  border: 1px solid rgba(230, 230, 230, 0.7);
  box-shadow: 0 4px 16px rgba(12, 9, 42, 0.04);
}

.qz-state-card {
  text-align: center;
  padding: 32px 18px;
}

.qz-badges-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.qz-status-badge,
.qz-mode-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 9999px;
}

.qz-status--open {
  background: #eafbf1;
  color: #16a34a;
}

.qz-status--closed {
  background: #feecec;
  color: #dc2626;
}

.qz-status--draft {
  background: #fff6e7;
  color: #d97706;
}

.qz-mode-badge {
  background: #efeefc;
  color: #6a5ae0;
}

.qz-card-title {
  margin: 0 0 4px;
  font-size: 17px;
  font-weight: 800;
  color: #0c092a;
}

.qz-card-sub {
  margin: 0 0 8px;
  font-size: 13.5px;
  color: #5b5970;
}

.qz-card-meta {
  margin: 0;
  font-size: 12px;
  color: #858494;
}

.qz-actions-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.qz-action-btn {
  border: none;
  border-radius: 12px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.qz-action-btn--primary {
  background: #6a5ae0;
  color: #ffffff;
}

.qz-action-btn--soft {
  background: #efeefc;
  color: #6a5ae0;
}

.qz-action-btn--danger {
  background: #feecec;
  color: #dc2626;
}

.qz-results-box {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px dashed #e1def9;
}

.qz-results-summary {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 12.5px;
  margin-bottom: 10px;
}

.qz-result-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f2f1fa;
  font-size: 13.5px;
}

.qz-checklist {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 12px 0;
}

.qz-check-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
}

.qz-hidden-file-input {
  display: none;
}

.qz-file-dropzone {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 6px;
  padding: 22px 16px;
  border-radius: 18px;
  border: 2px dashed #b9b1f3;
  background: #f7f6fe;
  cursor: pointer;
  transition: all 0.2s ease;
}

.qz-file-dropzone:hover {
  border-color: #6a5ae0;
  background: #efeefc;
}

.qz-file-dropzone--disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.qz-dropzone-icon {
  font-size: 30px;
  color: #6a5ae0;
}

.qz-dropzone-title {
  font-size: 14px;
  font-weight: 800;
  color: #0c092a;
}

.qz-dropzone-sub {
  font-size: 12px;
  color: #6f6e7d;
}

.qz-file-btn {
  width: fit-content;
}

.qz-datetime-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.qz-omr-filters {
  margin-top: 10px;
}

.qz-input--sm {
  height: 36px;
  padding-top: 6px;
  padding-bottom: 6px;
  font-size: 13px;
}

.qz-check-item--card {
  padding: 8px 12px;
  border-radius: 12px;
  background: #faf9ff;
  border: 1px solid #e7e5f8;
}

.qz-check-item-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.qz-camera-stage {
  position: relative;
  flex: 1 1 auto;
  min-height: 220px;
  max-height: 62vh;
  border-radius: 18px;
  overflow: hidden;
  background: #0c092a;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qz-camera-video {
  width: 100%;
  height: 100%;
  max-height: 62vh;
  object-fit: contain;
  display: block;
}

.qz-camera-confirm-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(22, 163, 74, 0.14);
  border: 1px solid rgba(22, 163, 74, 0.4);
  margin-top: 8px;
}

.qz-camera-confirm-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12.5px;
}

.qz-camera-confirm-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.qz-camera-error {
  position: absolute;
  inset: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #ffffff;
  font-weight: 700;
  background: rgba(220, 38, 38, 0.85);
  border-radius: 14px;
  padding: 12px;
}

.qz-camera-toast {
  position: absolute;
  bottom: 12px;
  left: 12px;
  right: 12px;
  background: rgba(12, 9, 42, 0.82);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 700;
  padding: 8px 12px;
  border-radius: 12px;
  text-align: center;
  backdrop-filter: blur(6px);
}

.qz-camera-footer {
  gap: 8px;
  flex-wrap: wrap;
}

@media (max-width: 520px) {
  .qz-datetime-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.qz-ballots-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
  margin-top: 14px;
}

.qz-ballot-preview-card {
  border: 1px solid #e1def9;
  border-radius: 16px;
  padding: 10px;
  background: #faf9ff;
}

.qz-ballot--review {
  border-color: #f59e0b;
  background: #fffbeb;
}

.qz-ballot-img {
  width: 100%;
  border-radius: 10px;
  display: block;
  margin-bottom: 8px;
}

.qz-ballot-sec-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 6px;
  font-size: 12px;
}

.qz-mini-select,
.qz-input {
  width: 100%;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid #d7d4f5;
  background: #ffffff;
  color: #0c092a;
  box-sizing: border-box;
}

.qz-modal-body {
  background: #ffffff;
  padding: 18px;
  display: flex;
  flex-direction: column;
  height: 100%;
  max-height: 90vh;
  box-sizing: border-box;
}

.qz-modal-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  flex-shrink: 0;
}

.qz-modal-scroll-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: 8px;
}

.qz-modal-top-bar h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
}

.qz-close-btn {
  border: none;
  background: #efeefc;
  color: #6a5ae0;
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  font-size: 20px;
  cursor: pointer;
}

.qz-modal-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qz-field-label {
  font-size: 12.5px;
  font-weight: 700;
  color: #5b5970;
}

.qz-modal-footer {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid #f0eefc;
  display: flex;
  justify-content: flex-end;
  flex-shrink: 0;
}

.qz-user-picker-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-picker-filters-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}

@media (max-width: 520px) {
  .qz-picker-filters-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.qz-search-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.qz-input--with-icon {
  padding-left: 36px;
}

.qz-user-results-list {
  max-height: 150px;
  overflow-y: auto;
  border: 1px solid #e7e5f8;
  border-radius: 12px;
  background: #faf9ff;
  display: flex;
  flex-direction: column;
}

.qz-user-result-item {
  border: none;
  background: transparent;
  text-align: left;
  padding: 8px 12px;
  border-bottom: 1px solid #efedfa;
  display: flex;
  flex-direction: column;
  gap: 2px;
  cursor: pointer;
  color: #0c092a;
}

.qz-user-result-item:hover {
  background: #efeefc;
}

.qz-selected-user-pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #eafbf1;
  border: 1px solid #b8efc9;
}

.qz-picker-hint {
  padding: 8px 10px;
}

.qz-photo-upload-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qz-cand-avatar-preview {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  border: 2.5px solid #6a5ae0;
  background: #f4f3fd;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.qz-cand-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.qz-cand-avatar-empty {
  font-size: 24px;
}

.qz-photo-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.qz-color-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-left: 6px;
  padding: 4px 6px;
}

.qz-color-swatch {
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  border: 2px solid transparent;
  cursor: pointer;
}

.qz-color-swatch--active {
  border-color: #0c092a;
  transform: scale(1.12);
}

.qz-color-picker {
  width: 34px;
  height: 30px;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
}

.qz-symbol-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.qz-symbol-chip {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1.5px solid #e1def9;
  background: #faf9ff;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qz-symbol-chip--active {
  border-color: #6a5ae0;
  background: #efeefc;
}

.qz-symbol-custom {
  width: 72px;
  text-align: center;
}

.qz-cand-chips-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
}

.qz-cand-chip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 12px;
  background: #faf9ff;
  border: 1px solid #e7e5f8;
  font-size: 13px;
}

.qz-cand-chip-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qz-cand-chip-img {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  object-fit: cover;
}

.qz-cand-chip-actions {
  display: flex;
  gap: 4px;
}

.qz-mini-icon-btn {
  border: none;
  background: #efeefc;
  border-radius: 8px;
  padding: 4px 8px;
  cursor: pointer;
  font-size: 13px;
}

.qz-mini-icon-btn--danger {
  background: #feecec;
}

@media (prefers-color-scheme: dark) {
  .qz-elections-page,
  .qz-elections-content {
    --background: #121124;
    background-color: #121124;
  }
  .qz-card,
  .qz-kpi-pill,
  .qz-modal-body,
  .qz-tab-pill {
    background: #1d1b38;
    border-color: rgba(255, 255, 255, 0.08);
    color: #f3f2ff;
  }
  .qz-tab-pill--active {
    background: #6a5ae0;
    color: #ffffff;
  }
  .qz-card-title,
  .qz-kpi-num,
  .qz-empty-title,
  .qz-modal-top-bar h2 {
    color: #ffffff;
  }
  .qz-kpi-pill--open .qz-kpi-num {
    color: #4ade80;
  }
  .qz-kpi-pill--draft .qz-kpi-num {
    color: #fbbf24;
  }
  .qz-kpi-pill--closed .qz-kpi-num {
    color: #94a3b8;
  }
  .qz-card-sub,
  .qz-card-meta,
  .qz-kpi-lbl,
  .qz-state-text,
  .qz-field-label {
    color: #b8b6d1;
  }
  .qz-input,
  .qz-mini-select {
    background: #141229;
    color: #ffffff;
    border-color: #36335e;
  }
  .qz-select-wrapper {
    background: #141229;
    border-color: #36335e;
  }
  .qz-compact-select,
  .qz-compact-select::part(text) {
    color: #ffffff;
  }
  .qz-mode-badge {
    background: rgba(106, 90, 224, 0.22);
    color: #c4b5fd;
  }
  .qz-status--open {
    background: rgba(34, 197, 94, 0.18);
    color: #4ade80;
  }
  .qz-status--draft {
    background: rgba(245, 158, 11, 0.18);
    color: #fbbf24;
  }
  .qz-status--closed {
    background: rgba(148, 163, 184, 0.18);
    color: #cbd5e1;
  }
  .qz-cand-chip,
  .qz-selected-user-pill,
  .qz-user-results-list {
    background: #141229;
    border-color: rgba(255, 255, 255, 0.1);
    color: #f3f2ff;
  }
  .qz-user-result-item {
    color: #f3f2ff;
    border-bottom-color: rgba(255, 255, 255, 0.08);
  }
  .qz-mini-icon-btn {
    background: rgba(255, 255, 255, 0.08);
    color: #e2e0ff;
  }
  .qz-mini-icon-btn--danger {
    background: rgba(239, 68, 68, 0.18);
    color: #fca5a5;
  }
  .qz-action-btn--soft {
    background: rgba(106, 90, 224, 0.2);
    color: #d6d0ff;
  }
  .qz-action-btn--danger {
    background: rgba(239, 68, 68, 0.18);
    color: #fca5a5;
  }
  .qz-close-btn {
    background: rgba(106, 90, 224, 0.22);
    color: #d6d0ff;
  }
  .qz-modal-footer {
    border-top-color: rgba(255, 255, 255, 0.08);
  }
  .qz-results-box {
    background: #141229;
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .qz-results-summary {
    color: #c4c2dc;
  }
  .qz-result-row {
    background: #1d1b38;
    color: #f3f2ff;
  }
  .qz-result-progress {
    background: rgba(255, 255, 255, 0.1);
  }
  .qz-file-dropzone {
    background: #141229;
    border-color: rgba(141, 128, 242, 0.45);
  }
  .qz-file-dropzone:hover {
    background: #1d1b38;
    border-color: #8d80f2;
  }
  .qz-dropzone-icon {
    color: #a99ff7;
  }
  .qz-dropzone-title {
    color: #f3f2ff;
  }
  .qz-dropzone-sub {
    color: #b4b2cc;
  }
}

:global(body.dark) .qz-elections-page,
:global(body.dark) .qz-elections-content,
:global(html.dark) .qz-elections-page,
:global(html.dark) .qz-elections-content,
:global(.dark) .qz-elections-page,
:global(.dark) .qz-elections-content {
  --background: #121124;
  background-color: #121124;
}

:global(body.dark) .qz-card,
:global(html.dark) .qz-card,
:global(.dark) .qz-card,
:global(body.dark) .qz-kpi-pill,
:global(html.dark) .qz-kpi-pill,
:global(.dark) .qz-kpi-pill,
:global(body.dark) .qz-modal-body,
:global(html.dark) .qz-modal-body,
:global(.dark) .qz-modal-body,
:global(body.dark) .qz-tab-pill,
:global(html.dark) .qz-tab-pill,
:global(.dark) .qz-tab-pill {
  background: #1d1b38;
  border-color: rgba(255, 255, 255, 0.08);
  color: #f3f2ff;
}

:global(body.dark) .qz-tab-pill--active,
:global(html.dark) .qz-tab-pill--active,
:global(.dark) .qz-tab-pill--active {
  background: #6a5ae0;
  color: #ffffff;
}

:global(body.dark) .qz-card-title,
:global(html.dark) .qz-card-title,
:global(.dark) .qz-card-title,
:global(body.dark) .qz-kpi-num,
:global(html.dark) .qz-kpi-num,
:global(.dark) .qz-kpi-num,
:global(body.dark) .qz-empty-title,
:global(html.dark) .qz-empty-title,
:global(.dark) .qz-empty-title,
:global(body.dark) .qz-modal-top-bar h2,
:global(html.dark) .qz-modal-top-bar h2,
:global(.dark) .qz-modal-top-bar h2 {
  color: #ffffff;
}

:global(body.dark) .qz-kpi-pill--open .qz-kpi-num,
:global(html.dark) .qz-kpi-pill--open .qz-kpi-num,
:global(.dark) .qz-kpi-pill--open .qz-kpi-num {
  color: #4ade80;
}

:global(body.dark) .qz-kpi-pill--draft .qz-kpi-num,
:global(html.dark) .qz-kpi-pill--draft .qz-kpi-num,
:global(.dark) .qz-kpi-pill--draft .qz-kpi-num {
  color: #fbbf24;
}

:global(body.dark) .qz-kpi-pill--closed .qz-kpi-num,
:global(html.dark) .qz-kpi-pill--closed .qz-kpi-num,
:global(.dark) .qz-kpi-pill--closed .qz-kpi-num {
  color: #94a3b8;
}

:global(body.dark) .qz-card-sub,
:global(html.dark) .qz-card-sub,
:global(.dark) .qz-card-sub,
:global(body.dark) .qz-card-meta,
:global(html.dark) .qz-card-meta,
:global(.dark) .qz-card-meta,
:global(body.dark) .qz-kpi-lbl,
:global(html.dark) .qz-kpi-lbl,
:global(.dark) .qz-kpi-lbl,
:global(body.dark) .qz-state-text,
:global(html.dark) .qz-state-text,
:global(.dark) .qz-state-text,
:global(body.dark) .qz-field-label,
:global(html.dark) .qz-field-label,
:global(.dark) .qz-field-label {
  color: #b8b6d1;
}

:global(body.dark) .qz-input,
:global(html.dark) .qz-input,
:global(.dark) .qz-input,
:global(body.dark) .qz-mini-select,
:global(html.dark) .qz-mini-select,
:global(.dark) .qz-mini-select,
:global(body.dark) .qz-select-wrapper,
:global(html.dark) .qz-select-wrapper,
:global(.dark) .qz-select-wrapper {
  background: #141229;
  color: #ffffff;
  border-color: #36335e;
}

:global(body.dark) .qz-compact-select,
:global(html.dark) .qz-compact-select,
:global(.dark) .qz-compact-select,
:global(body.dark) .qz-compact-select::part(text),
:global(html.dark) .qz-compact-select::part(text),
:global(.dark) .qz-compact-select::part(text) {
  color: #ffffff;
}

:global(body.dark) .qz-mode-badge,
:global(html.dark) .qz-mode-badge,
:global(.dark) .qz-mode-badge {
  background: rgba(106, 90, 224, 0.22);
  color: #c4b5fd;
}

:global(body.dark) .qz-status--open,
:global(html.dark) .qz-status--open,
:global(.dark) .qz-status--open {
  background: rgba(34, 197, 94, 0.18);
  color: #4ade80;
}

:global(body.dark) .qz-status--draft,
:global(html.dark) .qz-status--draft,
:global(.dark) .qz-status--draft {
  background: rgba(245, 158, 11, 0.18);
  color: #fbbf24;
}

:global(body.dark) .qz-status--closed,
:global(html.dark) .qz-status--closed,
:global(.dark) .qz-status--closed {
  background: rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
}

:global(body.dark) .qz-cand-chip,
:global(html.dark) .qz-cand-chip,
:global(.dark) .qz-cand-chip,
:global(body.dark) .qz-selected-user-pill,
:global(html.dark) .qz-selected-user-pill,
:global(.dark) .qz-selected-user-pill,
:global(body.dark) .qz-user-results-list,
:global(html.dark) .qz-user-results-list,
:global(.dark) .qz-user-results-list {
  background: #141229;
  border-color: rgba(255, 255, 255, 0.1);
  color: #f3f2ff;
}

:global(body.dark) .qz-user-result-item,
:global(html.dark) .qz-user-result-item,
:global(.dark) .qz-user-result-item {
  color: #f3f2ff;
  border-bottom-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-mini-icon-btn,
:global(html.dark) .qz-mini-icon-btn,
:global(.dark) .qz-mini-icon-btn {
  background: rgba(255, 255, 255, 0.08);
  color: #e2e0ff;
}

:global(body.dark) .qz-mini-icon-btn--danger,
:global(html.dark) .qz-mini-icon-btn--danger,
:global(.dark) .qz-mini-icon-btn--danger {
  background: rgba(239, 68, 68, 0.18);
  color: #fca5a5;
}

:global(body.dark) .qz-action-btn--soft,
:global(html.dark) .qz-action-btn--soft,
:global(.dark) .qz-action-btn--soft {
  background: rgba(106, 90, 224, 0.2);
  color: #d6d0ff;
}

:global(body.dark) .qz-action-btn--danger,
:global(html.dark) .qz-action-btn--danger,
:global(.dark) .qz-action-btn--danger {
  background: rgba(239, 68, 68, 0.18);
  color: #fca5a5;
}

:global(body.dark) .qz-close-btn,
:global(html.dark) .qz-close-btn,
:global(.dark) .qz-close-btn {
  background: rgba(106, 90, 224, 0.22);
  color: #d6d0ff;
}

:global(body.dark) .qz-modal-footer,
:global(html.dark) .qz-modal-footer,
:global(.dark) .qz-modal-footer {
  border-top-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-results-box,
:global(html.dark) .qz-results-box,
:global(.dark) .qz-results-box {
  background: #141229;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-results-summary,
:global(html.dark) .qz-results-summary,
:global(.dark) .qz-results-summary {
  color: #c4c2dc;
}

:global(body.dark) .qz-result-row,
:global(html.dark) .qz-result-row,
:global(.dark) .qz-result-row {
  background: #1d1b38;
  color: #f3f2ff;
}

:global(body.dark) .qz-result-progress,
:global(html.dark) .qz-result-progress,
:global(.dark) .qz-result-progress {
  background: rgba(255, 255, 255, 0.1);
}

:global(body.dark) .qz-file-dropzone,
:global(html.dark) .qz-file-dropzone,
:global(.dark) .qz-file-dropzone {
  background: #141229;
  border-color: rgba(141, 128, 242, 0.45);
}

:global(body.dark) .qz-file-dropzone:hover,
:global(html.dark) .qz-file-dropzone:hover,
:global(.dark) .qz-file-dropzone:hover {
  background: #1d1b38;
  border-color: #8d80f2;
}

:global(body.dark) .qz-dropzone-icon,
:global(html.dark) .qz-dropzone-icon,
:global(.dark) .qz-dropzone-icon {
  color: #a99ff7;
}

:global(body.dark) .qz-dropzone-title,
:global(html.dark) .qz-dropzone-title,
:global(.dark) .qz-dropzone-title {
  color: #f3f2ff;
}

:global(body.dark) .qz-dropzone-sub,
:global(html.dark) .qz-dropzone-sub,
:global(.dark) .qz-dropzone-sub {
  color: #b4b2cc;
}
</style>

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
                <span class="qz-hero-tag">GOBIERNO ESCOLAR</span>
              </div>
              <button
                type="button"
                class="qz-create-hero-btn"
                @click="showCreateModal = true"
              >
                <ion-icon :icon="addOutline"></ion-icon>
                <span>Nueva Elección</span>
              </button>
            </div>
            <h1 class="qz-hero-title">Elecciones y Cargos</h1>
            <p class="qz-hero-subtitle">
              Votación virtual, escrutinio OMR multi-papeleta y roles estudiantiles
            </p>
          </div>
        </header>

        <!-- TABS PRINCIPALES Y CLASIFICACIÓN POR AÑO -->
        <main class="qz-elections-body">
          <div class="qz-controls-row">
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
                :class="{ 'qz-tab-pill--active': activeTab === 'omr' }"
                @click="activeTab = 'omr'"
              >
                Escrutinio OMR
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

            <div v-else-if="elections.length === 0" class="qz-card qz-state-card">
              <h3 class="qz-empty-title">Sin elecciones registradas</h3>
              <p class="qz-state-text">
                Crea una elección de Gobierno Escolar, Consejo Estudiantil o interna de curso.
              </p>
            </div>

            <div
              v-for="el in elections"
              :key="el.id"
              class="qz-card qz-election-card"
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
                    Año {{ el.year }} • {{ el.candidates?.length || 0 }} candidatos
                    <span v-if="el.sede"> • Sede {{ el.sede.name }}</span>
                    <span v-if="el.educationGradeLevel"> • Grado {{ el.educationGradeLevel.name }}</span>
                    <span v-if="el.course"> • Curso {{ el.course.name }}</span>
                    <span v-if="el.closesAt"> • Cierra: {{ formatDateTime(el.closesAt) }}</span>
                  </p>
                </div>
              </div>

              <!-- Lista de candidaturas (editable antes de cerrar) -->
              <div
                v-if="(el.candidates || []).filter((c) => !c.isBlankVote).length > 0"
                class="qz-cand-chips-list"
              >
                <div
                  v-for="cand in el.candidates.filter((c) => !c.isBlankVote)"
                  :key="cand.id"
                  class="qz-cand-chip"
                  :style="cand.partyColor ? { borderLeftColor: cand.partyColor, borderLeftWidth: '4px' } : {}"
                >
                  <div class="qz-cand-chip-info">
                    <img v-if="cand.photoUrl" :src="cand.photoUrl" alt="" class="qz-cand-chip-img" />
                    <span>
                      <strong>#{{ cand.ballotNumber }}</strong>
                      <span v-if="cand.partySymbol"> {{ cand.partySymbol }}</span>
                      {{ cand.displayName }}
                    </span>
                  </div>
                  <div v-if="el.status !== 'CLOSED'" class="qz-cand-chip-actions">
                    <button
                      type="button"
                      class="qz-mini-icon-btn"
                      @click="openEditCandidateModal(el, cand)"
                      title="Editar candidatura"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      class="qz-mini-icon-btn qz-mini-icon-btn--danger"
                      @click="deleteCandidate(el.id, cand.id)"
                      title="Eliminar candidatura"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>

              <!-- Acciones -->
              <div class="qz-actions-row">
                <button
                  v-if="el.status !== 'CLOSED'"
                  type="button"
                  class="qz-action-btn qz-action-btn--soft"
                  @click="openCandidateModal(el)"
                >
                  + Candidato
                </button>
                <button
                  v-if="el.status === 'DRAFT'"
                  type="button"
                  class="qz-action-btn qz-action-btn--primary"
                  @click="openElection(el.id)"
                >
                  Abrir votación
                </button>
                <button
                  v-if="el.status !== 'CLOSED' && el.createdBy?.id === usuario?.id"
                  type="button"
                  class="qz-action-btn qz-action-btn--soft"
                  @click="openScheduleModal(el)"
                >
                  Fecha de cierre
                </button>
                <button
                  v-if="el.status === 'OPEN' && el.createdBy?.id === usuario?.id"
                  type="button"
                  class="qz-action-btn qz-action-btn--danger"
                  @click="closeElection(el.id)"
                >
                  Cerrar y asignar rol
                </button>
                <button
                  type="button"
                  class="qz-action-btn qz-action-btn--soft"
                  @click="loadResults(el.id)"
                >
                  Ver escrutinio
                </button>
              </div>

              <!-- Resultados inline -->
              <div v-if="resultsByElection[el.id]" class="qz-results-box">
                <div class="qz-results-summary">
                  <span>Total: <strong>{{ resultsByElection[el.id].totalBallots }}</strong></span>
                  <span>Virtual: <strong>{{ resultsByElection[el.id].virtualVotes }}</strong></span>
                  <span>OMR: <strong>{{ resultsByElection[el.id].omrVotes }}</strong></span>
                  <span>Blanco: <strong>{{ resultsByElection[el.id].blankVotes }}</strong></span>
                  <span>Nulos: <strong>{{ resultsByElection[el.id].nullVotes }}</strong></span>
                </div>
                <div
                  v-for="cand in resultsByElection[el.id].candidates"
                  :key="cand.candidateId"
                  class="qz-result-row"
                >
                  <span>#{{ cand.ballotNumber }} {{ cand.displayName }}</span>
                  <strong>{{ cand.votes }} votos</strong>
                </div>
              </div>
            </div>
          </section>

          <!-- TAB 2: ESCRUTINIO OMR MULTI-CARGO / LOTE -->
          <section v-if="activeTab === 'omr'" class="qz-section-stack">
            <div class="qz-card">
              <h3 class="qz-card-title">1. Tarjetón Multi-cargo</h3>
              <p class="qz-card-sub">
                Filtra y selecciona una o varias elecciones para imprimir tarjetones compactos (4 por hoja A4) o procesar fotos/PDFs en lote.
              </p>

              <div class="qz-picker-filters-grid qz-omr-filters">
                <div class="qz-select-wrapper qz-select-wrapper--sm">
                  <ion-select
                    v-model="omrFilterStatus"
                    interface="popover"
                    :interface-options="{ cssClass: 'qz-popover-filter' }"
                    class="qz-compact-select"
                  >
                    <ion-select-option value="OPEN">Solo abiertas</ion-select-option>
                    <ion-select-option value="DRAFT">Solo borrador</ion-select-option>
                    <ion-select-option value="ALL">Todas (abiertas y borrador)</ion-select-option>
                  </ion-select>
                </div>
                <div class="qz-select-wrapper qz-select-wrapper--sm">
                  <ion-select
                    v-model="omrFilterScope"
                    interface="popover"
                    :interface-options="{ cssClass: 'qz-popover-filter' }"
                    class="qz-compact-select"
                  >
                    <ion-select-option value="ALL">Todos los alcances</ion-select-option>
                    <ion-select-option value="INSTITUTE">Colegio</ion-select-option>
                    <ion-select-option value="SEDE">Sede</ion-select-option>
                    <ion-select-option value="GRADE_LEVEL">Grado</ion-select-option>
                    <ion-select-option value="COURSE">Curso</ion-select-option>
                    <ion-select-option value="COUNCIL">Consejo</ion-select-option>
                  </ion-select>
                </div>
                <div class="qz-search-input-wrap">
                  <ion-icon :icon="searchOutline" class="qz-field-icon"></ion-icon>
                  <input
                    v-model="omrSearchQuery"
                    class="qz-input qz-input--with-icon qz-input--sm"
                    placeholder="Buscar elección..."
                  />
                </div>
              </div>

              <div class="qz-checklist">
                <label
                  v-for="el in filteredOmrElections"
                  :key="el.id"
                  class="qz-check-item qz-check-item--card"
                >
                  <input
                    type="checkbox"
                    :value="el.id"
                    v-model="selectedOmrElectionIds"
                  />
                  <div class="qz-check-item-text">
                    <strong>{{ el.title }}</strong>
                    <span class="qz-card-meta">
                      {{ statusLabel(el.status) }} • {{ el.candidates?.length || 0 }} opc.
                      <span v-if="el.course"> • {{ el.course.name }}</span>
                      <span v-if="el.educationGradeLevel"> • {{ el.educationGradeLevel.name }}</span>
                      <span v-if="el.sede"> • {{ el.sede.name }}</span>
                    </span>
                  </div>
                </label>
                <p v-if="filteredOmrElections.length === 0" class="qz-card-meta">
                  No hay elecciones que coincidan con los filtros actuales.
                </p>
              </div>

              <div class="qz-actions-row">
                <button
                  v-if="filteredOmrElections.length > 0"
                  type="button"
                  class="qz-action-btn qz-action-btn--soft"
                  @click="selectAllFilteredOmr"
                >
                  Seleccionar visibles
                </button>
                <button
                  v-if="selectedOmrElectionIds.length > 0"
                  type="button"
                  class="qz-action-btn qz-action-btn--soft"
                  @click="selectedOmrElectionIds = []"
                >
                  Limpiar ({{ selectedOmrElectionIds.length }})
                </button>
                <button
                  type="button"
                  class="qz-action-btn qz-action-btn--primary"
                  :disabled="selectedOmrElectionIds.length === 0"
                  @click="downloadBallotsPdf"
                >
                  <ion-icon :icon="printOutline"></ion-icon>
                  <span>Descargar Tarjetones PDF (4x A4)</span>
                </button>
              </div>
            </div>

            <div class="qz-card">
              <h3 class="qz-card-title">2. Escrutinio con Cámara o Lote PDF</h3>
              <p class="qz-card-sub">
                Usa la cámara del celular para capturar varias papeletas a la vez sobre la mesa, o sube fotos / PDF multipágina de escáner ADF.
              </p>

              <div class="qz-actions-row">
                <button
                  type="button"
                  class="qz-action-btn qz-action-btn--primary"
                  :disabled="selectedOmrElectionIds.length === 0 || processingOmr"
                  @click="openOmrCamera"
                >
                  <ion-icon :icon="cameraOutline"></ion-icon>
                  <span>Escanear con cámara</span>
                </button>
              </div>

              <label
                class="qz-file-dropzone"
                :class="{ 'qz-file-dropzone--disabled': selectedOmrElectionIds.length === 0 || processingOmr }"
              >
                <input
                  type="file"
                  multiple
                  accept="image/*,application/pdf"
                  @change="onBatchFilesSelected"
                  class="qz-hidden-file-input"
                  :disabled="selectedOmrElectionIds.length === 0 || processingOmr"
                />
                <ion-icon :icon="cloudUploadOutline" class="qz-dropzone-icon"></ion-icon>
                <span class="qz-dropzone-title">
                  {{ processingOmr ? "Procesando lote..." : "Seleccionar fotos o PDF multipágina" }}
                </span>
                <span class="qz-dropzone-sub">
                  {{
                    selectedOmrElectionIds.length === 0
                      ? "Primero marca al menos una elección arriba"
                      : "Admite varias fotos con múltiples papeletas o un PDF de escáner"
                  }}
                </span>
              </label>

              <p v-if="processingOmr" class="qz-state-text">
                {{ omrProgressText }}
              </p>
            </div>

            <!-- Cola de resultados y revisión -->
            <div v-if="detectedBallots.length > 0" class="qz-card">
              <div class="qz-election-head">
                <div>
                  <h3 class="qz-card-title">
                    Papeletas detectadas: {{ detectedBallots.length }}
                  </h3>
                  <p class="qz-card-sub">
                    Por revisar (dudosas/nulas): {{ reviewPendingCount }}
                  </p>
                </div>
                <button
                  type="button"
                  class="qz-action-btn qz-action-btn--primary"
                  :disabled="submittingBatch"
                  @click="submitOmrBatch"
                >
                  {{ submittingBatch ? "Enviando..." : "Confirmar lote al escrutinio" }}
                </button>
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
            <h2>Nueva Elección</h2>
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
              Crear Elección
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
  onIonViewWillEnter,
} from "@ionic/vue";
import { ref, reactive, computed, watch, onUnmounted, nextTick } from "vue";
import { useRouter } from "vue-router";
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
} from "ionicons/icons";
import axios from "axios";
import { tokenHeader, usuarioGet, currentServerYear } from "../globalService";
import {
  buildBallotLayout,
  generateCompactBallotsPDF,
} from "../components/functions/omr/electionBallotPdfGenerator.js";
import {
  detectBallotsInCanvas,
  processOmrBatchFiles,
} from "../components/functions/omr/omrBatchProcessor.js";
import QzDatePicker from "../components/common/QzDatePicker.vue";
import QzTimePicker from "../components/common/QzTimePicker.vue";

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
    const activeTab = ref("elections");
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
      ["admin", "director", "coordinator"].includes(usuario.value?.rol)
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

    const createElection = async () => {
      if (newElection.scope === "SEDE" && !newElection.sedeId) {
        alert("Selecciona la sede correspondiente.");
        return;
      }
      if (newElection.scope === "GRADE_LEVEL" && !newElection.educationGradeLevelId) {
        alert("Selecciona el grado correspondiente.");
        return;
      }
      if (
        (newElection.scope === "COURSE" || newElection.scope === "CUSTOM_COURSE") &&
        !newElection.courseId
      ) {
        alert("Selecciona el curso correspondiente.");
        return;
      }
      try {
        await axios.post(
          "/elections",
          {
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
              : undefined,
            instituteId: usuario.value?.institute?.id,
          },
          tokenHeader()
        );
        showCreateModal.value = false;
        newElection.title = "";
        newElection.description = "";
        newElection.closesDate = "";
        newElection.closesTime = "";
        newElection.sedeId = null;
        newElection.educationGradeLevelId = null;
        newElection.courseId = null;
        await loadAll();
      } catch (err) {
        alert(err.response?.data?.message || "No se pudo crear la elección.");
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
        alert(err.response?.data?.message || "No se pudo eliminar la candidatura.");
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
        alert(err.response?.data?.message || "Error al guardar candidatura.");
      }
    };

    const openElection = async (id) => {
      try {
        await axios.patch(`/elections/${id}/open`, {}, tokenHeader());
        await loadAll();
      } catch (err) {
        alert(err.response?.data?.message || "No se pudo abrir la elección.");
      }
    };

    const closeElection = async (id) => {
      try {
        await axios.patch(`/elections/${id}/close`, {}, tokenHeader());
        await loadResults(id);
        await loadAll();
      } catch (err) {
        alert(err.response?.data?.message || "No se pudo cerrar la elección.");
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

    const selectedOmrSections = () =>
      elections.value
        .filter((e) => selectedOmrElectionIds.value.includes(e.id))
        .map((e) => ({
          electionId: e.id,
          title: e.title,
          allowBlankVote: e.allowBlankVote,
          candidates: e.candidates || [],
        }));

    const downloadBallotsPdf = async () => {
      const sections = selectedOmrSections();
      if (sections.length === 0) return;
      await generateCompactBallotsPDF(sections, {
        institutionName: usuario.value?.institute?.name || "GOBIERNO ESCOLAR",
        year: currentYear.value,
        fileName: `tarjetones-${currentYear.value}`,
      });
    };

    const onBatchFilesSelected = async (event) => {
      const files = event.target?.files;
      if (!files || files.length === 0) return;
      processingOmr.value = true;
      omrProgressText.value = "Procesando imágenes/PDF con OpenCV...";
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
        alert("No se pudo procesar el lote OMR.");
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
      const video = omrCameraVideo.value;
      if (video && video.videoWidth && !capturingFrame.value && Date.now() >= cooldownUntil) {
        try {
          const maxW = 800;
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
              "Escaneo automático activo: apunta a una o varias papeletas.";
          } else {
            const sig = buildFrameSignature(found);
            if (waitingSceneClear && sig === lastCapturedSignature) {
              cameraLastStatus.value =
                `✓ Capturadas (Total: ${detectedBallots.value.length}) • Retira o cambia las papeletas`;
            } else {
              waitingSceneClear = false;
              if (sig === lastStableSignature) {
                stableStreak++;
              } else {
                lastStableSignature = sig;
                stableStreak = 1;
              }

              if (stableStreak >= 2) {
                const mapped = found.map((b) => ({
                  ...b,
                  sections: b.sections.map((s) => ({ ...s, overrideKey: "" })),
                }));
                detectedBallots.value = [...detectedBallots.value, ...mapped];
                lastCapturedSignature = sig;
                waitingSceneClear = true;
                cooldownUntil = Date.now() + 2000;
                stableStreak = 0;
                cameraLastStatus.value = `✓ ${found.length} papeleta(s) capturada(s) • Total: ${detectedBallots.value.length}`;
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
      if (cameraStream.value) {
        cameraStream.value.getTracks().forEach((t) => t.stop());
        cameraStream.value = null;
      }
      cameraTorchOn.value = false;
      cameraTorchSupported.value = false;
    };

    const openOmrCamera = async () => {
      if (selectedOmrElectionIds.value.length === 0) return;
      cameraError.value = "";
      cameraLastStatus.value = autoScanEnabled.value
        ? "Escaneo automático activo: apunta a una o varias papeletas."
        : "Apunta a 1 o varias papeletas sobre la mesa y presiona Capturar.";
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
        const maxW = 960;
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
          const mapped = found.map((b) => ({
            ...b,
            sections: b.sections.map((s) => ({ ...s, overrideKey: "" })),
          }));
          detectedBallots.value = [...detectedBallots.value, ...mapped];
          cameraLastStatus.value = `✓ ${found.length} papeleta(s) detectada(s) • Total acumuladas: ${detectedBallots.value.length}`;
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
        alert("Lote OMR importado correctamente al escrutinio.");
        await loadAll();
      } catch (err) {
        alert(err.response?.data?.message || "Error importando lote OMR.");
      } finally {
        submittingBatch.value = false;
      }
    };

    const revokeRole = async (roleId) => {
      try {
        await axios.delete(`/elections/governance-roles/${roleId}`, tokenHeader());
        await loadAll();
      } catch (err) {
        alert(err.response?.data?.message || "No se pudo revocar el rol.");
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
        alert(err.response?.data?.message || "No se pudo actualizar la fecha.");
      }
    };

    const goBack = () => {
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
  min-height: 260px;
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
  max-height: 60vh;
  object-fit: cover;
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
  .qz-card-title {
    color: #ffffff;
  }
  .qz-card-sub,
  .qz-card-meta {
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
:global(.dark) .qz-card {
  background: #1d1b38;
  border-color: rgba(255, 255, 255, 0.08);
  color: #f3f2ff;
}

:global(body.dark) .qz-card-title,
:global(html.dark) .qz-card-title,
:global(.dark) .qz-card-title {
  color: #ffffff;
}

:global(body.dark) .qz-select-wrapper,
:global(html.dark) .qz-select-wrapper,
:global(.dark) .qz-select-wrapper {
  background: #141229;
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
</style>

<template>
  <ion-page class="ion-page qz-observador-page">
    <ion-content :fullscreen="true" class="qz-observador-content">
      <div class="qz-observador-wrapper">
        <!-- CABECERA HERO QUEEZY -->
        <header class="qz-hero-header">
          <div class="qz-hero-inner">
            <div class="qz-hero-top">
              <button
                type="button"
                class="qz-back-btn"
                title="Volver al panel"
                aria-label="Volver"
                @click="goBack"
              >
                <ion-icon :icon="arrowBackOutline"></ion-icon>
              </button>
              <span class="qz-hero-tag">OBSERVADOR</span>
            </div>
            <h1 class="qz-hero-title">Observador del alumno</h1>
            <p class="qz-hero-subtitle">
              Registro de convivencia, seguimiento pedagógico y descargos del
              estudiante
            </p>
          </div>
        </header>

        <main class="qz-observador-body">
          <!-- PESTAÑAS SOLO PARA DOCENTE / COORDINACIÓN -->
          <div v-if="isStaff" class="qz-tabs-container">
            <button
              type="button"
              class="qz-tab-btn"
              :class="{ 'is-active': activeTab === 'registrar' }"
              @click="irARegistrar"
            >
              <ion-icon :icon="createOutline"></ion-icon>
              <span>Nueva observación</span>
            </button>
            <button
              type="button"
              class="qz-tab-btn"
              :class="{ 'is-active': activeTab === 'consultar' }"
              @click="activeTab = 'consultar'"
            >
              <ion-icon :icon="documentTextOutline"></ion-icon>
              <span>Consultar</span>
            </button>
          </div>

          <!-- =========================================================
               REGISTRAR (DOCENTE / COORDINACIÓN)
               ========================================================= -->
          <template v-if="isStaff && activeTab === 'registrar'">
            <section class="qz-card qz-filters-card">
              <div class="qz-filters-grid">
                <div class="qz-field-group">
                  <label class="qz-field-label">Curso</label>
                  <div class="qz-select-wrapper">
                    <ion-icon :icon="schoolOutline" class="qz-field-icon"></ion-icon>
                    <ion-select
                      v-model="selectedCourseId"
                      interface="popover"
                      :interface-options="{ cssClass: 'qz-popover-filter' }"
                      placeholder="Selecciona un curso"
                      class="qz-compact-select"
                      @ionChange="onCourseChange"
                    >
                      <ion-select-option
                        v-for="c in courses"
                        :key="c.id"
                        :value="c.id"
                      >
                        Curso {{ c.name }}
                      </ion-select-option>
                    </ion-select>
                  </div>
                </div>

                <div class="qz-field-group">
                  <label class="qz-field-label">Estudiante</label>
                  <div class="qz-select-wrapper">
                    <ion-icon :icon="personOutline" class="qz-field-icon"></ion-icon>
                    <ion-select
                      v-model="selectedStudentId"
                      interface="popover"
                      :interface-options="{ cssClass: 'qz-popover-filter' }"
                      placeholder="Selecciona un estudiante"
                      class="qz-compact-select"
                    >
                      <ion-select-option
                        v-for="s in students"
                        :key="s.id"
                        :value="s.id"
                      >
                        {{ formatPersonName(s, { separator: ", " }) }}
                      </ion-select-option>
                    </ion-select>
                  </div>
                </div>
              </div>
            </section>

            <section class="qz-card qz-form-card">
              <div class="qz-form-head">
                <h2 class="qz-section-title">Nueva observación</h2>
                <button
                  type="button"
                  class="qz-btn qz-btn--sm qz-btn--outline"
                  @click="resetForm"
                >
                  <ion-icon :icon="refreshOutline"></ion-icon>
                  Limpiar
                </button>
              </div>

              <div class="qz-form-grid">
                <div class="qz-field-group">
                  <label class="qz-field-label">Tipo de observación</label>
                  <div class="qz-select-wrapper">
                    <ion-icon :icon="layersOutline" class="qz-field-icon"></ion-icon>
                    <ion-select
                      v-model="form.tipo"
                      interface="popover"
                      :interface-options="{ cssClass: 'qz-popover-filter' }"
                      class="qz-compact-select"
                    >
                      <ion-select-option value="Convivencia">
                        Convivencia
                      </ion-select-option>
                      <ion-select-option value="Positiva">
                        Positiva
                      </ion-select-option>
                    </ion-select>
                  </div>
                </div>

                <QzDatePicker
                  v-model="form.fecha"
                  label="Fecha *"
                  placeholder="Seleccionar fecha"
                  :clearable="false"
                />

                <div class="qz-field-group qz-field-full">
                  <label class="qz-field-label">Observación *</label>
                  <textarea
                    v-model="form.texto"
                    class="qz-textarea"
                    rows="3"
                    placeholder="Describe la situación observada"
                  ></textarea>
                </div>

                <div class="qz-field-group qz-field-full">
                  <label class="qz-field-label">Acciones Pedagógicas</label>
                  <textarea
                    v-model="form.accionesPedagogicas"
                    class="qz-textarea"
                    rows="2"
                    placeholder="Acciones realizadas hasta el momento"
                  ></textarea>
                </div>

                <div class="qz-field-group qz-field-full">
                  <label class="qz-field-label">Seguimiento</label>
                  <textarea
                    v-model="form.seguimiento"
                    class="qz-textarea"
                    rows="2"
                    placeholder="Acompañamiento posterior a la observación"
                  ></textarea>
                </div>
              </div>

              <p class="qz-form-hint">
                Las observaciones de convivencia permiten descargos, compromisos
                y resultado después, en el detalle del caso. Las observaciones
                positivas se cierran al registrarlas y no requieren descargo ni
                resultado.
              </p>

              <button
                type="button"
                class="qz-btn qz-btn--md qz-btn--primary qz-btn--block"
                :disabled="saving || !selectedStudentId || !form.texto.trim()"
                @click="saveObservation"
              >
                <ion-icon :icon="saveOutline"></ion-icon>
                {{ saving ? "Guardando..." : "Guardar observación" }}
              </button>
            </section>
          </template>

          <!-- =========================================================
               CONSULTAR (DOCENTE / COORDINACIÓN)
               ========================================================= -->
          <template v-else-if="isStaff && activeTab === 'consultar'">
            <section class="qz-card qz-filters-card">
              <div class="qz-filters-grid">
                <div class="qz-field-group">
                  <label class="qz-field-label">Curso</label>
                  <div class="qz-select-wrapper">
                    <ion-icon :icon="schoolOutline" class="qz-field-icon"></ion-icon>
                    <ion-select
                      v-model="queryCourseId"
                      interface="popover"
                      :interface-options="{ cssClass: 'qz-popover-filter' }"
                      class="qz-compact-select"
                      @ionChange="onQueryCourseChange"
                    >
                      <ion-select-option :value="null">Todos los cursos</ion-select-option>
                      <ion-select-option
                        v-for="c in courses"
                        :key="c.id"
                        :value="c.id"
                      >
                        Curso {{ c.name }}
                      </ion-select-option>
                    </ion-select>
                  </div>
                </div>

                <div class="qz-field-group">
                  <label class="qz-field-label">Estado</label>
                  <div class="qz-select-wrapper">
                    <ion-icon :icon="layersOutline" class="qz-field-icon"></ion-icon>
                    <ion-select
                      v-model="queryEstado"
                      interface="popover"
                      :interface-options="{ cssClass: 'qz-popover-filter' }"
                      class="qz-compact-select"
                      @ionChange="onQueryEstadoChange"
                    >
                      <ion-select-option value="">Todos</ion-select-option>
                      <ion-select-option value="Abierto">Abierto</ion-select-option>
                      <ion-select-option value="Seguimiento">Seguimiento</ion-select-option>
                      <ion-select-option value="Cerrado">Cerrado</ion-select-option>
                    </ion-select>
                  </div>
                </div>

                <div class="qz-field-group">
                  <label class="qz-field-label">Tipo</label>
                  <div class="qz-select-wrapper">
                    <ion-icon :icon="sparklesOutline" class="qz-field-icon"></ion-icon>
                    <ion-select
                      v-model="queryTipo"
                      interface="popover"
                      :interface-options="{ cssClass: 'qz-popover-filter' }"
                      class="qz-compact-select"
                      @ionChange="onQueryTipoChange"
                    >
                      <ion-select-option value="">Todos</ion-select-option>
                      <ion-select-option value="Convivencia">
                        Convivencia
                      </ion-select-option>
                      <ion-select-option value="Positiva">
                        Positiva
                      </ion-select-option>
                    </ion-select>
                  </div>
                </div>

                <div class="qz-field-group qz-field-full">
                  <label class="qz-field-label">Buscar texto</label>
                  <input
                    v-model="queryTexto"
                    type="search"
                    class="qz-text-input"
                    placeholder="Observación, seguimiento o compromisos"
                    @keyup.enter="fetchObservations"
                  />
                </div>
              </div>

              <div class="qz-filter-actions">
                <button
                  type="button"
                  class="qz-btn qz-btn--sm qz-btn--primary"
                  @click="fetchObservations"
                >
                  <ion-icon :icon="searchOutline"></ion-icon>
                  Buscar
                </button>
                <button
                  type="button"
                  class="qz-btn qz-btn--sm qz-btn--outline"
                  @click="openRecent"
                >
                  <ion-icon :icon="timeOutline"></ion-icon>
                  Observaciones recientes
                </button>
                <button
                  v-if="queryStudentId"
                  type="button"
                  class="qz-btn qz-btn--sm qz-btn--ghost"
                  @click="clearStudentFilter"
                >
                  <ion-icon :icon="closeOutline"></ion-icon>
                  Quitar filtro de estudiante
                </button>
              </div>
            </section>

            <div class="qz-list-actions">
              <button
                type="button"
                class="qz-btn qz-btn--sm qz-btn--outline"
                :disabled="!observations.length"
                @click="printList('student')"
              >
                <ion-icon :icon="printOutline"></ion-icon>
                Imprimir estudiante
              </button>
              <button
                type="button"
                class="qz-btn qz-btn--sm qz-btn--outline"
                :disabled="!observations.length"
                @click="printList('group')"
              >
                <ion-icon :icon="printOutline"></ion-icon>
                Imprimir grupo
              </button>
            </div>

            <div v-if="loading" class="qz-card qz-state-card">
              <ion-spinner name="crescent" color="primary"></ion-spinner>
              <p class="qz-state-text">Consultando observaciones...</p>
            </div>

            <div
              v-else-if="!observations.length"
              class="qz-card qz-state-card"
            >
              <div class="qz-empty-icon">
                <ion-icon :icon="documentTextOutline"></ion-icon>
              </div>
              <h3 class="qz-empty-title">Sin observaciones</h3>
              <p class="qz-state-text">
                No hay registros para los filtros seleccionados.
              </p>
            </div>

            <div v-else class="qz-observation-list">
              <article
                v-for="obs in observations"
                :key="obs.id"
                class="qz-card qz-observation-card"
                @click="openDetail(obs)"
              >
                <div class="qz-observation-top">
                  <span class="qz-date-badge">{{ formatearFecha(obs.fecha) }}</span>
                  <span class="qz-estado-badge" :class="`qz-estado--${estadoClase(obs.estado)}`">
                    {{ obs.estado }}
                  </span>
                  <span
                    class="qz-tipo-badge"
                    :class="esPositiva(obs) ? 'qz-tipo--positiva' : 'qz-tipo--convivencia'"
                  >
                    {{ obs.tipo || "Convivencia" }}
                  </span>
                </div>
                <h3 class="qz-observation-student">
                  {{ nombreEstudiante(obs) }}
                </h3>
                <p class="qz-observation-course">
                  Curso {{ obs.curso?.name || "—" }}
                  <span v-if="obs.area?.name"> · {{ obs.area.name }}</span>
                </p>
                <p class="qz-observation-text">{{ obs.texto }}</p>
                <div class="qz-observation-meta">
                  <span>{{ nombreAutor(obs) }}</span>
                  <span v-if="tieneDescargo(obs)">Con descargo</span>
                  <span v-else>Sin descargo</span>
                </div>
              </article>
            </div>
          </template>

          <!-- =========================================================
               VISTA ESTUDIANTE
               ========================================================= -->
          <template v-else-if="isStudent">
            <section class="qz-card qz-student-info-card">
              <div class="qz-empty-icon">
                <ion-icon :icon="personOutline"></ion-icon>
              </div>
              <h2 class="qz-section-title">Mis observaciones</h2>
              <p class="qz-state-text">
                Aquí puedes leer las observaciones registradas y escribir tus
                descargos y compromisos mientras el caso esté abierto.
              </p>
            </section>

            <div v-if="loading" class="qz-card qz-state-card">
              <ion-spinner name="crescent" color="primary"></ion-spinner>
              <p class="qz-state-text">Consultando tus observaciones...</p>
            </div>

            <div
              v-else-if="!observations.length"
              class="qz-card qz-state-card"
            >
              <div class="qz-empty-icon">
                <ion-icon :icon="checkmarkDoneOutline"></ion-icon>
              </div>
              <h3 class="qz-empty-title">Sin observaciones</h3>
              <p class="qz-state-text">No tienes observaciones registradas.</p>
            </div>

            <div v-else class="qz-observation-list">
              <article
                v-for="obs in observations"
                :key="obs.id"
                class="qz-card qz-observation-card"
                @click="openDetail(obs)"
              >
                <div class="qz-observation-top">
                  <span class="qz-date-badge">{{ formatearFecha(obs.fecha) }}</span>
                  <span class="qz-estado-badge" :class="`qz-estado--${estadoClase(obs.estado)}`">
                    {{ obs.estado }}
                  </span>
                  <span
                    class="qz-tipo-badge"
                    :class="esPositiva(obs) ? 'qz-tipo--positiva' : 'qz-tipo--convivencia'"
                  >
                    {{ obs.tipo || "Convivencia" }}
                  </span>
                </div>
                <p class="qz-observation-text">{{ obs.texto }}</p>
                <div class="qz-observation-meta">
                  <span>Curso {{ obs.curso?.name || "—" }}</span>
                  <span v-if="esPositiva(obs)">Sin descargo requerido</span>
                  <span v-else-if="tieneDescargo(obs)">Respondida</span>
                  <span v-else>Pendiente de descargo</span>
                </div>
              </article>
            </div>
          </template>
        </main>
      </div>

      <!-- MODAL DE DETALLE -->
      <ion-modal
        :is-open="isDetailOpen"
        class="qz-observador-modal"
        @didDismiss="isDetailOpen = false"
      >
        <div v-if="detail" class="qz-modal-sheet qz-detail-sheet">
          <header class="qz-modal-top-bar">
            <div class="qz-modal-header-info">
              <span class="qz-modal-tag">DETALLE DE LA OBSERVACIÓN</span>
              <h2 class="qz-modal-title">{{ nombreEstudiante(detail) }}</h2>
              <p class="qz-modal-desc">
                Curso {{ detail.curso?.name || "—" }} · {{ formatearFecha(detail.fecha) }}
              </p>
            </div>
            <button
              type="button"
              class="qz-modal-close-btn"
              aria-label="Cerrar detalle"
              @click="isDetailOpen = false"
            >
              <ion-icon :icon="closeOutline"></ion-icon>
            </button>
          </header>

          <div class="qz-modal-body-scroll">
            <div class="qz-detail-status">
              <span class="qz-estado-badge" :class="`qz-estado--${estadoClase(detail.estado)}`">
                {{ detail.estado }}
              </span>
              <span
                class="qz-tipo-badge"
                :class="esPositiva(detail) ? 'qz-tipo--positiva' : 'qz-tipo--convivencia'"
              >
                {{ detail.tipo || "Convivencia" }}
              </span>
              <div
                v-if="isStaff && detail.estado !== 'Cerrado'"
                class="qz-detail-estado-control"
              >
                <label class="qz-field-label">Estado del caso</label>
                <ion-select
                  v-model="detail.estado"
                  interface="popover"
                  :interface-options="{ cssClass: 'qz-popover-filter' }"
                  class="qz-compact-select"
                >
                  <ion-select-option value="Abierto">Abierto</ion-select-option>
                  <ion-select-option value="Seguimiento">Seguimiento</ion-select-option>
                </ion-select>
              </div>
              <span v-if="esPositiva(detail)" class="qz-lock-note">
                Observación positiva: no requiere descargo ni resultado.
              </span>
              <span v-else-if="detail.estado === 'Cerrado'" class="qz-lock-note">
                Caso cerrado: no se permiten descargos.
              </span>
            </div>

            <div class="qz-detail-field">
              <label class="qz-field-label">Fecha</label>
              <p class="qz-readonly-box">{{ formatearFecha(detail.fecha) }}</p>
            </div>

            <div class="qz-detail-field">
              <label class="qz-field-label">Observación</label>
              <textarea
                v-if="isStaff && detail.estado !== 'Cerrado'"
                v-model="detail.texto"
                class="qz-textarea"
                rows="3"
              ></textarea>
              <p v-else class="qz-readonly-box">{{ detail.texto }}</p>
            </div>

            <div class="qz-detail-field">
              <label class="qz-field-label">Acciones Pedagógicas</label>
              <textarea
                v-if="isStaff && detail.estado !== 'Cerrado'"
                v-model="detail.accionesPedagogicas"
                class="qz-textarea"
                rows="2"
              ></textarea>
              <p v-else class="qz-readonly-box">
                {{ detail.accionesPedagogicas || "—" }}
              </p>
            </div>

            <div class="qz-detail-field">
              <label class="qz-field-label">Seguimiento</label>
              <textarea
                v-if="isStaff && detail.estado !== 'Cerrado'"
                v-model="detail.seguimiento"
                class="qz-textarea"
                rows="2"
              ></textarea>
              <p v-else class="qz-readonly-box">{{ detail.seguimiento || "—" }}</p>
            </div>

            <div v-if="!esPositiva(detail)" class="qz-detail-field">
              <label class="qz-field-label">Descargos del Estudiante</label>
              <textarea
                v-if="puedeEditarDescargo"
                v-model="detail.descargo.texto"
                class="qz-textarea"
                rows="2"
                placeholder="Escribe tu versión o respuesta"
              ></textarea>
              <p v-else class="qz-readonly-box">
                {{ detail.descargo?.texto || "Aún no ha respondido" }}
              </p>
            </div>

            <div v-if="!esPositiva(detail)" class="qz-detail-field">
              <label class="qz-field-label">Compromisos del Estudiante</label>
              <textarea
                v-if="puedeEditarDescargo"
                v-model="detail.descargo.compromisos"
                class="qz-textarea"
                rows="2"
                placeholder="Escribe lo que te comprometes a hacer"
              ></textarea>
              <p v-else class="qz-readonly-box">
                {{ detail.descargo?.compromisos || "—" }}
              </p>
            </div>

            <div
              v-if="isStudent && !esPositiva(detail) && tieneDescargo(detail) && detail.estado !== 'Cerrado'"
              class="qz-detail-field qz-auth-field"
            >
              <label class="qz-field-label">Código de autorización</label>
              <input
                v-model="codigoAutorizacion"
                type="text"
                class="qz-text-input"
                maxlength="12"
                placeholder="Ingresa el código que te dio el docente"
                :disabled="descargoAutorizado"
              />
              <p v-if="descargoAutorizado" class="qz-auth-ok">
                Código validado. Ya puedes corregir tu descargo.
              </p>
              <template v-else>
                <button
                  type="button"
                  class="qz-btn qz-btn--sm qz-btn--outline qz-auth-validate-btn"
                  :disabled="!codigoAutorizacion.trim()"
                  @click="validarCodigoAutorizacion"
                >
                  Validar código
                </button>
                <p class="qz-form-hint">
                  Tu descargo ya fue registrado. Para corregirlo necesitas un
                  código de autorización del docente.
                </p>
              </template>
            </div>

            <div v-if="isStaff && codigoGenerado && !esPositiva(detail)" class="qz-detail-field">
              <label class="qz-field-label">Código para el estudiante</label>
              <div class="qz-auth-generated">
                <strong>{{ codigoGenerado }}</strong>
                <button
                  type="button"
                  class="qz-btn qz-btn--sm qz-btn--outline"
                  @click="copiarCodigoGenerado"
                >
                  Copiar
                </button>
              </div>
              <p class="qz-form-hint">
                Entrégalo al estudiante para que pueda corregir su descargo.
              </p>
            </div>

            <div v-if="!esPositiva(detail)" class="qz-detail-field">
              <label class="qz-field-label">Resultado Obtenido</label>
              <textarea
                v-if="isStaff"
                v-model="detail.resultadoObtenido"
                class="qz-textarea"
                rows="3"
                placeholder="Ej. Cumplió el compromiso / Sin mejoría, se remite a coordinación"
              ></textarea>
              <p v-else class="qz-readonly-box">
                {{ detail.resultadoObtenido || "Aún no ha sido registrado" }}
              </p>
              <p v-if="isStudent" class="qz-form-hint">
                Este campo lo escribe el docente o coordinador.
              </p>
            </div>
          </div>

          <footer class="qz-modal-footer qz-detail-footer">
            <button
              v-if="isStudent && puedeEditarDescargo"
              type="button"
              class="qz-btn qz-btn--sm qz-btn--primary"
              :disabled="saving"
              @click="saveDescargo"
            >
              <ion-icon :icon="saveOutline"></ion-icon>
              Guardar descargo
            </button>
            <template v-else-if="isStaff">
              <button
                v-if="detail.estado !== 'Cerrado'"
                type="button"
                class="qz-btn qz-btn--sm qz-btn--outline"
                :disabled="saving"
                @click="saveDetail"
              >
                <ion-icon :icon="saveOutline"></ion-icon>
                Guardar cambios
              </button>
              <button
                v-if="detail.estado !== 'Cerrado'"
                type="button"
                class="qz-btn qz-btn--sm qz-btn--outline"
                :disabled="saving"
                @click="saveDescargo"
              >
                <ion-icon :icon="saveOutline"></ion-icon>
                Guardar descargo
              </button>
              <button
                v-if="detalleConDescargo && detail.estado !== 'Cerrado'"
                type="button"
                class="qz-btn qz-btn--sm qz-btn--outline"
                :disabled="saving"
                @click="generarCodigoAutorizacion"
              >
                <ion-icon :icon="keyOutline"></ion-icon>
                Generar código
              </button>
              <button
                v-if="!esPositiva(detail)"
                type="button"
                class="qz-btn qz-btn--sm qz-btn--primary"
                :disabled="saving || !resultadoListo"
                @click="closeCase"
              >
                <ion-icon :icon="checkmarkDoneOutline"></ion-icon>
                Cerrar caso
              </button>
            </template>
            <button
              type="button"
              class="qz-btn qz-btn--sm qz-btn--ghost"
              @click="isDetailOpen = false"
            >
              Cerrar
            </button>
          </footer>
        </div>
      </ion-modal>

      <!-- MODAL DE OBSERVACIONES RECIENTES -->
      <ion-modal
        :is-open="isRecentOpen"
        class="qz-observador-modal"
        @didDismiss="isRecentOpen = false"
      >
        <div class="qz-modal-sheet qz-recent-sheet">
          <header class="qz-modal-top-bar">
            <div class="qz-modal-header-info">
              <span class="qz-modal-tag">SEGUIMIENTO</span>
              <h2 class="qz-modal-title">Observaciones recientes</h2>
              <p class="qz-modal-desc">{{ resumenRecientes }}</p>
            </div>
            <button
              type="button"
              class="qz-modal-close-btn"
              aria-label="Cerrar recientes"
              @click="isRecentOpen = false"
            >
              <ion-icon :icon="closeOutline"></ion-icon>
            </button>
          </header>

          <div class="qz-recent-filters">
            <input
              v-model="recentTexto"
              type="search"
              class="qz-text-input"
              placeholder="Buscar por estudiante u observación"
            />
            <div class="qz-select-wrapper">
              <ion-icon :icon="layersOutline" class="qz-field-icon"></ion-icon>
              <ion-select
                v-model="recentEstado"
                interface="popover"
                :interface-options="{ cssClass: 'qz-popover-filter' }"
                class="qz-compact-select"
              >
                <ion-select-option value="">Todos</ion-select-option>
                <ion-select-option value="Pendiente">Pendiente</ion-select-option>
                <ion-select-option value="Respondida">Respondida</ion-select-option>
              </ion-select>
            </div>
          </div>

          <div class="qz-modal-results-scroll">
            <p v-if="!recientesFiltradas.length" class="qz-state-text">
              No hay observaciones con estos filtros.
            </p>
            <button
              v-for="obs in recientesFiltradas"
              :key="obs.id"
              type="button"
              class="qz-recent-row"
              @click="abrirDesdeRecientes(obs)"
            >
              <span class="qz-recent-date">{{ formatearFecha(obs.fecha) }}</span>
              <span class="qz-recent-main">
                <strong>{{ nombreEstudiante(obs) }}</strong>
                <small>Curso {{ obs.curso?.name || "—" }}</small>
                <small class="qz-recent-text">{{ obs.texto }}</small>
              </span>
              <span
                class="qz-estado-badge"
                :class="tieneDescargo(obs) ? 'qz-estado--cerrado' : 'qz-estado--abierto'"
              >
                {{ tieneDescargo(obs) ? "Respondida" : "Pendiente" }}
              </span>
            </button>
          </div>

          <footer class="qz-modal-footer">
            <button
              type="button"
              class="qz-btn qz-btn--sm qz-btn--outline"
              :disabled="!recientesFiltradas.length"
              @click="exportarExcel"
            >
              Exportar Excel
            </button>
            <button
              type="button"
              class="qz-btn qz-btn--sm qz-btn--ghost"
              @click="isRecentOpen = false"
            >
              Cerrar
            </button>
          </footer>
        </div>
      </ion-modal>

      <div v-if="toastMensaje" class="qz-toast" role="status">
        {{ toastMensaje }}
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import { computed, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  IonPage,
  IonContent,
  IonIcon,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonModal,
  onIonViewWillEnter,
} from "@ionic/vue";
import {
  arrowBackOutline,
  calendarOutline,
  checkmarkDoneOutline,
  closeOutline,
  createOutline,
  documentTextOutline,
  keyOutline,
  layersOutline,
  personOutline,
  printOutline,
  refreshOutline,
  saveOutline,
  schoolOutline,
  searchOutline,
  sparklesOutline,
  timeOutline,
} from "ionicons/icons";
import axios from "axios";
import * as XLSX from "xlsx-js-style";
import QzDatePicker from "../components/common/QzDatePicker.vue";
import {
  currentServerDate,
  currentServerYear,
  tokenHeader,
  usuarioGet,
} from "../globalService";
import { descargarPdfObservador } from "../utils/observadorPdf";

const ROLES_STAFF = ["superadmin", "admin", "director", "coordinator", "teacher"];
const ROLES_MANAGER = ["superadmin", "admin", "director", "coordinator"];
const ROLES_STUDENT = ["student", "user"];
const TIPO_POSITIVA = "Positiva";
const TIPO_CONVIVENCIA = "Convivencia";

import { formatPersonName } from "../utils/nameFormat.js";
export default {
  name: "ObservadorPage",
  components: {
    IonPage,
    IonContent,
    IonIcon,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonModal,
    QzDatePicker,
  },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const usuario = ref(usuarioGet() || {});
    const rol = String(usuario.value?.rol || "")
      .trim()
      .toLowerCase();

    const isStaff = computed(() => ROLES_STAFF.includes(rol));
    const canManageAll = computed(() => ROLES_MANAGER.includes(rol));
    const isStudent = computed(() => ROLES_STUDENT.includes(rol));

    const activeTab = ref("registrar");
    const saving = ref(false);
    const loading = ref(false);
    const toastMensaje = ref("");

    const courses = ref([]);
    const students = ref([]);
    const year = ref(currentServerYear());
    const selectedCourseId = ref(null);
    const selectedStudentId = ref(null);

    const queryCourseId = ref(null);
    const queryStudentId = ref(null);
    const queryEstado = ref("");
    const queryTipo = ref("");
    const queryTexto = ref("");
    const observations = ref([]);

    const todayIso = () => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };

    const form = reactive({
      fecha: todayIso(),
      tipo: TIPO_CONVIVENCIA,
      texto: "",
      accionesPedagogicas: "",
      seguimiento: "",
    });

    const detail = ref(null);
    const isDetailOpen = ref(false);
    const codigoAutorizacion = ref("");
    const codigoAutorizacionValidado = ref("");
    const descargoAutorizado = ref(false);
    const codigoGenerado = ref("");
    const isRecentOpen = ref(false);
    const recentTexto = ref("");
    const recentEstado = ref("");

    const authConfig = () => ({ headers: tokenHeader().headers });

    const showToast = async (mensaje) => {
      toastMensaje.value = mensaje;
      window.setTimeout(() => {
        toastMensaje.value = "";
      }, 2600);
    };

    const goBack = () => {
      if (window.history.length > 1) router.back();
      else router.push(isStudent.value ? "/inicio" : "/admin/panel");
    };

    const formatearFecha = (fecha) => {
      const m = String(fecha || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
      return m ? `${m[3]}/${m[2]}/${m[1]}` : "—";
    };

    const nombreEstudiante = (obs) => {
      const s = obs?.estudiante;
      return s ? formatPersonName(s, { separator: ", " }).replace(/^, /, "") : "—";
    };

    const nombreAutor = (obs) => {
      const a = obs?.autor;
      return a ? formatPersonName(a) : "—";
    };

    const estadoClase = (estado) => {
      if (estado === "Cerrado") return "cerrado";
      if (estado === "Seguimiento") return "seguimiento";
      return "abierto";
    };

    const esPositiva = (obs) =>
      String(obs?.tipo || TIPO_CONVIVENCIA) === TIPO_POSITIVA;

    const tieneDescargo = (obs) =>
      Boolean(obs?.descargo?.texto || obs?.descargo?.compromisos);

    const detalleConDescargo = computed(() => tieneDescargo(detail.value));

    const puedeEditarDescargo = computed(() => {
      if (!detail.value || esPositiva(detail.value)) return false;
      if (detail.value.estado === "Cerrado") return false;
      if (isStaff.value) return true;
      return (
        isStudent.value &&
        (!tieneDescargo(detail.value) || descargoAutorizado.value)
      );
    });

    const toIsoDate = (fecha) => {
      const d = fecha instanceof Date ? fecha : new Date(fecha);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };

    const fetchCourses = async () => {
      if (!isStaff.value) return;
      try {
        const instId = usuario.value?.institute?.id;
        let lista = [];

        try {
          const url = instId
            ? `/courses?instituteId=${instId}&exist=true`
            : "/courses";
          const res = await axios.get(url, authConfig());
          lista = res.data || [];
        } catch (error) {
          if (!instId) throw error;
          const res = await axios.get("/courses", authConfig());
          lista = res.data || [];
        }

        if (!lista.length && instId) {
          try {
            const res = await axios.get("/courses", authConfig());
            lista = res.data || [];
          } catch (_) {
            // Se conserva la lista vacía del primer intento.
          }
        }

        courses.value = lista
          .filter((c) => c.exist !== false)
          .sort((a, b) => String(a.name).localeCompare(String(b.name)));
      } catch (error) {
        console.error("Error cargando cursos del observador:", error);
        courses.value = [];
      }
    };

    const fetchStudents = async () => {
      if (!isStaff.value || !selectedCourseId.value) {
        students.value = [];
        return;
      }
      try {
        const res = await axios.get(
          `/courses/${selectedCourseId.value}/users?year=${year.value}`,
          authConfig(),
        );
        students.value = (res.data || [])
          .filter(
            (u) =>
              ROLES_STUDENT.includes(String(u.rol || "").toLowerCase()) &&
              (u.active == 1 || u.active === true || u.active),
          )
          .map((u) => u.user)
          .filter(Boolean)
          .sort((a, b) => {
            const l = String(a.lastName || "").localeCompare(
              String(b.lastName || ""),
            );
            return l !== 0 ? l : String(a.name || "").localeCompare(String(b.name || ""));
          });
      } catch (error) {
        console.error("Error cargando estudiantes del observador:", error);
        students.value = [];
      }
    };

    const onCourseChange = async (event) => {
      const valor = event?.detail?.value;
      if (valor !== undefined) selectedCourseId.value = valor;
      selectedStudentId.value = null;
      await fetchStudents();
    };

    const onQueryCourseChange = async (event) => {
      const valor = event?.detail?.value;
      queryCourseId.value = valor === undefined ? null : valor;
      await fetchObservations();
    };

    const onQueryEstadoChange = async (event) => {
      const valor = event?.detail?.value;
      queryEstado.value = valor === undefined ? "" : valor;
      await fetchObservations();
    };

    const onQueryTipoChange = async (event) => {
      const valor = event?.detail?.value;
      queryTipo.value = valor === undefined ? "" : valor;
      await fetchObservations();
    };

    const fetchObservations = async () => {
      loading.value = true;
      try {
        const params = {};
        if (isStaff.value) {
          if (queryCourseId.value) params.cursoId = queryCourseId.value;
          if (queryStudentId.value) params.estudianteId = queryStudentId.value;
          if (queryEstado.value) params.estado = queryEstado.value;
          if (queryTipo.value) params.tipo = queryTipo.value;
          if (queryTexto.value.trim()) params.texto = queryTexto.value.trim();
        }
        const res = await axios.get("/observations", {
          ...authConfig(),
          params,
        });
        observations.value = res.data || [];
      } catch (error) {
        console.error("Error consultando observaciones:", error);
        observations.value = [];
        await showToast("No fue posible consultar las observaciones");
      } finally {
        loading.value = false;
      }
    };

    const clearStudentFilter = async () => {
      queryStudentId.value = null;
      await fetchObservations();
    };

    const resetForm = () => {
      form.fecha = todayIso();
      form.tipo = TIPO_CONVIVENCIA;
      form.texto = "";
      form.accionesPedagogicas = "";
      form.seguimiento = "";
      selectedCourseId.value = null;
      selectedStudentId.value = null;
      students.value = [];
    };

    const irARegistrar = () => {
      activeTab.value = "registrar";
      resetForm();
    };

    const saveObservation = async () => {
      if (!selectedStudentId.value || !form.texto.trim()) return;
      const cursoGuardado = selectedCourseId.value;
      saving.value = true;
      try {
        await axios.post(
          "/observations",
          {
            fecha: form.fecha,
            tipo: form.tipo,
            texto: form.texto.trim(),
            accionesPedagogicas: form.accionesPedagogicas || null,
            seguimiento: form.seguimiento || null,
            estudianteId: Number(selectedStudentId.value),
            cursoId: Number(selectedCourseId.value),
          },
          authConfig(),
        );
        resetForm();
        await showToast("Observación guardada");
        queryCourseId.value = cursoGuardado;
        activeTab.value = "consultar";
        await fetchObservations();
      } catch (error) {
        console.error("Error guardando observación:", error);
        await showToast("No fue posible guardar la observación");
      } finally {
        saving.value = false;
      }
    };

    const openDetail = (obs) => {
      const copia = JSON.parse(JSON.stringify(obs));
      if (!copia.descargo) {
        copia.descargo = { texto: "", compromisos: "", fechaRespuesta: null };
      }
      codigoAutorizacion.value = "";
      codigoAutorizacionValidado.value = "";
      descargoAutorizado.value = false;
      codigoGenerado.value = "";
      detail.value = copia;
      isDetailOpen.value = true;
    };

    const recargarDetalle = async () => {
      if (!detail.value?.id) return;
      const res = await axios.get(`/observations/${detail.value.id}`, authConfig());
      const datos = res.data;
      if (!datos.descargo) {
        datos.descargo = { texto: "", compromisos: "", fechaRespuesta: null };
      }
      detail.value = datos;
      await fetchObservations();
    };

    const saveDetail = async () => {
      if (!detail.value?.id) return;
      saving.value = true;
      try {
        await axios.patch(
          `/observations/${detail.value.id}`,
          {
            fecha: detail.value.fecha,
            texto: detail.value.texto,
            accionesPedagogicas: detail.value.accionesPedagogicas || null,
            seguimiento: detail.value.seguimiento || null,
            estado: detail.value.estado,
          },
          authConfig(),
        );
        await showToast("Cambios guardados");
        await recargarDetalle();
      } catch (error) {
        console.error("Error editando observación:", error);
        await showToast(
          error?.response?.data?.message || "No fue posible guardar los cambios",
        );
      } finally {
        saving.value = false;
      }
    };

    const validarCodigoAutorizacion = async () => {
      const code = codigoAutorizacion.value.trim();
      if (!code) {
        await showToast("Ingresa el código de autorización");
        return false;
      }
      try {
        const instituteId =
          detail.value?.curso?.institute?.id || usuario.value?.institute?.id;
        // Comprobación sin consumo: el backend consume el código al guardar el
        // descargo, con el mismo alcance y instituto.
        const res = await axios.post(
          "/invitations/check",
          {
            code,
            scope: "observation_appeal",
            instituteId: instituteId || null,
            targetId: detail.value?.id || null,
          },
          { headers: tokenHeader().headers },
        );
        if (!res.data?.valid) {
          throw new Error("El código de autorización no es válido o ha expirado.");
        }
        codigoAutorizacionValidado.value = code;
        descargoAutorizado.value = true;
        await showToast("Código validado");
        return true;
      } catch (error) {
        descargoAutorizado.value = false;
        codigoAutorizacionValidado.value = "";
        codigoAutorizacion.value = "";
        await showToast(
          error?.response?.data?.message ||
            error?.message ||
            "El código de autorización no es válido o ha expirado",
        );
        return false;
      }
    };

    const generarCodigoAutorizacion = async () => {
      if (!detail.value?.id) return;
      saving.value = true;
      try {
        const instituteId =
          detail.value?.curso?.institute?.id ||
          usuario.value?.institute?.id ||
          1;
        const expira = new Date(currentServerDate().getTime() + 24 * 60 * 60 * 1000);
        const res = await axios.post(
          "/invitations",
          {
            expirationDate: expira.toISOString(),
            instituteId: Number(instituteId),
            exist: true,
            valid: true,
            scope: "observation_appeal",
            targetId: detail.value?.id || null,
          },
          authConfig(),
        );
        codigoGenerado.value = res.data?.code || "";
        await showToast(
          codigoGenerado.value
            ? `Código generado: ${codigoGenerado.value}`
            : "Código generado",
        );
      } catch (error) {
        console.error("Error generando código de autorización:", error);
        await showToast(
          error?.response?.data?.message || "No fue posible generar el código",
        );
      } finally {
        saving.value = false;
      }
    };

    const copiarCodigoGenerado = async () => {
      if (!codigoGenerado.value) return;
      try {
        await navigator.clipboard.writeText(codigoGenerado.value);
        await showToast("Código copiado");
      } catch (_) {
        await showToast(`Código: ${codigoGenerado.value}`);
      }
    };

    const saveDescargo = async () => {
      if (!detail.value?.id) return;
      const descargoExistente = tieneDescargo(detail.value);
      if (
        isStudent.value &&
        descargoExistente &&
        !descargoAutorizado.value &&
        !(await validarCodigoAutorizacion())
      ) {
        return;
      }

      saving.value = true;
      try {
        const payload = {
          texto: detail.value.descargo?.texto || null,
          compromisos: detail.value.descargo?.compromisos || null,
          fechaRespuesta: toIsoDate(currentServerDate()),
        };
        if (isStudent.value && descargoExistente) {
          payload.authCode =
            codigoAutorizacionValidado.value || codigoAutorizacion.value.trim();
        }
        await axios.post(
          `/observations/${detail.value.id}/descargo`,
          payload,
          authConfig(),
        );
        codigoAutorizacion.value = "";
        codigoAutorizacionValidado.value = "";
        descargoAutorizado.value = false;
        await showToast("Descargo guardado");
        await recargarDetalle();
      } catch (error) {
        console.error("Error guardando descargo:", error);
        if (isStudent.value && descargoExistente) {
          codigoAutorizacion.value = "";
          codigoAutorizacionValidado.value = "";
          descargoAutorizado.value = false;
        }
        await showToast(
          error?.response?.data?.message || "No fue posible guardar el descargo",
        );
      } finally {
        saving.value = false;
      }
    };

    const resultadoListo = computed(() =>
      Boolean(String(detail.value?.resultadoObtenido || "").trim()),
    );

    const closeCase = async () => {
      if (!detail.value?.id || !resultadoListo.value) {
        await showToast("Registra el Resultado obtenido para cerrar el caso");
        return;
      }
      saving.value = true;
      try {
        await axios.post(
          `/observations/${detail.value.id}/cerrar`,
          { resultadoObtenido: detail.value.resultadoObtenido.trim() },
          authConfig(),
        );
        await showToast("Caso cerrado");
        await recargarDetalle();
      } catch (error) {
        console.error("Error cerrando caso:", error);
        await showToast(
          error?.response?.data?.message || "No fue posible cerrar el caso",
        );
      } finally {
        saving.value = false;
      }
    };

    const recientesBase = computed(() => {
      return observations.value.filter((obs) =>
        canManageAll.value || !obs.autor?.id
          ? true
          : obs.autor.id === usuario.value?.id,
      );
    });

    const resumenRecientes = computed(() => {
      const total = recientesBase.value.length;
      const respondidas = recientesBase.value.filter(tieneDescargo).length;
      return `${total} observaciones: ${respondidas} respondidas y ${total - respondidas} pendientes`;
    });

    const recientesFiltradas = computed(() => {
      const texto = recentTexto.value.trim().toLowerCase();
      return recientesBase.value.filter((obs) => {
        const coincideTexto =
          !texto ||
          nombreEstudiante(obs).toLowerCase().includes(texto) ||
          String(obs.texto || "").toLowerCase().includes(texto);
        const estadoFiltro = tieneDescargo(obs) ? "Respondida" : "Pendiente";
        const coincideEstado = !recentEstado.value || recentEstado.value === estadoFiltro;
        return coincideTexto && coincideEstado;
      });
    });

    const openRecent = () => {
      recentTexto.value = "";
      recentEstado.value = "";
      isRecentOpen.value = true;
    };

    const abrirDesdeRecientes = (obs) => {
      isRecentOpen.value = false;
      openDetail(obs);
    };

    const filasParaPdf = (lista) =>
      lista.map((obs) => ({
        fecha: formatearFecha(obs.fecha),
        tipo: obs.tipo || TIPO_CONVIVENCIA,
        texto: obs.texto,
        accionesPedagogicas: obs.accionesPedagogicas,
        seguimiento: obs.seguimiento,
        descargos: obs.descargo?.texto,
        compromisos: obs.descargo?.compromisos,
        resultadoObtenido: obs.resultadoObtenido,
        autor: nombreAutor(obs),
        estado: obs.estado,
      }));

    const printList = (modo) => {
      let lista = observations.value;
      let subtitulo = "Consulta general";

      if (modo === "student") {
        lista = lista.filter(
          (obs) => obs.estudiante?.id === Number(selectedStudentId.value),
        );
        if (!lista.length) {
          showToast("Selecciona un estudiante con observaciones");
          return;
        }
        subtitulo = `Estudiante: ${nombreEstudiante(lista[0])}`;
      } else {
        const curso = courses.value.find(
          (c) => c.id === Number(queryCourseId.value || selectedCourseId.value),
        );
        subtitulo = curso ? `Curso ${curso.name}` : "Consolidado del grupo";
      }

      descargarPdfObservador({
        titulo: "Observador del alumno",
        subtitulo,
        filas: filasParaPdf(lista),
        nombreArchivo:
          modo === "student"
            ? "observador-por-estudiante.pdf"
            : "observador-por-grupo.pdf",
      });
    };

    const exportarExcel = () => {
      const filas = recientesFiltradas.value.map((obs) => ({
        Fecha: formatearFecha(obs.fecha),
        Tipo: obs.tipo || TIPO_CONVIVENCIA,
        Estudiante: nombreEstudiante(obs),
        Curso: obs.curso?.name || "",
        Observación: obs.texto || "",
        "Acciones Pedagógicas": obs.accionesPedagogicas || "",
        Seguimiento: obs.seguimiento || "",
        Descargos: obs.descargo?.texto || "",
        Compromisos: obs.descargo?.compromisos || "",
        "Resultado Obtenido": obs.resultadoObtenido || "",
        Estado: obs.estado,
        Docente: nombreAutor(obs),
      }));
      const hoja = XLSX.utils.json_to_sheet(filas);
      const libro = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(libro, hoja, "Observaciones");
      XLSX.writeFile(libro, "observaciones-recientes.xlsx");
    };

    onIonViewWillEnter(async () => {
      usuario.value = usuarioGet() || {};
      year.value = JSON.parse(localStorage.getItem("year")) || currentServerYear();
      await fetchCourses();
      const qCursoId = route.query.cursoId ?? route.query.courseId;
      const qEstudianteId = route.query.estudianteId ?? route.query.studentId;
      if (isStaff.value && (qCursoId || qEstudianteId || route.query.estado || route.query.tipo || route.query.texto)) {
        if (qCursoId) {
          queryCourseId.value = Number(qCursoId);
          selectedCourseId.value = Number(qCursoId);
          await fetchStudents();
        }
        if (qEstudianteId) {
          queryStudentId.value = Number(qEstudianteId);
          selectedStudentId.value = Number(qEstudianteId);
        }
        if (route.query.estado) queryEstado.value = String(route.query.estado);
        if (route.query.tipo) queryTipo.value = String(route.query.tipo);
        if (route.query.texto) queryTexto.value = String(route.query.texto);
        activeTab.value = route.query.tab === "registrar" ? "registrar" : "consultar";
      }
      if (isStaff.value) {
        if (activeTab.value === "consultar" || observations.value.length === 0) {
          await fetchObservations();
        }
      } else if (isStudent.value) {
        await fetchObservations();
      }
    });

    return {

      formatPersonName,
      arrowBackOutline,
      calendarOutline,
      checkmarkDoneOutline,
      closeOutline,
      createOutline,
      documentTextOutline,
      keyOutline,
      layersOutline,
      personOutline,
      printOutline,
      refreshOutline,
      saveOutline,
      schoolOutline,
      searchOutline,
      sparklesOutline,
      timeOutline,
      isStaff,
      isStudent,
      canManageAll,
      activeTab,
      saving,
      loading,
      courses,
      students,
      year,
      selectedCourseId,
      selectedStudentId,
      queryCourseId,
      queryStudentId,
      queryEstado,
      queryTipo,
      queryTexto,
      observations,
      form,
      detail,
      isDetailOpen,
      codigoAutorizacion,
      descargoAutorizado,
      codigoGenerado,
      isRecentOpen,
      recentTexto,
      recentEstado,
      toastMensaje,
      resultadoListo,
      resumenRecientes,
      recientesFiltradas,
      goBack,
      formatearFecha,
      nombreEstudiante,
      nombreAutor,
      estadoClase,
      esPositiva,
      tieneDescargo,
      detalleConDescargo,
      puedeEditarDescargo,
      onCourseChange,
      onQueryCourseChange,
      onQueryEstadoChange,
      onQueryTipoChange,
      fetchObservations,
      clearStudentFilter,
      resetForm,
      irARegistrar,
      saveObservation,
      openDetail,
      saveDetail,
      validarCodigoAutorizacion,
      generarCodigoAutorizacion,
      copiarCodigoGenerado,
      saveDescargo,
      closeCase,
      openRecent,
      abrirDesdeRecientes,
      printList,
      exportarExcel,
    };
  },
};
</script>

<style scoped>
.qz-observador-page,
.qz-observador-content {
  --background: var(--qz-color-purple-bg, #efeefc);
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--qz-color-text-main, #0c092a);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-observador-wrapper {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
  box-sizing: border-box;
}

/* HERO */
.qz-hero-header {
  background: linear-gradient(135deg, #6a5ae0 0%, #5a33d6 100%);
  padding: 18px 20px 26px;
  color: #ffffff;
  border-bottom-left-radius: 28px;
  border-bottom-right-radius: 28px;
}

.qz-hero-inner {
  max-width: 860px;
  margin: 0 auto;
}

.qz-hero-top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.qz-back-btn {
  width: 36px;
  height: 36px;
  min-width: 36px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
  font-size: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.qz-hero-tag,
.qz-modal-tag {
  display: inline-block;
  padding: 5px 12px;
  border-radius: var(--qz-radius-full, 9999px);
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
}

.qz-hero-title {
  margin: 0;
  font-size: 24px;
  line-height: 1.2;
  font-weight: 800;
}

.qz-hero-subtitle {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.85);
}

.qz-observador-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 16px 8px;
  box-sizing: border-box;
  width: 100%;
}

/* PESTAÑAS */
.qz-tabs-container {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: var(--qz-radius-lg, 18px);
  padding: 6px;
  box-shadow: var(--qz-shadow-card);
  box-sizing: border-box;
}

.qz-tab-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 42px;
  padding: 8px 10px;
  border: none;
  border-radius: var(--qz-radius-md, 14px);
  background: transparent;
  color: var(--qz-color-text-muted, #858494);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  min-width: 0;
}

.qz-tab-btn.is-active {
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--qz-color-purple-primary, #6a5ae0);
}

/* TARJETAS Y FORMULARIO */
.qz-card {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  background: var(--qz-color-card-bg, #ffffff);
  border: 1px solid var(--qz-color-border, #e6e6e6);
  border-radius: var(--qz-radius-xl, 22px);
  padding: 16px;
  box-shadow: var(--qz-shadow-card);
  overflow: hidden;
}

.qz-filters-grid,
.qz-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  width: 100%;
}

.qz-field-full {
  grid-column: 1 / -1;
}

.qz-field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
}

.qz-field-label {
  color: var(--qz-color-purple-primary, #6a5ae0);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.qz-select-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
  height: 42px;
  padding: 0 10px 0 34px;
  border: 1.5px solid rgba(106, 90, 224, 0.15);
  border-radius: var(--qz-radius-sm, 12px);
  background: var(--qz-color-purple-bg, #efeefc);
  box-sizing: border-box;
  overflow: hidden;
}

.qz-field-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--qz-color-purple-primary, #6a5ae0);
  font-size: 18px;
  pointer-events: none;
  z-index: 2;
}

.qz-compact-select {
  width: 100%;
  height: 100%;
  min-height: 100%;
  display: flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 0;
  --padding-bottom: 0;
  color: var(--qz-color-text-main, #0c092a);
  font-size: 13px;
  font-weight: 600;
}

.qz-compact-select::part(container),
.qz-compact-select::part(text),
.qz-compact-select::part(icon) {
  display: flex;
  align-items: center;
}

.qz-text-input,
.qz-textarea {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  border: 1.5px solid var(--qz-color-border, #e6e6e6);
  border-radius: var(--qz-radius-sm, 12px);
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--qz-color-text-main, #0c092a);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  line-height: 1.45;
  padding: 10px 12px;
  outline: none;
  resize: vertical;
  overflow-wrap: anywhere;
}

.qz-text-input:focus,
.qz-textarea:focus {
  border-color: var(--qz-color-purple-primary, #6a5ae0);
  box-shadow: 0 0 0 3px rgba(106, 90, 224, 0.14);
}

.qz-form-head,
.qz-list-actions,
.qz-filter-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.qz-form-head {
  justify-content: space-between;
  margin-bottom: 12px;
}

.qz-list-actions,
.qz-filter-actions {
  margin-top: 4px;
}

.qz-section-title {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-form-hint {
  margin: 4px 0 12px;
  font-size: 11px;
  line-height: 1.45;
  color: var(--qz-color-text-muted, #858494);
}

.qz-auth-field {
  padding: 10px 12px;
  border: 1.5px dashed rgba(106, 90, 224, 0.35);
  border-radius: var(--qz-radius-sm, 12px);
  background: rgba(106, 90, 224, 0.06);
}

.qz-auth-validate-btn {
  margin-bottom: 6px;
}

.qz-auth-ok {
  margin: 6px 0 0;
  font-size: 11.5px;
  font-weight: 700;
  color: #2e7d32;
}

.qz-auth-generated {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.qz-auth-generated strong {
  font-size: 18px;
  letter-spacing: 2px;
  color: var(--qz-color-purple-primary, #6a5ae0);
}

/* LISTADO DE OBSERVACIONES */
.qz-observation-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qz-observation-card {
  cursor: pointer;
  transition: transform 0.15s ease;
}

.qz-observation-card:active {
  transform: scale(0.99);
}

.qz-observation-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.qz-date-badge {
  padding: 4px 10px;
  border-radius: var(--qz-radius-full, 9999px);
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--qz-color-purple-primary, #6a5ae0);
  font-size: 11px;
  font-weight: 700;
}

.qz-estado-badge {
  padding: 4px 10px;
  border-radius: var(--qz-radius-full, 9999px);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.qz-estado--abierto {
  background: var(--qz-color-gold-bg, #fff6e7);
  color: #b97910;
}

.qz-estado--seguimiento {
  background: var(--qz-color-cyan-bg, #e8f9fe);
  color: #2a86a8;
}

.qz-estado--cerrado {
  background: var(--qz-color-green-bg, #eafbf1);
  color: #2f9a5a;
}

.qz-tipo-badge {
  padding: 4px 10px;
  border-radius: var(--qz-radius-full, 9999px);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.4px;
  text-transform: uppercase;
}

.qz-tipo--positiva {
  background: var(--qz-color-green-bg, #eafbf1);
  color: #2f9a5a;
}

.qz-tipo--convivencia {
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--qz-color-purple-primary, #6a5ae0);
}

.qz-observation-student {
  margin: 0 0 2px;
  font-size: 14px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
  overflow-wrap: anywhere;
}

.qz-observation-course {
  margin: 0 0 6px;
  font-size: 11px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-observation-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--qz-color-text-main, #0c092a);
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.qz-observation-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
  font-size: 10px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
  padding: 24px 16px;
}

.qz-empty-icon {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--qz-color-purple-primary, #6a5ae0);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.qz-empty-title {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-state-text {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--qz-color-text-muted, #858494);
  overflow-wrap: anywhere;
}

.qz-student-info-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
}

/* MODALES */
.qz-detail-sheet,
.qz-recent-sheet {
  display: flex;
  flex-direction: column;
  max-height: 90vh;
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--qz-color-text-main, #0c092a);
}

.qz-modal-top-bar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 16px;
  background: linear-gradient(135deg, #6a5ae0 0%, #5a33d6 100%);
  color: #ffffff;
  border-top-left-radius: 28px;
  border-top-right-radius: 28px;
}

.qz-modal-header-info {
  min-width: 0;
}

.qz-modal-tag {
  background: rgba(255, 255, 255, 0.18);
}

.qz-modal-title {
  margin: 8px 0 2px;
  font-size: 16px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.qz-modal-desc {
  margin: 0;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.85);
  overflow-wrap: anywhere;
}

.qz-modal-close-btn {
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
  font-size: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.qz-modal-body-scroll,
.qz-modal-results-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 14px 16px;
}

.qz-detail-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.qz-detail-estado-control {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.qz-detail-estado-control .qz-compact-select {
  max-width: 160px;
  padding: 0 8px;
  border: 1.5px solid rgba(106, 90, 224, 0.15);
  border-radius: var(--qz-radius-sm, 12px);
  background: var(--qz-color-purple-bg, #efeefc);
  height: 34px;
}

.qz-lock-note {
  font-size: 10px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-detail-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}

.qz-readonly-box {
  margin: 0;
  min-height: 36px;
  padding: 9px 11px;
  border-radius: var(--qz-radius-sm, 12px);
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--qz-color-text-main, #0c092a);
  font-size: 12px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.qz-modal-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--qz-color-border, #e6e6e6);
  background: var(--qz-color-card-bg, #ffffff);
  border-bottom-left-radius: 28px;
  border-bottom-right-radius: 28px;
}

.qz-recent-filters {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(130px, 0.6fr);
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--qz-color-border, #e6e6e6);
}

.qz-recent-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: start;
  gap: 10px;
  width: 100%;
  padding: 10px;
  margin-bottom: 8px;
  border: 1px solid var(--qz-color-border, #e6e6e6);
  border-radius: var(--qz-radius-md, 14px);
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--qz-color-text-main, #0c092a);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  text-align: left;
  cursor: pointer;
}

.qz-recent-date {
  font-size: 11px;
  font-weight: 700;
  color: var(--qz-color-purple-primary, #6a5ae0);
  white-space: nowrap;
}

.qz-recent-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  font-size: 12px;
}

.qz-recent-main small {
  color: var(--qz-color-text-muted, #858494);
  font-size: 10px;
}

.qz-recent-text {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.qz-toast {
  position: fixed;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  z-index: 3000;
  max-width: calc(100% - 32px);
  padding: 10px 16px;
  border-radius: var(--qz-radius-full, 9999px);
  background: #0c092a;
  color: #ffffff;
  font-size: 12px;
  box-shadow: var(--qz-shadow-float);
  text-align: center;
}

/* ------------------------------------------------------------------
   RESPONSIVE: PANTALLAS PEQUEÑAS
   ------------------------------------------------------------------ */
@media (max-width: 600px) {
  .qz-hero-header {
    padding: 14px 16px 22px;
    border-bottom-left-radius: 22px;
    border-bottom-right-radius: 22px;
  }
  .qz-hero-title {
    font-size: 20px;
  }
  .qz-observador-body {
    padding: 12px 12px 6px;
    gap: 10px;
  }
  .qz-card {
    padding: 12px;
    border-radius: 18px;
  }
  .qz-filters-grid,
  .qz-form-grid,
  .qz-recent-filters {
    grid-template-columns: minmax(0, 1fr);
  }
  .qz-modal-top-bar,
  .qz-modal-body-scroll,
  .qz-modal-results-scroll,
  .qz-modal-footer {
    padding-left: 12px;
    padding-right: 12px;
  }
}

@media (max-width: 400px) {
  .qz-hero-title {
    font-size: 18px;
  }
  .qz-hero-subtitle {
    font-size: 11px;
  }
  .qz-tab-btn {
    font-size: 11px;
    gap: 4px;
    padding: 6px 4px;
  }
  .qz-modal-footer,
  .qz-detail-footer {
    flex-direction: column;
  }
  .qz-modal-footer .qz-btn {
    width: 100%;
  }
  .qz-recent-row {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* ------------------------------------------------------------------
   MODO OSCURO — preferencias del sistema sin clase .light
   ------------------------------------------------------------------ */
@media (prefers-color-scheme: dark) {
  body:not(.light) .qz-observador-page,
  body:not(.light) .qz-observador-content {
    --background: #120f24;
    background-color: #120f24;
  }
  body:not(.light) .qz-hero-header,
  body:not(.light) .qz-modal-top-bar {
    background: linear-gradient(135deg, #1d1838 0%, #29204d 100%);
  }
  body:not(.light) .qz-card,
  body:not(.light) .qz-tabs-container,
  body:not(.light) .qz-detail-sheet,
  body:not(.light) .qz-recent-sheet,
  body:not(.light) .qz-modal-footer {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-section-title,
  body:not(.light) .qz-observation-student,
  body:not(.light) .qz-observation-text,
  body:not(.light) .qz-empty-title,
  body:not(.light) .qz-recent-row {
    color: #f7f7fd;
  }
  body:not(.light) .qz-field-icon {
    color: #b5a9ff;
  }
  body:not(.light) .qz-select-wrapper,
  body:not(.light) .qz-detail-estado-control .qz-compact-select,
  body:not(.light) .qz-auth-field,
  body:not(.light) .qz-readonly-box,
  body:not(.light) .qz-text-input,
  body:not(.light) .qz-textarea,
  body:not(.light) .qz-empty-icon,
  body:not(.light) .qz-date-badge {
    background: #241d42;
    color: #f7f7fd;
    border-color: rgba(255, 255, 255, 0.12);
  }
  body:not(.light) .qz-compact-select,
  body:not(.light) .qz-compact-select::part(text) {
    color: #f7f7fd;
  }
  body:not(.light) .qz-compact-select::part(icon) {
    color: #b5a9ff;
  }
  body:not(.light) .qz-auth-ok {
    color: #86efac;
  }
  body:not(.light) .qz-tab-btn {
    color: #9e9bb8;
  }
  body:not(.light) .qz-tab-btn.is-active {
    background: #2b2254;
    color: #b5a9ff;
  }
}

/* MODO OSCURO — clase explícita (.dark en body/html/root) */
:global(body.dark) .qz-observador-page,
:global(body.dark) .qz-observador-content,
:global(html.dark) .qz-observador-page,
:global(html.dark) .qz-observador-content,
:global(.dark) .qz-observador-page,
:global(.dark) .qz-observador-content {
  --background: #120f24;
  background-color: #120f24;
}

:global(body.dark) .qz-hero-header,
:global(body.dark) .qz-modal-top-bar,
:global(html.dark) .qz-hero-header,
:global(html.dark) .qz-modal-top-bar,
:global(.dark) .qz-hero-header,
:global(.dark) .qz-modal-top-bar {
  background: linear-gradient(135deg, #1d1838 0%, #29204d 100%);
}

:global(body.dark) .qz-card,
:global(body.dark) .qz-tabs-container,
:global(body.dark) .qz-detail-sheet,
:global(body.dark) .qz-recent-sheet,
:global(body.dark) .qz-modal-footer,
:global(html.dark) .qz-card,
:global(html.dark) .qz-tabs-container,
:global(html.dark) .qz-detail-sheet,
:global(html.dark) .qz-recent-sheet,
:global(html.dark) .qz-modal-footer,
:global(.dark) .qz-card,
:global(.dark) .qz-tabs-container,
:global(.dark) .qz-detail-sheet,
:global(.dark) .qz-recent-sheet,
:global(.dark) .qz-modal-footer {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-section-title,
:global(body.dark) .qz-observation-student,
:global(body.dark) .qz-observation-text,
:global(body.dark) .qz-empty-title,
:global(body.dark) .qz-recent-row,
:global(html.dark) .qz-section-title,
:global(html.dark) .qz-observation-student,
:global(html.dark) .qz-observation-text,
:global(html.dark) .qz-empty-title,
:global(html.dark) .qz-recent-row,
:global(.dark) .qz-section-title,
:global(.dark) .qz-observation-student,
:global(.dark) .qz-observation-text,
:global(.dark) .qz-empty-title,
:global(.dark) .qz-recent-row {
  color: #f7f7fd;
}

:global(body.dark) .qz-field-icon,
:global(html.dark) .qz-field-icon,
:global(.dark) .qz-field-icon {
  color: #b5a9ff;
}

:global(body.dark) .qz-select-wrapper,
:global(body.dark) .qz-detail-estado-control .qz-compact-select,
:global(body.dark) .qz-auth-field,
:global(body.dark) .qz-readonly-box,
:global(body.dark) .qz-text-input,
:global(body.dark) .qz-textarea,
:global(body.dark) .qz-empty-icon,
:global(body.dark) .qz-date-badge,
:global(html.dark) .qz-select-wrapper,
:global(html.dark) .qz-detail-estado-control .qz-compact-select,
:global(html.dark) .qz-auth-field,
:global(html.dark) .qz-readonly-box,
:global(html.dark) .qz-text-input,
:global(html.dark) .qz-textarea,
:global(html.dark) .qz-empty-icon,
:global(html.dark) .qz-date-badge,
:global(.dark) .qz-select-wrapper,
:global(.dark) .qz-detail-estado-control .qz-compact-select,
:global(.dark) .qz-auth-field,
:global(.dark) .qz-readonly-box,
:global(.dark) .qz-text-input,
:global(.dark) .qz-textarea,
:global(.dark) .qz-empty-icon,
:global(.dark) .qz-date-badge {
  background: #241d42;
  color: #f7f7fd;
  border-color: rgba(255, 255, 255, 0.12);
}

:global(body.dark) .qz-compact-select,
:global(body.dark) .qz-compact-select::part(text),
:global(html.dark) .qz-compact-select,
:global(html.dark) .qz-compact-select::part(text),
:global(.dark) .qz-compact-select,
:global(.dark) .qz-compact-select::part(text) {
  color: #f7f7fd;
}

:global(body.dark) .qz-compact-select::part(icon),
:global(html.dark) .qz-compact-select::part(icon),
:global(.dark) .qz-compact-select::part(icon) {
  color: #b5a9ff;
}

:global(body.dark) .qz-tab-btn,
:global(html.dark) .qz-tab-btn,
:global(.dark) .qz-tab-btn {
  color: #9e9bb8;
}

:global(body.dark) .qz-tab-btn.is-active,
:global(html.dark) .qz-tab-btn.is-active,
:global(.dark) .qz-tab-btn.is-active {
  background: #2b2254;
  color: #b5a9ff;
}

:global(body.dark) .qz-auth-ok,
:global(html.dark) .qz-auth-ok,
:global(.dark) .qz-auth-ok {
  color: #86efac;
}

:global(body.dark) .qz-tipo--convivencia,
:global(html.dark) .qz-tipo--convivencia,
:global(.dark) .qz-tipo--convivencia {
  background: #2b2254;
  color: #b5a9ff;
}

:global(body.dark) .qz-tipo--positiva,
:global(html.dark) .qz-tipo--positiva,
:global(.dark) .qz-tipo--positiva {
  background: #1d3b2e;
  color: #86efac;
}

body:not(.light) .qz-tipo--convivencia {
  background: #2b2254;
  color: #b5a9ff;
}

body:not(.light) .qz-tipo--positiva {
  background: #1d3b2e;
  color: #86efac;
}
</style>

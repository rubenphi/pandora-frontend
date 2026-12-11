<template>
  <ion-page class="ion-page qz-eval-page">
    <ion-content :fullscreen="true" class="qz-eval-content">
      <div class="qz-eval-wrapper">
        <!-- 1. CABECERA HERO QUEEZY PÚRPURA -->
        <header class="qz-hero-header">
          <div class="qz-hero-top">
            <button
              type="button"
              class="qz-back-btn"
              title="Volver al Panel"
              @click="goBack"
            >
              <ion-icon :icon="arrowBackOutline"></ion-icon>
            </button>

            <div class="qz-hero-status-pill">
              <ion-icon :icon="ribbonOutline"></ion-icon>
              <span>Configuración Institucional</span>
            </div>

            <div style="width: 44px"></div>
          </div>

          <div class="qz-hero-titles">
            <div class="qz-hero-badge-row">
              <span class="qz-hero-tag">SISTEMA ACADÉMICO</span>
              <span class="qz-hero-tag qz-hero-tag--subtle">
                AÑO LECTIVO: {{ activeYear }}
              </span>
            </div>
            <h1 class="qz-hero-title">Sistema de Evaluación</h1>
            <p class="qz-hero-subtitle">
              Configure las ponderaciones de dimensiones, escalas de notas y
              niveles de desempeño institucional.
            </p>
          </div>
        </header>

        <!-- 2. CUERPO PRINCIPAL CON ACORDEONES QUEEZY -->
        <main class="qz-main-body">
          <div class="qz-eval-container">
            <!-- ACORDEÓN 1: PONDERACIÓN DE DIMENSIONES (SER, SABER, HACER) -->
            <div class="qz-card qz-accordion-card">
              <div
                class="qz-accordion-header"
                @click="toggleSection('dimensionWeights')"
              >
                <div class="qz-accordion-header-left">
                  <div class="qz-card-icon-squircle qz-icon--purple">
                    <ion-icon :icon="optionsOutline"></ion-icon>
                  </div>
                  <div>
                    <h3 class="qz-accordion-title">
                      Ponderación de Dimensiones
                    </h3>
                    <p class="qz-accordion-sub">
                      Porcentajes que abarcan Ser, Saber y Hacer en la
                      calificación final
                    </p>
                  </div>
                </div>

                <div class="qz-accordion-header-right">
                  <span
                    class="qz-status-badge"
                    :class="
                      totalWeightPercentage === 100
                        ? 'status--active'
                        : 'status--error'
                    "
                  >
                    {{
                      totalWeightPercentage === 100
                        ? "100% Asignado"
                        : `${totalWeightPercentage}%`
                    }}
                  </span>
                  <ion-icon
                    :icon="
                      openSections.dimensionWeights
                        ? chevronUpOutline
                        : chevronDownOutline
                    "
                    class="qz-accordion-arrow"
                  ></ion-icon>
                </div>
              </div>

              <!-- CONTENIDO SECCIÓN 1 -->
              <div
                v-show="openSections.dimensionWeights"
                class="qz-accordion-content"
              >
                <!-- Medidor de Balance en Tiempo Real -->
                <div class="qz-eval-meter-card">
                  <div class="qz-eval-meter-header">
                    <div class="qz-eval-meter-title-group">
                      <span class="qz-eval-meter-label">Total Ponderado</span>
                      <span
                        class="qz-eval-meter-value"
                        :class="{
                          'is-valid': totalWeightPercentage === 100,
                          'is-invalid': totalWeightPercentage !== 100,
                        }"
                      >
                        {{ totalWeightPercentage }}%
                      </span>
                    </div>
                    <div
                      class="qz-eval-status-pill"
                      :class="{
                        'status--success': totalWeightPercentage === 100,
                        'status--error': totalWeightPercentage !== 100,
                      }"
                    >
                      <ion-icon
                        :icon="
                          totalWeightPercentage === 100
                            ? checkmarkCircle
                            : alertCircleOutline
                        "
                      ></ion-icon>
                      <span>
                        {{
                          totalWeightPercentage === 100
                            ? "Balance correcto (100%)"
                            : totalWeightPercentage < 100
                            ? `Faltan ${(100 - totalWeightPercentage).toFixed(
                                2,
                              )}%`
                            : `Excede en ${(
                                totalWeightPercentage - 100
                              ).toFixed(2)}%`
                        }}
                      </span>
                    </div>
                  </div>

                  <!-- Barra segmentada multicromática -->
                  <div class="qz-multi-progress-bar">
                    <div
                      class="qz-progress-segment qz-seg--saber"
                      :style="{
                        width:
                          Math.min(
                            Math.max(dimensionWeights.saber || 0, 0),
                            100,
                          ) + '%',
                      }"
                      title="Saber"
                    ></div>
                    <div
                      class="qz-progress-segment qz-seg--hacer"
                      :style="{
                        width:
                          Math.min(
                            Math.max(dimensionWeights.hacer || 0, 0),
                            100,
                          ) + '%',
                      }"
                      title="Hacer"
                    ></div>
                    <div
                      class="qz-progress-segment qz-seg--ser"
                      :style="{
                        width:
                          Math.min(
                            Math.max(dimensionWeights.ser || 0, 0),
                            100,
                          ) + '%',
                      }"
                      title="Ser"
                    ></div>
                  </div>

                  <div class="qz-progress-legend">
                    <div class="qz-legend-item">
                      <span class="qz-legend-dot qz-dot--saber"></span>
                      <span class="qz-legend-text"
                        >Saber:
                        <strong>{{ dimensionWeights.saber }}%</strong></span
                      >
                    </div>
                    <div class="qz-legend-item">
                      <span class="qz-legend-dot qz-dot--hacer"></span>
                      <span class="qz-legend-text"
                        >Hacer:
                        <strong>{{ dimensionWeights.hacer }}%</strong></span
                      >
                    </div>
                    <div class="qz-legend-item">
                      <span class="qz-legend-dot qz-dot--ser"></span>
                      <span class="qz-legend-text"
                        >Ser: <strong>{{ dimensionWeights.ser }}%</strong></span
                      >
                    </div>
                  </div>
                </div>

                <!-- Tarjetas de Configuración por Dimensión -->
                <div class="qz-dim-cards-grid">
                  <!-- Dimensión SABER -->
                  <div class="qz-dim-config-card qz-dim--saber">
                    <div class="qz-dim-card-header">
                      <div class="qz-dim-icon-squircle qz-icon--purple">
                        <ion-icon :icon="bookOutline"></ion-icon>
                      </div>
                      <div class="qz-dim-title-wrap">
                        <h4 class="qz-dim-title">SABER</h4>
                        <span class="qz-dim-subtitle">Dimensión Cognitiva</span>
                      </div>
                      <div class="qz-dim-badge qz-badge--saber">
                        {{ dimensionWeights.saber }}%
                      </div>
                    </div>
                    <p class="qz-dim-desc">
                      Evaluaciones conceptuales, exámenes, quices, comprensión
                      teórica y apropiación de conceptos.
                    </p>
                    <div class="qz-dim-controls">
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label">Porcentaje (%)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          v-model.number="dimensionWeights.saber"
                          class="qz-dim-number-input"
                        />
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="0.5"
                        v-model.number="dimensionWeights.saber"
                        class="qz-dim-slider qz-slider--saber"
                      />
                    </div>
                  </div>

                  <!-- Dimensión HACER -->
                  <div class="qz-dim-config-card qz-dim--hacer">
                    <div class="qz-dim-card-header">
                      <div class="qz-dim-icon-squircle qz-icon--green">
                        <ion-icon :icon="schoolOutline"></ion-icon>
                      </div>
                      <div class="qz-dim-title-wrap">
                        <h4 class="qz-dim-title">HACER</h4>
                        <span class="qz-dim-subtitle"
                          >Dimensión Procedimental</span
                        >
                      </div>
                      <div class="qz-dim-badge qz-badge--hacer">
                        {{ dimensionWeights.hacer }}%
                      </div>
                    </div>
                    <p class="qz-dim-desc">
                      Actividades prácticas, proyectos, talleres, ejercicios de
                      aplicación, laboratorios y tareas.
                    </p>
                    <div class="qz-dim-controls">
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label">Porcentaje (%)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          v-model.number="dimensionWeights.hacer"
                          class="qz-dim-number-input"
                        />
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="0.5"
                        v-model.number="dimensionWeights.hacer"
                        class="qz-dim-slider qz-slider--hacer"
                      />
                    </div>
                  </div>

                  <!-- Dimensión SER -->
                  <div class="qz-dim-config-card qz-dim--ser">
                    <div class="qz-dim-card-header">
                      <div class="qz-dim-icon-squircle qz-icon--gold">
                        <ion-icon :icon="checkmarkCircleOutline"></ion-icon>
                      </div>
                      <div class="qz-dim-title-wrap">
                        <h4 class="qz-dim-title">SER</h4>
                        <span class="qz-dim-subtitle"
                          >Dimensión Actitudinal</span
                        >
                      </div>
                      <div class="qz-dim-badge qz-badge--ser">
                        {{ dimensionWeights.ser }}%
                      </div>
                    </div>
                    <p class="qz-dim-desc">
                      Participación activa, convivencia, autoevaluación,
                      responsabilidad, puntualidad y valores.
                    </p>
                    <div class="qz-dim-controls">
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label">Porcentaje (%)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          v-model.number="dimensionWeights.ser"
                          class="qz-dim-number-input"
                        />
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="0.5"
                        v-model.number="dimensionWeights.ser"
                        class="qz-dim-slider qz-slider--ser"
                      />
                    </div>
                  </div>
                </div>

                <!-- Preajustes Rápidos -->
                <div class="qz-presets-card">
                  <span class="qz-presets-title"
                    >Ajustes rápidos predefinidos:</span
                  >
                  <div class="qz-presets-btn-row">
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetWeights(33.33, 33.33, 33.34)"
                    >
                      Partes Iguales (33.3% c/u)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetWeights(40, 40, 20)"
                    >
                      Equilibrado (40% Saber, 40% Hacer, 20% Ser)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetWeights(30, 50, 20)"
                    >
                      Práctico (30% Saber, 50% Hacer, 20% Ser)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetWeights(50, 30, 20)"
                    >
                      Teórico (50% Saber, 30% Hacer, 20% Ser)
                    </button>
                  </div>
                </div>

                <!-- Botones de Acción de Ponderación -->
                <div class="qz-eval-action-bar">
                  <button
                    type="button"
                    class="qz-eval-btn qz-eval-btn--reset"
                    @click="setEqualWeights"
                    :disabled="isSavingConfig"
                  >
                    <ion-icon :icon="refreshOutline"></ion-icon>
                    <span>Restablecer</span>
                  </button>

                  <button
                    type="button"
                    class="qz-eval-btn qz-eval-btn--save"
                    :class="{ 'is-disabled': totalWeightPercentage !== 100 }"
                    :disabled="totalWeightPercentage !== 100 || isSavingConfig"
                    @click="saveDimensionWeights"
                  >
                    <ion-spinner
                      v-if="isSavingConfig"
                      name="crescent"
                    ></ion-spinner>
                    <ion-icon v-else :icon="checkmarkOutline"></ion-icon>
                    <span>{{
                      isSavingConfig ? "Guardando..." : "Guardar Ponderación"
                    }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- ACORDEÓN 2: LÍMITES EN RECUPERACIONES (REFUERZO Y NIVELACIÓN) -->
            <div class="qz-card qz-accordion-card">
              <div
                class="qz-accordion-header"
                @click="toggleSection('recoveryLimits')"
              >
                <div class="qz-accordion-header-left">
                  <div class="qz-card-icon-squircle qz-icon--coral">
                    <ion-icon :icon="shieldCheckmarkOutline"></ion-icon>
                  </div>
                  <div>
                    <h3 class="qz-accordion-title">
                      Límites en Recuperaciones
                    </h3>
                    <p class="qz-accordion-sub">
                      Nota máxima alcanzable para actividades y promedios de
                      refuerzo y nivelación
                    </p>
                  </div>
                </div>

                <div class="qz-accordion-header-right">
                  <span class="qz-status-badge status--active">
                    Ref:
                    {{
                      Number(recoveryLimits.maxReinforcementGrade || 4).toFixed(
                        1,
                      )
                    }}
                    | Niv:
                    {{
                      Number(recoveryLimits.maxRemedialGrade || 4).toFixed(1)
                    }}
                  </span>
                  <ion-icon
                    :icon="
                      openSections.recoveryLimits
                        ? chevronUpOutline
                        : chevronDownOutline
                    "
                    class="qz-accordion-arrow"
                  ></ion-icon>
                </div>
              </div>

              <!-- CONTENIDO SECCIÓN 2 -->
              <div
                v-show="openSections.recoveryLimits"
                class="qz-accordion-content"
              >
                <!-- Banner de Explicación Pedagógica -->
                <div
                  class="qz-upcoming-banner"
                  style="
                    background: rgba(106, 90, 224, 0.06);
                    border-color: rgba(106, 90, 224, 0.2);
                  "
                >
                  <ion-icon
                    :icon="shieldCheckmarkOutline"
                    class="qz-upcoming-icon"
                    style="color: #6a5ae0"
                  ></ion-icon>
                  <div>
                    <h4>Principio de Equidad y Justicia Evaluativa</h4>
                    <p>
                      Establezca la calificación máxima obligatoria que un
                      estudiante puede obtener cuando aprueba la asignatura
                      mediante actividades de refuerzo o nivelación. Esto evita
                      que una nota de recuperación iguale injustamente el
                      esfuerzo de quienes superaron los logros en tiempo
                      ordinario.
                    </p>
                  </div>
                </div>

                <!-- Tarjetas de Refuerzo y Nivelación -->
                <div class="qz-dim-cards-grid">
                  <!-- Tarjeta REFUERZO -->
                  <div class="qz-dim-config-card qz-dim--saber">
                    <div class="qz-dim-card-header">
                      <div class="qz-dim-icon-squircle qz-icon--purple">
                        <ion-icon :icon="ribbonOutline"></ion-icon>
                      </div>
                      <div class="qz-dim-title-wrap">
                        <h4 class="qz-dim-title">REFUERZO PERIÓDICO</h4>
                        <span class="qz-dim-subtitle"
                          >Tope Máximo de Calificación</span
                        >
                      </div>
                      <div class="qz-dim-badge qz-badge--saber">
                        Máx
                        {{
                          Number(
                            recoveryLimits.maxReinforcementGrade || 4,
                          ).toFixed(1)
                        }}
                      </div>
                    </div>
                    <p class="qz-dim-desc">
                      Calificación tope para los talleres, quices y actividades
                      asignadas en planes de refuerzo y apoyo durante el
                      periodo.
                    </p>
                    <div class="qz-dim-controls">
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label"
                          >Nota Máxima (1.0 - 5.0)</label
                        >
                        <input
                          type="number"
                          min="1"
                          max="5"
                          step="0.1"
                          v-model.number="recoveryLimits.maxReinforcementGrade"
                          class="qz-dim-number-input"
                          required
                        />
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="0.1"
                        v-model.number="recoveryLimits.maxReinforcementGrade"
                        class="qz-dim-slider qz-slider--saber"
                      />
                    </div>
                  </div>

                  <!-- Tarjeta NIVELACIÓN -->
                  <div class="qz-dim-config-card qz-dim--hacer">
                    <div class="qz-dim-card-header">
                      <div class="qz-dim-icon-squircle qz-icon--green">
                        <ion-icon :icon="schoolOutline"></ion-icon>
                      </div>
                      <div class="qz-dim-title-wrap">
                        <h4 class="qz-dim-title">NIVELACIÓN FINAL</h4>
                        <span class="qz-dim-subtitle"
                          >Tope Máximo de Calificación</span
                        >
                      </div>
                      <div class="qz-dim-badge qz-badge--hacer">
                        Máx
                        {{
                          Number(recoveryLimits.maxRemedialGrade || 4).toFixed(
                            1,
                          )
                        }}
                      </div>
                    </div>
                    <p class="qz-dim-desc">
                      Calificación tope para las evaluaciones extraordinarias y
                      comisiones de nivelación al cierre de periodo o fin de
                      año.
                    </p>
                    <div class="qz-dim-controls">
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label"
                          >Nota Máxima (1.0 - 5.0)</label
                        >
                        <input
                          type="number"
                          min="1"
                          max="5"
                          step="0.1"
                          v-model.number="recoveryLimits.maxRemedialGrade"
                          class="qz-dim-number-input"
                          required
                        />
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="0.1"
                        v-model.number="recoveryLimits.maxRemedialGrade"
                        class="qz-dim-slider qz-slider--hacer"
                      />
                    </div>
                  </div>
                </div>

                <!-- Preajustes Rápidos -->
                <div class="qz-presets-card">
                  <span class="qz-presets-title"
                    >Ajustes rápidos predefinidos:</span
                  >
                  <div class="qz-presets-btn-row">
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetRecovery(4.0, 4.0)"
                    >
                      Estándar Institucional (4.0 en ambos)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetRecovery(3.0, 3.0)"
                    >
                      Aprobación Básica (3.0 en ambos)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetRecovery(4.0, 3.0)"
                    >
                      Mixto (4.0 Refuerzo / 3.0 Nivelación)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetRecovery(5.0, 5.0)"
                    >
                      Escala Completa / Sin Tope (5.0)
                    </button>
                  </div>
                </div>

                <!-- Botones de Acción de Límites -->
                <div class="qz-eval-action-bar">
                  <button
                    type="button"
                    class="qz-eval-btn qz-eval-btn--reset"
                    @click="setPresetRecovery(4.0, 4.0)"
                    :disabled="isSavingRecoveryLimits"
                  >
                    <ion-icon :icon="refreshOutline"></ion-icon>
                    <span>Restablecer (4.0)</span>
                  </button>

                  <button
                    type="button"
                    class="qz-eval-btn qz-eval-btn--save"
                    :disabled="isSavingRecoveryLimits || !isValidRecoveryLimits"
                    @click="saveRecoveryLimits"
                  >
                    <ion-spinner
                      v-if="isSavingRecoveryLimits"
                      name="crescent"
                    ></ion-spinner>
                    <ion-icon v-else :icon="checkmarkOutline"></ion-icon>
                    <span>{{
                      isSavingRecoveryLimits
                        ? "Guardando..."
                        : "Guardar Límites"
                    }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- ACORDEÓN 3: ESCALA DE CALIFICACIÓN -->
            <div class="qz-card qz-accordion-card">
              <div
                class="qz-accordion-header"
                @click="toggleSection('gradingScale')"
              >
                <div class="qz-accordion-header-left">
                  <div class="qz-card-icon-squircle qz-icon--cyan">
                    <ion-icon :icon="analyticsOutline"></ion-icon>
                  </div>
                  <div>
                    <h3 class="qz-accordion-title">Escala de Calificación</h3>
                    <p class="qz-accordion-sub">
                      Sistema numérico (1-5, 0-10, 0-100) o cualitativo (A+ a F)
                    </p>
                  </div>
                </div>

                <div class="qz-accordion-header-right">
                  <span class="qz-status-badge status--active">
                    {{
                      gradingScale.type === "letter"
                        ? "Literal (A-F)"
                        : `${gradingScale.min} a ${gradingScale.max} (Aprueba ${gradingScale.passingGrade})`
                    }}
                  </span>
                  <ion-icon
                    :icon="
                      openSections.gradingScale
                        ? chevronUpOutline
                        : chevronDownOutline
                    "
                    class="qz-accordion-arrow"
                  ></ion-icon>
                </div>
              </div>

              <!-- CONTENIDO SECCIÓN 3 -->
              <div
                v-show="openSections.gradingScale"
                class="qz-accordion-content"
              >
                <!-- Selector de Modo de Escala -->
                <div class="qz-scale-mode-selector">
                  <button
                    type="button"
                    class="qz-mode-btn"
                    :class="{ 'is-active': gradingScale.type === 'numeric' }"
                    @click="gradingScale.type = 'numeric'"
                  >
                    <ion-icon :icon="analyticsOutline"></ion-icon>
                    <span>Escala Numérica (Puntajes)</span>
                  </button>
                  <button
                    type="button"
                    class="qz-mode-btn"
                    :class="{ 'is-active': gradingScale.type === 'letter' }"
                    @click="gradingScale.type = 'letter'"
                  >
                    <ion-icon :icon="sparklesOutline"></ion-icon>
                    <span>Escala Literal (Letras A-F)</span>
                  </button>
                </div>

                <!-- SECCIÓN NUMÉRICA -->
                <template v-if="gradingScale.type === 'numeric'">
                  <!-- Espectro Visual de la Escala -->
                  <div class="qz-scale-spectrum-card">
                    <div class="qz-spectrum-header">
                      <span class="qz-spectrum-title"
                        >Espectro de Aprobación</span
                      >
                      <span class="qz-spectrum-range"
                        >Escala: {{ gradingScale.min }} a
                        {{ gradingScale.max }}</span
                      >
                    </div>

                    <div class="qz-spectrum-bar-wrap">
                      <div
                        class="qz-spectrum-zone qz-zone--fail"
                        :style="{ width: `${passingPercentagePos}%` }"
                        title="Zona Reprobatoria"
                      >
                        <span
                          class="qz-zone-label"
                          v-if="passingPercentagePos > 28"
                        >
                          Reprobado (&lt; {{ gradingScale.passingGrade }})
                        </span>
                      </div>
                      <div
                        class="qz-spectrum-zone qz-zone--pass"
                        :style="{ width: `${100 - passingPercentagePos}%` }"
                        title="Zona Aprobatoria"
                      >
                        <span
                          class="qz-zone-label"
                          v-if="100 - passingPercentagePos > 28"
                        >
                          Aprobado (&ge; {{ gradingScale.passingGrade }})
                        </span>
                      </div>
                      <div
                        class="qz-spectrum-marker"
                        :style="{ left: `${passingPercentagePos}%` }"
                      >
                        <div class="qz-marker-pin"></div>
                        <span class="qz-marker-badge"
                          >Mín. Aprueba: {{ gradingScale.passingGrade }}</span
                        >
                      </div>
                    </div>

                    <div class="qz-spectrum-legend">
                      <div class="qz-legend-item">
                        <span
                          class="qz-legend-dot"
                          style="background: #ef4444"
                        ></span>
                        <span class="qz-legend-text"
                          >Zona Reprobatoria ({{ gradingScale.min }} a &lt;
                          {{ gradingScale.passingGrade }})</span
                        >
                      </div>
                      <div class="qz-legend-item">
                        <span
                          class="qz-legend-dot"
                          style="background: #10b981"
                        ></span>
                        <span class="qz-legend-text"
                          >Zona Aprobatoria ({{ gradingScale.passingGrade }} a
                          {{ gradingScale.max }})</span
                        >
                      </div>
                    </div>
                  </div>

                  <!-- Tarjetas de Parámetros de la Escala -->
                  <div class="qz-dim-cards-grid">
                    <!-- Nota Mínima -->
                    <div class="qz-dim-config-card qz-dim--saber">
                      <div class="qz-dim-card-header">
                        <div class="qz-dim-icon-squircle qz-icon--purple">
                          <ion-icon :icon="arrowBackOutline"></ion-icon>
                        </div>
                        <div class="qz-dim-title-wrap">
                          <h4 class="qz-dim-title">NOTA MÍNIMA</h4>
                          <span class="qz-dim-subtitle">Límite inferior</span>
                        </div>
                        <div class="qz-dim-badge qz-badge--saber">
                          {{ gradingScale.min }}
                        </div>
                      </div>
                      <p class="qz-dim-desc">
                        Calificación más baja asignable a un estudiante (ej. 1.0
                        en Colombia o 0.0 en México/España).
                      </p>
                      <div class="qz-dim-controls">
                        <div class="qz-dim-input-wrap">
                          <label class="qz-dim-input-label">Valor Mínimo</label>
                          <input
                            type="number"
                            step="0.1"
                            v-model.number="gradingScale.min"
                            class="qz-dim-number-input"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- Nota Máxima -->
                    <div class="qz-dim-config-card qz-dim--hacer">
                      <div class="qz-dim-card-header">
                        <div class="qz-dim-icon-squircle qz-icon--green">
                          <ion-icon :icon="ribbonOutline"></ion-icon>
                        </div>
                        <div class="qz-dim-title-wrap">
                          <h4 class="qz-dim-title">NOTA MÁXIMA</h4>
                          <span class="qz-dim-subtitle">Límite superior</span>
                        </div>
                        <div class="qz-dim-badge qz-badge--hacer">
                          {{ gradingScale.max }}
                        </div>
                      </div>
                      <p class="qz-dim-desc">
                        Calificación más alta posible para un desempeño perfecto
                        (ej. 5.0, 10.0 o 100).
                      </p>
                      <div class="qz-dim-controls">
                        <div class="qz-dim-input-wrap">
                          <label class="qz-dim-input-label">Valor Máximo</label>
                          <input
                            type="number"
                            step="0.1"
                            v-model.number="gradingScale.max"
                            class="qz-dim-number-input"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- Nota Aprobatoria -->
                    <div class="qz-dim-config-card qz-dim--ser">
                      <div class="qz-dim-card-header">
                        <div class="qz-dim-icon-squircle qz-icon--gold">
                          <ion-icon :icon="checkmarkCircle"></ion-icon>
                        </div>
                        <div class="qz-dim-title-wrap">
                          <h4 class="qz-dim-title">NOTA MÍNIMA APROBATORIA</h4>
                          <span class="qz-dim-subtitle"
                            >Umbral de aprobación</span
                          >
                        </div>
                        <div class="qz-dim-badge qz-badge--ser">
                          {{ gradingScale.passingGrade }}
                        </div>
                      </div>
                      <p class="qz-dim-desc">
                        Nota exacta requerida para aprobar la asignatura (ej.
                        3.0 en escala 1-5, o 6.0 en escala 0-10).
                      </p>
                      <div class="qz-dim-controls">
                        <div class="qz-dim-input-wrap">
                          <label class="qz-dim-input-label"
                            >Umbral Aprobatorio</label
                          >
                          <input
                            type="number"
                            step="0.1"
                            v-model.number="gradingScale.passingGrade"
                            class="qz-dim-number-input"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- Precisión Decimal -->
                    <div class="qz-dim-config-card qz-dim--cyan">
                      <div class="qz-dim-card-header">
                        <div class="qz-dim-icon-squircle qz-icon--cyan">
                          <ion-icon :icon="optionsOutline"></ion-icon>
                        </div>
                        <div class="qz-dim-title-wrap">
                          <h4 class="qz-dim-title">PRECISIÓN DECIMAL</h4>
                          <span class="qz-dim-subtitle">Formato visual</span>
                        </div>
                        <div class="qz-dim-badge qz-badge--precision">
                          {{ gradingScale.decimals }} Dec.
                        </div>
                      </div>
                      <p class="qz-dim-desc">
                        Número de cifras decimales utilizadas para promediar y
                        mostrar calificaciones finales.
                      </p>
                      <div class="qz-dim-controls">
                        <div class="qz-decimal-options-row">
                          <button
                            type="button"
                            class="qz-decimal-btn"
                            :class="{
                              'is-selected': gradingScale.decimals === 0,
                            }"
                            @click="gradingScale.decimals = 0"
                          >
                            <strong>0 Dec.</strong>
                            <small>Ej: 4</small>
                          </button>
                          <button
                            type="button"
                            class="qz-decimal-btn"
                            :class="{
                              'is-selected': gradingScale.decimals === 1,
                            }"
                            @click="gradingScale.decimals = 1"
                          >
                            <strong>1 Dec.</strong>
                            <small>Ej: 4.5</small>
                          </button>
                          <button
                            type="button"
                            class="qz-decimal-btn"
                            :class="{
                              'is-selected': gradingScale.decimals === 2,
                            }"
                            @click="gradingScale.decimals = 2"
                          >
                            <strong>2 Dec.</strong>
                            <small>Ej: 4.50</small>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </template>

                <!-- SECCIÓN LITERAL (LETRAS) -->
                <template v-else>
                  <div
                    class="qz-upcoming-banner"
                    style="
                      background: rgba(16, 185, 129, 0.06);
                      border-color: rgba(16, 185, 129, 0.2);
                    "
                  >
                    <ion-icon
                      :icon="sparklesOutline"
                      class="qz-upcoming-icon"
                      style="color: #10b981"
                    ></ion-icon>
                    <div>
                      <h4>Escala Cualitativa / Literal (Sistema A-F)</h4>
                      <p>
                        Las calificaciones numéricas se convierten
                        automáticamente al rango de letras configurado según el
                        porcentaje obtenido por el estudiante.
                      </p>
                    </div>
                  </div>

                  <div class="qz-letters-grid">
                    <div
                      v-for="item in gradingScale.letterGrades"
                      :key="item.letter"
                      class="qz-letter-item-card"
                      :class="item.passing ? 'letter--pass' : 'letter--fail'"
                    >
                      <div class="qz-letter-circle">
                        {{ item.letter }}
                      </div>
                      <div class="qz-letter-info">
                        <h4 class="qz-letter-title">{{ item.description }}</h4>
                        <span class="qz-letter-threshold"
                          >Porcentaje &ge; {{ item.minPercentage }}%</span
                        >
                      </div>
                      <span
                        class="qz-status-badge"
                        :class="
                          item.passing ? 'status--active' : 'status--error'
                        "
                      >
                        {{ item.passing ? "Aprueba" : "Reprueba" }}
                      </span>
                    </div>
                  </div>
                </template>

                <!-- Preajustes Rápidos -->
                <div class="qz-presets-card">
                  <span class="qz-presets-title"
                    >Ajustes rápidos de escalas comunes:</span
                  >
                  <div class="qz-presets-btn-row">
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetScale('colombia_1_5')"
                    >
                      Tradicional (1.0 a 5.0 - Aprueba 3.0)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetScale('zero_to_five')"
                    >
                      Cero a Cinco (0.0 a 5.0 - Aprueba 3.0)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetScale('zero_to_ten')"
                    >
                      Decimal (0.0 a 10.0 - Aprueba 6.0)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetScale('one_to_ten')"
                    >
                      Uno a Diez (1.0 a 10.0 - Aprueba 6.0)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetScale('zero_to_hundred')"
                    >
                      Centesimal (0 a 100 - Aprueba 60)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="setPresetScale('letters_us')"
                    >
                      Literal Americana (A+ a F)
                    </button>
                  </div>
                </div>

                <!-- Botones de Acción de Escala -->
                <div class="qz-eval-action-bar">
                  <button
                    type="button"
                    class="qz-eval-btn qz-eval-btn--reset"
                    @click="setPresetScale('colombia_1_5')"
                    :disabled="isSavingGradingScale"
                  >
                    <ion-icon :icon="refreshOutline"></ion-icon>
                    <span>Restablecer (1.0 a 5.0)</span>
                  </button>

                  <button
                    type="button"
                    class="qz-eval-btn qz-eval-btn--save"
                    :disabled="isSavingGradingScale || !isValidGradingScale"
                    @click="saveGradingScale"
                  >
                    <ion-spinner
                      v-if="isSavingGradingScale"
                      name="crescent"
                    ></ion-spinner>
                    <ion-icon v-else :icon="checkmarkOutline"></ion-icon>
                    <span>{{
                      isSavingGradingScale ? "Guardando..." : "Guardar Escala"
                    }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- ACORDEÓN 4: NIVELES DE DESEMPEÑO Y MARCADORES DE COLOR -->
            <div class="qz-card qz-accordion-card">
              <div
                class="qz-accordion-header"
                @click="toggleSection('performanceLevels')"
              >
                <div class="qz-accordion-header-left">
                  <div class="qz-card-icon-squircle qz-icon--green">
                    <ion-icon :icon="ribbonOutline"></ion-icon>
                  </div>
                  <div>
                    <h3 class="qz-accordion-title">
                      Niveles de Desempeño y Marcadores de Color
                    </h3>
                    <p class="qz-accordion-sub">
                      Desempeño Superior, Alto, Básico (nota aprobatoria) y Bajo
                    </p>
                  </div>
                </div>

                <div class="qz-accordion-header-right">
                  <span class="qz-status-badge status--active">
                    4 Niveles Activos
                  </span>
                  <ion-icon
                    :icon="
                      openSections.performanceLevels
                        ? chevronUpOutline
                        : chevronDownOutline
                    "
                    class="qz-accordion-arrow"
                  ></ion-icon>
                </div>
              </div>

              <!-- CONTENIDO SECCIÓN 4 -->
              <div
                v-show="openSections.performanceLevels"
                class="qz-accordion-content"
              >
                <!-- Banner Explicativo -->
                <div
                  class="qz-upcoming-banner"
                  style="
                    background: rgba(16, 185, 129, 0.06);
                    border-color: rgba(16, 185, 129, 0.2);
                  "
                >
                  <ion-icon
                    :icon="ribbonOutline"
                    class="qz-upcoming-icon"
                    style="color: #10b981"
                  ></ion-icon>
                  <div>
                    <h4>Rangos de Desempeño Institucional</h4>
                    <p>
                      Personalice los umbrales numéricos, etiquetas y colores de
                      los marcadores para cada uno de los cuatro niveles de
                      desempeño. El <strong>Desempeño Básico</strong> debe
                      iniciar exactamente en la nota mínima aprobatoria.
                    </p>
                  </div>
                </div>

                <!-- Espectro Visual Cuadripolar -->
                <div class="qz-scale-spectrum-card">
                  <div class="qz-spectrum-header">
                    <span class="qz-spectrum-title"
                      >Espectro de Niveles de Desempeño</span
                    >
                    <button
                      type="button"
                      class="qz-preset-btn"
                      style="font-size: 11px; padding: 4px 10px"
                      @click="autoCalculatePerformanceLevels"
                      title="Calcular rangos automáticamente según la escala configurada"
                    >
                      <ion-icon
                        :icon="refreshOutline"
                        style="margin-right: 4px; vertical-align: middle"
                      ></ion-icon>
                      Auto-ajustar a escala
                    </button>
                  </div>

                  <div
                    class="qz-spectrum-bar-wrap"
                    style="height: 32px; border-radius: 16px"
                  >
                    <div
                      class="qz-spectrum-zone"
                      :style="{
                        width: `${levelSpectrumWidths.bajo}%`,
                        background: performanceLevels.bajo.color,
                      }"
                      title="Desempeño Bajo"
                    >
                      <span
                        class="qz-zone-label"
                        v-if="levelSpectrumWidths.bajo > 15"
                        >Bajo</span
                      >
                    </div>
                    <div
                      class="qz-spectrum-zone"
                      :style="{
                        width: `${levelSpectrumWidths.basico}%`,
                        background: performanceLevels.basico.color,
                      }"
                      title="Desempeño Básico"
                    >
                      <span
                        class="qz-zone-label"
                        v-if="levelSpectrumWidths.basico > 15"
                        >Básico</span
                      >
                    </div>
                    <div
                      class="qz-spectrum-zone"
                      :style="{
                        width: `${levelSpectrumWidths.alto}%`,
                        background: performanceLevels.alto.color,
                      }"
                      title="Desempeño Alto"
                    >
                      <span
                        class="qz-zone-label"
                        v-if="levelSpectrumWidths.alto > 15"
                        >Alto</span
                      >
                    </div>
                    <div
                      class="qz-spectrum-zone"
                      :style="{
                        width: `${levelSpectrumWidths.superior}%`,
                        background: performanceLevels.superior.color,
                      }"
                      title="Desempeño Superior"
                    >
                      <span
                        class="qz-zone-label"
                        v-if="levelSpectrumWidths.superior > 15"
                        >Superior</span
                      >
                    </div>
                  </div>

                  <div class="qz-spectrum-legend">
                    <div class="qz-legend-item">
                      <span
                        class="qz-legend-dot"
                        :style="{ background: performanceLevels.bajo.color }"
                      ></span>
                      <span class="qz-legend-text"
                        >{{ performanceLevels.bajo.label }}:
                        <strong
                          >{{ performanceLevels.bajo.min }} -
                          {{ performanceLevels.bajo.max }}</strong
                        ></span
                      >
                    </div>
                    <div class="qz-legend-item">
                      <span
                        class="qz-legend-dot"
                        :style="{ background: performanceLevels.basico.color }"
                      ></span>
                      <span class="qz-legend-text"
                        >{{ performanceLevels.basico.label }}:
                        <strong
                          >{{ performanceLevels.basico.min }} -
                          {{ performanceLevels.basico.max }}</strong
                        ></span
                      >
                    </div>
                    <div class="qz-legend-item">
                      <span
                        class="qz-legend-dot"
                        :style="{ background: performanceLevels.alto.color }"
                      ></span>
                      <span class="qz-legend-text"
                        >{{ performanceLevels.alto.label }}:
                        <strong
                          >{{ performanceLevels.alto.min }} -
                          {{ performanceLevels.alto.max }}</strong
                        ></span
                      >
                    </div>
                    <div class="qz-legend-item">
                      <span
                        class="qz-legend-dot"
                        :style="{
                          background: performanceLevels.superior.color,
                        }"
                      ></span>
                      <span class="qz-legend-text"
                        >{{ performanceLevels.superior.label }}:
                        <strong
                          >{{ performanceLevels.superior.min }} -
                          {{ performanceLevels.superior.max }}</strong
                        ></span
                      >
                    </div>
                  </div>
                </div>

                <!-- 4 Tarjetas de Nivel de Desempeño -->
                <div class="qz-dim-cards-grid">
                  <!-- 1. NIVEL BAJO -->
                  <div
                    class="qz-dim-config-card"
                    :style="{
                      borderLeft: `5px solid ${performanceLevels.bajo.color}`,
                    }"
                  >
                    <div class="qz-dim-card-header">
                      <div class="qz-dim-icon-squircle qz-icon--red">
                        <ion-icon :icon="alertCircleOutline"></ion-icon>
                      </div>
                      <div class="qz-dim-title-wrap">
                        <input
                          type="text"
                          v-model="performanceLevels.bajo.label"
                          class="qz-level-name-input"
                          placeholder="Nombre del nivel"
                        />
                        <span class="qz-dim-subtitle">Zona Reprobatoria</span>
                      </div>
                      <div class="qz-dim-badge qz-badge--level-bajo">
                        {{ performanceLevels.bajo.min }} -
                        {{ performanceLevels.bajo.max }}
                      </div>
                    </div>
                    <div class="qz-level-body-row">
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label">Desde</label>
                        <input
                          type="number"
                          step="0.1"
                          v-model.number="performanceLevels.bajo.min"
                          class="qz-dim-number-input"
                        />
                      </div>
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label">Hasta</label>
                        <input
                          type="number"
                          step="0.1"
                          v-model.number="performanceLevels.bajo.max"
                          class="qz-dim-number-input"
                        />
                      </div>
                      <div class="qz-dim-input-wrap qz-color-input-wrap">
                        <label class="qz-dim-input-label">Color</label>
                        <div class="qz-color-picker-group">
                          <input
                            type="color"
                            v-model="performanceLevels.bajo.color"
                            class="qz-color-swatch-input"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 2. NIVEL BÁSICO -->
                  <div
                    class="qz-dim-config-card"
                    :style="{
                      borderLeft: `5px solid ${performanceLevels.basico.color}`,
                    }"
                  >
                    <div class="qz-dim-card-header">
                      <div class="qz-dim-icon-squircle qz-icon--gold">
                        <ion-icon :icon="checkmarkCircle"></ion-icon>
                      </div>
                      <div class="qz-dim-title-wrap">
                        <input
                          type="text"
                          v-model="performanceLevels.basico.label"
                          class="qz-level-name-input"
                          placeholder="Nombre del nivel"
                        />
                        <span class="qz-dim-subtitle">Mínimo Aprobatorio</span>
                      </div>
                      <div class="qz-dim-badge qz-badge--level-basico">
                        {{ performanceLevels.basico.min }} -
                        {{ performanceLevels.basico.max }}
                      </div>
                    </div>
                    <div class="qz-level-body-row">
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label">Desde</label>
                        <input
                          type="number"
                          step="0.1"
                          v-model.number="performanceLevels.basico.min"
                          class="qz-dim-number-input"
                        />
                      </div>
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label">Hasta</label>
                        <input
                          type="number"
                          step="0.1"
                          v-model.number="performanceLevels.basico.max"
                          class="qz-dim-number-input"
                        />
                      </div>
                      <div class="qz-dim-input-wrap qz-color-input-wrap">
                        <label class="qz-dim-input-label">Color</label>
                        <div class="qz-color-picker-group">
                          <input
                            type="color"
                            v-model="performanceLevels.basico.color"
                            class="qz-color-swatch-input"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 3. NIVEL ALTO -->
                  <div
                    class="qz-dim-config-card"
                    :style="{
                      borderLeft: `5px solid ${performanceLevels.alto.color}`,
                    }"
                  >
                    <div class="qz-dim-card-header">
                      <div class="qz-dim-icon-squircle qz-icon--green">
                        <ion-icon :icon="schoolOutline"></ion-icon>
                      </div>
                      <div class="qz-dim-title-wrap">
                        <input
                          type="text"
                          v-model="performanceLevels.alto.label"
                          class="qz-level-name-input"
                          placeholder="Nombre del nivel"
                        />
                        <span class="qz-dim-subtitle">Desempeño Destacado</span>
                      </div>
                      <div class="qz-dim-badge qz-badge--level-alto">
                        {{ performanceLevels.alto.min }} -
                        {{ performanceLevels.alto.max }}
                      </div>
                    </div>
                    <div class="qz-level-body-row">
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label">Desde</label>
                        <input
                          type="number"
                          step="0.1"
                          v-model.number="performanceLevels.alto.min"
                          class="qz-dim-number-input"
                        />
                      </div>
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label">Hasta</label>
                        <input
                          type="number"
                          step="0.1"
                          v-model.number="performanceLevels.alto.max"
                          class="qz-dim-number-input"
                        />
                      </div>
                      <div class="qz-dim-input-wrap qz-color-input-wrap">
                        <label class="qz-dim-input-label">Color</label>
                        <div class="qz-color-picker-group">
                          <input
                            type="color"
                            v-model="performanceLevels.alto.color"
                            class="qz-color-swatch-input"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 4. NIVEL SUPERIOR -->
                  <div
                    class="qz-dim-config-card"
                    :style="{
                      borderLeft: `5px solid ${performanceLevels.superior.color}`,
                    }"
                  >
                    <div class="qz-dim-card-header">
                      <div class="qz-dim-icon-squircle qz-icon--emerald">
                        <ion-icon :icon="ribbonOutline"></ion-icon>
                      </div>
                      <div class="qz-dim-title-wrap">
                        <input
                          type="text"
                          v-model="performanceLevels.superior.label"
                          class="qz-level-name-input"
                          placeholder="Nombre del nivel"
                        />
                        <span class="qz-dim-subtitle">Máxima Excelencia</span>
                      </div>
                      <div class="qz-dim-badge qz-badge--level-superior">
                        {{ performanceLevels.superior.min }} -
                        {{ performanceLevels.superior.max }}
                      </div>
                    </div>
                    <div class="qz-level-body-row">
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label">Desde</label>
                        <input
                          type="number"
                          step="0.1"
                          v-model.number="performanceLevels.superior.min"
                          class="qz-dim-number-input"
                        />
                      </div>
                      <div class="qz-dim-input-wrap">
                        <label class="qz-dim-input-label">Hasta</label>
                        <input
                          type="number"
                          step="0.1"
                          v-model.number="performanceLevels.superior.max"
                          class="qz-dim-number-input"
                        />
                      </div>
                      <div class="qz-dim-input-wrap qz-color-input-wrap">
                        <label class="qz-dim-input-label">Color</label>
                        <div class="qz-color-picker-group">
                          <input
                            type="color"
                            v-model="performanceLevels.superior.color"
                            class="qz-color-swatch-input"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Preajustes Rápidos -->
                <div class="qz-presets-card">
                  <span class="qz-presets-title"
                    >Ajustes rápidos de niveles:</span
                  >
                  <div class="qz-presets-btn-row">
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="autoCalculatePerformanceLevels"
                    >
                      Distribuir según escala activa (Recomendado)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="
                        performanceLevels = {
                          bajo: {
                            min: 1.0,
                            max: 2.9,
                            label: 'Desempeño Bajo',
                            color: '#ef4444',
                          },
                          basico: {
                            min: 3.0,
                            max: 3.9,
                            label: 'Desempeño Básico',
                            color: '#f59e0b',
                          },
                          alto: {
                            min: 4.0,
                            max: 4.5,
                            label: 'Desempeño Alto',
                            color: '#10b981',
                          },
                          superior: {
                            min: 4.6,
                            max: 5.0,
                            label: 'Desempeño Superior',
                            color: '#059669',
                          },
                        }
                      "
                    >
                      Estándar Colombia 1-5 (1.0-2.9 / 3.0-3.9 / 4.0-4.5 /
                      4.6-5.0)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="
                        performanceLevels = {
                          bajo: {
                            min: 0.0,
                            max: 5.9,
                            label: 'Desempeño Bajo',
                            color: '#ef4444',
                          },
                          basico: {
                            min: 6.0,
                            max: 7.9,
                            label: 'Desempeño Básico',
                            color: '#f59e0b',
                          },
                          alto: {
                            min: 8.0,
                            max: 9.4,
                            label: 'Desempeño Alto',
                            color: '#10b981',
                          },
                          superior: {
                            min: 9.5,
                            max: 10.0,
                            label: 'Desempeño Superior',
                            color: '#059669',
                          },
                        }
                      "
                    >
                      Estándar Decimal 0-10 (0.0-5.9 / 6.0-7.9 / 8.0-9.4 /
                      9.5-10.0)
                    </button>
                    <button
                      type="button"
                      class="qz-preset-btn"
                      @click="
                        performanceLevels = {
                          bajo: {
                            min: 0,
                            max: 59,
                            label: 'Desempeño Bajo',
                            color: '#ef4444',
                          },
                          basico: {
                            min: 60,
                            max: 74,
                            label: 'Desempeño Básico',
                            color: '#f59e0b',
                          },
                          alto: {
                            min: 75,
                            max: 89,
                            label: 'Desempeño Alto',
                            color: '#10b981',
                          },
                          superior: {
                            min: 90,
                            max: 100,
                            label: 'Desempeño Superior',
                            color: '#059669',
                          },
                        }
                      "
                    >
                      Estándar Centesimal 0-100 (0-59 / 60-74 / 75-89 / 90-100)
                    </button>
                  </div>
                </div>

                <!-- Botones de Acción de Niveles -->
                <div class="qz-eval-action-bar">
                  <button
                    type="button"
                    class="qz-eval-btn qz-eval-btn--reset"
                    @click="autoCalculatePerformanceLevels"
                    :disabled="isSavingPerformanceLevels"
                  >
                    <ion-icon :icon="refreshOutline"></ion-icon>
                    <span>Restablecer</span>
                  </button>

                  <button
                    type="button"
                    class="qz-eval-btn qz-eval-btn--save"
                    :disabled="
                      isSavingPerformanceLevels || !isValidPerformanceLevels
                    "
                    @click="savePerformanceLevels"
                  >
                    <ion-spinner
                      v-if="isSavingPerformanceLevels"
                      name="crescent"
                    ></ion-spinner>
                    <ion-icon v-else :icon="checkmarkOutline"></ion-icon>
                    <span>{{
                      isSavingPerformanceLevels
                        ? "Guardando..."
                        : "Guardar Niveles"
                    }}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import axios from "axios";
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import {
  tokenHeader,
  usuarioGet,
  selectedYear,
  getAcademicConfigForYear,
} from "../globalService";
import {
  IonPage,
  IonContent,
  IonIcon,
  IonSpinner,
  alertController,
  toastController,
  onIonViewWillEnter,
} from "@ionic/vue";
import {
  arrowBackOutline,
  ribbonOutline,
  optionsOutline,
  bookOutline,
  schoolOutline,
  checkmarkCircle,
  checkmarkCircleOutline,
  alertCircleOutline,
  checkmarkOutline,
  refreshOutline,
  chevronUpOutline,
  chevronDownOutline,
  analyticsOutline,
  sparklesOutline,
  shieldCheckmarkOutline,
} from "ionicons/icons";

const router = useRouter();
const usuario = ref(null);
const instituteData = ref(null);
const isSavingConfig = ref(false);
const isSavingRecoveryLimits = ref(false);
const isSavingGradingScale = ref(false);
const isSavingPerformanceLevels = ref(false);

const activeYear = ref(selectedYear());
const hasGradesInYear = ref(false);
const gradesCountInYear = ref(0);

const openSections = ref({
  dimensionWeights: false,
  recoveryLimits: false,
  gradingScale: false,
  performanceLevels: true,
});

const toggleSection = (sectionKey) => {
  openSections.value[sectionKey] = !openSections.value[sectionKey];
};

const dimensionWeights = ref({
  saber: 33.33,
  hacer: 33.33,
  ser: 33.34,
});

const recoveryLimits = ref({
  maxReinforcementGrade: 4.0,
  maxRemedialGrade: 4.0,
});

const DEFAULT_LETTER_GRADES = [
  {
    letter: "A+",
    minPercentage: 95,
    passing: true,
    description: "Desempeño Excelente",
  },
  {
    letter: "A",
    minPercentage: 90,
    passing: true,
    description: "Desempeño Sobresaliente",
  },
  {
    letter: "B",
    minPercentage: 80,
    passing: true,
    description: "Desempeño Bueno / Alto",
  },
  {
    letter: "C",
    minPercentage: 70,
    passing: true,
    description: "Desempeño Aceptable",
  },
  {
    letter: "D",
    minPercentage: 60,
    passing: true,
    description: "Desempeño Básico Aprobatorio",
  },
  {
    letter: "F",
    minPercentage: 0,
    passing: false,
    description: "Desempeño Insuficiente / Reprobado",
  },
];

const gradingScale = ref({
  type: "numeric",
  min: 1.0,
  max: 5.0,
  passingGrade: 3.0,
  decimals: 1,
  letterGrades: JSON.parse(JSON.stringify(DEFAULT_LETTER_GRADES)),
});

const performanceLevels = ref({
  bajo: { min: 1.0, max: 2.9, label: "Desempeño Bajo", color: "#ef4444" },
  basico: { min: 3.0, max: 3.9, label: "Desempeño Básico", color: "#f59e0b" },
  alto: { min: 4.0, max: 4.5, label: "Desempeño Alto", color: "#10b981" },
  superior: {
    min: 4.6,
    max: 5.0,
    label: "Desempeño Superior",
    color: "#059669",
  },
});

const autoCalculatePerformanceLevels = () => {
  const min = Number(gradingScale.value.min) || 1.0;
  const max = Number(gradingScale.value.max) || 5.0;
  const pass = Number(gradingScale.value.passingGrade) || 3.0;
  const dec = Number(gradingScale.value.decimals) || 1;
  const step = dec === 0 ? 1 : dec === 1 ? 0.1 : 0.01;

  if (max === 5 && min === 1) {
    performanceLevels.value = {
      bajo: { min: 1.0, max: 2.9, label: "Desempeño Bajo", color: "#ef4444" },
      basico: {
        min: 3.0,
        max: 3.9,
        label: "Desempeño Básico",
        color: "#f59e0b",
      },
      alto: { min: 4.0, max: 4.5, label: "Desempeño Alto", color: "#10b981" },
      superior: {
        min: 4.6,
        max: 5.0,
        label: "Desempeño Superior",
        color: "#059669",
      },
    };
    return;
  }

  if (max === 10) {
    const bajoMax = Number((pass - step).toFixed(dec));
    const basicoMax = Number((pass + (max - pass) * 0.45).toFixed(dec));
    const altoMin = Number((basicoMax + step).toFixed(dec));
    const altoMax = Number((max - (max - pass) * 0.15).toFixed(dec));
    const supMin = Number((altoMax + step).toFixed(dec));

    performanceLevels.value = {
      bajo: {
        min: min,
        max: bajoMax,
        label: "Desempeño Bajo",
        color: "#ef4444",
      },
      basico: {
        min: pass,
        max: basicoMax,
        label: "Desempeño Básico",
        color: "#f59e0b",
      },
      alto: {
        min: altoMin,
        max: altoMax,
        label: "Desempeño Alto",
        color: "#10b981",
      },
      superior: {
        min: supMin,
        max: max,
        label: "Desempeño Superior",
        color: "#059669",
      },
    };
    return;
  }

  if (max === 100) {
    performanceLevels.value = {
      bajo: {
        min: min,
        max: pass - 1,
        label: "Desempeño Bajo",
        color: "#ef4444",
      },
      basico: {
        min: pass,
        max: pass + 14,
        label: "Desempeño Básico",
        color: "#f59e0b",
      },
      alto: {
        min: pass + 15,
        max: max - 11,
        label: "Desempeño Alto",
        color: "#10b981",
      },
      superior: {
        min: max - 10,
        max: max,
        label: "Desempeño Superior",
        color: "#059669",
      },
    };
    return;
  }

  const passingRange = max - pass;
  const bajoMax = Number((pass - step).toFixed(dec));
  const basicoMax = Number((pass + passingRange * 0.45).toFixed(dec));
  const altoMin = Number((basicoMax + step).toFixed(dec));
  const altoMax = Number((max - passingRange * 0.15).toFixed(dec));
  const supMin = Number((altoMax + step).toFixed(dec));

  performanceLevels.value = {
    bajo: { min: min, max: bajoMax, label: "Desempeño Bajo", color: "#ef4444" },
    basico: {
      min: pass,
      max: basicoMax,
      label: "Desempeño Básico",
      color: "#f59e0b",
    },
    alto: {
      min: altoMin,
      max: altoMax,
      label: "Desempeño Alto",
      color: "#10b981",
    },
    superior: {
      min: supMin,
      max: max,
      label: "Desempeño Superior",
      color: "#059669",
    },
  };
};

const levelSpectrumWidths = computed(() => {
  const min = Number(gradingScale.value.min) || 1.0;
  const max = Number(gradingScale.value.max) || 5.0;
  const total = max - min;
  if (total <= 0) return { bajo: 25, basico: 25, alto: 25, superior: 25 };

  const bMax = Number(performanceLevels.value.bajo.max) || min + total * 0.25;
  const basMax =
    Number(performanceLevels.value.basico.max) || min + total * 0.5;
  const aMax = Number(performanceLevels.value.alto.max) || min + total * 0.75;

  const wBajo = Math.max(((bMax - min) / total) * 100, 5);
  const wBasico = Math.max(((basMax - bMax) / total) * 100, 5);
  const wAlto = Math.max(((aMax - basMax) / total) * 100, 5);
  const wSup = Math.max(100 - (wBajo + wBasico + wAlto), 5);

  return {
    bajo: Math.round(wBajo),
    basico: Math.round(wBasico),
    alto: Math.round(wAlto),
    superior: Math.round(wSup),
  };
});

const isValidPerformanceLevels = computed(() => {
  const pl = performanceLevels.value;
  if (!pl || !pl.bajo || !pl.basico || !pl.alto || !pl.superior) return false;
  const bMin = Number(pl.bajo.min);
  const bMax = Number(pl.bajo.max);
  const basMin = Number(pl.basico.min);
  const basMax = Number(pl.basico.max);
  const aMin = Number(pl.alto.min);
  const aMax = Number(pl.alto.max);
  const sMin = Number(pl.superior.min);
  const sMax = Number(pl.superior.max);

  return (
    !isNaN(bMin) &&
    !isNaN(bMax) &&
    !isNaN(basMin) &&
    !isNaN(basMax) &&
    !isNaN(aMin) &&
    !isNaN(aMax) &&
    !isNaN(sMin) &&
    !isNaN(sMax) &&
    bMin <= bMax &&
    bMax < basMin &&
    basMin <= basMax &&
    basMax < aMin &&
    aMin <= aMax &&
    aMax < sMin &&
    sMin <= sMax
  );
});

const isValidRecoveryLimits = computed(() => {
  const r = Number(recoveryLimits.value.maxReinforcementGrade);
  const n = Number(recoveryLimits.value.maxRemedialGrade);
  const min = Number(gradingScale.value.min) || 1;
  const max = Number(gradingScale.value.max) || 5;
  return !isNaN(r) && r >= min && r <= max && !isNaN(n) && n >= min && n <= max;
});

const isValidGradingScale = computed(() => {
  if (gradingScale.value.type === "numeric") {
    const min = Number(gradingScale.value.min);
    const max = Number(gradingScale.value.max);
    const pass = Number(gradingScale.value.passingGrade);
    const dec = Number(gradingScale.value.decimals);
    return (
      !isNaN(min) &&
      !isNaN(max) &&
      !isNaN(pass) &&
      !isNaN(dec) &&
      min < max &&
      pass >= min &&
      pass <= max &&
      dec >= 0 &&
      dec <= 2
    );
  }
  return true;
});

const passingPercentagePos = computed(() => {
  const min = Number(gradingScale.value.min) || 0;
  const max = Number(gradingScale.value.max) || 5;
  const pass = Number(gradingScale.value.passingGrade) || 3;
  if (max <= min) return 50;
  const ratio = (pass - min) / (max - min);
  return Math.min(Math.max(Math.round(ratio * 100), 5), 95);
});

const setPresetScale = (presetKey) => {
  if (presetKey === "colombia_1_5") {
    gradingScale.value.type = "numeric";
    gradingScale.value.min = 1.0;
    gradingScale.value.max = 5.0;
    gradingScale.value.passingGrade = 3.0;
    gradingScale.value.decimals = 1;
  } else if (presetKey === "zero_to_five") {
    gradingScale.value.type = "numeric";
    gradingScale.value.min = 0.0;
    gradingScale.value.max = 5.0;
    gradingScale.value.passingGrade = 3.0;
    gradingScale.value.decimals = 1;
  } else if (presetKey === "zero_to_ten") {
    gradingScale.value.type = "numeric";
    gradingScale.value.min = 0.0;
    gradingScale.value.max = 10.0;
    gradingScale.value.passingGrade = 6.0;
    gradingScale.value.decimals = 1;
  } else if (presetKey === "one_to_ten") {
    gradingScale.value.type = "numeric";
    gradingScale.value.min = 1.0;
    gradingScale.value.max = 10.0;
    gradingScale.value.passingGrade = 6.0;
    gradingScale.value.decimals = 1;
  } else if (presetKey === "zero_to_hundred") {
    gradingScale.value.type = "numeric";
    gradingScale.value.min = 0;
    gradingScale.value.max = 100;
    gradingScale.value.passingGrade = 60;
    gradingScale.value.decimals = 0;
  } else if (presetKey === "letters_us") {
    gradingScale.value.type = "letter";
    gradingScale.value.min = 0;
    gradingScale.value.max = 100;
    gradingScale.value.passingGrade = 60;
    gradingScale.value.decimals = 0;
    gradingScale.value.letterGrades = JSON.parse(
      JSON.stringify(DEFAULT_LETTER_GRADES),
    );
  }
};

const setPresetRecovery = (reinf, rem) => {
  recoveryLimits.value = {
    maxReinforcementGrade: reinf,
    maxRemedialGrade: rem,
  };
};

const totalWeightPercentage = computed(() => {
  const s = Number(dimensionWeights.value.saber) || 0;
  const h = Number(dimensionWeights.value.hacer) || 0;
  const b = Number(dimensionWeights.value.ser) || 0;
  return Math.round((s + h + b) * 100) / 100;
});

const setPresetWeights = (saber, hacer, ser) => {
  dimensionWeights.value = { saber, hacer, ser };
};

const setEqualWeights = () => {
  setPresetWeights(33.33, 33.33, 33.34);
};

const fetchInstituteConfig = async () => {
  try {
    if (!usuario.value?.institute?.id) return;
    const instId = usuario.value.institute.id;

    // 1. Verificar si existen notas registradas en el año lectivo activo
    try {
      const statsRes = await axios.get(
        `/grades/stats/count-by-year?instituteId=${instId}&year=${activeYear.value}`,
        tokenHeader(),
      );
      hasGradesInYear.value = statsRes.data?.hasGrades || false;
      gradesCountInYear.value = statsRes.data?.count || 0;
    } catch (e) {
      console.warn("No se pudo obtener estadísticas de notas para el año:", e);
    }

    // 2. Cargar configuración institucional
    const response = await axios.get(`/institutes/${instId}`, tokenHeader());
    instituteData.value = response.data;

    // 3. Obtener configuración correspondiente al año lectivo activo
    const yearConfig = getAcademicConfigForYear(
      response.data?.academicConfig,
      activeYear.value,
    );

    if (yearConfig?.dimensionWeights) {
      const dw = yearConfig.dimensionWeights;
      dimensionWeights.value = {
        saber: Number(dw.saber ?? 33.33),
        hacer: Number(dw.hacer ?? 33.33),
        ser: Number(dw.ser ?? 33.34),
      };
    }
    if (yearConfig?.recoveryLimits) {
      const rl = yearConfig.recoveryLimits;
      recoveryLimits.value = {
        maxReinforcementGrade: Number(rl.maxReinforcementGrade ?? 4.0),
        maxRemedialGrade: Number(rl.maxRemedialGrade ?? 4.0),
      };
    }
    if (yearConfig?.gradingScale) {
      const gs = yearConfig.gradingScale;
      gradingScale.value = {
        type: gs.type || "numeric",
        min: Number(gs.min ?? 1.0),
        max: Number(gs.max ?? 5.0),
        passingGrade: Number(gs.passingGrade ?? 3.0),
        decimals: Number(gs.decimals ?? 1),
        letterGrades:
          gs.letterGrades && gs.letterGrades.length > 0
            ? gs.letterGrades
            : JSON.parse(JSON.stringify(DEFAULT_LETTER_GRADES)),
      };
    }
    if (yearConfig?.performanceLevels) {
      const pl = yearConfig.performanceLevels;
      performanceLevels.value = {
        bajo: {
          min: Number(pl.bajo?.min ?? 1.0),
          max: Number(pl.bajo?.max ?? 2.9),
          label: pl.bajo?.label || "Desempeño Bajo",
          color: pl.bajo?.color || "#ef4444",
        },
        basico: {
          min: Number(pl.basico?.min ?? 3.0),
          max: Number(pl.basico?.max ?? 3.9),
          label: pl.basico?.label || "Desempeño Básico",
          color: pl.basico?.color || "#f59e0b",
        },
        alto: {
          min: Number(pl.alto?.min ?? 4.0),
          max: Number(pl.alto?.max ?? 4.5),
          label: pl.alto?.label || "Desempeño Alto",
          color: pl.alto?.color || "#10b981",
        },
        superior: {
          min: Number(pl.superior?.min ?? 4.6),
          max: Number(pl.superior?.max ?? 5.0),
          label: pl.superior?.label || "Desempeño Superior",
          color: pl.superior?.color || "#059669",
        },
      };
    }
  } catch (error) {
    console.error("Error al cargar configuración del instituto:", error);
  }
};

const buildAcademicConfigPayload = (partial) => {
  const currentBase = instituteData.value?.academicConfig || {};
  const yearKey = String(activeYear.value);
  const existingYearConfig = currentBase.historyByYear?.[yearKey] || {};

  const currentSettings = {
    dimensionWeights: {
      saber: Number(dimensionWeights.value.saber),
      hacer: Number(dimensionWeights.value.hacer),
      ser: Number(dimensionWeights.value.ser),
    },
    recoveryLimits: {
      maxReinforcementGrade: Number(recoveryLimits.value.maxReinforcementGrade),
      maxRemedialGrade: Number(recoveryLimits.value.maxRemedialGrade),
    },
    gradingScale: {
      type: gradingScale.value.type,
      min: Number(gradingScale.value.min),
      max: Number(gradingScale.value.max),
      passingGrade: Number(gradingScale.value.passingGrade),
      decimals: Number(gradingScale.value.decimals),
      letterGrades: gradingScale.value.letterGrades,
    },
    performanceLevels: {
      bajo: { ...performanceLevels.value.bajo },
      basico: { ...performanceLevels.value.basico },
      alto: { ...performanceLevels.value.alto },
      superior: { ...performanceLevels.value.superior },
    },
  };

  const updatedYearConfig = {
    ...currentSettings,
    ...existingYearConfig,
    ...partial,
  };

  return {
    ...currentBase,
    ...partial,
    historyByYear: {
      ...(currentBase.historyByYear || {}),
      [yearKey]: updatedYearConfig,
    },
  };
};

const confirmSaveIfHasGrades = async (settingName) => {
  if (!hasGradesInYear.value) return true;
  return new Promise((resolve) => {
    alertController
      .create({
        header: "Año Lectivo en Curso",
        subHeader: `${gradesCountInYear.value} notas registradas en ${activeYear.value}`,
        message: `El colegio ya tiene calificaciones registradas en el año lectivo ${activeYear.value}. Al guardar este cambio en ${settingName}, los ajustes quedarán vinculados al año ${activeYear.value} y los históricos de años anteriores permanecerán protegidos. ¿Deseas continuar?`,
        buttons: [
          { text: "Cancelar", role: "cancel", handler: () => resolve(false) },
          { text: "Continuar y Guardar", handler: () => resolve(true) },
        ],
      })
      .then((a) => a.present());
  });
};

const saveGradingScale = async () => {
  if (!isValidGradingScale.value) {
    const alert = await alertController.create({
      header: "Escala Inválida",
      message:
        "Verifique los valores de la escala: la nota mínima debe ser menor que la nota máxima, y la nota aprobatoria debe estar dentro del rango.",
      buttons: ["Entendido"],
    });
    await alert.present();
    return;
  }

  const confirmed = await confirmSaveIfHasGrades("la Escala de Calificación");
  if (!confirmed) return;

  isSavingGradingScale.value = true;
  try {
    const minVal = Number(gradingScale.value.min);
    const maxVal = Number(gradingScale.value.max);
    const passVal = Number(gradingScale.value.passingGrade);
    const decVal = Number(gradingScale.value.decimals);

    let adjustedRecovery = null;
    if (recoveryLimits.value) {
      let rMax = Number(recoveryLimits.value.maxReinforcementGrade);
      let nMax = Number(recoveryLimits.value.maxRemedialGrade);
      if (rMax > maxVal) rMax = maxVal;
      if (nMax > maxVal) nMax = maxVal;
      adjustedRecovery = {
        maxReinforcementGrade: rMax,
        maxRemedialGrade: nMax,
      };
      recoveryLimits.value = { ...adjustedRecovery };
    }

    const partial = {
      gradingScale: {
        type: gradingScale.value.type,
        min: minVal,
        max: maxVal,
        passingGrade: passVal,
        decimals: decVal,
        letterGrades: gradingScale.value.letterGrades,
      },
      ...(adjustedRecovery ? { recoveryLimits: adjustedRecovery } : {}),
    };

    const updatedAcademicConfig = buildAcademicConfigPayload(partial);

    await axios.patch(
      `/institutes/${usuario.value.institute.id}`,
      { academicConfig: updatedAcademicConfig },
      tokenHeader(),
    );

    if (instituteData.value) {
      instituteData.value.academicConfig = updatedAcademicConfig;
    }

    const stored = JSON.parse(localStorage.getItem("usuario") || "{}");
    if (stored?.institute) {
      stored.institute.academicConfig = updatedAcademicConfig;
      localStorage.setItem("usuario", JSON.stringify(stored));
    }

    const toast = await toastController.create({
      message: "¡Escala de calificación guardada con éxito!",
      duration: 2500,
      color: "success",
      position: "bottom",
    });
    await toast.present();
  } catch (err) {
    console.error("Error al guardar escala de calificación:", err);
    const toast = await toastController.create({
      message: "No se pudo guardar la configuración. Intente de nuevo.",
      duration: 3000,
      color: "danger",
      position: "bottom",
    });
    await toast.present();
  } finally {
    isSavingGradingScale.value = false;
  }
};

const saveRecoveryLimits = async () => {
  const rGrade = Number(recoveryLimits.value.maxReinforcementGrade);
  const nGrade = Number(recoveryLimits.value.maxRemedialGrade);

  const minVal = Number(gradingScale.value.min) || 1;
  const maxVal = Number(gradingScale.value.max) || 5;

  if (
    isNaN(rGrade) ||
    rGrade < minVal ||
    rGrade > maxVal ||
    isNaN(nGrade) ||
    nGrade < minVal ||
    nGrade > maxVal
  ) {
    const alert = await alertController.create({
      header: "Valor Inválido",
      message: `Las notas máximas deben ser valores numéricos válidos entre ${minVal} y ${maxVal}.`,
      buttons: ["Entendido"],
    });
    await alert.present();
    return;
  }

  const confirmed = await confirmSaveIfHasGrades("los Límites de Recuperación");
  if (!confirmed) return;

  isSavingRecoveryLimits.value = true;
  try {
    const partial = {
      recoveryLimits: {
        maxReinforcementGrade: rGrade,
        maxRemedialGrade: nGrade,
      },
    };

    const updatedAcademicConfig = buildAcademicConfigPayload(partial);

    await axios.patch(
      `/institutes/${usuario.value.institute.id}`,
      { academicConfig: updatedAcademicConfig },
      tokenHeader(),
    );

    if (instituteData.value) {
      instituteData.value.academicConfig = updatedAcademicConfig;
    }

    const stored = JSON.parse(localStorage.getItem("usuario") || "{}");
    if (stored?.institute) {
      stored.institute.academicConfig = updatedAcademicConfig;
      localStorage.setItem("usuario", JSON.stringify(stored));
    }

    const toast = await toastController.create({
      message: "¡Límites de recuperación guardados con éxito!",
      duration: 2500,
      color: "success",
      position: "bottom",
    });
    await toast.present();
  } catch (err) {
    console.error("Error al guardar límites de recuperación:", err);
    const toast = await toastController.create({
      message: "No se pudo guardar la configuración. Intente de nuevo.",
      duration: 3000,
      color: "danger",
      position: "bottom",
    });
    await toast.present();
  } finally {
    isSavingRecoveryLimits.value = false;
  }
};

const saveDimensionWeights = async () => {
  if (totalWeightPercentage.value !== 100) {
    const alert = await alertController.create({
      header: "Ponderación Incorrecta",
      message: `La suma de las dimensiones debe ser exactamente 100%. Actualmente suma ${totalWeightPercentage.value}%.`,
      buttons: ["Entendido"],
    });
    await alert.present();
    return;
  }

  const confirmed = await confirmSaveIfHasGrades(
    "la Ponderación de Dimensiones",
  );
  if (!confirmed) return;

  isSavingConfig.value = true;
  try {
    const partial = {
      dimensionWeights: {
        saber: Number(dimensionWeights.value.saber),
        hacer: Number(dimensionWeights.value.hacer),
        ser: Number(dimensionWeights.value.ser),
      },
    };

    const updatedAcademicConfig = buildAcademicConfigPayload(partial);

    await axios.patch(
      `/institutes/${usuario.value.institute.id}`,
      { academicConfig: updatedAcademicConfig },
      tokenHeader(),
    );

    if (instituteData.value) {
      instituteData.value.academicConfig = updatedAcademicConfig;
    }

    const stored = JSON.parse(localStorage.getItem("usuario") || "{}");
    if (stored?.institute) {
      stored.institute.academicConfig = updatedAcademicConfig;
      localStorage.setItem("usuario", JSON.stringify(stored));
    }

    const toast = await toastController.create({
      message: "¡Ponderación guardada con éxito!",
      duration: 2500,
      color: "success",
      position: "bottom",
    });
    await toast.present();
  } catch (err) {
    console.error("Error al guardar ponderación:", err);
    const toast = await toastController.create({
      message: "No se pudo guardar la configuración. Intente de nuevo.",
      duration: 3000,
      color: "danger",
      position: "bottom",
    });
    await toast.present();
  } finally {
    isSavingConfig.value = false;
  }
};

const savePerformanceLevels = async () => {
  if (!isValidPerformanceLevels.value) {
    const alert = await alertController.create({
      header: "Configuración Inválida",
      message:
        "Los rangos de los niveles de desempeño no son válidos. Verifique que no haya solapamientos ni huecos entre niveles.",
      buttons: ["Entendido"],
    });
    await alert.present();
    return;
  }

  const confirmed = await confirmSaveIfHasGrades("los Niveles de Desempeño");
  if (!confirmed) return;

  isSavingPerformanceLevels.value = true;
  try {
    const partial = {
      performanceLevels: {
        bajo: { ...performanceLevels.value.bajo },
        basico: { ...performanceLevels.value.basico },
        alto: { ...performanceLevels.value.alto },
        superior: { ...performanceLevels.value.superior },
      },
    };

    const updatedAcademicConfig = buildAcademicConfigPayload(partial);

    await axios.patch(
      `/institutes/${usuario.value.institute.id}`,
      { academicConfig: updatedAcademicConfig },
      tokenHeader(),
    );

    if (instituteData.value) {
      instituteData.value.academicConfig = updatedAcademicConfig;
    }

    const stored = JSON.parse(localStorage.getItem("usuario") || "{}");
    if (stored?.institute) {
      stored.institute.academicConfig = updatedAcademicConfig;
      localStorage.setItem("usuario", JSON.stringify(stored));
    }

    const toast = await toastController.create({
      message: "¡Niveles de desempeño guardados con éxito!",
      duration: 2500,
      color: "success",
      position: "bottom",
    });
    await toast.present();
  } catch (err) {
    console.error("Error al guardar niveles de desempeño:", err);
    const toast = await toastController.create({
      message: "No se pudo guardar los niveles. Intente de nuevo.",
      duration: 3000,
      color: "danger",
      position: "bottom",
    });
    await toast.present();
  } finally {
    isSavingPerformanceLevels.value = false;
  }
};

const goBack = () => {
  router.push("/admin/panel");
};

onIonViewWillEnter(async () => {
  usuario.value = usuarioGet();
  if (usuario.value) {
    await fetchInstituteConfig();
  }
});
</script>

<style scoped>
/* ==========================================================================
   QUEEZY DESIGN SYSTEM - SISTEMA DE EVALUACIÓN
   ========================================================================== */

.qz-eval-page {
  --background: var(--qz-color-purple-bg, #efeefc);
  background-color: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-eval-content {
  --background: var(--qz-color-purple-bg, #efeefc);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}

.qz-eval-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

/* 1. HERO HEADER QUEEZY */
.qz-hero-header {
  background: linear-gradient(135deg, #6a5ae0 0%, #8b5cf6 55%, #a78bfa 100%);
  padding: clamp(20px, 4vw, 36px) clamp(16px, 4vw, 32px) clamp(30px, 6vw, 44px);
  color: #ffffff;
  border-bottom-left-radius: var(--qz-radius-xl, 28px);
  border-bottom-right-radius: var(--qz-radius-xl, 28px);
  box-shadow: 0 10px 30px rgba(106, 90, 224, 0.25);
  position: relative;
  z-index: 10;
}

.qz-hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.qz-back-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  width: 44px;
  height: 44px;
  border-radius: var(--qz-radius-md, 14px);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(8px);
  flex-shrink: 0;
}

.qz-back-btn:hover {
  background: rgba(255, 255, 255, 0.32);
  transform: translateY(-2px);
}

.qz-hero-status-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.18);
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 700;
  backdrop-filter: blur(8px);
  white-space: nowrap;
}

.qz-hero-titles {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-hero-badge-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 10px;
  margin-bottom: 4px;
}

.qz-hero-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  backdrop-filter: blur(6px);
  white-space: nowrap;
}

.qz-hero-tag--subtle {
  background: rgba(255, 255, 255, 0.28);
}

.qz-hero-tag--warning {
  background: #f59e0b;
  color: #1e1b4b;
}

.qz-hero-tag--ready {
  background: rgba(16, 185, 129, 0.35);
  color: #ffffff;
}

.qz-hero-title {
  margin: 0;
  font-size: clamp(24px, 5vw, 32px);
  font-weight: 900;
  letter-spacing: -0.5px;
  color: #ffffff;
}

.qz-hero-subtitle {
  margin: 0;
  font-size: clamp(13px, 2.5vw, 15px);
  color: rgba(255, 255, 255, 0.9);
  max-width: 600px;
  line-height: 1.45;
}

/* 2. MAIN BODY */
.qz-main-body {
  flex: 1;
  padding: clamp(16px, 3vw, 28px);
  margin-top: -12px;
  position: relative;
  z-index: 20;
}

.qz-eval-container {
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* CARDS */
.qz-card {
  background: #ffffff;
  border-radius: var(--qz-radius-xl, 24px);
  box-shadow: 0 6px 20px rgba(12, 9, 42, 0.05);
  border: 1px solid var(--qz-color-border, #e6e6e6);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

/* ACORDEONES */
.qz-accordion-card {
  overflow: hidden;
}

.qz-accordion-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  cursor: pointer;
  user-select: none;
  transition: background 0.2s ease;
  gap: 16px;
}

.qz-accordion-header:hover {
  background: #fafafa;
}

.qz-accordion-header-left {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
  min-width: 0;
}

.qz-accordion-title {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
  color: #1e1b4b;
  line-height: 1.3;
}

.qz-accordion-sub {
  margin: 2px 0 0 0;
  font-size: 13px;
  color: #64748b;
  line-height: 1.4;
}

.qz-accordion-header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.qz-accordion-arrow {
  font-size: 20px;
  color: #6a5ae0;
  transition: transform 0.2s ease;
  flex-shrink: 0;
}

.qz-accordion-content {
  padding: 0 24px 24px 24px;
  border-top: 1px solid #f1f5f9;
}

/* SQUIRCLES */
.qz-card-icon-squircle {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.qz-dim-icon-squircle {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}

.qz-icon--purple {
  background: rgba(106, 90, 224, 0.12);
  color: #6a5ae0;
}

.qz-icon--cyan {
  background: rgba(6, 182, 212, 0.12);
  color: #0891b2;
}

.qz-icon--green {
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
}

.qz-icon--gold {
  background: rgba(245, 158, 11, 0.12);
  color: #d97706;
}

.qz-icon--coral {
  background: rgba(244, 63, 94, 0.12);
  color: #f43f5e;
}

.qz-icon--red {
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
}

.qz-icon--emerald {
  background: rgba(5, 150, 105, 0.12);
  color: #059669;
}

/* BADGES & PILLS */
.qz-status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 800;
  white-space: nowrap;
  flex-shrink: 0;
  line-height: 1.25;
}

.status--active {
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
}

.status--error {
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}

.status--pending {
  background: rgba(106, 90, 224, 0.08);
  color: #6a5ae0;
}

.qz-dim-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 5px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 800;
  white-space: nowrap;
  flex-shrink: 0;
  letter-spacing: 0.3px;
}

.qz-badge--saber {
  background: rgba(106, 90, 224, 0.12);
  color: #6a5ae0;
}

.qz-badge--hacer {
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
}

.qz-badge--ser {
  background: rgba(245, 158, 11, 0.12);
  color: #d97706;
}

.qz-badge--precision {
  background: rgba(56, 189, 248, 0.15);
  color: #0284c7;
}

.qz-badge--level-bajo {
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}

.qz-badge--level-basico {
  background: rgba(245, 158, 11, 0.12);
  color: #d97706;
}

.qz-badge--level-alto {
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
}

.qz-badge--level-superior {
  background: rgba(5, 150, 105, 0.12);
  color: #047857;
}

/* MEDIDOR EN TIEMPO REAL */
.qz-eval-meter-card {
  background: #f8fafc;
  border-radius: 20px;
  padding: 20px;
  margin-top: 20px;
  margin-bottom: 24px;
  border: 1px solid #e2e8f0;
}

.qz-eval-meter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.qz-eval-meter-title-group {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.qz-eval-meter-label {
  font-size: 13px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.qz-eval-meter-value {
  font-size: 28px;
  font-weight: 900;
}

.qz-eval-meter-value.is-valid {
  color: #10b981;
}

.qz-eval-meter-value.is-invalid {
  color: #ef4444;
}

.qz-eval-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
}

.qz-eval-status-pill.status--success {
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
}

.qz-eval-status-pill.status--error {
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}

.qz-multi-progress-bar {
  display: flex;
  height: 16px;
  width: 100%;
  border-radius: 999px;
  overflow: hidden;
  background: #e2e8f0;
  margin-bottom: 14px;
}

.qz-progress-segment {
  height: 100%;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.qz-seg--saber {
  background: #6a5ae0;
}

.qz-seg--hacer {
  background: #10b981;
}

.qz-seg--ser {
  background: #f59e0b;
}

.qz-progress-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 10px;
}

.qz-legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  color: #475569;
}

.qz-legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}

.qz-dot--saber {
  background: #6a5ae0;
}

.qz-dot--hacer {
  background: #10b981;
}

.qz-dot--ser {
  background: #f59e0b;
}

/* GRID DE DIMENSIONES */
.qz-dim-cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
  margin-bottom: 24px;
}

.qz-dim-config-card {
  background: #ffffff;
  border-radius: var(--qz-radius-xl, 20px);
  padding: 18px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.05);
  border: 1.5px solid #f1f5f9;
  transition: all 0.2s ease;
}

.qz-dim-config-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(106, 90, 224, 0.1);
}

.qz-dim-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.qz-dim-title-wrap {
  flex: 1;
  min-width: 0;
}

.qz-dim-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: #1e1b4b;
}

.qz-dim-subtitle {
  font-size: 12px;
  color: #94a3b8;
  font-weight: 600;
  display: block;
}

/* INPUT NOMBRE DEL NIVEL */
.qz-level-name-input {
  width: 100%;
  display: block;
  font-family: inherit;
  font-size: 15px;
  font-weight: 800;
  color: #1e1b4b;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 6px 10px;
  margin-bottom: 4px;
  outline: none;
  box-sizing: border-box;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.qz-level-name-input:hover {
  border-color: #cbd5e1;
  background: #ffffff;
}

.qz-level-name-input:focus {
  border-color: #6a5ae0;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(106, 90, 224, 0.15);
}

.qz-level-name-input::placeholder {
  color: #94a3b8;
  font-weight: 500;
}

.qz-dim-desc {
  margin: 0 0 16px 0;
  font-size: 12.5px;
  color: #64748b;
  line-height: 1.45;
  flex: 1;
}

.qz-dim-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: #f8fafc;
  padding: 14px;
  border-radius: 14px;
}

.qz-level-body-row {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: #f8fafc;
  padding: 14px;
  border-radius: 14px;
  margin-top: 8px;
}

.qz-dim-input-wrap {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.qz-dim-input-label {
  font-size: 12.5px;
  font-weight: 700;
  color: #475569;
}

.qz-dim-number-input {
  width: 85px;
  padding: 6px 10px;
  border-radius: 10px;
  border: 1.5px solid #cbd5e1;
  font-size: 15px;
  font-weight: 800;
  text-align: right;
  color: #1e1b4b;
  background: #ffffff;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;
}

.qz-dim-number-input:focus {
  border-color: #6a5ae0;
  box-shadow: 0 0 0 3px rgba(106, 90, 224, 0.15);
}

.qz-color-input-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.qz-color-picker-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qz-color-swatch-input {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  width: 42px;
  height: 34px;
  border-radius: 8px;
  border: 2px solid #cbd5e1;
  cursor: pointer;
  background: transparent;
  padding: 2px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.qz-color-swatch-input:hover {
  transform: scale(1.05);
  border-color: #6a5ae0;
}

.qz-color-swatch-input::-webkit-color-swatch-wrapper {
  padding: 0;
  border-radius: 6px;
}

.qz-color-swatch-input::-webkit-color-swatch {
  border: none;
  border-radius: 6px;
}

.qz-color-swatch-input::-moz-color-swatch {
  border: none;
  border-radius: 6px;
}

.qz-dim-slider {
  width: 100%;
  height: 8px;
  border-radius: 4px;
  outline: none;
  -webkit-appearance: none;
  background: #e2e8f0;
  cursor: pointer;
}

.qz-slider--saber::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #6a5ae0;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(106, 90, 224, 0.4);
}

.qz-slider--hacer::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #10b981;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(16, 185, 129, 0.4);
}

.qz-slider--ser::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #f59e0b;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(245, 158, 11, 0.4);
}

/* PRESETS */
.qz-presets-card {
  background: #f8fafc;
  border-radius: 18px;
  padding: 16px;
  margin-bottom: 24px;
  border: 1px solid #e2e8f0;
}

.qz-presets-title {
  display: block;
  font-size: 12.5px;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.qz-presets-btn-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 10px;
}

.qz-preset-btn {
  padding: 8px 16px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  font-size: 12.5px;
  font-weight: 700;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  text-align: center;
  line-height: 1.35;
}

.qz-preset-btn:hover {
  background: rgba(106, 90, 224, 0.1);
  color: #6a5ae0;
  border-color: rgba(106, 90, 224, 0.3);
}

/* ACTION BAR */
.qz-eval-action-bar {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.qz-eval-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 14px;
  font-size: 14.5px;
  font-weight: 800;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
}

.qz-eval-btn--reset {
  background: #f1f5f9;
  color: #475569;
}

.qz-eval-btn--reset:hover:not(:disabled) {
  background: #e2e8f0;
  color: #1e293b;
}

.qz-eval-btn--save {
  background: linear-gradient(135deg, #6a5ae0 0%, #8b5cf6 100%);
  color: #ffffff;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.35);
}

.qz-eval-btn--save:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(106, 90, 224, 0.45);
}

.qz-eval-btn--save.is-disabled,
.qz-eval-btn--save:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* UPCOMING BANNER */
.qz-upcoming-banner {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  background: #f8fafc;
  border-radius: 18px;
  padding: 18px;
  margin-top: 16px;
  border: 1px dashed #cbd5e1;
}

.qz-upcoming-icon {
  font-size: 28px;
  color: #6a5ae0;
  flex-shrink: 0;
  margin-top: 2px;
}

.qz-upcoming-banner h4 {
  margin: 0 0 4px 0;
  font-size: 15px;
  font-weight: 800;
  color: #1e1b4b;
}

.qz-upcoming-banner p {
  margin: 0;
  font-size: 13px;
  color: #64748b;
  line-height: 1.5;
}

/* SELECTOR DE MODO DE ESCALA */
.qz-scale-mode-selector {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.qz-mode-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 18px;
  border-radius: var(--qz-radius-md, 14px);
  border: 2px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.qz-mode-btn ion-icon {
  font-size: 18px;
}

.qz-mode-btn.is-active {
  background: rgba(106, 90, 224, 0.08);
  border-color: #6a5ae0;
  color: #6a5ae0;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.12);
}

/* ESPECTRO VISUAL DE LA ESCALA */
.qz-scale-spectrum-card {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: var(--qz-radius-lg, 18px);
  padding: 20px;
  margin-bottom: 24px;
}

.qz-spectrum-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 10px;
}

.qz-spectrum-title {
  font-size: 15px;
  font-weight: 700;
  color: #1e293b;
}

.qz-spectrum-range {
  font-size: 13px;
  font-weight: 600;
  color: #6a5ae0;
  background: rgba(106, 90, 224, 0.1);
  padding: 5px 14px;
  border-radius: 20px;
  white-space: nowrap;
}

.qz-spectrum-bar-wrap {
  position: relative;
  height: 28px;
  border-radius: 14px;
  overflow: visible;
  display: flex;
  background: #e2e8f0;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.06);
  margin-bottom: 30px;
}

.qz-spectrum-zone {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: width 0.3s ease;
}

.qz-zone--fail {
  background: linear-gradient(90deg, #ef4444 0%, #f97316 100%);
  border-top-left-radius: 14px;
  border-bottom-left-radius: 14px;
}

.qz-zone--pass {
  background: linear-gradient(90deg, #10b981 0%, #059669 100%);
  border-top-right-radius: 14px;
  border-bottom-right-radius: 14px;
}

.qz-zone-label {
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.qz-spectrum-marker {
  position: absolute;
  top: -6px;
  bottom: -6px;
  width: 3px;
  background: #1e1b4b;
  transform: translateX(-50%);
  z-index: 5;
  transition: left 0.3s ease;
}

.qz-marker-pin {
  position: absolute;
  top: -4px;
  left: 50%;
  transform: translateX(-50%);
  width: 10px;
  height: 10px;
  background: #1e1b4b;
  border-radius: 50%;
}

.qz-marker-badge {
  position: absolute;
  bottom: -28px;
  left: 50%;
  transform: translateX(-50%);
  background: #1e1b4b;
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 8px;
  white-space: nowrap;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.qz-spectrum-legend {
  display: flex;
  justify-content: center;
  gap: 24px;
  flex-wrap: wrap;
}

/* OPCIONES DE DECIMALES */
.qz-decimal-options-row {
  display: flex;
  gap: 8px;
  width: 100%;
}

.qz-decimal-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 6px;
  border-radius: var(--qz-radius-sm, 10px);
  border: 1.5px solid #e2e8f0;
  background: #ffffff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.qz-decimal-btn strong {
  font-size: 13px;
  color: #1e293b;
}

.qz-decimal-btn small {
  font-size: 11px;
  color: #64748b;
  margin-top: 2px;
}

.qz-decimal-btn.is-selected {
  border-color: #6a5ae0;
  background: rgba(106, 90, 224, 0.08);
}

.qz-decimal-btn.is-selected strong {
  color: #6a5ae0;
}

/* LISTA DE LETRAS */
.qz-letters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px;
  margin-bottom: 24px;
}

.qz-letter-item-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: var(--qz-radius-md, 14px);
  border: 1.5px solid #e2e8f0;
  background: #ffffff;
}

.qz-letter-circle {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 800;
  background: rgba(106, 90, 224, 0.1);
  color: #6a5ae0;
  flex-shrink: 0;
}

.letter--fail .qz-letter-circle {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.letter--pass .qz-letter-circle {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.qz-letter-info {
  flex: 1;
  min-width: 0;
}

.qz-letter-title {
  margin: 0 0 3px 0;
  font-size: 13px;
  font-weight: 700;
  color: #1e293b;
}

.qz-letter-threshold {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
}

/* ==========================================================================
   RESPONSIVE DESIGN (PANTALLAS PEQUEÑAS)
   ========================================================================== */
@media (max-width: 640px) {
  .qz-hero-header {
    padding: 20px 16px 36px 16px;
  }

  .qz-hero-top {
    margin-bottom: 16px;
  }

  .qz-hero-status-pill {
    font-size: 12px;
    padding: 6px 12px;
  }

  .qz-main-body {
    padding: 14px 12px;
  }

  .qz-accordion-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
    padding: 16px;
  }

  .qz-accordion-header-left {
    width: 100%;
  }

  .qz-accordion-header-right {
    width: 100%;
    justify-content: space-between;
    padding-top: 10px;
    border-top: 1px dashed #e2e8f0;
  }

  .qz-accordion-content {
    padding: 0 16px 20px 16px;
  }

  .qz-dim-cards-grid {
    grid-template-columns: 1fr;
  }

  .qz-scale-mode-selector {
    flex-direction: column;
  }

  .qz-eval-action-bar {
    flex-direction: column-reverse;
  }

  .qz-eval-btn {
    width: 100%;
    justify-content: center;
  }
}

/* ==========================================================================
   DARK MODE
   ========================================================================== */
:global(body.dark) .qz-eval-page,
:global(body.dark) .qz-eval-content,
:global(html.dark) .qz-eval-page,
:global(html.dark) .qz-eval-content,
:global(.dark) .qz-eval-page,
:global(.dark) .qz-eval-content,
:global(:root[data-theme="dark"]) .qz-eval-page,
:global(:root[data-theme="dark"]) .qz-eval-content {
  --background: #120f24;
  background-color: #120f24;
}

:global(body.dark) .qz-hero-header,
:global(html.dark) .qz-hero-header,
:global(.dark) .qz-hero-header,
:global(:root[data-theme="dark"]) .qz-hero-header {
  background: linear-gradient(135deg, #1d1838 0%, #29204d 100%);
}

:global(body.dark) .qz-hero-tag,
:global(html.dark) .qz-hero-tag,
:global(.dark) .qz-hero-tag,
:global(:root[data-theme="dark"]) .qz-hero-tag {
  background: rgba(255, 255, 255, 0.12);
  color: #c4b5fd;
  border: 1px solid rgba(196, 181, 253, 0.25);
}

:global(body.dark) .qz-hero-tag--warning,
:global(html.dark) .qz-hero-tag--warning,
:global(.dark) .qz-hero-tag--warning,
:global(:root[data-theme="dark"]) .qz-hero-tag--warning {
  background: rgba(245, 158, 11, 0.25);
  color: #fcd34d;
  border: 1px solid rgba(252, 211, 77, 0.35);
}

:global(body.dark) .qz-hero-tag--ready,
:global(html.dark) .qz-hero-tag--ready,
:global(.dark) .qz-hero-tag--ready,
:global(:root[data-theme="dark"]) .qz-hero-tag--ready {
  background: rgba(16, 185, 129, 0.22);
  color: #6ee7b7;
  border: 1px solid rgba(110, 231, 183, 0.3);
}

:global(body.dark) .qz-card,
:global(html.dark) .qz-card,
:global(.dark) .qz-card,
:global(:root[data-theme="dark"]) .qz-card {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-accordion-header:hover,
:global(html.dark) .qz-accordion-header:hover,
:global(.dark) .qz-accordion-header:hover,
:global(:root[data-theme="dark"]) .qz-accordion-header:hover {
  background: #231d42;
}

@media (max-width: 640px) {
  :global(body.dark) .qz-accordion-header-right,
  :global(html.dark) .qz-accordion-header-right,
  :global(.dark) .qz-accordion-header-right,
  :global(:root[data-theme="dark"]) .qz-accordion-header-right {
    border-top-color: rgba(255, 255, 255, 0.08);
  }
}

:global(body.dark) .qz-accordion-content,
:global(html.dark) .qz-accordion-content,
:global(.dark) .qz-accordion-content,
:global(:root[data-theme="dark"]) .qz-accordion-content {
  border-top-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-accordion-title,
:global(html.dark) .qz-accordion-title,
:global(.dark) .qz-accordion-title,
:global(:root[data-theme="dark"]) .qz-accordion-title,
:global(body.dark) .qz-dim-title,
:global(html.dark) .qz-dim-title,
:global(.dark) .qz-dim-title,
:global(:root[data-theme="dark"]) .qz-dim-title,
:global(body.dark) .qz-upcoming-banner h4,
:global(html.dark) .qz-upcoming-banner h4,
:global(.dark) .qz-upcoming-banner h4,
:global(:root[data-theme="dark"]) .qz-upcoming-banner h4,
:global(body.dark) .qz-spectrum-title,
:global(html.dark) .qz-spectrum-title,
:global(.dark) .qz-spectrum-title,
:global(:root[data-theme="dark"]) .qz-spectrum-title {
  color: #ffffff;
}

:global(body.dark) .qz-accordion-sub,
:global(html.dark) .qz-accordion-sub,
:global(.dark) .qz-accordion-sub,
:global(:root[data-theme="dark"]) .qz-accordion-sub,
:global(body.dark) .qz-dim-subtitle,
:global(html.dark) .qz-dim-subtitle,
:global(.dark) .qz-dim-subtitle,
:global(:root[data-theme="dark"]) .qz-dim-subtitle,
:global(body.dark) .qz-eval-meter-label,
:global(html.dark) .qz-eval-meter-label,
:global(.dark) .qz-eval-meter-label,
:global(:root[data-theme="dark"]) .qz-eval-meter-label,
:global(body.dark) .qz-presets-title,
:global(html.dark) .qz-presets-title,
:global(.dark) .qz-presets-title,
:global(:root[data-theme="dark"]) .qz-presets-title {
  color: #9e9bb8;
}

:global(body.dark) .qz-dim-desc,
:global(html.dark) .qz-dim-desc,
:global(.dark) .qz-dim-desc,
:global(:root[data-theme="dark"]) .qz-dim-desc,
:global(body.dark) .qz-upcoming-banner p,
:global(html.dark) .qz-upcoming-banner p,
:global(.dark) .qz-upcoming-banner p,
:global(:root[data-theme="dark"]) .qz-upcoming-banner p {
  color: #b3b0cb;
}

:global(body.dark) .qz-eval-meter-card,
:global(html.dark) .qz-eval-meter-card,
:global(.dark) .qz-eval-meter-card,
:global(:root[data-theme="dark"]) .qz-eval-meter-card,
:global(body.dark) .qz-presets-card,
:global(html.dark) .qz-presets-card,
:global(.dark) .qz-presets-card,
:global(:root[data-theme="dark"]) .qz-presets-card,
:global(body.dark) .qz-dim-controls,
:global(html.dark) .qz-dim-controls,
:global(.dark) .qz-dim-controls,
:global(:root[data-theme="dark"]) .qz-dim-controls,
:global(body.dark) .qz-level-body-row,
:global(html.dark) .qz-level-body-row,
:global(.dark) .qz-level-body-row,
:global(:root[data-theme="dark"]) .qz-level-body-row,
:global(body.dark) .qz-upcoming-banner,
:global(html.dark) .qz-upcoming-banner,
:global(.dark) .qz-upcoming-banner,
:global(:root[data-theme="dark"]) .qz-upcoming-banner,
:global(body.dark) .qz-scale-spectrum-card,
:global(html.dark) .qz-scale-spectrum-card,
:global(.dark) .qz-scale-spectrum-card,
:global(:root[data-theme="dark"]) .qz-scale-spectrum-card {
  background: #28214b;
  border-color: #3b3267;
}

:global(body.dark) .qz-dim-config-card,
:global(html.dark) .qz-dim-config-card,
:global(.dark) .qz-dim-config-card,
:global(:root[data-theme="dark"]) .qz-dim-config-card {
  background: #1d1838;
  border-color: #3b3267;
}

:global(body.dark) .qz-dim-input-label,
:global(html.dark) .qz-dim-input-label,
:global(.dark) .qz-dim-input-label,
:global(:root[data-theme="dark"]) .qz-dim-input-label {
  color: #cbd5e1;
}

:global(body.dark) .qz-legend-item,
:global(html.dark) .qz-legend-item,
:global(.dark) .qz-legend-item,
:global(:root[data-theme="dark"]) .qz-legend-item {
  color: #d1d5db;
}

:global(body.dark) .qz-dim-number-input,
:global(html.dark) .qz-dim-number-input,
:global(.dark) .qz-dim-number-input,
:global(:root[data-theme="dark"]) .qz-dim-number-input {
  background: #1d1838;
  color: #ffffff;
  border-color: #3b3267;
}

:global(body.dark) .qz-level-name-input,
:global(html.dark) .qz-level-name-input,
:global(.dark) .qz-level-name-input,
:global(:root[data-theme="dark"]) .qz-level-name-input {
  color: #ffffff;
  background: #251f47;
  border-color: #3b3267;
}

:global(body.dark) .qz-level-name-input:hover,
:global(html.dark) .qz-level-name-input:hover,
:global(.dark) .qz-level-name-input:hover,
:global(:root[data-theme="dark"]) .qz-level-name-input:hover {
  border-color: #7c6ef2;
  background: #2b2452;
}

:global(body.dark) .qz-level-name-input:focus,
:global(html.dark) .qz-level-name-input:focus,
:global(.dark) .qz-level-name-input:focus,
:global(:root[data-theme="dark"]) .qz-level-name-input:focus {
  border-color: #8c7ef8;
  background: #28214b;
  box-shadow: 0 0 0 3px rgba(106, 90, 224, 0.25);
}

:global(body.dark) .qz-level-name-input::placeholder,
:global(html.dark) .qz-level-name-input::placeholder,
:global(.dark) .qz-level-name-input::placeholder,
:global(:root[data-theme="dark"]) .qz-level-name-input::placeholder {
  color: #7e78a6;
}

:global(body.dark) .qz-color-swatch-input,
:global(html.dark) .qz-color-swatch-input,
:global(.dark) .qz-color-swatch-input,
:global(:root[data-theme="dark"]) .qz-color-swatch-input {
  border-color: #3b3267;
}

:global(body.dark) .qz-multi-progress-bar,
:global(html.dark) .qz-multi-progress-bar,
:global(.dark) .qz-multi-progress-bar,
:global(:root[data-theme="dark"]) .qz-multi-progress-bar,
:global(body.dark) .qz-dim-slider,
:global(html.dark) .qz-dim-slider,
:global(.dark) .qz-dim-slider,
:global(:root[data-theme="dark"]) .qz-dim-slider,
:global(body.dark) .qz-spectrum-bar-wrap,
:global(html.dark) .qz-spectrum-bar-wrap,
:global(.dark) .qz-spectrum-bar-wrap,
:global(:root[data-theme="dark"]) .qz-spectrum-bar-wrap {
  background: #171330;
}

:global(body.dark) .qz-spectrum-marker,
:global(html.dark) .qz-spectrum-marker,
:global(.dark) .qz-spectrum-marker,
:global(:root[data-theme="dark"]) .qz-spectrum-marker,
:global(body.dark) .qz-marker-pin,
:global(html.dark) .qz-marker-pin,
:global(.dark) .qz-marker-pin,
:global(:root[data-theme="dark"]) .qz-marker-pin {
  background: #ffffff;
}

:global(body.dark) .qz-marker-badge,
:global(html.dark) .qz-marker-badge,
:global(.dark) .qz-marker-badge,
:global(:root[data-theme="dark"]) .qz-marker-badge {
  background: #0f0c20;
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.15);
}

:global(body.dark) .qz-spectrum-range,
:global(html.dark) .qz-spectrum-range,
:global(.dark) .qz-spectrum-range,
:global(:root[data-theme="dark"]) .qz-spectrum-range {
  background: rgba(124, 110, 242, 0.2);
  color: #b5a9ff;
}

:global(body.dark) .qz-preset-btn,
:global(html.dark) .qz-preset-btn,
:global(.dark) .qz-preset-btn,
:global(:root[data-theme="dark"]) .qz-preset-btn {
  background: #1d1838;
  border-color: #3b3267;
  color: #cbd5e1;
}

:global(body.dark) .qz-preset-btn:hover,
:global(html.dark) .qz-preset-btn:hover,
:global(.dark) .qz-preset-btn:hover,
:global(:root[data-theme="dark"]) .qz-preset-btn:hover {
  background: rgba(124, 110, 242, 0.2);
  color: #b5a9ff;
  border-color: #7c6ef2;
}

:global(body.dark) .qz-mode-btn,
:global(html.dark) .qz-mode-btn,
:global(.dark) .qz-mode-btn,
:global(:root[data-theme="dark"]) .qz-mode-btn {
  background: #1d1838;
  color: #cbd5e1;
  border-color: #3b3267;
}

:global(body.dark) .qz-mode-btn:hover,
:global(html.dark) .qz-mode-btn:hover,
:global(.dark) .qz-mode-btn:hover,
:global(:root[data-theme="dark"]) .qz-mode-btn:hover {
  background: #252048;
  color: #ffffff;
  border-color: #7c6ef2;
}

:global(body.dark) .qz-mode-btn.is-active,
:global(html.dark) .qz-mode-btn.is-active,
:global(.dark) .qz-mode-btn.is-active,
:global(:root[data-theme="dark"]) .qz-mode-btn.is-active {
  background: rgba(124, 110, 242, 0.2);
  border-color: #8c7ef8;
  color: #b5a9ff;
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.25);
}

:global(body.dark) .qz-decimal-btn,
:global(html.dark) .qz-decimal-btn,
:global(.dark) .qz-decimal-btn,
:global(:root[data-theme="dark"]) .qz-decimal-btn {
  background: #1d1838;
  border-color: #3b3267;
}

:global(body.dark) .qz-decimal-btn strong,
:global(html.dark) .qz-decimal-btn strong,
:global(.dark) .qz-decimal-btn strong,
:global(:root[data-theme="dark"]) .qz-decimal-btn strong {
  color: #f7f7fd;
}

:global(body.dark) .qz-decimal-btn small,
:global(html.dark) .qz-decimal-btn small,
:global(.dark) .qz-decimal-btn small,
:global(:root[data-theme="dark"]) .qz-decimal-btn small {
  color: #9e9bb8;
}

:global(body.dark) .qz-decimal-btn:hover,
:global(html.dark) .qz-decimal-btn:hover,
:global(.dark) .qz-decimal-btn:hover,
:global(:root[data-theme="dark"]) .qz-decimal-btn:hover {
  background: #252048;
  border-color: #7c6ef2;
}

:global(body.dark) .qz-decimal-btn.is-selected,
:global(html.dark) .qz-decimal-btn.is-selected,
:global(.dark) .qz-decimal-btn.is-selected,
:global(:root[data-theme="dark"]) .qz-decimal-btn.is-selected {
  background: rgba(124, 110, 242, 0.2);
  border-color: #8c7ef8;
}

:global(body.dark) .qz-decimal-btn.is-selected strong,
:global(html.dark) .qz-decimal-btn.is-selected strong,
:global(.dark) .qz-decimal-btn.is-selected strong,
:global(:root[data-theme="dark"]) .qz-decimal-btn.is-selected strong {
  color: #b5a9ff;
}

:global(body.dark) .qz-letter-item-card,
:global(html.dark) .qz-letter-item-card,
:global(.dark) .qz-letter-item-card,
:global(:root[data-theme="dark"]) .qz-letter-item-card {
  background: #1d1838;
  border-color: #3b3267;
}

:global(body.dark) .qz-letter-title,
:global(html.dark) .qz-letter-title,
:global(.dark) .qz-letter-title,
:global(:root[data-theme="dark"]) .qz-letter-title {
  color: #f7f7fd;
}

:global(body.dark) .qz-letter-threshold,
:global(html.dark) .qz-letter-threshold,
:global(.dark) .qz-letter-threshold,
:global(:root[data-theme="dark"]) .qz-letter-threshold {
  color: #9e9bb8;
}

:global(body.dark) .qz-eval-btn--reset,
:global(html.dark) .qz-eval-btn--reset,
:global(.dark) .qz-eval-btn--reset,
:global(:root[data-theme="dark"]) .qz-eval-btn--reset {
  background: #252048;
  color: #cbd5e1;
}

:global(body.dark) .qz-eval-btn--reset:hover:not(:disabled),
:global(html.dark) .qz-eval-btn--reset:hover:not(:disabled),
:global(.dark) .qz-eval-btn--reset:hover:not(:disabled),
:global(:root[data-theme="dark"]) .qz-eval-btn--reset:hover:not(:disabled) {
  background: #2f285a;
  color: #ffffff;
}

/* SQUIRCLES Y BADGES EN MODO OSCURO */
:global(body.dark) .status--active,
:global(html.dark) .status--active,
:global(.dark) .status--active,
:global(:root[data-theme="dark"]) .status--active {
  background: rgba(16, 185, 129, 0.22);
  color: #34d399;
}

:global(body.dark) .status--error,
:global(html.dark) .status--error,
:global(.dark) .status--error,
:global(:root[data-theme="dark"]) .status--error {
  background: rgba(239, 68, 68, 0.22);
  color: #f87171;
}

:global(body.dark) .status--pending,
:global(html.dark) .status--pending,
:global(.dark) .status--pending,
:global(:root[data-theme="dark"]) .status--pending {
  background: rgba(124, 110, 242, 0.22);
  color: #c4b5fd;
}

:global(body.dark) .qz-eval-status-pill.status--success,
:global(html.dark) .qz-eval-status-pill.status--success,
:global(.dark) .qz-eval-status-pill.status--success,
:global(:root[data-theme="dark"]) .qz-eval-status-pill.status--success {
  background: rgba(16, 185, 129, 0.22);
  color: #34d399;
}

:global(body.dark) .qz-eval-status-pill.status--error,
:global(html.dark) .qz-eval-status-pill.status--error,
:global(.dark) .qz-eval-status-pill.status--error,
:global(:root[data-theme="dark"]) .qz-eval-status-pill.status--error {
  background: rgba(239, 68, 68, 0.22);
  color: #f87171;
}

:global(body.dark) .qz-badge--saber,
:global(html.dark) .qz-badge--saber,
:global(.dark) .qz-badge--saber,
:global(:root[data-theme="dark"]) .qz-badge--saber {
  background: rgba(124, 110, 242, 0.22);
  color: #c4b5fd;
}

:global(body.dark) .qz-badge--hacer,
:global(html.dark) .qz-badge--hacer,
:global(.dark) .qz-badge--hacer,
:global(:root[data-theme="dark"]) .qz-badge--hacer {
  background: rgba(16, 185, 129, 0.22);
  color: #34d399;
}

:global(body.dark) .qz-badge--ser,
:global(html.dark) .qz-badge--ser,
:global(.dark) .qz-badge--ser,
:global(:root[data-theme="dark"]) .qz-badge--ser {
  background: rgba(245, 158, 11, 0.22);
  color: #fbbf24;
}

:global(body.dark) .qz-badge--precision,
:global(html.dark) .qz-badge--precision,
:global(.dark) .qz-badge--precision,
:global(:root[data-theme="dark"]) .qz-badge--precision {
  background: rgba(56, 189, 248, 0.22);
  color: #7dd3fc;
}

:global(body.dark) .qz-badge--level-bajo,
:global(html.dark) .qz-badge--level-bajo,
:global(.dark) .qz-badge--level-bajo,
:global(:root[data-theme="dark"]) .qz-badge--level-bajo {
  background: rgba(239, 68, 68, 0.22);
  color: #f87171;
}

:global(body.dark) .qz-badge--level-basico,
:global(html.dark) .qz-badge--level-basico,
:global(.dark) .qz-badge--level-basico,
:global(:root[data-theme="dark"]) .qz-badge--level-basico {
  background: rgba(245, 158, 11, 0.22);
  color: #fbbf24;
}

:global(body.dark) .qz-badge--level-alto,
:global(html.dark) .qz-badge--level-alto,
:global(.dark) .qz-badge--level-alto,
:global(:root[data-theme="dark"]) .qz-badge--level-alto {
  background: rgba(16, 185, 129, 0.22);
  color: #34d399;
}

:global(body.dark) .qz-badge--level-superior,
:global(html.dark) .qz-badge--level-superior,
:global(.dark) .qz-badge--level-superior,
:global(:root[data-theme="dark"]) .qz-badge--level-superior {
  background: rgba(5, 150, 105, 0.22);
  color: #6ee7b7;
}

:global(body.dark) .qz-icon--coral,
:global(html.dark) .qz-icon--coral,
:global(.dark) .qz-icon--coral,
:global(:root[data-theme="dark"]) .qz-icon--coral {
  background: rgba(244, 63, 94, 0.2);
  color: #fb7185;
}

:global(body.dark) .qz-icon--red,
:global(html.dark) .qz-icon--red,
:global(.dark) .qz-icon--red,
:global(:root[data-theme="dark"]) .qz-icon--red {
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
}

:global(body.dark) .qz-icon--gold,
:global(html.dark) .qz-icon--gold,
:global(.dark) .qz-icon--gold,
:global(:root[data-theme="dark"]) .qz-icon--gold {
  background: rgba(245, 158, 11, 0.2);
  color: #fbbf24;
}

:global(body.dark) .qz-icon--green,
:global(html.dark) .qz-icon--green,
:global(.dark) .qz-icon--green,
:global(:root[data-theme="dark"]) .qz-icon--green {
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
}

:global(body.dark) .qz-icon--emerald,
:global(html.dark) .qz-icon--emerald,
:global(.dark) .qz-icon--emerald,
:global(:root[data-theme="dark"]) .qz-icon--emerald {
  background: rgba(5, 150, 105, 0.2);
  color: #6ee7b7;
}

:global(body.dark) .qz-icon--cyan,
:global(html.dark) .qz-icon--cyan,
:global(.dark) .qz-icon--cyan,
:global(:root[data-theme="dark"]) .qz-icon--cyan {
  background: rgba(6, 182, 212, 0.2);
  color: #67e8f9;
}

:global(body.dark) .qz-icon--purple,
:global(html.dark) .qz-icon--purple,
:global(.dark) .qz-icon--purple,
:global(:root[data-theme="dark"]) .qz-icon--purple {
  background: rgba(106, 90, 224, 0.2);
  color: #c4b5fd;
}
</style>

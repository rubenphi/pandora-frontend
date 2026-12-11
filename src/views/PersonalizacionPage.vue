<template>
  <ion-page class="ion-page qz-brand-page">
    <ion-content :fullscreen="true" class="qz-brand-content">
      <div class="qz-brand-wrapper">
        <header class="qz-hero-header">
          <div class="qz-hero-top">
            <button
              type="button"
              class="qz-back-btn"
              title="Regresar"
              @click="goBack"
            >
              <ion-icon :icon="arrowBackOutline"></ion-icon>
            </button>

            <div class="qz-hero-status-pill">
              <ion-icon :icon="colorPaletteOutline"></ion-icon>
              <span>Datos de la institución</span>
            </div>

            <button
              v-if="puedeEditar"
              type="button"
              class="qz-action-btn"
              title="Guardar datos de la institución"
              :disabled="guardando"
              @click="guardar"
            >
              <ion-icon :icon="checkmarkOutline"></ion-icon>
            </button>
          </div>

          <div class="qz-hero-titles">
            <span class="qz-hero-tag">ADMINISTRACIÓN</span>
            <h1 class="qz-hero-title">Datos de la institución</h1>
            <p class="qz-hero-subtitle">
              Registre la información legal, contacto, directivos, identidad visual y configuración de documentos de su institución.
            </p>
          </div>
        </header>

        <main class="qz-main-body">
          <div
            class="qz-brand-container"
            :class="{ 'qz-readonly': !puedeEditar }"
          >
            <div v-if="cargando" class="qz-brand-loading">
              <ion-spinner name="crescent"></ion-spinner>
              <span>Cargando personalización…</span>
            </div>

            <template v-else>
              <section v-if="esAdminGlobal" class="qz-panel-card qz-brand-card">
                <h2 class="qz-section-title">Institución</h2>
                <label class="qz-input-label" for="institucion">
                  Seleccione la institución
                </label>
                <ion-select
                  v-model="institucionId"
                  interface="popover"
                  :interface-options="{ cssClass: 'qz-popover-filter' }"
                  class="qz-brand-select"
                  @ionChange="cargarBranding"
                >
                  <ion-select-option
                    v-for="instituto in instituciones"
                    :key="instituto.id"
                    :value="instituto.id"
                  >
                    {{ instituto.name }}
                  </ion-select-option>
                </ion-select>
              </section>

              <div class="qz-subtabs-grid" role="tablist" aria-label="Secciones de datos institucionales">
                <button
                  type="button"
                  role="tab"
                  class="qz-subtab-btn"
                  :class="{ 'is-active': activeSection === 'identidad' }"
                  @click="activeSection = 'identidad'"
                >
                  Identidad y logo
                </button>
                <button
                  type="button"
                  role="tab"
                  class="qz-subtab-btn"
                  :class="{ 'is-active': activeSection === 'legales' }"
                  @click="activeSection = 'legales'"
                >
                  Datos legales
                </button>
                <button
                  type="button"
                  role="tab"
                  class="qz-subtab-btn"
                  :class="{ 'is-active': activeSection === 'firmas' }"
                  @click="activeSection = 'firmas'"
                >
                  Firmas y directivos
                </button>
                <button
                  type="button"
                  role="tab"
                  class="qz-subtab-btn"
                  :class="{ 'is-active': activeSection === 'documentos' }"
                  @click="activeSection = 'documentos'"
                >
                  Documentos y vista
                </button>
              </div>

              <section v-show="activeSection === 'identidad'" class="qz-panel-card qz-brand-card">
                <h2 class="qz-section-title">Identidad</h2>

                <div class="qz-field">
                  <span class="qz-input-label">Logo de la institución</span>
                  <div class="qz-asset-row">
                    <div class="qz-asset-preview">
                      <img
                        v-if="assets.logo"
                        :src="assets.logo"
                        alt="Logo institucional"
                      />
                      <ion-icon v-else :icon="imageOutline"></ion-icon>
                    </div>
                    <div class="qz-asset-actions">
                      <label class="qz-btn qz-btn--outline qz-btn--sm qz-upload-btn">
                        <ion-icon :icon="cloudUploadOutline"></ion-icon>
                        Cargar logo
                        <input
                          type="file"
                          accept="image/png,image/jpeg"
                          class="qz-hidden-input"
                          :disabled="!puedeEditar"
                          @change="subirAsset('logo', $event)"
                        />
                      </label>
                      <button
                        v-if="assets.logo && puedeEditar"
                        type="button"
                        class="qz-btn qz-btn--ghost qz-btn--sm"
                        @click="borrarAsset('logo')"
                      >
                        Quitar logo
                      </button>
                      <span class="qz-field-help">PNG o JPEG · máx. 2 MB</span>
                    </div>
                  </div>
                </div>

                <div class="qz-field-grid">
                  <div class="qz-field">
                    <label class="qz-input-label" for="color-primario">Color primario</label>
                    <div class="qz-color-row">
                      <input
                        id="color-primario"
                        v-model="config.primaryColor"
                        type="color"
                        class="qz-color-picker"
                        :disabled="!puedeEditar"
                      />
                      <input
                        v-model="config.primaryColor"
                        type="text"
                        class="qz-form-input"
                        placeholder="#6A5AE0"
                        maxlength="7"
                        :disabled="!puedeEditar"
                        @input="validarColores"
                      />
                    </div>
                    <span v-if="errores.primaryColor" class="qz-field-error">
                      {{ errores.primaryColor }}
                    </span>
                    <span v-else class="qz-field-help">
                      Texto automático: {{ colorTexto(config.primaryColor) || "—" }}
                    </span>
                  </div>

                  <div class="qz-field">
                    <label class="qz-input-label" for="color-secundario">Color secundario</label>
                    <div class="qz-color-row">
                      <input
                        id="color-secundario"
                        v-model="config.secondaryColor"
                        type="color"
                        class="qz-color-picker"
                        :disabled="!puedeEditar"
                      />
                      <input
                        v-model="config.secondaryColor"
                        type="text"
                        class="qz-form-input"
                        placeholder="#5345C7"
                        maxlength="7"
                        :disabled="!puedeEditar"
                        @input="validarColores"
                      />
                    </div>
                    <span v-if="errores.secondaryColor" class="qz-field-error">
                      {{ errores.secondaryColor }}
                    </span>
                  </div>
                </div>

                <div class="qz-field-grid">
                  <div class="qz-field">
                    <label class="qz-input-label" for="municipio">Municipio / departamento</label>
                    <input
                      id="municipio"
                      v-model="config.municipality"
                      type="text"
                      class="qz-form-input"
                      placeholder="Ej. Villamil, Cauca"
                      maxlength="120"
                      :disabled="!puedeEditar"
                    />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="sitio-web">Sitio web (texto)</label>
                    <input
                      id="sitio-web"
                      v-model="config.website"
                      type="text"
                      class="qz-form-input"
                      placeholder="www.micolegio.edu.co"
                      maxlength="160"
                      :disabled="!puedeEditar"
                    />
                  </div>
                </div>
              </section>

              <section v-show="activeSection === 'legales'" class="qz-panel-card qz-brand-card">
                <h2 class="qz-section-title">Datos legales y de contacto</h2>
                <div class="qz-field-grid">
                  <div class="qz-field">
                    <label class="qz-input-label" for="dane-code">Código DANE</label>
                    <input id="dane-code" v-model="config.daneCode" type="text" class="qz-form-input" placeholder="Ej. 173870000521" maxlength="60" :disabled="!puedeEditar" />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="nit-code">NIT</label>
                    <input id="nit-code" v-model="config.nit" type="text" class="qz-form-input" placeholder="Ej. 800.028.362-5" maxlength="60" :disabled="!puedeEditar" />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="icfes-code">Código ICFES</label>
                    <input id="icfes-code" v-model="config.icfesCode" type="text" class="qz-form-input" placeholder="Ej. 016550" maxlength="60" :disabled="!puedeEditar" />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="jornada-inst">Jornada</label>
                    <input id="jornada-inst" v-model="config.jornada" type="text" class="qz-form-input" placeholder="Ej. UNICA, MAÑANA, TARDE" maxlength="60" :disabled="!puedeEditar" />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="direccion-inst">Dirección</label>
                    <input id="direccion-inst" v-model="config.address" type="text" class="qz-form-input" placeholder="Ej. Calle 12 No 4-265" maxlength="160" :disabled="!puedeEditar" />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="telefono-inst">Teléfono</label>
                    <input id="telefono-inst" v-model="config.phone" type="text" class="qz-form-input" placeholder="Ej. 321 4917446" maxlength="60" :disabled="!puedeEditar" />
                  </div>
                </div>
                <div class="qz-field" style="margin-top: 12px">
                  <label class="qz-input-label" for="resolucion-inst">Resolución de aprobación</label>
                  <input id="resolucion-inst" v-model="config.resolutionText" type="text" class="qz-form-input" placeholder="Ej. No. 1277 del 02 de Marzo de 2026" maxlength="200" :disabled="!puedeEditar" />
                </div>
              </section>

              <section v-show="activeSection === 'documentos'" class="qz-panel-card qz-brand-card">
                <h2 class="qz-section-title">Marca de agua</h2>
                <div class="qz-field-grid">
                  <div class="qz-field">
                    <label class="qz-input-label" for="marca-modo">Modo</label>
                    <ion-select
                      v-model="config.watermark.mode"
                      interface="popover"
                      :interface-options="{ cssClass: 'qz-popover-filter' }"
                      class="qz-brand-select"
                      :disabled="!puedeEditar"
                    >
                      <ion-select-option value="none">
                        Sin marca de agua
                      </ion-select-option>
                      <ion-select-option value="text">Texto</ion-select-option>
                      <ion-select-option value="image">Imagen</ion-select-option>
                    </ion-select>
                  </div>

                  <div v-if="config.watermark.mode === 'text'" class="qz-field">
                    <label class="qz-input-label" for="marca-texto">Texto</label>
                    <input
                      id="marca-texto"
                      v-model="config.watermark.text"
                      type="text"
                      class="qz-form-input"
                      placeholder="COPIA CONTROLADA"
                      maxlength="80"
                      :disabled="!puedeEditar"
                    />
                    <span v-if="errores.watermarkText" class="qz-field-error">
                      {{ errores.watermarkText }}
                    </span>
                  </div>
                </div>

                <div v-if="config.watermark.mode === 'image'" class="qz-field">
                  <span class="qz-input-label">Imagen de marca de agua</span>
                  <div class="qz-asset-row">
                    <div class="qz-asset-preview">
                      <img
                        v-if="assets.watermark"
                        :src="assets.watermark"
                        alt="Marca de agua"
                      />
                      <ion-icon v-else :icon="imageOutline"></ion-icon>
                    </div>
                    <div class="qz-asset-actions">
                      <label class="qz-btn qz-btn--outline qz-btn--sm qz-upload-btn">
                        <ion-icon :icon="cloudUploadOutline"></ion-icon>
                        Cargar imagen
                        <input
                          type="file"
                          accept="image/png,image/jpeg"
                          class="qz-hidden-input"
                          :disabled="!puedeEditar"
                          @change="subirAsset('watermark', $event)"
                        />
                      </label>
                      <button
                        v-if="assets.watermark && puedeEditar"
                        type="button"
                        class="qz-btn qz-btn--ghost qz-btn--sm"
                        @click="borrarAsset('watermark')"
                      >
                        Quitar imagen
                      </button>
                    </div>
                  </div>
                </div>

                <div v-if="config.watermark.mode !== 'none'" class="qz-field-grid qz-field-grid--three">
                  <div class="qz-field">
                    <label class="qz-input-label" for="marca-opacidad">
                      Opacidad: {{ porcentaje(config.watermark.opacity) }}
                    </label>
                    <input
                      id="marca-opacidad"
                      v-model.number="config.watermark.opacity"
                      type="range"
                      min="0.05"
                      max="0.2"
                      step="0.01"
                      class="qz-range"
                      :disabled="!puedeEditar"
                    />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="marca-rotacion">
                      Rotación: {{ config.watermark.rotation }}°
                    </label>
                    <input
                      id="marca-rotacion"
                      v-model.number="config.watermark.rotation"
                      type="range"
                      min="-90"
                      max="90"
                      step="5"
                      class="qz-range"
                      :disabled="!puedeEditar"
                    />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="marca-escala">
                      Escala: {{ config.watermark.scale }}
                    </label>
                    <input
                      id="marca-escala"
                      v-model.number="config.watermark.scale"
                      type="range"
                      min="0.5"
                      max="1"
                      step="0.05"
                      class="qz-range"
                      :disabled="!puedeEditar"
                    />
                  </div>
                </div>
              </section>

              <section v-show="activeSection === 'firmas'" class="qz-panel-card qz-brand-card">
                <h2 class="qz-section-title">Directivos y firmas</h2>
                <div class="qz-field-grid">
                  <div class="qz-field">
                    <label class="qz-input-label" for="rector-nombre">Nombre Rector / Rectora</label>
                    <input id="rector-nombre" v-model="config.rectorName" type="text" class="qz-form-input" placeholder="Nombre completo" maxlength="120" :disabled="!puedeEditar" />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="rector-doc">Cédula Rector / Rectora</label>
                    <input id="rector-doc" v-model="config.rectorDocument" type="text" class="qz-form-input" placeholder="Ej. CC. 28984755" maxlength="40" :disabled="!puedeEditar" />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="rector-cargo">Cargo Rectoría</label>
                    <input id="rector-cargo" v-model="config.rectorTitle" type="text" class="qz-form-input" placeholder="Ej. RECTORA / RECTOR" maxlength="60" :disabled="!puedeEditar" />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="sec-nombre">Nombre Secretario / Secretaria</label>
                    <input id="sec-nombre" v-model="config.secretaryName" type="text" class="qz-form-input" placeholder="Nombre completo" maxlength="120" :disabled="!puedeEditar" />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="sec-doc">Cédula Secretario / Secretaria</label>
                    <input id="sec-doc" v-model="config.secretaryDocument" type="text" class="qz-form-input" placeholder="Ej. CC. 1111453087" maxlength="40" :disabled="!puedeEditar" />
                  </div>
                  <div class="qz-field">
                    <label class="qz-input-label" for="sec-cargo">Cargo Secretaría</label>
                    <input id="sec-cargo" v-model="config.secretaryTitle" type="text" class="qz-form-input" placeholder="Ej. SECRETARIO / SECRETARIA" maxlength="60" :disabled="!puedeEditar" />
                  </div>
                </div>
                <template v-if="puedeEditar">
                  <div
                    v-for="firma in firmas"
                    :key="firma.key"
                    class="qz-firma-row"
                    style="margin-top: 14px"
                  >
                  <div class="qz-field">
                    <label class="qz-input-label" :for="`firma-${firma.key}`">
                      {{ firma.label }} (texto)
                    </label>
                    <input
                      :id="`firma-${firma.key}`"
                      v-model="config.signatures[firma.key]"
                      type="text"
                      class="qz-form-input"
                      placeholder="Nombre y cargo"
                      maxlength="120"
                      :disabled="!puedeEditar"
                    />
                  </div>
                  <div class="qz-field">
                    <span class="qz-input-label">Imagen de firma</span>
                    <div class="qz-asset-row">
                      <div class="qz-asset-preview qz-asset-preview--firma">
                        <img
                          v-if="assets[firma.asset]"
                          :src="assets[firma.asset]"
                          :alt="firma.label"
                        />
                        <ion-icon v-else :icon="imageOutline"></ion-icon>
                      </div>
                      <div class="qz-asset-actions">
                        <label class="qz-btn qz-btn--outline qz-btn--sm qz-upload-btn">
                          <ion-icon :icon="cloudUploadOutline"></ion-icon>
                          Cargar
                          <input
                            type="file"
                            accept="image/png,image/jpeg"
                            class="qz-hidden-input"
                            :disabled="!puedeEditar"
                            @change="subirAsset(firma.asset, $event)"
                          />
                        </label>
                        <button
                          v-if="assets[firma.asset] && puedeEditar"
                          type="button"
                          class="qz-btn qz-btn--ghost qz-btn--sm"
                          @click="borrarAsset(firma.asset)"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  </div>
                  </div>
                </template>
              </section>

              <section v-show="activeSection === 'documentos'" class="qz-panel-card qz-brand-card">
                <h2 class="qz-section-title">Aplicar a documentos</h2>
                <div class="qz-toggle-group">
                  <div
                    v-for="tipo in tiposDocumento"
                    :key="tipo.key"
                    class="qz-toggle-row"
                  >
                    <span>{{ tipo.label }}</span>
                    <ion-toggle
                      :checked="config.applyTo[tipo.key] !== false"
                      :disabled="!puedeEditar"
                      @ionChange="config.applyTo[tipo.key] = $event.detail.checked"
                    ></ion-toggle>
                  </div>
                </div>
              </section>

              <section v-show="activeSection === 'documentos'" class="qz-panel-card qz-brand-card">
                <h2 class="qz-section-title">Vista previa del boletín</h2>
                <div class="qz-preview-wrap">
                  <article class="qz-preview-sheet" :style="estilosVistaPrevia">
                    <div class="qz-preview-wave qz-preview-wave--top-soft"></div>
                    <div class="qz-preview-wave qz-preview-wave--top"></div>

                    <header class="qz-preview-header">
                      <img v-if="branding.logo" :src="branding.logo" alt="Logo" />
                      <div class="qz-preview-identity">
                        <strong>{{ branding.instituteName || "Institución educativa" }}</strong>
                        <small v-if="branding.municipality">
                          {{ branding.municipality }}
                        </small>
                      </div>
                      <div class="qz-preview-badges">
                        <span class="qz-preview-badge qz-preview-badge--title">INFORME VALORATIVO</span>
                        <span class="qz-preview-badge qz-preview-badge--period">PERIODO 1 · 2026</span>
                      </div>
                    </header>

                    <section class="qz-preview-meta">
                      <div>
                        <small>ESTUDIANTE</small>
                        <strong>Pedro Perez Perez</strong>
                        <span>TI 1011011011 · Cód: 1011011011</span>
                        <em>Grado: 501</em>
                      </div>
                      <div>
                        <small>DATOS DEL INFORME</small>
                        <span>Sede: Principal</span>
                        <span>Periodo: Periodo 1 · Año: 2026</span>
                        <span>Emisión: 2026-11-30 · Página: 1 de 1</span>
                      </div>
                    </section>

                    <div class="qz-preview-table">
                      <div class="qz-preview-table-head">
                        <span>ÁREAS / ASIGNATURAS</span>
                        <span>FALL</span>
                        <span>IHS</span>
                        <span>NOTA</span>
                        <span>DESEMPEÑO</span>
                      </div>
                      <div v-for="area in areasEjemplo" :key="area.nombre" class="qz-preview-table-row">
                        <span>{{ area.nombre }}</span>
                        <span>{{ area.fall }}</span>
                        <span>{{ area.ihs }}</span>
                        <span>{{ area.nota }}</span>
                        <span
                          class="qz-preview-badge"
                          :style="{
                            background: colorNivelDesempeno(area.desempeno),
                            color: colorTexto(colorNivelDesempeno(area.desempeno)),
                          }"
                        >{{ nivelDesempeno(area.desempeno).shortLabel }}</span>
                      </div>
                    </div>

                    <div class="qz-preview-metrics">
                      <div><small>PROMEDIO GENERAL</small><strong>4,30</strong></div>
                      <div><small>PUESTO EN EL GRADO</small><strong>6°</strong></div>
                      <div><small>LLEGADAS TARDE</small><strong>-</strong></div>
                    </div>

                    <div class="qz-preview-observations">
                      <small>OBSERVACIONES</small>
                    </div>

                    <div class="qz-preview-scale" :title="escalaDesempenoTexto">
                      <span class="qz-preview-scale-title">ESCALA MEN</span>
                      <span
                        v-for="nivel in nivelesDesempeno"
                        :key="nivel.clave"
                        class="qz-preview-scale-chip"
                        :style="{
                          background: nivel.color,
                          color: colorTexto(nivel.color),
                        }"
                      >{{ nivel.shortLabel }} {{ rangoDesempeno(nivel) }}</span>
                    </div>

                    <div class="qz-preview-firmas">
                      <div v-for="firma in firmasVistaPrevia" :key="firma.key">
                        <img v-if="branding.signatures[firma.key].image" :src="branding.signatures[firma.key].image" alt="" />
                        <span>{{ branding.signatures[firma.key].text || firma.label }}</span>
                      </div>
                    </div>

                    <div class="qz-preview-wave qz-preview-wave--bottom-soft"></div>
                    <div class="qz-preview-wave qz-preview-wave--bottom"></div>
                    <div class="qz-preview-pie">
                      <span v-if="branding.website">{{ branding.website }}</span>
                    </div>

                    <div
                      v-if="
                        branding.watermark.mode === 'text' ||
                        (branding.watermark.mode === 'image' && branding.watermark.image)
                      "
                      class="qz-preview-watermark"
                      :style="estiloMarcaAgua"
                    >
                      <img
                        v-if="branding.watermark.mode === 'image' && branding.watermark.image"
                        :src="branding.watermark.image"
                        alt=""
                        @load="
                          proporcionMarca =
                            $event.target.naturalWidth / Math.max(1, $event.target.naturalHeight)
                        "
                      />
                      <span v-else>{{ branding.watermark.text || "MARCA DE AGUA" }}</span>
                    </div>
                  </article>
                </div>
                <p class="qz-field-help">
                  La vista previa usa la configuración guardada o los valores actuales del formulario.
                </p>
              </section>

              <div class="qz-brand-footer">
                <button
                  v-if="puedeEditar"
                  type="button"
                  class="qz-btn qz-btn--primary qz-btn--lg"
                  :disabled="guardando"
                  @click="guardar"
                >
                  {{ guardando ? "Guardando…" : "Guardar datos" }}
                </button>
                <p v-else class="qz-field-help">
                  Modo solo lectura: el administrador/rector edita la identidad y carga la firma del rector.
                </p>
              </div>
            </template>
          </div>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import axios from "axios";
import { computed, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import {
  IonContent,
  IonIcon,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonToggle,
  alertController,
  onIonViewWillEnter,
} from "@ionic/vue";
import {
  arrowBackOutline,
  checkmarkOutline,
  cloudUploadOutline,
  colorPaletteOutline,
  imageOutline,
} from "ionicons/icons";
import { selectedYear, tokenHeader, usuarioGet } from "../globalService";
import {
  DOCUMENT_TYPES,
  colorTextoContraste,
  formatPerformancePalette,
  mezclarColor,
  resolveDocumentBranding,
  resolvePerformancePalette,
  validarBranding,
} from "../utils/documentBranding";

const router = useRouter();
const cargando = ref(true);
const guardando = ref(false);
const activeSection = ref("identidad");
const usuario = ref(usuarioGet() || {});
const instituciones = ref([]);
const institucionId = ref(usuario.value?.institute?.id ?? null);
// Espejo local de `institute.academicConfig`, fuente de los colores de desempeño.
const configAcademica = ref(usuario.value?.institute?.academicConfig ?? null);
const config = reactive({
  logoPath: null,
  primaryColor: "",
  secondaryColor: "",
  municipality: "",
  website: "",
  daneCode: "",
  nit: "",
  icfesCode: "",
  resolutionText: "",
  jornada: "",
  address: "",
  phone: "",
  rectorName: "",
  rectorDocument: "",
  rectorTitle: "",
  secretaryName: "",
  secretaryDocument: "",
  secretaryTitle: "",
  watermark: {
    mode: "none",
    text: "",
    path: null,
    opacity: 0.12,
    rotation: -35,
    scale: 0.8,
    repeat: true,
  },
  signatures: { rector: "", director: "" },
  applyTo: DOCUMENT_TYPES.reduce((acc, { key }) => {
    acc[key] = true;
    return acc;
  }, {}),
});
const assets = reactive({
  logo: null,
  watermark: null,
  signatureRector: null,
  signatureDirector: null,
});
const errores = reactive({});
const tiposDocumento = DOCUMENT_TYPES;
// El formulario solo expone la firma de Rectoría. `signatures.director` se
// conserva en el contrato como dato heredado, pero ya no se edita ni se muestra.
const firmas = [
  { key: "rector", label: "Rectoría", asset: "signatureRector" },
];
// La vista previa sí muestra ambas firmas del boletín, aunque el formulario
// solo permita cargar la firma de Rectoría.
const firmasVistaPrevia = [
  { key: "rector", label: "Firma Rectoría" },
  { key: "director", label: "Director de Grado" },
];
const areasEjemplo = [
  { nombre: "Matemáticas", fall: "-", ihs: "4", nota: "4,2", desempeno: "ALTO" },
  { nombre: "Lenguaje", fall: "1", ihs: "4", nota: "3,9", desempeno: "BÁSICO" },
  { nombre: "Ciencias", fall: "-", ihs: "3", nota: "4,5", desempeno: "SUPERIOR" },
];
const claveDesempeno = (valor) =>
  String(valor || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const rolActual = computed(() =>
  String(usuario.value?.rol || "").trim().toLowerCase(),
);

const esAdminGlobal = computed(
  () => rolActual.value === "admin" || rolActual.value === "superadmin",
);
// `director` es el rector: el mayor cargo del sistema por debajo de Admin.
const esRector = computed(() => rolActual.value === "director");
// Admin y rector editan y cargan la firma. El marcador `directorCurso` solo existe
// en UserToCourse y no otorga permisos de personalización.
const puedeEditar = computed(() => esAdminGlobal.value || esRector.value);

const branding = computed(() =>
  resolveDocumentBranding(
    { config, assets },
    { instituteName: institucionNombre.value, type: "officialReports" },
  ),
);

const nivelesDesempeno = computed(() =>
  resolvePerformancePalette(configAcademica.value, selectedYear()),
);
const nivelDesempeno = (valor) =>
  nivelesDesempeno.value.find(
    (nivel) => nivel.clave === claveDesempeno(valor),
  ) || nivelesDesempeno.value[0];
const colorNivelDesempeno = (valor) => nivelDesempeno(valor).color;
const escalaDesempenoTexto = computed(() =>
  formatPerformancePalette(nivelesDesempeno.value),
);
const rangoDesempeno = (nivel) =>
  `${Number(nivel.min).toFixed(1)}-${Number(nivel.max).toFixed(1)}`;

// La miniatura usa los mismos tonos que el PDF: color institucional, un tono
// derivado más claro y texto con contraste. Todo sale de tokens qz-* o del
// branding local, sin peticiones externas.
const estilosVistaPrevia = computed(() => {
  const raiz = getComputedStyle(document.documentElement);
  const token = (nombre) => raiz.getPropertyValue(nombre).trim();
  const blanco = token("--qz-color-text-white");
  const primario = branding.value.primaryColor || token("--qz-color-purple-primary");
  const secundario =
    branding.value.secondaryColor ||
    mezclarColor(primario, blanco, 0.42) ||
    token("--qz-color-purple-soft");
  const suave =
    mezclarColor(primario, blanco, 0.72) || token("--qz-color-purple-light");
  return {
    "--brand-primary": primario,
    "--brand-secondary": secundario,
    "--brand-soft": suave,
    "--brand-surface": mezclarColor(blanco, primario, 0.05) || token("--qz-color-bg"),
    "--brand-text": colorTextoContraste(primario) || blanco,
    "--brand-text-secondary": colorTextoContraste(secundario) || blanco,
    "--brand-ink": token("--qz-color-text-main"),
    "--brand-muted": token("--qz-color-text-muted"),
    "--brand-line": token("--qz-color-border"),
    "--brand-paper": blanco,
  };
});

const ALTURA_PAGINA_VISTA_PREVIA = 420;
const proporcionMarca = ref(1);

// La escala de personalización equivale al alto visual de la marca sobre la
// página (1 = todo el alto). Se respeta la proporción original de la imagen.
const dimensionesMarcaVistaPrevia = computed(() => {
  const marca = branding.value.watermark;
  const rad = (Number(marca.rotation ?? -35) * Math.PI) / 180;
  const factorAltura =
    Math.abs(Math.sin(rad)) * proporcionMarca.value + Math.abs(Math.cos(rad)) || 1;
  const alto = (ALTURA_PAGINA_VISTA_PREVIA * Number(marca.scale ?? 0.8)) / factorAltura;
  return { alto, ancho: alto * proporcionMarca.value };
});

const estiloMarcaAgua = computed(() => {
  const marca = branding.value.watermark;
  const esImagen = marca.mode === "image" && Boolean(marca.image);
  return {
    left: "50%",
    top: "50%",
    opacity: marca.opacity,
    transform: `translate(-50%, -50%) rotate(${marca.rotation}deg)`,
    ...(esImagen
      ? {
          width: `${dimensionesMarcaVistaPrevia.value.ancho}px`,
          height: `${dimensionesMarcaVistaPrevia.value.alto}px`,
        }
      : { fontSize: `${Math.round(30 * Number(marca.scale ?? 0.8))}px` }),
  };
});

const institucionNombre = computed(() => {
  const encontrada = instituciones.value.find((i) => i.id === institucionId.value);
  return encontrada?.name || usuario.value?.institute?.name || "";
});

const colorTexto = (hex) => colorTextoContraste(hex);
const porcentaje = (valor) => `${Math.round(Number(valor || 0) * 100)} %`;

const goBack = () => router.push("/admin/panel");

const mostrarAlerta = async (header, message) => {
  const alerta = await alertController.create({
    header,
    message,
    buttons: ["OK"],
  });
  await alerta.present();
};

const aplicarRespuesta = (respuesta) => {
  const datos = respuesta?.data ?? {};
  const nuevaConfig = datos.config ?? {};
  Object.assign(config, {
    logoPath: nuevaConfig.logoPath ?? null,
    primaryColor: nuevaConfig.primaryColor ?? "",
    secondaryColor: nuevaConfig.secondaryColor ?? "",
    municipality: nuevaConfig.municipality ?? "",
    website: nuevaConfig.website ?? "",
    daneCode: nuevaConfig.daneCode ?? "",
    nit: nuevaConfig.nit ?? "",
    icfesCode: nuevaConfig.icfesCode ?? "",
    resolutionText: nuevaConfig.resolutionText ?? "",
    jornada: nuevaConfig.jornada ?? "",
    address: nuevaConfig.address ?? "",
    phone: nuevaConfig.phone ?? "",
    rectorName: nuevaConfig.rectorName ?? "",
    rectorDocument: nuevaConfig.rectorDocument ?? "",
    rectorTitle: nuevaConfig.rectorTitle ?? "",
    secretaryName: nuevaConfig.secretaryName ?? "",
    secretaryDocument: nuevaConfig.secretaryDocument ?? "",
    secretaryTitle: nuevaConfig.secretaryTitle ?? "",
  });
  Object.assign(config.watermark, {
    mode: nuevaConfig.watermark?.mode ?? "none",
    text: nuevaConfig.watermark?.text ?? "",
    path: nuevaConfig.watermark?.path ?? null,
    opacity: nuevaConfig.watermark?.opacity ?? 0.12,
    rotation: nuevaConfig.watermark?.rotation ?? -35,
    scale: nuevaConfig.watermark?.scale ?? 0.8,
    repeat: nuevaConfig.watermark?.repeat !== false,
  });
  Object.assign(config.signatures, {
    rector: nuevaConfig.signatures?.rector ?? "",
    director: nuevaConfig.signatures?.director ?? "",
  });
  Object.assign(
    config.applyTo,
    DOCUMENT_TYPES.reduce((acc, { key }) => {
      acc[key] = nuevaConfig.applyTo?.[key] !== false;
      return acc;
    }, {}),
  );
  Object.assign(assets, {
    logo: datos.assets?.logo ?? null,
    watermark: datos.assets?.watermark ?? null,
    signatureRector: datos.assets?.signatureRector ?? null,
    signatureDirector: datos.assets?.signatureDirector ?? null,
  });
};

const cargarInstituciones = async () => {
  if (!esAdminGlobal.value) {
    instituciones.value = usuario.value?.institute
      ? [usuario.value.institute]
      : [];
    return;
  }
  try {
    const respuesta = await axios.get("/institutes", tokenHeader());
    const lista = Array.isArray(respuesta.data)
      ? respuesta.data
      : respuesta.data?.institutes || [];
    instituciones.value = lista.filter((i) => i.exist !== false);
    if (!institucionId.value && instituciones.value.length) {
      institucionId.value = instituciones.value[0].id;
    }
  } catch (error) {
    console.error("No se pudo cargar la lista de instituciones:", error);
    instituciones.value = usuario.value?.institute
      ? [usuario.value.institute]
      : [];
  }
};

const cargarBranding = async () => {
  if (!institucionId.value) return;
  cargando.value = true;
  try {
    const [respuesta, respuestaInstituto] = await Promise.all([
      axios.get(`/institutes/${institucionId.value}/branding`, tokenHeader()),
      axios
        .get(`/institutes/${institucionId.value}`, tokenHeader())
        .catch(() => null),
    ]);
    configAcademica.value =
      respuestaInstituto?.data?.academicConfig ??
      usuario.value?.institute?.academicConfig ??
      null;
    aplicarRespuesta(respuesta);
    validarColores();
  } catch (error) {
    console.error("No se pudo cargar la personalización:", error);
    await mostrarAlerta(
      "Error",
      "No se pudo cargar la personalización de la institución.",
    );
  } finally {
    cargando.value = false;
  }
};

const validarColores = () => {
  const revision = validarBranding(config);
  Object.keys(errores).forEach((clave) => delete errores[clave]);
  Object.assign(errores, revision);
};

const verificarArchivo = (archivo) => {
  if (!archivo) return "Seleccione una imagen.";
  if (!["image/png", "image/jpeg"].includes(archivo.type)) {
    return "Use una imagen PNG o JPEG.";
  }
  if (archivo.size > 2 * 1024 * 1024) {
    return "La imagen no debe superar los 2 MB.";
  }
  return null;
};

const subirAsset = async (tipo, evento) => {
  const archivo = evento.target.files?.[0];
  evento.target.value = "";
  const problema = verificarArchivo(archivo);
  if (problema) {
    await mostrarAlerta("Imagen no válida", problema);
    return;
  }
  const formData = new FormData();
  formData.append("file", archivo);
  try {
    guardando.value = true;
    const respuesta = await axios.post(
      `/institutes/${institucionId.value}/branding/assets/${tipo}`,
      formData,
      {
        ...tokenHeader(),
        headers: {
          ...(tokenHeader().headers || {}),
          "Content-Type": "multipart/form-data",
        },
      },
    );
    aplicarRespuesta(respuesta);
    if (tipo === "watermark") config.watermark.mode = "image";
  } catch (error) {
    console.error("No se pudo guardar la imagen:", error);
    await mostrarAlerta("Error", "No se pudo guardar la imagen en el servidor.");
  } finally {
    guardando.value = false;
  }
};

const borrarAsset = async (tipo) => {
  try {
    guardando.value = true;
    const respuesta = await axios.delete(
      `/institutes/${institucionId.value}/branding/assets/${tipo}`,
      tokenHeader(),
    );
    aplicarRespuesta(respuesta);
    if (tipo === "watermark") config.watermark.mode = "none";
  } catch (error) {
    console.error("No se pudo quitar la imagen:", error);
    await mostrarAlerta("Error", "No se pudo quitar la imagen.");
  } finally {
    guardando.value = false;
  }
};

const guardar = async () => {
  validarColores();
  if (Object.keys(errores).length) {
    const mensajes = Object.values(errores).map((texto) => `• ${texto}`);
    await mostrarAlerta(
      "Revisa la personalización",
      mensajes.join("\n"),
    );
    return;
  }
  guardando.value = true;
  try {
    const respuesta = await axios.put(
      `/institutes/${institucionId.value}/branding`,
      {
        primaryColor: config.primaryColor || null,
        secondaryColor: config.secondaryColor || null,
        municipality: config.municipality || null,
        website: config.website || null,
        daneCode: config.daneCode || null,
        nit: config.nit || null,
        icfesCode: config.icfesCode || null,
        resolutionText: config.resolutionText || null,
        jornada: config.jornada || null,
        address: config.address || null,
        phone: config.phone || null,
        rectorName: config.rectorName || null,
        rectorDocument: config.rectorDocument || null,
        rectorTitle: config.rectorTitle || null,
        secretaryName: config.secretaryName || null,
        secretaryDocument: config.secretaryDocument || null,
        secretaryTitle: config.secretaryTitle || null,
        watermark: {
          mode: config.watermark.mode,
          text: config.watermark.text || null,
          opacity: Number(config.watermark.opacity),
          rotation: Number(config.watermark.rotation),
          scale: Number(config.watermark.scale),
          repeat: config.watermark.repeat !== false,
        },
        signatures: {
          rector: config.signatures.rector || null,
          director: config.signatures.director || null,
        },
        applyTo: { ...config.applyTo },
      },
      tokenHeader(),
    );
    aplicarRespuesta(respuesta);
    await mostrarAlerta("Éxito", "Datos de la institución guardados correctamente.");
  } catch (error) {
    console.error("No se pudo guardar la personalización:", error);
    await mostrarAlerta(
      "Error",
      "No se pudo guardar la personalización. Intente nuevamente.",
    );
  } finally {
    guardando.value = false;
  }
};

onIonViewWillEnter(async () => {
  usuario.value = usuarioGet() || {};
  tokenHeader();
  await cargarInstituciones();
  await cargarBranding();
});
</script>

<style scoped>
.qz-brand-content {
  --background: var(--qz-color-purple-bg, #efeefc);
}

.qz-subtabs-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  padding: 6px;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(102, 50, 255, 0.14);
  border-radius: 18px;
  box-shadow: 0 4px 14px rgba(20, 14, 54, 0.04);
}

.qz-subtab-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 12px;
  border: 0;
  border-radius: 13px;
  background: transparent;
  color: #475569;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}

.qz-subtab-btn:hover {
  background: rgba(102, 50, 255, 0.07);
  color: #1e1b4b;
}

.qz-subtab-btn--active {
  background: var(--qz-color-primary, #6632ff);
  color: #ffffff;
  box-shadow: 0 6px 14px rgba(102, 50, 255, 0.24);
}

.qz-subtab-btn--active:hover {
  background: var(--qz-color-primary, #6632ff);
  color: #ffffff;
}

@media (max-width: 720px) {
  .qz-subtabs-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.qz-brand-wrapper {
  display: flex;
  flex-direction: column;
}

.qz-hero-header {
  background: linear-gradient(135deg, #6a5ae0 0%, #5345c7 50%, #4637b8 100%);
  padding: 24px 20px 28px;
  color: #ffffff;
  border-bottom-left-radius: 32px;
  border-bottom-right-radius: 32px;
  box-shadow: 0 12px 28px -4px rgba(106, 90, 224, 0.35);
}

.qz-hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 20px;
}

.qz-back-btn,
.qz-action-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #ffffff;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
}

.qz-action-btn:disabled {
  opacity: 0.55;
}

.qz-hero-status-pill {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 6px 14px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.qz-hero-titles {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.qz-hero-tag {
  align-self: flex-start;
  background: rgba(255, 255, 255, 0.2);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.8px;
  padding: 4px 10px;
  border-radius: 9999px;
}

.qz-hero-title {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
}

.qz-hero-subtitle {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.88);
}

.qz-main-body {
  padding: 16px 16px 28px;
}

.qz-brand-container {
  max-width: 880px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qz-readonly input,
.qz-readonly select,
.qz-readonly .qz-range,
.qz-readonly ion-toggle {
  pointer-events: none;
  opacity: 0.75;
}

.qz-brand-loading {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-brand-card {
  padding: 18px;
  border-radius: 20px;
  background: var(--qz-color-card-bg, #ffffff);
  border: 1px solid var(--qz-color-border, #e6e6e6);
  box-shadow: var(--qz-shadow-card, 0 8px 20px rgba(12, 9, 42, 0.06));
}

.qz-section-title {
  margin: 0 0 14px;
  font-size: 16px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.qz-input-label {
  font-size: 13px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-form-input {
  width: 100%;
  min-height: 44px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1.5px solid var(--qz-color-border, #e6e6e6);
  font-size: 14px;
  font-family: inherit;
  color: var(--qz-color-text-main, #0c092a);
  background: var(--qz-color-purple-light, #faf9fe);
  outline: none;
  box-sizing: border-box;
}

.qz-form-input:focus {
  border-color: var(--qz-color-purple-primary, #6a5ae0);
}

/* Selects Ionic directos, sin contenedor extra: mismo estilo que los inputs.
   ion-select no usa --background, por eso el fondo se aplica directamente. */
.qz-brand-select {
  width: 100%;
  min-height: 44px;
  padding: 10px 12px;
  box-sizing: border-box;
  border-radius: 14px;
  border: 1.5px solid var(--qz-color-border, #e6e6e6);
  background: var(--qz-color-purple-light, #e1def9);
  color: var(--qz-color-text-main, #0c092a);
  font-size: 14px;
  font-family: inherit;
  --padding-start: 0;
  --padding-end: 0;
}

.qz-brand-select::part(text) {
  color: var(--qz-color-text-main, #0c092a);
}

.qz-brand-select::part(icon) {
  color: var(--qz-color-purple-primary, #6a5ae0);
}

.qz-field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 14px;
}

.qz-field-grid--three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.qz-field-help {
  font-size: 11px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-field-error {
  font-size: 11px;
  color: #c0392b;
  font-weight: 600;
}

.qz-asset-row {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.qz-asset-preview {
  width: 72px;
  height: 72px;
  border-radius: 16px;
  border: 1px dashed var(--qz-color-border, #e6e6e6);
  background: var(--qz-color-purple-light, #faf9fe);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--qz-color-purple-primary, #6a5ae0);
  overflow: hidden;
  flex-shrink: 0;
}

.qz-asset-preview--firma {
  height: 56px;
}

.qz-asset-preview img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 6px;
}

.qz-asset-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  flex-wrap: wrap;
}

.qz-upload-btn {
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.qz-hidden-input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

.qz-color-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.qz-color-picker {
  width: 48px;
  height: 44px;
  padding: 2px;
  border-radius: 12px;
  border: 1.5px solid var(--qz-color-border, #e6e6e6);
  background: var(--qz-color-purple-light, #faf9fe);
  cursor: pointer;
  flex-shrink: 0;
}

.qz-range {
  width: 100%;
  accent-color: var(--qz-color-purple-primary, #6a5ae0);
  min-height: 44px;
}

.qz-toggle-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qz-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 14px;
  background: var(--qz-color-purple-light, #faf9fe);
  border: 1px solid var(--qz-color-border, #e6e6e6);
  font-size: 14px;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-firma-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  padding: 12px 0;
  border-bottom: 1px solid var(--qz-color-border, #e6e6e6);
}

.qz-firma-row:last-child {
  border-bottom: 0;
}

.qz-preview-wrap {
  overflow-x: auto;
  padding: 6px 0 10px;
}

.qz-preview-sheet {
  position: relative;
  width: 100%;
  min-width: 300px;
  max-width: 420px;
  height: 420px;
  box-sizing: border-box;
  margin: 0 auto;
  background: var(--brand-paper, var(--qz-color-text-white));
  color: var(--brand-ink, var(--qz-color-text-main));
  border-radius: 12px;
  box-shadow: 0 8px 22px color-mix(in srgb, var(--qz-color-text-main) 12%, transparent);
  padding: 14px;
  overflow: hidden;
  font-size: 10px;
}

.qz-preview-wave {
  position: absolute;
  left: -12%;
  width: 124%;
  pointer-events: none;
  z-index: 0;
}

/* Misma escala que el PDF: la curva se levanta antes del logo (20 % / 26 % del ancho)
   y su altura máxima es la del trazo real, no la del contenedor recortado. */
.qz-preview-wave--top-soft,
.qz-preview-wave--top {
  left: 0;
  width: 100%;
}

.qz-preview-wave--top-soft {
  top: 0;
  height: 32px;
  background: var(--brand-soft);
  clip-path: ellipse(70% 100% at 100% 0%);
}

.qz-preview-wave--top {
  top: 0;
  height: 20px;
  background: var(--brand-primary);
  clip-path: ellipse(64% 100% at 100% 0%);
}

.qz-preview-wave--bottom-soft {
  bottom: -58px;
  height: 90px;
  background: var(--brand-soft);
  border-radius: 50% 50% 0 0 / 38% 38% 0 0;
  transform: rotate(-2deg);
}

.qz-preview-wave--bottom {
  bottom: -70px;
  height: 80px;
  background: var(--brand-primary);
  border-radius: 50% 50% 0 0 / 34% 34% 0 0;
  transform: rotate(2deg);
}

.qz-preview-header {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-height: 54px;
}

.qz-preview-header img {
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  background: transparent;
  object-fit: contain;
}

.qz-preview-identity {
  flex: 1;
  min-width: 0;
  color: var(--brand-ink);
}

.qz-preview-identity strong,
.qz-preview-identity small {
  display: block;
}

.qz-preview-identity strong {
  font-size: 10px;
  line-height: 1.2;
  text-transform: uppercase;
}

.qz-preview-identity small {
  margin-top: 3px;
  font-size: 8px;
  opacity: 0.88;
}

.qz-preview-badges {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.qz-preview-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  padding: 3px 7px;
  font-size: 7px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

.qz-preview-badge--title {
  background: var(--brand-secondary);
  color: var(--brand-text-secondary);
}

.qz-preview-badge--period {
  background: var(--brand-primary);
  color: var(--brand-text);
}

.qz-preview-meta {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 10px;
  margin-top: 6px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--brand-line);
}

.qz-preview-meta > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.qz-preview-meta small {
  font-size: 7px;
  font-weight: 700;
  letter-spacing: 0.4px;
  color: var(--brand-muted);
}

.qz-preview-meta strong {
  font-size: 10px;
  text-transform: uppercase;
}

.qz-preview-meta span {
  font-size: 8px;
  color: var(--brand-muted);
}

.qz-preview-meta em {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: flex-start;
  margin-top: 2px;
  padding: 2px 6px;
  border-radius: 999px;
  background: var(--brand-soft);
  color: var(--brand-ink);
  font-size: 7.5px;
  font-style: normal;
  line-height: 1;
}

.qz-preview-table {
  position: relative;
  z-index: 2;
  margin-top: 6px;
  border-radius: 5px;
  overflow: hidden;
}

.qz-preview-table-head,
.qz-preview-table-row {
  display: grid;
  grid-template-columns: 2.6fr 0.55fr 0.55fr 0.7fr 1.15fr;
  gap: 2px;
  align-items: center;
  padding: 4px 6px;
}

.qz-preview-table-head {
  background: var(--brand-primary);
  color: var(--brand-text);
  font-size: 7px;
  font-weight: 700;
  text-transform: uppercase;
}

.qz-preview-table-row {
  min-height: 17px;
  font-size: 8px;
  border-bottom: 1px solid var(--brand-line);
}

.qz-preview-table-row:nth-child(odd) {
  background: var(--brand-surface);
}

.qz-preview-table-row .qz-preview-badge {
  padding: 2px 5px;
  font-size: 6.2px;
}

.qz-preview-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  font-weight: 700;
  line-height: 1;
  text-align: center;
  white-space: nowrap;
}

.qz-preview-metrics {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin-top: 6px;
  padding: 6px 4px;
  border-radius: 6px;
  background: var(--brand-surface);
}

.qz-preview-metrics > div {
  text-align: center;
  border-right: 1px solid var(--brand-line);
}

.qz-preview-metrics > div:last-child {
  border-right: 0;
}

.qz-preview-metrics small,
.qz-preview-metrics strong {
  display: block;
}

.qz-preview-metrics small {
  font-size: 6.5px;
  font-weight: 700;
  color: var(--brand-muted);
}

.qz-preview-metrics strong {
  margin-top: 2px;
  font-size: 12px;
  color: var(--brand-primary);
}

.qz-preview-observations {
  position: relative;
  z-index: 2;
  height: 34px;
  margin-top: 6px;
  padding: 5px;
  border: 1px solid var(--brand-line);
  border-radius: 5px;
}

.qz-preview-observations small {
  font-size: 7px;
  font-weight: 700;
  color: var(--brand-muted);
}

.qz-preview-scale {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 2px;
  margin-top: 5px;
  padding: 3px 5px;
  border-radius: 999px;
  background: var(--brand-surface);
  font-size: 6px;
  white-space: nowrap;
  overflow: hidden;
}

.qz-preview-scale-title {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  font-weight: 700;
  line-height: 1;
  color: var(--brand-muted);
}

.qz-preview-scale-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 0;
  min-width: 0;
  padding: 2px 3px;
  border-radius: 999px;
  font-weight: 700;
  line-height: 1;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
}

.qz-preview-firmas {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: space-around;
  margin-top: 8px;
}

.qz-preview-firmas > div {
  display: flex;
  width: 42%;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.qz-preview-firmas img {
  height: 18px;
  max-width: 100%;
  object-fit: contain;
}

.qz-preview-firmas span {
  width: 100%;
  padding-top: 3px;
  border-top: 1px solid var(--brand-line);
  font-size: 7px;
  text-align: center;
}

.qz-preview-pie {
  position: absolute;
  z-index: 3;
  right: 14px;
  bottom: 6px;
  left: 14px;
  display: flex;
  justify-content: center;
  gap: 8px;
  color: var(--brand-text);
  font-size: 6.5px;
}

.qz-preview-watermark {
  position: absolute;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translate(-50%, -50%) rotate(-35deg);
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 2px;
  text-align: center;
  color: var(--brand-primary);
  pointer-events: none;
}

.qz-preview-watermark img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.qz-brand-footer {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 700px) {
  .qz-field-grid,
  .qz-field-grid--three,
  .qz-firma-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 400px) {
  .qz-main-body {
    padding: 12px 10px 24px;
  }

  .qz-brand-card {
    padding: 14px;
  }

  .qz-hero-header {
    padding: 20px 16px 24px;
  }

  .qz-hero-title {
    font-size: 21px;
  }

  .qz-brand-footer .qz-btn {
    width: 100%;
  }
}
</style>

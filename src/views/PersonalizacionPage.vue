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
              <span>Identidad institucional</span>
            </div>

            <button
              v-if="puedeEditar"
              type="button"
              class="qz-action-btn"
              title="Guardar personalización"
              :disabled="guardando"
              @click="guardar"
            >
              <ion-icon :icon="checkmarkOutline"></ion-icon>
            </button>
          </div>

          <div class="qz-hero-titles">
            <span class="qz-hero-tag">ADMINISTRACIÓN</span>
            <h1 class="qz-hero-title">Personalización</h1>
            <p class="qz-hero-subtitle">
              Configure logo, colores, marcas de agua, textos y firmas de los
              documentos de su institución. Todo se guarda de forma local.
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

              <section class="qz-panel-card qz-brand-card">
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
                      Texto sugerido: {{ colorTexto(config.primaryColor) || "—" }}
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
                  <div class="qz-field">
                    <label class="qz-input-label" for="clave-acceso">Clave de acceso (texto)</label>
                    <input
                      id="clave-acceso"
                      v-model="config.accessKey"
                      type="text"
                      class="qz-form-input"
                      placeholder="Opcional"
                      maxlength="120"
                      :disabled="!puedeEditar"
                    />
                  </div>
                </div>
              </section>

              <section class="qz-panel-card qz-brand-card">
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

              <section v-if="puedeEditar" class="qz-panel-card qz-brand-card">
                <h2 class="qz-section-title">Firma del rector</h2>
                <div
                  v-for="firma in firmas"
                  :key="firma.key"
                  class="qz-firma-row"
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
              </section>

              <section class="qz-panel-card qz-brand-card">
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

              <section class="qz-panel-card qz-brand-card">
                <h2 class="qz-section-title">Vista previa del boletín</h2>
                <div class="qz-preview-wrap">
                  <article
                    class="qz-preview-sheet"
                    :style="{
                      '--brand-primary': branding.primaryColor || '#6a5ae0',
                      '--brand-text': branding.textColor || '#ffffff',
                    }"
                  >
                    <div class="qz-preview-band">
                      <img v-if="branding.logo" :src="branding.logo" alt="Logo" />
                      <div>
                        <strong>{{ branding.instituteName || "Institución educativa" }}</strong>
                        <small v-if="branding.municipality">{{ branding.municipality }}</small>
                      </div>
                    </div>
                    <div class="qz-preview-title">INFORME VALORATIVO</div>
                    <div class="qz-preview-table">
                      <div class="qz-preview-table-head">
                        <span>Área</span><span>Nota</span><span>Desempeño</span>
                      </div>
                      <div v-for="area in areasEjemplo" :key="area.nombre" class="qz-preview-table-row">
                        <span>{{ area.nombre }}</span>
                        <span>{{ area.nota }}</span>
                        <span>{{ area.desempeno }}</span>
                      </div>
                    </div>
                    <div class="qz-preview-pie">
                      <span v-if="branding.website">{{ branding.website }}</span>
                      <span v-if="branding.accessKey">Clave: {{ branding.accessKey }}</span>
                    </div>
                    <div class="qz-preview-firmas">
                      <div v-for="firma in firmas" :key="firma.key">
                        <img v-if="branding.signatures[firma.key].image" :src="branding.signatures[firma.key].image" alt="" />
                        <span>{{ branding.signatures[firma.key].text || firma.label }}</span>
                      </div>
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
                  {{ guardando ? "Guardando…" : "Guardar personalización" }}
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
import { computed, onMounted, reactive, ref } from "vue";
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
} from "@ionic/vue";
import {
  arrowBackOutline,
  checkmarkOutline,
  cloudUploadOutline,
  colorPaletteOutline,
  imageOutline,
} from "ionicons/icons";
import { tokenHeader, usuarioGet } from "../globalService";
import {
  DOCUMENT_TYPES,
  colorTextoContraste,
  resolveDocumentBranding,
  validarBranding,
} from "../utils/documentBranding";

const router = useRouter();
const cargando = ref(true);
const guardando = ref(false);
const usuario = ref(usuarioGet() || {});
const instituciones = ref([]);
const institucionId = ref(usuario.value?.institute?.id ?? null);
const config = reactive({
  logoPath: null,
  primaryColor: "",
  secondaryColor: "",
  municipality: "",
  website: "",
  accessKey: "",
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
const areasEjemplo = [
  { nombre: "Matemáticas", nota: "4,2", desempeno: "ALTO" },
  { nombre: "Lenguaje", nota: "3,9", desempeno: "BÁSICO" },
  { nombre: "Ciencias", nota: "4,5", desempeno: "SUPERIOR" },
];

const rolActual = computed(() =>
  String(usuario.value?.rol || "").trim().toLowerCase(),
);

const esAdminGlobal = computed(() => rolActual.value === "admin");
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
    accessKey: nuevaConfig.accessKey ?? "",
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
    const respuesta = await axios.get(
      `/institutes/${institucionId.value}/branding`,
      tokenHeader(),
    );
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
        accessKey: config.accessKey || null,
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
    await mostrarAlerta("Éxito", "Personalización guardada correctamente.");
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

onMounted(async () => {
  tokenHeader();
  await cargarInstituciones();
  await cargarBranding();
});
</script>

<style scoped>
.qz-brand-content {
  --background: var(--qz-color-purple-bg, #efeefc);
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
  min-width: 300px;
  max-width: 420px;
  height: 420px;
  box-sizing: border-box;
  margin: 0 auto;
  background: #ffffff;
  color: #25213b;
  border-radius: 12px;
  box-shadow: 0 8px 22px rgba(12, 9, 42, 0.12);
  padding: 14px;
  overflow: hidden;
  font-size: 11px;
}

.qz-preview-band {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--brand-primary);
  color: var(--brand-text);
  border-radius: 8px;
  padding: 10px;
}

.qz-preview-band img {
  width: 38px;
  height: 38px;
  object-fit: contain;
  background: #ffffff;
  border-radius: 8px;
  padding: 3px;
}

.qz-preview-band strong,
.qz-preview-band small {
  display: block;
}

.qz-preview-band small {
  opacity: 0.85;
}

.qz-preview-title {
  margin: 12px 0 8px;
  font-weight: 800;
  text-align: center;
  letter-spacing: 0.6px;
}

.qz-preview-table {
  border: 1px solid #ded9ee;
  border-radius: 6px;
  overflow: hidden;
}

.qz-preview-table-head,
.qz-preview-table-row {
  display: grid;
  grid-template-columns: 2fr 0.7fr 1fr;
  gap: 4px;
  padding: 5px 8px;
}

.qz-preview-table-head {
  background: var(--brand-primary);
  color: var(--brand-text);
  font-weight: 700;
}

.qz-preview-table-row:nth-child(even) {
  background: #f7f5fc;
}

.qz-preview-pie,
.qz-preview-firmas {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 10px;
}

.qz-preview-pie span {
  border: 1px solid #ded9ee;
  border-radius: 999px;
  padding: 3px 8px;
}

.qz-preview-firmas {
  justify-content: space-between;
}

.qz-preview-firmas div {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  text-align: center;
  width: 45%;
}

.qz-preview-firmas img {
  height: 24px;
  max-width: 100%;
  object-fit: contain;
}

.qz-preview-watermark {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translate(-50%, -50%) rotate(-35deg);
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 2px;
  text-align: center;
  color: rgba(90, 80, 130, 0.16);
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

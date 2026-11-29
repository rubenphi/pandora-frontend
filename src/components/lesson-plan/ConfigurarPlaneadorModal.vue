<template>
  <div class="qz-cfg-wrap">
    <header v-if="showHeader" class="qz-cfg-header">
      <div>
        <span class="qz-cfg-tag">CONFIGURAR FORMATO DE PLANEADOR</span>
        <h3 class="qz-cfg-title">
          {{ mode === "edit" ? "Editando nueva versión" : "Versión actual" }}
        </h3>
      </div>
      <button type="button" class="qz-cfg-close" @click="emit('close')">
        <ion-icon :icon="closeOutline"></ion-icon>
      </button>
    </header>

    <div class="qz-cfg-body">
      <div v-if="loading" class="qz-loading-box">
        <ion-spinner name="crescent" color="primary"></ion-spinner>
        <span>Cargando...</span>
      </div>

      <template v-else>
        <!-- Vista actual -->
        <div v-if="mode === 'view'">
          <div v-if="activeTemplate" class="qz-version-card">
            <div class="qz-version-row">
              <span class="qz-version-badge">Versión {{ activeTemplate.version }}</span>
              <span class="qz-version-year">{{ activeTemplate.year }}</span>
            </div>
            <p class="qz-version-title">{{ activeTemplate.title }}</p>
            <p class="qz-version-meta">
              {{ (activeTemplate.schema?.sections || []).length }} secciones ·
              {{ countFields(activeTemplate.schema) }} campos
            </p>
          </div>
          <div v-else class="qz-empty-module-box">
            <p>No hay formato activo. Se creará la versión 1.</p>
          </div>

          <button
            type="button"
            class="qz-btn qz-btn--primary qz-btn--block"
            style="margin-top: 16px;"
            @click="startNewVersion"
          >
            {{ activeTemplate ? "Crear nueva versión a partir de la actual" : "Crear versión 1" }}
          </button>
        </div>

        <!-- Editor -->
        <div v-else class="qz-editor">
          <div
            v-for="(section, si) in editingSchema.sections"
            :key="si"
            class="qz-editor-section"
          >
            <div class="qz-editor-section-head">
              <input
                v-model="section.title"
                class="qz-input"
                placeholder="Título de la sección"
              />
              <button
                type="button"
                class="qz-icon-btn qz-icon-btn--danger"
                @click="removeSection(si)"
                title="Eliminar sección"
              >
                <ion-icon :icon="trashOutline"></ion-icon>
              </button>
            </div>
            <textarea
              v-model="section.description"
              class="qz-textarea"
              placeholder="Descripción de la sección"
              rows="2"
            ></textarea>

            <div class="qz-fields-list">
              <div
                v-for="(field, fi) in section.fields"
                :key="fi"
                class="qz-field-editor"
              >
                <div class="qz-field-row">
                  <input
                    v-model="field.label"
                    class="qz-input"
                    placeholder="Nombre del campo"
                  />
                  <select v-model="field.type" class="qz-select">
                    <option value="short_text">Texto corto</option>
                    <option value="long_text">Texto largo</option>
                    <option value="date">Fecha</option>
                  </select>
                  <button
                    type="button"
                    class="qz-icon-btn qz-icon-btn--danger"
                    @click="removeField(si, fi)"
                    title="Eliminar campo"
                  >
                    <ion-icon :icon="trashOutline"></ion-icon>
                  </button>
                </div>
                <textarea
                  v-model="field.description"
                  class="qz-textarea"
                  placeholder="Descripción / guía de llenado"
                  rows="2"
                ></textarea>
                <label class="qz-checkbox">
                  <input type="checkbox" v-model="field.required" />
                  <span>Obligatorio</span>
                </label>
              </div>
            </div>

            <button
              type="button"
              class="qz-add-field-btn"
              @click="addField(si)"
            >
              <ion-icon :icon="addCircleOutline"></ion-icon>
              <span>Agregar campo</span>
            </button>
          </div>

          <button type="button" class="qz-add-section-btn" @click="addSection">
            <ion-icon :icon="addCircleOutline"></ion-icon>
            <span>Agregar sección</span>
          </button>

          <div class="qz-editor-actions">
            <button
              type="button"
              class="qz-btn qz-btn--ghost"
              @click="cancelEdit"
              :disabled="saving"
            >
              Cancelar
            </button>
            <button
              type="button"
              class="qz-btn qz-btn--primary"
              @click="publish"
              :disabled="saving"
            >
              {{ saving ? "Publicando..." : "Publicar y Activar Versión" }}
            </button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from "vue";
import axios from "axios";
import { IonSpinner, IonIcon } from "@ionic/vue";
import { closeOutline, trashOutline, addCircleOutline } from "ionicons/icons";
import { tokenHeader, usuarioGet } from "../../globalService";

export default {
  name: "ConfigurarPlaneadorModal",
  components: { IonSpinner, IonIcon },
  props: {
    instituteId: { type: Number, default: null },
    year: { type: [Number, String], default: null },
    showHeader: { type: Boolean, default: true },
  },
  emits: ["close"],
  setup(props, { emit }) {
    const loading = ref(false);
    const saving = ref(false);
    const activeTemplate = ref(null);
    const mode = ref("view");
    const editingSchema = ref({ sections: [] });

    const inst = () =>
      props.instituteId || usuarioGet()?.institute?.id;
    const yr = () => props.year || new Date().getFullYear();

    const loadActive = async () => {
      loading.value = true;
      tokenHeader();
      try {
        const res = await axios.get(
          `/lesson-plans/templates/active?year=${yr()}&instituteId=${inst()}`,
        );
        activeTemplate.value = res.data;
      } catch (e) {
        activeTemplate.value = null;
      } finally {
        loading.value = false;
      }
    };

    const countFields = (schema) => {
      if (!schema?.sections) return 0;
      return schema.sections.reduce(
        (acc, s) => acc + (s.fields?.length || 0),
        0,
      );
    };

    const clone = (o) => JSON.parse(JSON.stringify(o || { sections: [] }));

    const startNewVersion = () => {
      const base = activeTemplate.value
        ? activeTemplate.value.schema
        : { sections: [] };
      editingSchema.value = clone(base);
      // ensure ids
      editingSchema.value.sections.forEach((s, i) => {
        if (!s.id) s.id = "sec_" + Date.now() + "_" + i;
        if (!s.fields) s.fields = [];
        s.fields.forEach((f, j) => {
          if (!f.id) f.id = "fld_" + Date.now() + "_" + i + "_" + j;
          if (!f.type) f.type = "short_text";
          if (f.required === undefined) f.required = false;
          if (!f.order) f.order = j + 1;
        });
        if (!s.order) s.order = i + 1;
      });
      mode.value = "edit";
    };

    const addSection = () => {
      editingSchema.value.sections.push({
        id: "sec_" + Date.now(),
        title: "Nueva sección",
        description: "",
        order: editingSchema.value.sections.length + 1,
        fields: [],
      });
    };

    const removeSection = (si) => {
      editingSchema.value.sections.splice(si, 1);
    };

    const addField = (si) => {
      const section = editingSchema.value.sections[si];
      section.fields.push({
        id: "fld_" + Date.now(),
        label: "Nuevo campo",
        type: "short_text",
        description: "",
        required: false,
        order: section.fields.length + 1,
      });
    };

    const removeField = (si, fi) => {
      editingSchema.value.sections[si].fields.splice(fi, 1);
    };

    const cancelEdit = () => {
      mode.value = "view";
      editingSchema.value = { sections: [] };
    };

    const publish = async () => {
      saving.value = true;
      tokenHeader();
      try {
        await axios.post(`/lesson-plans/templates?instituteId=${inst()}`, {
          title: activeTemplate.value?.title || "Formato General de Planeación",
          year: yr(),
          schema: editingSchema.value,
        });
        await loadActive();
        mode.value = "view";
        editingSchema.value = { sections: [] };
      } catch (e) {
        console.error("Error publishing template", e);
        alert("Error al publicar la versión");
      } finally {
        saving.value = false;
      }
    };

    onMounted(loadActive);

    return {
      loading,
      saving,
      activeTemplate,
      mode,
      editingSchema,
      loadActive,
      countFields,
      startNewVersion,
      addSection,
      removeSection,
      addField,
      removeField,
      cancelEdit,
      publish,
      closeOutline,
      trashOutline,
      addCircleOutline,
      emit,
    };
  },
};
</script>

<style scoped>
.qz-cfg-wrap {
  background: var(--qz-color-purple-bg, #efeefc);
  height: 100%;
  overflow-y: auto;
  box-sizing: border-box;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
}
.qz-cfg-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: var(--qz-color-card-bg, #ffffff);
  border-bottom: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
}
.qz-cfg-tag {
  font-size: 11px;
  font-weight: 700;
  color: var(--ion-color-primary, #6a5ae0);
  letter-spacing: 0.5px;
}
.qz-cfg-title {
  margin: 2px 0 0 0;
  font-size: 16px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}
.qz-cfg-close {
  background: rgba(255, 86, 86, 0.12);
  color: #ff5656;
  border: none;
  border-radius: 9999px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.qz-cfg-body {
  padding: 16px;
}
.qz-version-card {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 16px;
  padding: 16px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
}
.qz-version-row {
  display: flex;
  gap: 8px;
  margin-bottom: 6px;
}
.qz-version-badge {
  font-size: 12px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 9999px;
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
}
.qz-version-year {
  font-size: 12px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 9999px;
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
}
.qz-version-title {
  margin: 4px 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
}
.qz-version-meta {
  margin: 0;
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
}
.qz-editor {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.qz-editor-section {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 16px;
  padding: 14px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
}
.qz-editor-section-head {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}
.qz-input {
  flex: 1;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.15));
  border-radius: 10px;
  padding: 8px 10px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  background: var(--qz-color-purple-bg, #efeefc);
}
.qz-textarea {
  width: 100%;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.15));
  border-radius: 10px;
  padding: 8px 10px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  background: var(--qz-color-purple-bg, #efeefc);
  resize: vertical;
  box-sizing: border-box;
}
.qz-select {
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.15));
  border-radius: 10px;
  padding: 8px 10px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  background: var(--qz-color-purple-bg, #efeefc);
}
.qz-icon-btn {
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 6px;
  border-radius: 8px;
}
.qz-icon-btn--danger {
  color: #ff5656;
}
.qz-fields-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 10px 0;
}
.qz-field-editor {
  background: var(--qz-color-purple-bg, #efeefc);
  border-radius: 12px;
  padding: 10px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
}
.qz-field-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
  min-width: 0;
}
.qz-field-row .qz-input {
  flex: 1 1 160px;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
}
.qz-field-row .qz-select {
  flex: 0 1 130px;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
.qz-field-row .qz-icon-btn {
  flex: 0 0 auto;
  margin-left: auto;
}
.qz-checkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--qz-color-text-main, #0c092a);
  margin-top: 6px;
}
.qz-add-field-btn,
.qz-add-section-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: 1px dashed var(--ion-color-primary, #6a5ae0);
  color: var(--ion-color-primary, #6a5ae0);
  border-radius: 10px;
  padding: 8px 12px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  width: 100%;
  justify-content: center;
}
.qz-editor-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}
.qz-btn {
  border: none;
  border-radius: 14px;
  padding: 12px 16px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}
.qz-btn--primary {
  background: var(--ion-color-primary, #6a5ae0);
  color: #fff;
  flex: 1;
}
.qz-btn--ghost {
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--qz-color-text-main, #0c092a);
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.15));
}
.qz-btn--block {
  width: 100%;
}
.qz-loading-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px;
  color: var(--qz-color-text-muted, #858494);
}
.qz-empty-module-box {
  text-align: center;
  padding: 20px;
  color: var(--qz-color-text-muted, #858494);
}
</style>
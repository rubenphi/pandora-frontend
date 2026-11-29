<template>
  <div class="qz-dyn-form">
    <div
      v-for="section in normalizedSections"
      :key="section.id"
      class="qz-dyn-section"
    >
      <h4 class="qz-dyn-section-title">{{ section.title }}</h4>
      <p v-if="section.description" class="qz-dyn-section-desc">
        {{ section.description }}
      </p>
      <div
        v-for="field in section.fields"
        :key="field.id"
        class="qz-dyn-field"
      >
        <label class="qz-dyn-label">
          {{ field.label }}
          <span v-if="field.required" class="qz-dyn-required">*</span>
        </label>
        <p v-if="field.description" class="qz-dyn-help">
          {{ field.description }}
        </p>

        <input
          v-if="field.type === 'short_text'"
          :value="modelValue?.[field.id] ?? ''"
          :disabled="readonly"
          type="text"
          class="qz-dyn-input"
          @input="updateField(field.id, $event.target.value)"
        />

        <textarea
          v-else-if="field.type === 'long_text'"
          :value="modelValue?.[field.id] ?? ''"
          :disabled="readonly"
          rows="4"
          class="qz-dyn-input qz-dyn-textarea"
          @input="updateField(field.id, $event.target.value)"
        ></textarea>

        <input
          v-else-if="field.type === 'date'"
          type="date"
          :value="modelValue?.[field.id] ?? ''"
          :disabled="readonly"
          class="qz-dyn-input"
          @input="updateField(field.id, $event.target.value)"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent, computed } from "vue";

export default defineComponent({
  name: "DynamicFormRenderer",
  props: {
    schema: { type: Object, default: () => ({ sections: [] }) },
    modelValue: { type: Object, default: () => ({}) },
    readonly: { type: Boolean, default: false },
  },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    const normalizedSections = computed(() => {
      const sections = props.schema?.sections || [];
      return [...sections]
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map((section) => ({
          ...section,
          fields: [...(section.fields || [])].sort(
            (a, b) => (a.order || 0) - (b.order || 0),
          ),
        }));
    });

    const updateField = (id, value) => {
      const next = { ...(props.modelValue || {}) };
      next[id] = value;
      emit("update:modelValue", next);
    };

    return { normalizedSections, updateField };
  },
});
</script>

<style scoped>
.qz-dyn-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.qz-dyn-section {
  background: var(--qz-color-card-bg, #ffffff);
  border-radius: 16px;
  padding: 16px;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
}
.qz-dyn-section-title {
  margin: 0 0 4px 0;
  font-size: 15px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}
.qz-dyn-section-desc {
  margin: 0 0 12px 0;
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
}
.qz-dyn-field {
  margin-bottom: 14px;
}
.qz-dyn-label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: var(--qz-color-text-main, #0c092a);
  margin-bottom: 4px;
}
.qz-dyn-required {
  color: #ff5656;
  margin-left: 2px;
}
.qz-dyn-help {
  margin: 0 0 6px 0;
  font-size: 11px;
  color: var(--qz-color-text-muted, #858494);
  font-style: italic;
}
.qz-dyn-input {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.15));
  border-radius: 12px;
  padding: 10px 12px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 13px;
  background: var(--qz-color-purple-bg, #efeefc);
  color: var(--qz-color-text-main, #0c092a);
  outline: none;
}
.qz-dyn-input:focus {
  border-color: var(--ion-color-primary, #6a5ae0);
}
.qz-dyn-input:disabled {
  opacity: 0.6;
}
.qz-dyn-textarea {
  resize: vertical;
  min-height: 90px;
}
</style>

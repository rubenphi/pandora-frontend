<template>
  <ion-modal :is-open="isOpen" class="qz-excel-modal" @didDismiss="onClose">
    <div class="qz-modal-sheet">
      <!-- 1. Cabecera Queezy -->
      <div class="qz-modal-top-bar">
        <div class="qz-modal-header-info">
          <div class="qz-modal-header-icon">
            <ion-icon :icon="documentAttachOutline"></ion-icon>
          </div>
          <div>
            <h2 class="qz-modal-title">Subir Planilla Excel</h2>
            <p class="qz-modal-desc">
              Importa calificaciones y estudiantes desde formato .xlsx o .xls
            </p>
          </div>
        </div>
        <button
          type="button"
          class="qz-modal-close-btn"
          title="Cerrar ventana"
          @click="onClose"
        >
          <ion-icon :icon="closeOutline"></ion-icon>
        </button>
      </div>

      <!-- 2. Cuerpo del Modal -->
      <div class="qz-modal-body">
        <div
          class="qz-upload-zone"
          :class="{ 'is-drag-over': isDragOver, 'has-file': !!file }"
          @dragover.prevent="handleDragOver"
          @dragleave.prevent="handleDragLeave"
          @drop.prevent="handleDrop"
          @click="triggerFileInput"
        >
          <input
            type="file"
            ref="fileInput"
            style="display: none"
            accept=".xlsx, .xls"
            @change="handleFileSelect"
          />
          <div class="qz-upload-icon-box">
            <ion-icon :icon="cloudUploadOutline" class="qz-upload-icon"></ion-icon>
          </div>
          <h4 class="qz-upload-title">
            {{ file ? "Archivo preparado" : "Arrastra tu archivo Excel aquí" }}
          </h4>
          <p class="qz-upload-hint">
            {{ file ? fileName : "O haz clic para explorar en tus documentos (.xlsx, .xls)" }}
          </p>
          <div v-if="fileName" class="qz-file-badge">
            <ion-icon :icon="documentTextOutline"></ion-icon>
            <span>{{ fileName }}</span>
          </div>
        </div>

        <!-- 3. Botón de Procesar -->
        <div class="qz-upload-actions">
          <button
            type="button"
            class="qz-submit-btn"
            :disabled="!file"
            @click="processFile"
          >
            <ion-icon :icon="checkmarkOutline"></ion-icon>
            <span>Procesar Planilla</span>
          </button>
        </div>
      </div>
    </div>
  </ion-modal>
</template>

<script>
import {
  IonModal,
  IonIcon,
  alertController,
} from "@ionic/vue";
import { ref } from "vue";
import {
  cloudUploadOutline,
  closeOutline,
  documentAttachOutline,
  documentTextOutline,
  checkmarkOutline,
} from "ionicons/icons";
import * as XLSX from "xlsx-js-style";

export default {
  name: "ExcelUploadModal",
  emits: ["close", "fileUploaded"],
  props: {
    isOpen: {
      type: Boolean,
      required: true,
    },
  },
  components: {
    IonModal,
    IonIcon,
  },
  setup(props, { emit }) {
    const isDragOver = ref(false);
    const fileInput = ref(null);
    const file = ref(null);
    const fileName = ref("");

    const onClose = () => {
      file.value = null;
      fileName.value = "";
      emit("close");
    };

    const handleDragOver = () => {
      isDragOver.value = true;
    };

    const handleDragLeave = () => {
      isDragOver.value = false;
    };

    const handleDrop = (event) => {
      isDragOver.value = false;
      const droppedFile = event.dataTransfer.files[0];
      if (
        droppedFile &&
        droppedFile.type.match(
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet|application/vnd.ms-excel"
        )
      ) {
        file.value = droppedFile;
        fileName.value = droppedFile.name;
      } else {
        alertController
          .create({
            header: "Error",
            message: "Por favor, sube un archivo Excel válido (.xlsx o .xls).",
            buttons: ["OK"],
          })
          .then((alert) => alert.present());
      }
    };

    const triggerFileInput = () => {
      fileInput.value.click();
    };

    const handleFileSelect = (event) => {
      const selectedFile = event.target.files[0];
      if (
        selectedFile &&
        selectedFile.type.match(
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet|application/vnd.ms-excel"
        )
      ) {
        file.value = selectedFile;
        fileName.value = selectedFile.name;
      } else {
        alertController
          .create({
            header: "Error",
            message: "Por favor, sube un archivo Excel válido (.xlsx o .xls).",
            buttons: ["OK"],
          })
          .then((alert) => alert.present());
      }
    };

    const processFile = async () => {
      if (!file.value) return;

      const fileReaderArrayBuffer = new FileReader();
      const fileReaderText = new FileReader();

      const processAsExcel = (arrayBuffer) => {
        try {
          const workbook = XLSX.read(arrayBuffer, { type: "array", cellDates: true });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

          let headerRowIndex = -1;
          for (let i = 0; i < rawData.length; i++) {
            const row = rawData[i];
            if (row && row.some((cell) => typeof cell === "string" && cell.includes("APELLIDOS Y NOMBRES"))) {
              headerRowIndex = i;
              break;
            }
          }

          if (headerRowIndex === -1) {
            alertController
              .create({
                header: "Error",
                message: "No se encontró la cabecera 'APELLIDOS Y NOMBRES' en la planilla.",
                buttons: ["OK"],
              })
              .then((alert) => alert.present());
            return;
          }

          const headers = rawData[headerRowIndex];
          const dataRows = rawData.slice(headerRowIndex + 1);

          const jsonData = dataRows
            .map((row) => {
              const rowObj = {};
              headers.forEach((header, index) => {
                rowObj[header] = row[index];
              });
              return rowObj;
            })
            .filter((row) => row["APELLIDOS Y NOMBRES"]);

          emit("fileUploaded", {
            workbook,
            sheetName: firstSheetName,
            jsonData,
          });
          onClose();
        } catch (error) {
          console.error("Error processing Excel file:", error);
          alertController
            .create({
              header: "Error",
              message: "Hubo un error al procesar el archivo Excel.",
              buttons: ["OK"],
            })
            .then((alert) => alert.present());
        }
      };

      const processAsHtml = (htmlContent) => {
        try {
          const parser = new DOMParser();
          const doc = parser.parseFromString(htmlContent, "text/html");
          const table = doc.querySelector("table");

          if (!table) {
            throw new Error("No se encontró ninguna tabla en el archivo.");
          }

          const rows = Array.from(table.querySelectorAll("tr"));
          let headerRowIndex = -1;
          let headers = [];

          for (let i = 0; i < rows.length; i++) {
            const cells = Array.from(rows[i].querySelectorAll("th, td")).map((cell) => cell.textContent.trim());
            if (cells.some((cell) => cell.includes("APELLIDOS Y NOMBRES"))) {
              headerRowIndex = i;
              headers = cells;
              break;
            }
          }

          if (headerRowIndex === -1) {
            alertController
              .create({
                header: "Error",
                message: "No se encontró la cabecera 'APELLIDOS Y NOMBRES' en la planilla.",
                buttons: ["OK"],
              })
              .then((alert) => alert.present());
            return;
          }

          const dataRows = rows.slice(headerRowIndex + 1);
          const jsonData = dataRows
            .map((row) => {
              const cells = Array.from(row.querySelectorAll("td")).map((cell) => cell.textContent.trim());
              const rowObj = {};
              headers.forEach((header, index) => {
                rowObj[header] = cells[index];
              });
              return rowObj;
            })
            .filter((row) => row["APELLIDOS Y NOMBRES"]);

          const worksheet = XLSX.utils.json_to_sheet(jsonData);
          const workbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

          emit("fileUploaded", {
            workbook,
            sheetName: "Sheet1",
            jsonData,
          });
          onClose();
        } catch (error) {
          console.error("Error processing HTML file:", error);
          alertController
            .create({
              header: "Error",
              message: "Hubo un error al procesar el archivo como HTML.",
              buttons: ["OK"],
            })
            .then((alert) => alert.present());
        }
      };

      fileReaderArrayBuffer.onload = (e) => {
        const arrayBuffer = e.target.result;
        try {
          processAsExcel(arrayBuffer);
        } catch (error) {
          console.warn("Fallo al procesar como Excel binario, intentando como HTML...", error);
          fileReaderText.readAsText(file.value);
        }
      };

      fileReaderText.onload = (e) => {
        const textContent = e.target.result;
        processAsHtml(textContent);
      };

      fileReaderArrayBuffer.readAsArrayBuffer(file.value);
    };

    return {
      isDragOver,
      fileInput,
      file,
      fileName,
      onClose,
      handleDragOver,
      handleDragLeave,
      handleDrop,
      triggerFileInput,
      handleFileSelect,
      processFile,
      cloudUploadOutline,
      closeOutline,
      documentAttachOutline,
      documentTextOutline,
      checkmarkOutline,
    };
  },
};
</script>

<style scoped>
.qz-modal-sheet {
  display: flex;
  flex-direction: column;
  background: var(--qz-color-card-bg, #ffffff);
  color: var(--qz-color-text-main, #0c092a);
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  border-radius: 28px;
  overflow: hidden;
}

.qz-modal-top-bar {
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.08));
  background: var(--qz-color-card-bg, #ffffff);
}

.qz-modal-header-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qz-modal-header-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--qz-color-purple-light, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.qz-modal-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-modal-desc {
  margin: 2px 0 0 0;
  font-size: 11.5px;
  color: var(--qz-color-text-muted, #858494);
}

.qz-modal-close-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--qz-color-purple-bg, #efeefc);
  border: 1px solid transparent;
  color: var(--qz-color-text-muted, #858494);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.15s ease;
  flex-shrink: 0;
}

.qz-modal-close-btn:hover {
  background: var(--qz-color-purple-light, #e5e2fa);
  color: var(--qz-color-text-main, #0c092a);
}

.qz-modal-body {
  padding: 20px;
  background: var(--qz-color-purple-bg, #efeefc);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.qz-upload-zone {
  border: 2px dashed rgba(106, 90, 224, 0.28);
  border-radius: 20px;
  padding: 32px 20px;
  text-align: center;
  cursor: pointer;
  background: var(--qz-color-card-bg, #ffffff);
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.qz-upload-zone:hover {
  border-color: var(--ion-color-primary, #6a5ae0);
  box-shadow: 0 4px 14px rgba(106, 90, 224, 0.1);
}

.qz-upload-zone.is-drag-over {
  border-color: var(--ion-color-primary, #6a5ae0);
  background: var(--qz-color-purple-light, #f4f3fd);
  transform: scale(1.01);
}

.qz-upload-icon-box {
  width: 56px;
  height: 56px;
  border-radius: 18px;
  background: var(--qz-color-purple-light, #efeefc);
  color: var(--ion-color-primary, #6a5ae0);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin-bottom: 4px;
}

.qz-upload-title {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  color: var(--qz-color-text-main, #0c092a);
}

.qz-upload-hint {
  margin: 0;
  font-size: 12px;
  color: var(--qz-color-text-muted, #858494);
  max-width: 280px;
}

.qz-file-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(83, 223, 131, 0.16);
  color: #2ea85c;
  border-radius: var(--qz-radius-full, 9999px);
  padding: 4px 12px;
  font-size: 12px;
  font-weight: 700;
  margin-top: 6px;
}

.qz-upload-actions {
  display: flex;
  justify-content: flex-end;
}

.qz-submit-btn {
  width: 100%;
  background: var(--ion-color-primary, #6a5ae0);
  color: #ffffff;
  border: none;
  border-radius: var(--qz-radius-full, 9999px);
  padding: 14px 20px;
  font-family: var(--qz-font-family, "Rubik", sans-serif);
  font-size: 14px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(106, 90, 224, 0.28);
  transition: all 0.15s ease;
}

.qz-submit-btn:hover:not(:disabled) {
  filter: brightness(1.05);
}

.qz-submit-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* Modo oscuro */
@media (prefers-color-scheme: dark) {
  body:not(.light) .qz-modal-sheet {
    background: #1d1838;
    color: #f7f7fd;
  }
  body:not(.light) .qz-modal-top-bar {
    background: #231d42;
    border-bottom-color: rgba(255, 255, 255, 0.08);
  }
  body:not(.light) .qz-modal-header-icon {
    background: #28214b;
    color: #a39bf0;
  }
  body:not(.light) .qz-modal-title {
    color: #f7f7fd;
  }
  body:not(.light) .qz-modal-close-btn {
    background: #28214b;
    color: #f7f7fd;
  }
  body:not(.light) .qz-modal-body {
    background: #120f24;
  }
  body:not(.light) .qz-upload-zone {
    background: #1d1838;
    border-color: rgba(255, 255, 255, 0.16);
  }
  body:not(.light) .qz-upload-zone.is-drag-over {
    background: #28214b;
  }
  body:not(.light) .qz-upload-icon-box {
    background: #28214b;
    color: #a39bf0;
  }
  body:not(.light) .qz-upload-title {
    color: #f7f7fd;
  }
  body:not(.light) .qz-upload-hint {
    color: #9e9bb8;
  }
}

:global(body.dark) .qz-modal-sheet,
:global(html.dark) .qz-modal-sheet,
:global(.dark) .qz-modal-sheet {
  background: #1d1838;
  color: #f7f7fd;
}

:global(body.dark) .qz-modal-top-bar,
:global(html.dark) .qz-modal-top-bar,
:global(.dark) .qz-modal-top-bar {
  background: #231d42;
  border-bottom-color: rgba(255, 255, 255, 0.08);
}

:global(body.dark) .qz-modal-header-icon,
:global(html.dark) .qz-modal-header-icon,
:global(.dark) .qz-modal-header-icon {
  background: #28214b;
  color: #a39bf0;
}

:global(body.dark) .qz-modal-title,
:global(html.dark) .qz-modal-title,
:global(.dark) .qz-modal-title {
  color: #f7f7fd;
}

:global(body.dark) .qz-modal-close-btn,
:global(html.dark) .qz-modal-close-btn,
:global(.dark) .qz-modal-close-btn {
  background: #28214b;
  color: #f7f7fd;
}

:global(body.dark) .qz-modal-body,
:global(html.dark) .qz-modal-body,
:global(.dark) .qz-modal-body {
  background: #120f24;
}

:global(body.dark) .qz-upload-zone,
:global(html.dark) .qz-upload-zone,
:global(.dark) .qz-upload-zone {
  background: #1d1838;
  border-color: rgba(255, 255, 255, 0.16);
}

:global(body.dark) .qz-upload-zone.is-drag-over,
:global(html.dark) .qz-upload-zone.is-drag-over,
:global(.dark) .qz-upload-zone.is-drag-over {
  background: #28214b;
}

:global(body.dark) .qz-upload-icon-box,
:global(html.dark) .qz-upload-icon-box,
:global(.dark) .qz-upload-icon-box {
  background: #28214b;
  color: #a39bf0;
}

:global(body.dark) .qz-upload-title,
:global(html.dark) .qz-upload-title,
:global(.dark) .qz-upload-title {
  color: #f7f7fd;
}

:global(body.dark) .qz-upload-hint,
:global(html.dark) .qz-upload-hint,
:global(.dark) .qz-upload-hint {
  color: #9e9bb8;
}
</style>

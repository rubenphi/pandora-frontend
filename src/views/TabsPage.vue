<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar slot="bottom">
        <ion-tab-button v-if="adminOProfesor" tab="tab1" href="/cursos">
          <ion-icon :icon="schoolOutline" />
          <ion-label>Cursos</ion-label>
        </ion-tab-button>

        <ion-tab-button v-else-if="acudiente" tab="tab1" href="/acudiente">
          <ion-icon :icon="peopleOutline" />
          <ion-label>Acudiente</ion-label>
        </ion-tab-button>

        <ion-tab-button v-else tab="tab1" href="/grupo">
          <ion-icon :icon="personOutline" />
          <ion-label>Perfil</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="tab2" href="/inicio">
          <ion-icon :icon="homeOutline" />
          <ion-label>Inicio</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="tab3" v-if="adminOProfesor" href="/admin/panel">
          <ion-icon :icon="helpCircleOutline" />

          <ion-label>Panel</ion-label>
        </ion-tab-button>

        <ion-tab-button
          v-else-if="!acudiente"
          tab="tab3"
          :href="'/areas/' + cursoEstudiante?.id"
        >
          <ion-icon :icon="helpCircleOutline" />

          <ion-label>Lecciones</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>
<script>
import { ref } from "vue";
import {
  IonTabBar,
  onIonViewWillEnter,
  IonTabButton,
  IonTabs,
  IonLabel,
  IonIcon,
  IonPage,
  IonRouterOutlet,
} from "@ionic/vue";
import {
  helpCircleOutline,
  homeOutline,
  peopleOutline,
  personOutline,
  schoolOutline,
} from "ionicons/icons";
import { adminOprofesor, esAcudiente, selectedYear } from "../globalService";
export default {
  components: {
    IonLabel,
    IonTabs,
    IonTabBar,
    IonTabButton,
    IonIcon,
    IonPage,
    IonRouterOutlet,
  },
  setup() {
    const cursoEstudiante = ref();
    const adminOProfesor = ref();
    const acudiente = ref();
    onIonViewWillEnter(async () => {
      const year = selectedYear();

      adminOProfesor.value = adminOprofesor();
      acudiente.value = esAcudiente();
      const cursos = JSON.parse(localStorage.getItem("cursosUsuario")) || [];
      
      cursoEstudiante.value = cursos.find((course) => course.year == year && (course.active == 1 || course.active === true || course.active));

      // Default to the last course by year if no match for current selected year
      if (!cursoEstudiante.value?.id && cursos.length > 0) {
        cursoEstudiante.value = cursos.sort((a, b) => b.year - a.year)[0];
      }
    });
    return {
      cursoEstudiante,
      adminOProfesor,
      acudiente,
      helpCircleOutline,
      homeOutline,
      peopleOutline,
      personOutline,
      schoolOutline,
    };
  },
};
</script>

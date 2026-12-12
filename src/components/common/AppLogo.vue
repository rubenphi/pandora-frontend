<template>
  <!-- 
    ======================================================================
    📦 APP LOGO & BRAND IDENTITY COMPONENT (PANDORA)
    ======================================================================
    📍 Ubicación: src/components/common/AppLogo.vue
    🎯 Propósito: Fuente única de la verdad para el logo, isotipo y nombre
                 de la aplicación.
    
    👉 NOTA PARA EL EQUIPO / DESARROLLADORES:
       Si la empresa o el logo cambian en el futuro, solo necesitas
       modificar este archivo. Todo el frontend consumirá el nuevo diseño.
       
       Paleta actual (Queezy DNA):
       - Púrpura principal: #6A5AE0
       - Púrpura profundo: #5A33D6
       - Púrpura suave:   #9087E5
       - Acento Coral:     #FF8FA2
       - Destello Oro:     #FFAE33
    ======================================================================
  -->
  <div :class="['app-logo', `app-logo--${variant}`, `app-logo--${size}`, `app-logo--${theme}`]">
    <!-- Isotipo: Caja de herramientas docente TEKE en Squircle Queezy (Opción 24) -->
    <div class="app-logo__badge" :style="{ width: badgeSize + 'px', height: badgeSize + 'px' }">
      <svg
        :width="iconSize"
        :height="iconSize"
        viewBox="10 10 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        class="app-logo__icon"
      >
        <defs>
          <linearGradient id="tekeSquircleGrad" x1="12" y1="12" x2="88" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#7C72E5" />
            <stop offset="100%" stop-color="#5A33D6" />
          </linearGradient>
        </defs>

        <!-- Squircle de marca Queezy -->
        <rect x="12" y="12" width="76" height="76" rx="22" fill="url(#tekeSquircleGrad)" />

        <!-- Cubo geométrico abierto (caja de herramientas TEKE) -->
        <path
          d="M35 39L28 43V67L50 79L72 67V43L65 39"
          stroke="#FFFFFF"
          stroke-width="5.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M28 43L50 55L72 43"
          stroke="#FFFFFF"
          stroke-width="5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M50 55V79"
          stroke="#FFFFFF"
          stroke-width="5"
          stroke-linecap="round"
        />

        <!-- Lápiz geométrico emergiendo de la caja (herramienta docente) -->
        <g transform="rotate(45 50 32)">
          <rect x="44" y="18" width="12" height="22" rx="2.5" fill="#FFAE33" />
          <path d="M44 18H56V14.5C56 12.8 54.7 11.5 53 11.5H47C45.3 11.5 44 12.8 44 14.5V18Z" fill="#FF8FA2" />
          <path d="M44 40L50 48L56 40H44Z" fill="#FFFFFF" />
        </g>
      </svg>
    </div>

    <!-- Texto de la Marca: Nombre y Subtítulo opcional -->
    <div v-if="showText" class="app-logo__text">
      <h1 class="app-logo__title">{{ brandName }}</h1>
      <span v-if="tagline" class="app-logo__subtitle">{{ tagline }}</span>
    </div>
  </div>
</template>

<script>
export default {
  name: "AppLogo",
  props: {
    // Tamaño del isotipo: 'sm' (44px), 'md' (64px), 'lg' (88px), 'xl' (110px)
    size: {
      type: String,
      default: "md",
      validator: (val) => ["sm", "md", "lg", "xl"].includes(val),
    },
    // Si se muestra el texto junto al isotipo
    showText: {
      type: Boolean,
      default: true,
    },
    // Orientación: 'vertical' (ideal para Login/Splash) o 'horizontal' (ideal para Headers)
    variant: {
      type: String,
      default: "vertical",
      validator: (val) => ["vertical", "horizontal"].includes(val),
    },
    // Tema de color de texto: 'light' (para fondos claros) o 'purple' (para fondos morados/splash)
    theme: {
      type: String,
      default: "light",
      validator: (val) => ["light", "purple"].includes(val),
    },
    // Nombre de marca personalizable (facilita rebrandings rápidos)
    brandName: {
      type: String,
      default: "TEKE",
    },
    // Subtítulo o lema
    tagline: {
      type: String,
      default: "Quiz & Learning",
    },
  },
  computed: {
    badgeSize() {
      switch (this.size) {
        case "sm":
          return 44;
        case "md":
          return 64;
        case "lg":
          return 88;
        case "xl":
          return 110;
        default:
          return 64;
      }
    },
    iconSize() {
      return Math.round(this.badgeSize * 0.84);
    },
  },
};
</script>

<style scoped>
.app-logo {
  display: inline-flex;
  align-items: center;
  font-family: var(--qz-font-family, 'Rubik', sans-serif);
  user-select: none;
}

.app-logo--vertical {
  flex-direction: column;
  text-align: center;
  gap: 12px;
}

.app-logo--horizontal {
  flex-direction: row;
  text-align: left;
  gap: 14px;
}

/* Squircle contenedor del icono */
.app-logo__badge {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FFFFFF;
  border-radius: 26px;
  box-shadow: 0 10px 24px -2px rgba(106, 90, 224, 0.18), 0 2px 6px rgba(12, 9, 42, 0.04);
  border: 2px solid rgba(255, 255, 255, 0.8);
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  flex-shrink: 0;
}

.app-logo:hover .app-logo__badge {
  transform: translateY(-2px) scale(1.03);
  box-shadow: 0 14px 28px -2px rgba(106, 90, 224, 0.28);
}

.app-logo--sm .app-logo__badge {
  border-radius: 14px;
}

.app-logo--md .app-logo__badge {
  border-radius: 20px;
}

.app-logo--lg .app-logo__badge {
  border-radius: 28px;
}

.app-logo--xl .app-logo__badge {
  border-radius: 36px;
}

/* Tipografía de la marca */
.app-logo__text {
  display: flex;
  flex-direction: column;
}

.app-logo__title {
  margin: 0;
  font-family: var(--qz-font-family, 'Rubik', sans-serif);
  font-weight: 800;
  letter-spacing: 1.5px;
  line-height: 1.1;
  color: var(--qz-color-text-main, #0C092A);
}

.app-logo--sm .app-logo__title {
  font-size: 18px;
  letter-spacing: 1px;
}

.app-logo--md .app-logo__title {
  font-size: 24px;
}

.app-logo--lg .app-logo__title {
  font-size: 30px;
}

.app-logo--xl .app-logo__title {
  font-size: 38px;
}

.app-logo__subtitle {
  font-size: 13px;
  font-weight: 600;
  color: var(--qz-color-text-muted, #858494);
  margin-top: 3px;
  letter-spacing: 0.3px;
}

.app-logo--sm .app-logo__subtitle {
  font-size: 11px;
}

/* Variante tema Púrpura (para Splash o fondos oscuros) */
.app-logo--purple .app-logo__badge {
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
}

.app-logo--purple .app-logo__title {
  color: #FFFFFF;
}

.app-logo--purple .app-logo__subtitle {
  color: rgba(255, 255, 255, 0.85);
}

/* Modo oscuro para versión estándar */
@media (prefers-color-scheme: dark) {
  body:not(.light) .app-logo:not(.app-logo--purple) .app-logo__badge {
    background: #241d42;
    border-color: rgba(255, 255, 255, 0.15);
    box-shadow: 0 10px 24px -2px rgba(0, 0, 0, 0.5);
  }

  body:not(.light) .app-logo:not(.app-logo--purple) .app-logo__title {
    color: #f7f7fd;
  }

  body:not(.light) .app-logo:not(.app-logo--purple) .app-logo__subtitle {
    color: #9e9bb8;
  }
}

:global(body.dark) .app-logo:not(.app-logo--purple) .app-logo__badge,
:global(html.dark) .app-logo:not(.app-logo--purple) .app-logo__badge,
:global(.dark) .app-logo:not(.app-logo--purple) .app-logo__badge {
  background: #241d42;
  border-color: rgba(255, 255, 255, 0.15);
  box-shadow: 0 10px 24px -2px rgba(0, 0, 0, 0.5);
}

:global(body.dark) .app-logo:not(.app-logo--purple) .app-logo__title,
:global(html.dark) .app-logo:not(.app-logo--purple) .app-logo__title,
:global(.dark) .app-logo:not(.app-logo--purple) .app-logo__title {
  color: #f7f7fd;
}

:global(body.dark) .app-logo:not(.app-logo--purple) .app-logo__subtitle,
:global(html.dark) .app-logo:not(.app-logo--purple) .app-logo__subtitle,
:global(.dark) .app-logo:not(.app-logo--purple) .app-logo__subtitle {
  color: #9e9bb8;
}
</style>

# Sistema Comercial de Ventas con Gestión de la Variabilidad (SPL)

Proyecto desarrollado para la asignatura **Gestión de la Configuración de Software (Octavo Nivel - UNEMI)**.  
Implementa una línea de productos de software (**Variante Básica** y **Variante Premium**) a partir de **una única base de código común**, gestionando la variabilidad mediante **Feature Flags** (`config/variants.json` y variable de entorno `APP_VARIANT`), pruebas automatizadas con **Jest** y flujo **CI/CD**.

---

## 1. Variantes del Producto y Matriz de Características

| Característica | Tipo en el Modelo | Feature Flag (`config/variants.json`) | Variante Básica | Variante Premium |
| :--- | :--- | :--- | :---: | :---: |
| **Inicio de sesión** | Obligatoria (`●`) | `inicioSesion` | Sí | Sí |
| **Gestión de productos** | Obligatoria (`●`) | `productos` | Sí | Sí |
| **Gestión de clientes** | Obligatoria (`●`) | `clientes` | Sí | Sí |
| **Registro de ventas** | Obligatoria (`●`) | `ventas` | Sí | Sí |
| **Reportes estadísticos** | Opcional (`○`) | `reportesEstadisticos` | No | Sí |
| **Gestión de descuentos** | Opcional (`○`) | `gestionDescuentos` | No | Sí |
| **Exportación de reportes** | Opcional (`○`) | `exportacionReportes` | No | Sí |

---

## 2. Comandos de Ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Validar automáticamente el Modelo de Características (Variantes Básica y Premium)
npm run validate:variants

# 3. Ejecutar las 6 pruebas automatizadas con Jest
npm test

# 4. Construir artefacto del sistema (dist/build-manifest.json)
npm run build

# 5. Iniciar el servidor en Variante BÁSICA (http://localhost:3000)
npm run start:basica

# 6. Iniciar el servidor en Variante PREMIUM (http://localhost:3000)
npm run start:premium
```

---

## 3. Estructura del Proyecto

```text
├── config/
│   └── variants.json                  # Definición del Modelo de Características y Feature Flags
├── docs/
│   ├── modelo_caracteristicas.drawio  # Diagrama original editable en Draw.io
│   └── MI_PARTE_INFORME.md            # Redacción técnica lista para el Informe PDF
├── public/
│   └── index.html                     # Panel Web Interactivo para demostrar ambas variantes
├── scripts/
│   ├── build.js                       # Generador del artefacto descargable (dist/)
│   └── validate-variants.js           # Validador automatizado de configuraciones
├── src/
│   ├── config/
│   │   └── variability.js             # Motor de variabilidad y middleware de Feature Flags
│   ├── data/
│   │   └── store.js                   # Datos compartidos entre ambas variantes
│   ├── app.js                         # Aplicación Express (única base de código)
│   └── server.js                      # Punto de entrada HTTP
└── tests/
    └── app.test.js                    # 6 pruebas automatizadas con Jest y Supertest
```

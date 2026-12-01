# Contenido para el Informe Técnico – Parte del Integrante 2 (CI/CD, Fallo/Fix, Releases y Despliegue Continuo)

Este documento contiene toda la redacción técnica, tablas, diagrama, espacios marcados para capturas de pantalla, conclusiones y referencias en formato **APA 7.ª edición** correspondientes al **Integrante 2 (Rol DevOps: CI/CD, Fallo/Fix y Despliegue)**.

---

## 1. Herramientas Tecnológicas y Justificación

Para la implementación del flujo de Integración Continua (CI), Despliegue Continuo (CD) y Gestión de la Variabilidad del Software (SPL), se seleccionó el siguiente ecosistema de herramientas tecnológicas:

| Herramienta | Categoría | Justificación Técnica |
| :--- | :--- | :--- |
| **Git y GitHub** | Control de Versiones y Colaboración | Permite gestionar ramas bajo un modelo Gitflow simplificado (`main`, `develop`, `feature/*`), auditar la trazabilidad de commits por integrante, aplicar revisiones mediante Pull Requests y publicar lanzamientos estables con **Versionado Semántico (SemVer)** (`v1.0.0`, `v1.1.0`). |
| **Node.js (v20 LTS) y Express** | Plataforma y Framework Backend | Proporciona un entorno liviano, multiplataforma y de rápida ejecución para servir tanto la interfaz web como la API REST del Sistema Comercial de Ventas, integrando variables de entorno (`APP_VARIANT`) y middlewares para el control de *Feature Flags*. |
| **Jest y Supertest** | Pruebas Automatizadas (QA) | Permite ejecutar de forma determinista y en memoria la suite de **6 pruebas automatizadas** (unitarias e integración HTTP), validando tanto las funcionalidades obligatorias como las restricciones del Modelo de Características en las variantes `BASICA` y `PREMIUM`. |
| **GitHub Actions** | Integración Continua (CI) | Se integra de forma nativa con el repositorio GitHub mediante flujos declarativos en YAML (`.github/workflows/ci-cd.yml`). Automatiza la instalación limpia de dependencias (`npm ci`), la validación SPL, las pruebas, la construcción del paquete (`dist/`) y la generación de **artefactos descargables**. |
| **Vercel** | Despliegue Continuo (CD / Serverless) | Plataforma en la nube con integración nativa a la rama `main` de GitHub (`vercel.json` + `api/index.js`). Permite condicionar el despliegue automático al éxito de la suite de pruebas (`npm run validate:variants && npm test && npm run build`) y conmutar entre las variantes `BASICA` y `PREMIUM` modificando únicamente la variable de entorno `APP_VARIANT`, sin duplicar código. |
| **Draw.io (diagrams.net)** | Modelado Visual | Herramienta estándar para documentar formalmente el Modelo de Características y el Diagrama de Flujo CI/CD en formato editable y exportable a alta resolución. |

---

## 2. Diagrama del Flujo CI/CD

> **Nota para el PDF:** Puedes abrir el archivo `docs/diagrama_ci_cd.drawio` en [app.diagrams.net](https://app.diagrams.net) y exportarlo como imagen PNG de alta resolución para insertarlo en el informe, o renderizar el siguiente diagrama Mermaid:

```mermaid
flowchart LR
    DEV["1. Desarrolladores<br/>(Commits / Pull Requests)"] --> GIT["2. Repositorio GitHub<br/>(main, develop, feature/*<br/>Releases v1.0.0 / v1.1.0)"]
    GIT --> CI["3. GitHub Actions (CI)<br/>npm ci + validate:variants"]
    CI --> TEST{"4. ¿Pasan las 6<br/>pruebas Jest?<br/>(npm test)"}
    TEST -- "❌ No (Fallo)" --> LOG["Pipeline Detenido (Rojo)<br/>Error en Logs + Bloqueo CD"]
    LOG --> FIX["Análisis de Logs y Fix<br/>(Commit de corrección)"]
    FIX -.-> DEV
    TEST -- "✅ Sí (6/6)" --> ART["5. Build y Artefacto<br/>npm run build (dist/)<br/>sistema-ventas-spl-artifact"]
    ART -- "Push en main" --> CD["6. Despliegue Continuo (CD)<br/>Vercel (vercel.json + api/index.js)"]
    CD --> VB["Variante BÁSICA<br/>APP_VARIANT=BASICA"]
    CD --> VP["Variante PREMIUM<br/>APP_VARIANT=PREMIUM"]
```

---

## 3. Desarrollo de la Fase 3: Integración Continua (CI)

### 3.1. Configuración del Workflow en GitHub Actions

En la rama `feature/ci-cd-pipeline` se implementó el archivo `.github/workflows/ci-cd.yml`, el cual se dispara automáticamente ante cada `push` sobre `main`, `develop` y `feature/**`, así como en cada `pull_request` dirigido a `develop` o `main`.

El pipeline consta de dos trabajos (*jobs*) encadenados:
1. **`build-and-test` (CI):**
   - Descarga el código fuente (`actions/checkout@v4`) y configura **Node.js 20** con caché de `npm`.
   - Instala las dependencias de manera reproducible mediante `npm ci`.
   - Ejecuta `npm run validate:variants` para verificar automáticamente que `config/variants.json` cumple todas las características obligatorias y dependencias del Modelo de Características.
   - Ejecuta la suite completa de **6 pruebas automatizadas con Jest** (`npm test`).
   - Construye el paquete del software con `npm run build`, generando el manifiesto en `dist/build-manifest.json`.
   - Publica el artefacto descargable **`sistema-ventas-spl-artifact`** mediante `actions/upload-artifact@v4` con retención de 14 días.
2. **`deploy` (CD):**
   - Depende estrictamente de `needs: build-and-test` y únicamente se ejecuta en la rama `main` (`github.ref == 'refs/heads/main'`), actuando como puerta de calidad que impide desplegar código defectuoso.

> **[INSERTAR CAPTURA 1: Código del archivo `.github/workflows/ci-cd.yml` en GitHub]**

### 3.2. Simulación de Fallo Intencional y Análisis de Registros (Logs)

Para validar que el flujo de Integración Continua detecta defectos automáticamente e impide integrar o desplegar versiones defectuosas, se provocó intencionalmente un fallo en la **Prueba 3** (`tests/app.test.js`), alterando la aserción del total esperado de la venta de `130` a `999`:

```javascript
expect(ventaRes.body.venta.total).toBe(999); // Fallo intencional para evidencia CI
```

Tras realizar el commit `ci(actions): configurar pipeline CI y ejecutar prueba con fallo intencional` y subirlo a la rama `feature/ci-cd-pipeline`, GitHub Actions ejecutó automáticamente el flujo y lo marcó como **fallido (❌)**. Al inspeccionar el registro (*log*) del paso **5. Ejecutar las 6 pruebas automatizadas con Jest**, se identificó con precisión el error:
- `Expected: 999`
- `Received: 130`
- Estado del paso: `Process completed with exit code 1`, deteniendo inmediatamente la construcción del artefacto y el despliegue.

> **[INSERTAR CAPTURA 2: Ejecución fallida (❌ en rojo) en la pestaña GitHub Actions]**
> **[INSERTAR CAPTURA 3: Registro (log) detallado mostrando el error Expected: 999 / Received: 130 en la Prueba 3]**

### 3.3. Corrección del Defecto y Ejecución Exitosa con Artefacto

Identificada la causa raíz en los logs, se restauró el valor correcto (`130`) en `tests/app.test.js` y se registró el commit `fix(test): corregir asercion de total de venta en Prueba 3 tras revisar logs de CI`. Al subir el cambio a GitHub, el pipeline volvió a ejecutarse automáticamente logrando un estado **exitoso (✅)**:
- Validación SPL de variantes `BASICA` y `PREMIUM`: **Aprobada**.
- Suite de pruebas Jest: **6 de 6 pruebas aprobadas (100%)**.
- Construcción (`npm run build`): **Manifiesto generado en `dist/build-manifest.json`**.
- Artefacto descargable generado y disponible en el resumen de la ejecución: **`sistema-ventas-spl-artifact`**.

> **[INSERTAR CAPTURA 4: Ejecución exitosa (✅ en verde) en GitHub Actions mostrando todos los pasos aprobados y el artefacto descargable `sistema-ventas-spl-artifact`]**

---

## 4. Desarrollo de la Fase 4: Despliegue Continuo (CD) y Versionado Semántico

### 4.1. Integración mediante Pull Requests y Releases (`v1.0.0` y `v1.1.0`)

Una vez validada la ejecución exitosa en verde en `feature/ci-cd-pipeline`, se completó el flujo colaborativo:
1. **Pull Request #1:** Integración de `feature/sistema-variabilidad` → `develop` (Integrante 1).
2. **Pull Request #2:** Integración de `develop` → `main` para liberar la versión base (`v1.0.0`).
3. **Pull Request #3:** Integración de `feature/ci-cd-pipeline` → `develop` (Integrante 2).
4. **Pull Request #4 y #5:** Configuración de despliegue en Vercel (`feature/vercel-cd` → `develop` → `main`) para liberar la versión con CI/CD completo (`v1.1.0`).
5. **Publicación de Releases con Versionado Semántico (SemVer):**
   - **`v1.0.0` – Lanzamiento Base y Gestión de Variabilidad (Básica/Premium):** Marca la primera versión estable funcional del sistema comercial con soporte para Feature Flags y 6 pruebas automatizadas.
   - **`v1.1.0` – Pipeline CI/CD Automatizado y Despliegue Continuo en Vercel:** Incorpora de forma retrocompatible la automatización completa en GitHub Actions, la generación de artefactos descargables y la configuración declarativa de despliegue continuo en **Vercel** (`vercel.json` y `api/index.js`).

> **[INSERTAR CAPTURA 5: Sección Releases de GitHub evidenciando `v1.0.0` y `v1.1.0`]**

### 4.2. Configuración del Despliegue Continuo en Vercel y Verificación de Variantes

El repositorio se configuró para **Vercel** mediante el archivo declarativo `vercel.json` y el punto de entrada serverless `api/index.js` conectado a la rama `main`:
- **Rama de producción:** `main` (con despliegue automático habilitado en Vercel tras cada push/merge).
- **Build Command (`vercel.json`):** `npm run validate:variants && npm test && npm run build` — garantiza que el despliegue **únicamente se complete si la validación SPL y las 6 pruebas automatizadas pasan con éxito**; ante cualquier fallo, Vercel aborta la publicación manteniendo activa la última versión estable.
- **Output Directory y Enrutamiento:** `public` para la interfaz web y reescritura `/api/(.*)` → `/api/index.js` para la API Express.
- **Gestión de Variabilidad en Producción:** A partir de la misma base de código desplegada, se comprobó la operación de ambas variantes modificando únicamente la variable de entorno `APP_VARIANT` en Vercel:
  - Con `APP_VARIANT=BASICA`: El sistema sirve únicamente las funcionalidades obligatorias (*Inicio de sesión*, *Productos*, *Clientes* y *Ventas*) y restringe con `HTTP 403` las rutas opcionales.
  - Con `APP_VARIANT=PREMIUM`: El mismo despliegue habilita de inmediato *Reportes estadísticos*, *Gestión de descuentos* (`PROMO10`, `VIP15`, `UNEMI20`) y *Exportación de reportes* (CSV/JSON), confirmando reutilización total sin duplicación de código.

> **[INSERTAR CAPTURA 6: Panel de Vercel mostrando el despliegue automático exitoso en la rama `main` y la variable `APP_VARIANT`]**
> **[INSERTAR CAPTURA 7: Aplicación desplegada en producción en Vercel operando en Variante BÁSICA y Variante PREMIUM]**

---

## 5. Conclusiones

1. **Automatización y detección temprana de defectos:** La implementación del flujo de Integración Continua con GitHub Actions demostró ser fundamental para detectar errores de regresión antes de integrar código en ramas principales. La prueba con fallo intencional evidenció cómo los registros automatizados localizan la falla exacta y bloquean la generación de artefactos defectuosos.
2. **Despliegue confiable condicionado a la calidad:** Vincular la rama `main` con **Vercel** condicionando el comando de construcción al éxito de la validación SPL y de las 6 pruebas automatizadas con Jest elimina los despliegues manuales propensos a errores y garantiza la estabilidad del entorno productivo.
3. **Reutilización sin duplicación mediante variabilidad (SPL):** Combinar *Feature Flags*, validación automatizada del Modelo de Características y variables de entorno (`APP_VARIANT`) permite mantener una sola base de código para comercializar múltiples variantes (`BASICA` y `PREMIUM`), reduciendo drásticamente el esfuerzo de mantenimiento.
4. **Trazabilidad colaborativa y versionado semántico:** El uso disciplinado de ramas (`main`, `develop`, `feature/*`), Pull Requests entre integrantes y Releases semánticos (`v1.0.0`, `v1.1.0`) proporciona un historial auditable y reproducible acorde con los estándares profesionales de Gestión de la Configuración de Software.

---

## 6. Referencias (APA 7.ª edición)

- Bass, L., Weber, I., & Zhu, L. (2015). *DevOps: A software architect's perspective*. Addison-Wesley Professional.
- Clements, P., & Northrop, L. (2002). *Software product lines: Practices and patterns*. Addison-Wesley Professional.
- Fowler, M. (2006). *Continuous Integration*. MartinFowler.com. https://martinfowler.com/articles/continuousIntegration.html
- GitHub, Inc. (2024). *GitHub Actions documentation*. GitHub Docs. https://docs.github.com/en/actions
- Humble, J., & Farley, D. (2010). *Continuous delivery: Reliable software releases through build, test, and deployment automation*. Addison-Wesley Professional.
- Meta Platforms, Inc. (2024). *Jest – Delightful JavaScript testing*. https://jestjs.io/docs/getting-started
- Preston-Werner, T. (2013). *Semantic Versioning 2.0.0*. https://semver.org/
- Vercel Inc. (2024). *Vercel documentation: Using Express.js with Vercel*. https://vercel.com/docs/frameworks/backend/express

---

## Anexo: Guion Rápido para el Video del Integrante 2 (~7 minutos)

1. **Integración Continua – CI (3 min):**
   - Abrir `.github/workflows/ci-cd.yml` en GitHub y explicar brevemente los 7 pasos de `build-and-test` (`npm ci`, `validate:variants`, `npm test`, `npm run build` y `upload-artifact`) y el job `deploy` condicionado a `main`.
   - Ir a la pestaña **Actions** y mostrar la ejecución en verde y la sección inferior **Artifacts** con `sistema-ventas-spl-artifact` descargable.
2. **Prueba fallida y corrección (2 min):**
   - Abrir en **Actions** la corrida en rojo (`ci(actions): configurar pipeline CI/CD y ejecutar prueba con fallo intencional`).
   - Expandir el paso **5. Ejecutar las 6 pruebas automatizadas con Jest** y señalar el error `Expected: 999 / Received: 130` en la Prueba 3.
   - Mostrar el commit de corrección (`fix(test): corregir asercion...`) y luego la ejecución en verde (`6 passed`).
3. **Despliegue Continuo – CD y Releases (2 min):**
   - Mostrar los Pull Requests integrados hacia `develop` y `main`, y la sección **Releases** con `v1.0.0` y `v1.1.0`.
   - Abrir **Vercel**, enseñar el archivo `vercel.json` (`npm run validate:variants && npm test && npm run build`) y la variable `APP_VARIANT`.
   - Abrir la URL desplegada en `.vercel.app` demostrando la diferencia entre **Variante Básica** y **Variante Premium** sin duplicar código.
4. **Conclusión personal y cierre (30 seg):**
   - Resumir cómo CI/CD + Feature Flags aseguran calidad, trazabilidad y despliegue confiable.

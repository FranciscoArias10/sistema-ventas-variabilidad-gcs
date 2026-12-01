# Guía Paso a Paso para el Compañero (Integrante 2: CI/CD, Fallo/Fix, Releases y Despliegue)

Esta guía contiene **todo el código y los comandos exactos** que debe ejecutar el **Integrante 2** desde su propia cuenta de GitHub para completar su 50% de la práctica y cumplir toda la rúbrica.

---

## Paso 1: Clonar el repositorio y crear su rama de funcionalidad

Después de aceptar la invitación como colaborador en el repositorio de GitHub, abrir la terminal y ejecutar:

```bash
git clone https://github.com/FranciscoArias10/sistema-ventas-variabilidad-gcs.git
cd sistema-ventas-variabilidad-gcs
git checkout develop
git checkout -b feature/ci-cd-pipeline
```

---

## Paso 2: Crear el flujo de Integración Continua (GitHub Actions)

Crear la carpeta `.github/workflows` y adentro el archivo `.github/workflows/ci-cd.yml` con el siguiente contenido:

```yaml
name: CI/CD - Sistema de Ventas con Variabilidad (SPL)

on:
  push:
    branches:
      - main
      - develop
      - 'feature/**'
  pull_request:
    branches:
      - main
      - develop

jobs:
  build-and-test:
    name: Construcción, Validación SPL y Pruebas Automatizadas
    runs-on: ubuntu-latest

    steps:
      - name: 1. Obtener código fuente (Checkout)
        uses: actions/checkout@v4

      - name: 2. Configurar entorno Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: 3. Instalar dependencias
        run: npm ci

      - name: 4. Validar Modelo de Características (Variantes BASICA y PREMIUM)
        run: npm run validate:variants

      - name: 5. Ejecutar las 6 pruebas automatizadas con Jest
        run: npm test

      - name: 6. Construir y empaquetar el software (Generar artefacto en dist/)
        run: npm run build

      - name: 7. Subir artefacto descargable
        uses: actions/upload-artifact@v4
        with:
          name: sistema-ventas-spl-artifact
          path: |
            dist/
            config/variants.json
            package.json
          retention-days: 14
```

---

## Paso 3: Provocar intencionalmente el fallo de 1 prueba (Requisito Fase 3)

La guía exige: *"Provocar intencionalmente el fallo de una prueba, identificar el error en los registros, corregirlo y ejecutar nuevamente el flujo. Evidenciar una ejecución fallida y otra exitosa."*

1. Abrir `tests/app.test.js` y en la **Prueba 3** (línea ~72) cambiar temporalmente el valor esperado `130` por `999`:
   ```javascript
   expect(ventaRes.body.venta.total).toBe(999); // Fallo intencional para evidencia CI
   ```
2. Hacer commit y subir la rama para que **GitHub Actions falle en rojo**:
   ```bash
   git add .github/workflows/ci-cd.yml tests/app.test.js
   git commit -m "ci(actions): configurar pipeline CI y ejecutar prueba con fallo intencional"
   git push -u origin feature/ci-cd-pipeline
   ```
3. Ir a la pestaña **Actions** en GitHub, abrir la ejecución fallida (❌), desplegar el paso **"5. Ejecutar las 6 pruebas automatizadas con Jest"** y **tomar captura de pantalla del error en el registro (log)**.

---

## Paso 4: Corregir la prueba y lograr la ejecución exitosa (✅)

1. Volver a abrir `tests/app.test.js` y regresar el valor a `130`:
   ```javascript
   expect(ventaRes.body.venta.total).toBe(130);
   ```
2. Subir la corrección:
   ```bash
   git add tests/app.test.js
   git commit -m "fix(test): corregir asercion de total de venta en Prueba 3 tras revisar logs de CI"
   git push
   ```
3. Ir a la pestaña **Actions** en GitHub, verificar que ahora aparezca en **verde (✅)** y que abajo se haya generado el artefacto descargable **`sistema-ventas-spl-artifact`**. **Tomar captura de pantalla.**

---

## Paso 5: Pull Requests y los 2 Releases Semánticos (`v1.0.0` y `v1.1.0`)

1. En GitHub, crear un **Pull Request** desde `feature/ci-cd-pipeline` hacia `develop` y hacer **Merge**.
2. Crear un **Pull Request** desde `develop` hacia `main` y hacer **Merge**.
3. En la página principal del repositorio en GitHub, ir a **Releases** -> **Draft a new release**:
   * **Release 1:** Tag `v1.0.0` (Target: `main`) — Título: `v1.0.0 - Lanzamiento Base y Gestión de Variabilidad (Básica/Premium)`.
   * **Release 2:** Tag `v1.1.0` (Target: `main`) — Título: `v1.1.0 - Pipeline CI/CD Automatizado y Validación de Artefactos`.

---

## Paso 6: Despliegue Continuo (CD) en Render (Gratis en 2 minutos)

1. Entrar a [https://render.com](https://render.com) con la cuenta de GitHub.
2. Clic en **New +** -> **Web Service** -> seleccionar el repositorio `sistema-ventas-variabilidad-gcs`.
3. Configurar:
   * **Branch:** `main`
   * **Build Command:** `npm install && npm test && npm run build` *(Así el despliegue queda condicionado a que pasen todas las pruebas automatizadas)*
   * **Start Command:** `npm start`
   * **Environment Variable:** `APP_VARIANT` = `PREMIUM` (o `BASICA`).
4. Tomar captura del despliegue automático activo y de la URL pública funcionando en Variante Básica y Variante Premium.

---

## Diagrama del Flujo CI/CD (Para la parte del informe del Integrante 2)

```mermaid
flowchart LR
    DEV["👨‍💻 Desarrolladores<br/>(Commits / Pull Request)"] --> GIT["🐙 Repositorio GitHub<br/>(main, develop, feature/*)"]
    GIT --> CI["⚙️ GitHub Actions (CI)<br/>npm ci + npm run validate:variants"]
    CI --> TEST{"🧪 6 Pruebas Jest<br/>(npm test)"}
    TEST -- "❌ Si fallan" --> LOG["📋 Registro de Error en Logs<br/>Corregir código y repetir"]
    LOG --> DEV
    TEST -- "✅ Si son exitosas" --> ART["📦 Generar Artefacto<br/>(sistema-ventas-spl-artifact)"]
    ART --> CD["🚀 Despliegue Continuo (CD)<br/>Render / Vercel (Variantes Básica y Premium)"]
```

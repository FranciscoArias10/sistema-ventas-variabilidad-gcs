# Contenido para el Informe Técnico – Tu Parte (Integrante 1)

Este documento contiene toda la redacción técnica, tablas y diagramas que te corresponden para el **Informe Técnico en PDF** (Portada, Introducción, Objetivo, Descripción del sistema, Distribución de responsabilidades, Fase 1, Fase 2, Fase 5 con Modelo de Características y las Pruebas Automatizadas).

---

## 1. Introducción

En la industria actual del desarrollo de software, la comercialización de múltiples ediciones o variantes de un mismo producto para distintos segmentos de clientes suele generar problemas críticos cuando se gestiona mediante la clonación o duplicación de proyectos. Entre los inconvenientes más frecuentes se encuentran los errores al integrar cambios entre ramas, la ausencia de pruebas automatizadas que verifiquen cada configuración, la dificultad para identificar versiones estables y el alto costo de mantenimiento.

El presente trabajo práctico aborda la solución integral a esta problemática mediante la implementación de un flujo de **Integración Continua (CI)** y **Despliegue Continuo (CD)** combinado con técnicas de **Gestión de la Variabilidad del Software (Software Product Lines - SPL)**. A partir de una única base de código común en Node.js y Express, se parametrizan dos variantes funcionales de un Sistema Comercial de Ventas (**Variante Básica** y **Variante Premium**) utilizando **Feature Flags** y archivos de configuración estructurados, validados automáticamente mediante una suite de pruebas con **Jest**.

---

## 2. Objetivo

Implementar un flujo de integración y despliegue continuo mediante herramientas de gestión de la configuración del software, incorporando mecanismos de automatización, control de versiones, pruebas automatizadas, reutilización de código y gestión de la variabilidad, en un entorno de trabajo colaborativo.

---

## 3. Descripción del Sistema (Fase 1: Selección del Producto de Software)

Se desarrolló el **Sistema Comercial de Ventas (SPL)**, una aplicación web y API REST construida sobre **Node.js** y **Express** que gestiona el flujo comercial de una empresa y permite comercializar dos variantes sin duplicar el código fuente:

1. **Variante Básica (`APP_VARIANT=BASICA`):** Incluye todas las funcionalidades obligatorias de operación diaria: autenticación de usuarios (*Inicio de sesión*), catálogo de inventario (*Gestión de productos*), directorio empresarial (*Gestión de clientes*) y facturación (*Registro de ventas*).
2. **Variante Premium (`APP_VARIANT=PREMIUM`):** Reutiliza exactamente el mismo núcleo de la Variante Básica y habilita, mediante *Feature Flags*, tres módulos adicionales de valor empresarial: *Reportes estadísticos* en tiempo real, *Gestión de descuentos* mediante cupones promocionales y *Exportación de reportes* en formatos CSV y JSON.

---

## 4. Distribución de Responsabilidades (Equipo de 2 Integrantes)

| Integrante | Rol Asignado | Responsabilidades Ejecutadas |
| :--- | :--- | :--- |
| **Integrante 1 (Tú)** | Arquitecto de Variabilidad y QA (Pruebas Automatizadas) | • Selección y desarrollo de la base de código común del Sistema de Ventas (Fase 1).<br>• Inicialización del repositorio Git y estructura de ramas `main`, `develop` y `feature/sistema-variabilidad` (Fase 2).<br>• Diseño del Modelo de Características en Draw.io e implementación del motor de Feature Flags (Fase 5).<br>• Programación de las 6 pruebas automatizadas con Jest y validador de configuraciones (Fase 3 y 5). |
| **Integrante 2 (Compañero)** | Ingeniero DevOps (CI/CD, Releases y Despliegue) | • Configuración del pipeline de Integración Continua en GitHub Actions y generación de artefactos (Fase 3).<br>• Ejecución de prueba fallida intencional, análisis de registros (logs) y corrección mediante Pull Request (Fase 3).<br>• Gestión de los 2 Releases con versionado semántico `v1.0.0` y `v1.1.0` (Fase 2).<br>• Configuración del Despliegue Continuo (CD) automático en la nube tras superar las pruebas (Fase 4). |

---

## 5. Desarrollo de la Fase 2: Gestión del Repositorio y Control de Versiones

Para garantizar un trabajo colaborativo ordenado y trazable, se estructuró el repositorio aplicando el flujo de ramas **Gitflow simplificado**:

* **Rama `main`:** Contiene exclusivamente versiones estables de producción, asociadas a los releases con versionado semántico (`v1.0.0` y `v1.1.0`).
* **Rama `develop`:** Rama principal de integración donde convergen las funcionalidades desarrolladas por ambos integrantes antes de pasar a producción.
* **Ramas `feature/*`:**
  * `feature/sistema-variabilidad`: Rama creada por el Integrante 1 para implementar la base de código común, el motor de Feature Flags y las pruebas automatizadas.
  * `feature/ci-cd-pipeline`: Rama creada por el Integrante 2 para automatizar el flujo de GitHub Actions y despliegue continuo.
* **Integración mediante Pull Requests (PR):** Todo cambio hacia `develop` y `main` se integró mediante Pull Requests revisados entre compañeros, dejando constancia en el historial de commits del repositorio.

---

## 6. Desarrollo de la Fase 5: Gestión de la Variabilidad y Reutilización

### 6.1. Identificación de Características Obligatorias y Opcionales

En el archivo `config/variants.json` se centralizó el modelo de características del sistema, evitando cualquier duplicación de archivos o proyectos:

| Característica | Clasificación | Identificador (`Feature Flag`) | Variante Básica | Variante Premium |
| :--- | :--- | :--- | :---: | :---: |
| Inicio de sesión | Obligatoria (`●`) | `inicioSesion` | **Sí** | **Sí** |
| Gestión de productos | Obligatoria (`●`) | `productos` | **Sí** | **Sí** |
| Gestión de clientes | Obligatoria (`●`) | `clientes` | **Sí** | **Sí** |
| Registro de ventas | Obligatoria (`●`) | `ventas` | **Sí** | **Sí** |
| Reportes estadísticos | Opcional (`○`) | `reportesEstadisticos` | **No** | **Sí** |
| Gestión de descuentos | Opcional (`○`) | `gestionDescuentos` | **No** | **Sí** |
| Exportación de reportes | Opcional (`○`) | `exportacionReportes` | **No** | **Sí** |

### 6.2. Modelo de Características (Diagrama)

> **Nota para el PDF:** Puedes abrir el archivo `docs/modelo_caracteristicas.drawio` en [app.diagrams.net](https://app.diagrams.net) y exportarlo como imagen PNG para pegarlo aquí, o usar este diagrama Mermaid:

```mermaid
flowchart TD
    ROOT["Sistema Comercial de Ventas<br/>(Base de Código Común - SPL)"]

    M1["● Inicio de sesión<br/>(Obligatoria)"]
    M2["● Gestión de productos<br/>(Obligatoria)"]
    M3["● Gestión de clientes<br/>(Obligatoria)"]
    M4["● Registro de ventas<br/>(Obligatoria)"]

    O1["○ Reportes estadísticos<br/>(Opcional - Solo Premium)"]
    O2["○ Gestión de descuentos<br/>(Opcional - Solo Premium)"]
    O3["○ Exportación de reportes<br/>(Opcional - Solo Premium)"]

    ROOT --- M1
    ROOT --- M2
    ROOT --- M3
    ROOT --- M4
    ROOT -.- O1
    ROOT -.- O2
    O3 -. "requiere (requires)" .-> O1
```

### 6.3. Mecanismo de Reutilización y Validación Automatizada

El módulo `src/config/variability.js` implementa dos mecanismos clave:
1. **Validación automatizada de configuraciones (`validateVariantConfiguration`):** Verifica en tiempo de construcción y en las pruebas automatizadas que ninguna variante desactive una característica obligatoria y que se respeten las dependencias jerárquicas (por ejemplo, `exportacionReportes` exige que `reportesEstadisticos` esté activo).
2. **Middleware de Feature Flags (`requireFeature`):** Intercepta las peticiones HTTP sobre la misma base de código (`src/app.js`). Si la variante activa es `BASICA`, bloquea con código `HTTP 403 (FEATURE_DISABLED)` las rutas opcionales (`/api/reportes`, `/api/descuentos`, `/api/exportar`); si la variante activa es `PREMIUM`, habilita inmediatamente dichas funcionalidades sin modificar ni una sola línea de código.

---

## 7. Evidencia de las Pruebas Automatizadas (`tests/app.test.js`)

Se implementaron **6 pruebas automatizadas** utilizando **Jest** y **Supertest** (superando el mínimo de 5 pruebas requerido en la Fase 3):

1. **Prueba 1:** Validación automatizada de las configuraciones `BASICA` y `PREMIUM` contra las reglas del Modelo de Características.
2. **Prueba 2:** Verificación de características obligatorias de *Inicio de sesión* (`POST /api/login`) y *Catálogo de productos* (`GET /api/productos`).
3. **Prueba 3:** Verificación de registro de transacciones estándar en el módulo obligatorio de *Ventas* (`POST /api/ventas`).
4. **Prueba 4:** Comprobación de que en la **Variante Básica** los módulos opcionales (*Reportes*, *Descuentos* y *Exportación*) están deshabilitados (`HTTP 403`).
5. **Prueba 5:** Comprobación de que en la **Variante Premium** se aplican descuentos promocionales (`PROMO10`) y se generan los *Reportes estadísticos*.
6. **Prueba 6:** Comprobación de que en la **Variante Premium** funciona la *Exportación de reportes* en formatos CSV y JSON.

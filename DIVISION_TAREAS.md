# División de Tareas – Componente Práctico 2 (2 Integrantes)

**Asignatura:** Gestión de la Configuración de Software  
**Tema:** Implementación de un flujo de integración y despliegue continuo con gestión de la variabilidad del software  
**Calificación:** 15 puntos  

> **Regla de oro para ambos:** La rúbrica exige que **en el repositorio de GitHub aparezcan commits y Pull Requests de los dos usuarios** desde sus propias cuentas, y que **ambos hablen y compartan pantalla en el video**.

---

## 1. División Técnica del Proyecto (Fases 1 a 5)

| Aspecto | 👤 TU PARTE (Rol 1: App, Variabilidad y Pruebas) | 🤝 PARTE DE TU COMPAÑERO (Rol 2: CI/CD, Fallo/Fix y Despliegue) |
| :--- | :--- | :--- |
| **Fase 1 y 2: Repositorio Git** | • Crear el repositorio en GitHub y las ramas `main` y `develop`.<br>• Crear tu rama `feature/sistema-variabilidad` y subir el código base.<br>• Hacer Pull Request (PR) hacia `develop` y aprobar los PR de tu compañero. | • Aceptar la invitación al repositorio.<br>• Crear su rama `feature/ci-cd-pipeline` (y ramas de fix).<br>• Hacer Pull Request hacia `develop` y `main`.<br>• Crear los **2 Releases con versionado semántico** (`v1.0.0` y `v1.1.0`). |
| **Fase 5: Variabilidad y Reutilización** *(3 pts)* | • Programar la aplicación sencilla (ej. Sistema de Ventas en Node.js o Python).<br>• Implementar **Feature Flags / Variables de entorno** (`PLAN_TYPE=BASICA` vs `PLAN_TYPE=PREMIUM`) para activar/desactivar: *Reportes estadísticos*, *Gestión de descuentos* y *Exportación*.<br>• Hacer el **Modelo de Características** en Draw.io. | • Verificar que las dos variantes (`Básica` y `Premium`) funcionen en el entorno desplegado cambiando la configuración sin duplicar el código. |
| **Fase 3: Pruebas e Integración Continua (CI)** *(4 pts)* | • Programar las **5 pruebas automatizadas** (con Jest o Pytest), incluyendo la validación automática de las configuraciones Básica y Premium. | • Crear el archivo `.github/workflows/ci-cd.yml` en GitHub Actions que instale dependencias, ejecute las 5 pruebas y genere el **artefacto descargable**.<br>• **Provocar intencionalmente el fallo de 1 prueba**, hacer commit para que falle el Action, tomar captura del log de error, corregirlo y volver a subirlo para evidenciar la ejecución exitosa. |
| **Fase 4: Despliegue Continuo (CD)** *(2 pts)* | • Apoyar verificando que las rutas/endpoints del sistema respondan bien en producción. | • Conectar el repositorio con **Render o Vercel**.<br>• Configurar que el despliegue automático ocurra **solo si las 5 pruebas en GitHub Actions pasan con éxito**.<br>• Hacer el **Diagrama de flujo CI/CD**. |

---

## 2. División del Informe Técnico (PDF)

| 👤 Lo que redactas TÚ | 🤝 Lo que redacta TU COMPAÑERO |
| :--- | :--- |
| 1. **Portada institucional, Introducción y Objetivo.**<br>2. **Descripción del sistema y Distribución de responsabilidades.**<br>3. **Desarrollo Fase 1 y Fase 2** (Evidencias de ramas, commits y PRs).<br>4. **Desarrollo Fase 5 (Variabilidad)** + **Modelo de Características** (diagrama Draw.io) + capturas de las variantes Básica y Premium.<br>5. **Evidencias de las 5 pruebas automatizadas** en código. | 1. **Herramientas tecnológicas y justificación.**<br>2. **Diagrama del flujo CI/CD.**<br>3. **Desarrollo Fase 3 (Integración Continua)**: capturas del workflow, artefacto generado, **captura de la prueba fallida en los logs y su corrección exitosa**.<br>4. **Desarrollo Fase 4 (Despliegue Continuo)** + capturas de la app desplegada en Render/Vercel y de los **2 Releases (`v1.0.0` y `v1.1.0`)**.<br>5. **Conclusiones y Referencias APA 7.ª edición.** |

---

## 3. División del Video Explicativo (14 minutos en total – 7 min cada uno)

Ambos deben compartir pantalla mostrando las herramientas reales funcionando:

* **👤 Tú (Primeros ~7 minutos):**
  1. **Presentación del grupo y del sistema** (1 min): Explicas de qué trata la app (ej. Sistema de Ventas).
  2. **Repositorio, ramas e historial de cambios** (2 min): Muestras GitHub, las ramas `main`, `develop`, `feature/*`, los commits de ambos y los Pull Requests.
  3. **Variantes y reutilización de código** (3 min): Muestras el Modelo de Características, el código con Feature Flags / variables de entorno, las 5 pruebas unitarias y cómo el sistema cambia de **Básica** a **Premium** sin duplicar el proyecto.
  4. **Tu conclusión personal** (30 seg - 1 min).

* **🤝 Tu compañero (Siguientes ~7 minutos):**
  1. **Integración Continua (CI)** (3 min): Muestra el archivo `.github/workflows`, cómo se construye el software, la ejecución de las 5 pruebas en GitHub Actions y el artefacto descargable generado.
  2. **Prueba fallida y corrección** (2 min): Muestra en GitHub Actions la ejecución que falló, abre el registro (log) donde se ve el error, muestra el commit que lo corrigió y la ejecución en verde.
  3. **Despliegue automatizado (CD) y Releases** (2 min): Muestra los releases `v1.0.0` y `v1.1.0`, y demuestra cómo al pasar las pruebas se despliega automáticamente en Render/Vercel.
  4. **Su conclusión personal y cierre** (30 seg).


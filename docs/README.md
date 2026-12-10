# Documentación del Proyecto

Índice central de arquitectura, integración continua y validaciones académicas del **Simulador Visual de Sistemas Operativos**. Cada área mantiene un único documento dedicado.

## Documentos de ingeniería y operación

| Documento                                        | Propósito                                                                                                                  | Audiencia                         |
| :----------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------- | :-------------------------------- |
| [Guía de Trabajo (`../AGENTS.md`)](../AGENTS.md) | Convenciones de código, límites por carpeta, criterios UI de la presentación, flujo de trabajo y `pnpm verify`.            | Agentes de IA y colaboradores     |
| [Arquitectura y Transiciones](./arquitectura.md) | Mapa detallado del código (`src/features/*`), separación Presentación vs. Simuladores y arquitectura de pasos/animaciones. | Desarrollo y revisión estructural |
| [CI/CD y Deploy en GitHub Pages](./ci-cd.md)     | Estado real de `.github/workflows/ci.yml`, `deploy.yml`, rol de la rama `gh-pages` y puntos de atención.                   | Mantenimiento y publicación       |

## Validaciones académicas (`docs/validaciones/`)

Registro contrastado contra las fuentes oficiales de la cátedra de **Sistemas Operativos** (diapositivas de clase y bibliografía base de Silberschatz / Tanenbaum / Stallings):

| Documento                                                              | Contenido                                                                                                                           | Estado              |
| :--------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- | :------------------ |
| [Metodología de Validación](./validaciones/metodologia.md)             | Cómo se contrasta cada módulo contra las fuentes, reglas de alcance y criterios pedagógicos aplicados en nuestras iteraciones.      | Activo              |
| [Procesos, PCB y Planificación](./validaciones/procesos.md)            | Cap. 3 y 5: 5 estados, 6 transiciones, PCB canónico, Despachador, Cambio de Contexto, algoritmos y 5 criterios/Gantt.               | Alineado y completo |
| [Inodos, FCB y Asignación](./validaciones/inodos.md)                   | Cap. 10 y 11: FCB vs. directorio, tablas en RAM (`open`/`read`), fragmentación vs. overhead y esquema combinado UNIX 4 KB.          | Alineado y completo |
| [Recorte de Presentación](./validaciones/presentacion.md)              | Alcance de las 11 ventanas de `/presentation`, fórmulas simbólicas de asignación y límites respecto a capítulos fuera del programa. | Validado y aplicado |
| [Agregados opcionales Ubuntu 24](./validaciones/ubuntu24-agregados.md) | Propuesta documentada para un eventual conmutador conceptual `Esquema UNIX` ↔ `Ubuntu 24.04` sin recargar el modelo base.           | Propuesta opcional  |

# Validación Académica con Fuentes de Cátedra (NotebookLM)

Este directorio reúne el registro verificado de definiciones, fórmulas, estructuras y criterios pedagógicos contrastados contra las fuentes oficiales de la cátedra de **Sistemas Operativos** (diapositivas de clase y bibliografía de Silberschatz / Tanenbaum / Stallings) mediante revisión en NotebookLM.

## Documentos disponibles

| Módulo | Archivo | Estado de alineación en el simulador |
| :--- | :--- | :--- |
| **Inodos y Sistemas de Archivos** | [inodes-validacion.md](./inodes-validacion.md) | **Alineado y completo** (metadatos FCB, tablas en RAM, esquema UNIX 4 KB y aclaraciones sobre caché / `DL/512`). |
| **Procesos y Planificación de CPU** | [procesos-validacion.md](./procesos-validacion.md) | **Etapas 1 y 2 completadas** (5 estados + 6 transiciones, PCB canónico en celdas, Cambio de Contexto, Gráfica de Gantt y 5 métricas). Pendiente **Etapa 3** (Guía teórica con SRTF, Efecto Convoy 24/3/3, fórmula $S_{n+1}$, Hambruna/Envejecer y parámetros MLFQ). |

## Criterio general del proyecto

1. **Fidelidad teórica:** Toda terminología visible (estados, transiciones, campos de PCB/FCB, nombres de métricas) respeta la nomenclatura de las diapositivas de la cátedra.
2. **Transparencia entre teoría abstracta e implementación de referencia:** Cuando la cátedra enseña fórmulas en unidades abstractas (por ejemplo, bloques de 512 palabras en asignación indexada) y el simulador usa un SO de referencia (Linux/Ubuntu Ext4 con bloques de 4 KB y punteros de 32 bits), el simulador lo aclara explícitamente.
3. **Alcance acotado al temario:** No se agregan algoritmos o comandos ajenos al programa salvo etiquetas de referencia en Linux debidamente identificadas.

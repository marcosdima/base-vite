# Sistema de Validación por Contrastación con las Fuentes de Cátedra

Este documento registra la metodología utilizada para verificar el rigor académico y pedagógico de todos los contenidos teóricos, simuladores y láminas de la aplicación frente a las **fuentes oficiales de la cátedra de Sistemas Operativos** (diapositivas de clase y bibliografía de referencia: Silberschatz, Tanenbaum y Stallings).

---

## 1. Principios de Contrastación con las Fuentes

Toda incorporación conceptual, diagrama o etiqueta visible pasa por cuatro controles antes de quedar incorporada al código:

1. **Literalidad en definiciones y rótulos:**
   - Se preservan los términos exactos de las diapositivas de cátedra tanto para estados/transiciones (`NEW / nuevo`, `READY / listo`, `RUNNING / corriendo`, `WAITING / esperando`, `TERMINATED / terminado`; `Admitir`, `Despachar`, `Interrumpir`, `Salir`, `E/S o evento espera`, `E/S o evento fin`), como para características de diseño (`Multiprogramación`, `SMP` / `ASMP`) y estructuras (`stack`, `heap`, `data`, `text` con límites `max` y `0` en _Proceso en memoria_).
   - Cuando un concepto no tiene definición literal explícita en las diapositivas consultadas (por ejemplo, sistema fuertemente acoplado o multiusuario formal), se contrasta con los conceptos de tiempo compartido y arquitectura disponibles en las fuentes sin inventar atribuciones bibliográficas inexistentes.

2. **Transparencia entre teoría abstracta e implementación de referencia:**
   - Las diapositivas expresan fórmulas simbólicas asumiendo bloques abstractos de 512 palabras (por ejemplo, `DL / 511`, `DL / 512`, `DL / (512 × 511)`, `DL / (512 × 512)`).
   - El simulador interactivo de inodos adopta el **esquema combinado UNIX clásico (bloques de 4 KB y punteros de 32 bits = 1.024 entradas por bloque)** y aclara explícitamente esa escala real junto a las fórmulas teóricas, además de indicar el rol del _buffer cache / page cache_ en lugar de fijar conteos rígidos de lecturas físicas a disco.

3. **Control estricto de alcance (Scope):**
   - Cada módulo registra explícitamente qué capítulos respaldan su contenido y qué temas quedan fuera del programa evaluado:
     - **En Procesos:** se trabaja estrictamente con el modelo de **5 estados** (sin estados suspendidos de 7 estados) y con `FCFS`, `SJF`, `SRTF`, `RR`, `Prioridades` y `MLQ / MLFQ` (dejando fuera algoritmos ajenos como HRRN, Lotería o Fair-Share).
     - **En Archivos e Inodos / Presentación:** se cubren FCB, directorios (lista lineal y tabla hash), estructuras en RAM (`open` y `read`), comparación de asignación (Contigua, Ligada/FAT e Indexada) y fragmentación vs. overhead; se evitan en la presentación general temas de capítulos excluidos (por ejemplo, taxonomía de hilos del Cap. 4 o jerarquías completas de directorios/enlaces cuando corresponden a otro recorte), que sí pueden practicarse en `/terminal`.

4. **Protocolo de validación iterativa ante dudas:**
   - Ante cualquier ambigüedad en un término, gráfico o ejercicio de cátedra, se redacta un prompt de contrastación puntual pidiendo:
     1. Rótulos literales exactos (orden, idioma y flechas en diagramas).
     2. Fórmulas o ejercicios numéricos presentes en las diapositivas.
     3. Confirmación explícita cuando un término **no** figura en las fuentes seleccionadas.
   - El resultado contrastado se documenta en el archivo correspondiente dentro de `docs/validaciones/` antes o junto con el cambio de interfaz.

---

## 2. Criterios Pedagógicos y de Interfaz Consolidados

De las sucesivas iteraciones sobre la presentación y los simuladores quedaron establecidos los siguientes criterios de calidad:

- **Presentación (`/presentation`) enfocada vs. Simuladores completos:** La presentación explica conceptos clave en **11 ventanas** claras y limpias, dejando las configuraciones abiertas y experimentación libre para las rutas dedicadas (`/processes`, `/inodes`, `/terminal`), accesibles desde la portada y desde la barra de cierre de la última lámina.
- **Pasos atómicos y feedback explícito de cierre:** En demos paso a paso, los eventos distintos (por ejemplo, finalizar una E/S pasando `WAITING → READY` y despachar otro proceso a `RUNNING`) se muestran como pasos atómicos separados; al llegar al último paso se exhibe siempre un indicador claro de finalización (`Secuencia finalizada` y `Paso X / N · Fin`).
- **Aprovechamiento real del viewport y claridad visual:** Se mantienen márgenes equilibrados (~10 % total), sin columnas ni tarjetas estiradas con grandes espacios en blanco, y reemplazando listas textuales o tablas confusas por diagramas acordes al fenómeno (secuencia temporal SVG en cambio de contexto, flujos `RAM` vs. `DISCO` para `open()` / `read()`, comparador unificado de 4 bloques en 12 bloques físicos, ventana dedicada a fragmentación con `rock_del_programador.txt` y lámina de cierre con acceso directo a simuladores).
- **Pulido terminológico y visual:** Prohibidos términos impropios (`"brincar"` → `"saltar"`, `"cubeta"` → `"bucket"`) y símbolos tipográficos decorativos confusos (`«Estado»` reemplazado por acento cromático de la paleta).

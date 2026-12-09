# Propuesta de Agregados: Modo "Ubuntu 24.04 LTS (Moderno)"

Este documento define las posibles ampliaciones opcionales para incorporar un conmutador (**Esquema UNIX** ↔ **Ubuntu 24.04**) sobre el simulador actual, **sin desplazar ni complejizar el modelo base de la cátedra**.

> **Criterio pedagógico:**
>
> - **Modo por defecto (Presentación Final): Esquema UNIX clásico.** Cubre el 100 % de los temas de la materia ([inodos.md](./inodos.md) y [procesos.md](./procesos.md)).
> - **Modo agregado (Opcional): Ubuntu 24.04 LTS · Kernel 6.8.** Pensado como contraste práctico ("cómo evolucionaron estas estructuras en un sistema moderno real"), dejando explícito en el apartado de aclaraciones qué aspectos exceden el curso o están simplificados.

---

## 1. Posibles Agregados en Inodos y Sistemas de Archivos (Ext4)

| Concepto en UNIX Clásico (Base)                                    | Evolución en Ubuntu 24.04 (Ext4)                                | Qué mostrar visualmente (simplificado)                                                                                                                  |
| :----------------------------------------------------------------- | :-------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **12 directos + indirecto simple/doble/triple** (`i_block[0..14]`) | **Árbol de Extents** (`ext4_extent`)                            | Reemplazar los miles de punteros individuales en archivos grandes por descriptores de rango contiguo: `[L_inicio, cantidad_bloques, F_inicio]`.         |
| **3 timestamps** (`atime`, `mtime`, `ctime`)                       | **4 timestamps** vía `statx`: agrega **`btime` (_Birth time_)** | Sumar la fecha de creación real del archivo junto a `atime`, `mtime` y `ctime`.                                                                         |
| **Chequeo de consistencia lento (`fsck`)**                         | **Journaling**                                                  | Nota/badge explicando que Ext4 registra cambios pendientes en un _journal_ antes de escribirlos en disco para recuperarse rápido ante cortes.           |
| **Asignación bloque a bloque**                                     | **Delayed Allocation (_delalloc_)** + **Fast Symlinks**         | Mostrar por qué un symlink corto guarda su ruta directo en `i_block[]` sin consumir bloques de 4 KB, y cómo diferir la asignación reduce fragmentación. |

---

## 2. Posibles Agregados en Procesos y Planificación (Linux 6.8)

| Concepto Académico (Base)                                          | Equivalente en Ubuntu 24.04 (Linux 6.8)                                                             | Qué mostrar visualmente (simplificado)                                                                                                                                           |
| :----------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **PCB** (6 celdas canónicas)                                       | **`struct task_struct`**                                                                            | Etiqueta comparativa indicando que Linux implementa el PCB con `task_struct` (PID, estado, prioridad/nice, `mm_struct`, tabla de archivos `files_struct`).                       |
| **5 Estados** (`NEW`, `READY`, `RUNNING`, `WAITING`, `TERMINATED`) | **Estados reales de Linux**                                                                         | Equivalencia rápida: `TASK_RUNNING` unifica `READY` + `RUNNING`; `TASK_INTERRUPTIBLE` / `TASK_UNINTERRUPTIBLE` equivalen a `WAITING`; `EXIT_ZOMBIE` antes de liberar la entrada. |
| **FCFS / SJF / SRTF / RR / Prioridades**                           | **Planificador EEVDF** (_Earliest Eligible Virtual Deadline First_, sucesor de CFS desde Linux 6.6) | Ficha comparativa simple: en lugar de quantum fijo estilo RR puro, busca equidad ponderada (_virtual runtime_ + _deadline_ para tareas interactivas).                            |

---

## 3. Posibles Agregados en Terminal

- **`stat` extendido en modo Ubuntu 24:** incluir línea `Birth:` (`btime`) y mostrar si el archivo usa _extents_ o bloques directos.
- **Comandos informativos opcionales (solo lectura):**
  - `free -h`: resumen simbólico de memoria/page cache.
  - `lsblk` / `mount`: ver el punto de montaje virtual `/` sobre `/dev/vfs0 (ext4)`.

---

## 4. Apartado de Aclaraciones (Qué NO se modela 100 % fiel)

Para incluir explícitamente dentro de la UI si se habilita el conmutador de Ubuntu 24 y tener respaldo claro en la presentación oral:

1. **Sin detalles internos completos del kernel:** No se implementan árboles B+ reales de _extents_ con nodos internos multi-nivel, ni _block groups_ / _superblocks_ binarios, ni _cgroups_ / balanceo multi-core (SMP) de EEVDF.
2. **Representación conceptual:** El modo Ubuntu 24 funciona como **comparación conceptual** sobre los mismos ejemplos del simulador base para mostrar qué cambió respecto al UNIX clásico.
3. **Uso recomendado en la exposición:** Presentar primero todo con el **Esquema UNIX** (100 % alineado a la materia) y, solo si sobra tiempo o surge interés, activar el modo Ubuntu 24 aclarando que es una mirada resumida de un kernel actual fuera del alcance evaluado.

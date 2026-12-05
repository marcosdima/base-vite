# Validación Académica: Inodos, FCB y Asignación Indexada

Fuente verificada con NotebookLM sobre las diapositivas de la cátedra (Capítulos 10 y 11) y Silberschatz.

---

## 1. Concepto de FCB, Directorio y Tablas en Memoria

- **Bloque de Control de Archivo (FCB) / Inodo:** Almacena los metadatos y punteros a los bloques de datos del archivo, **no** su nombre.
- **Implementación de Directorios:**
  - A nivel del sistema operativo, el directorio asocia el nombre del archivo con su FCB.
  - En las diapositivas de implementación de directorios se define explícitamente como una **lista lineal de nombres de archivos con un apuntador a los bloques de datos** (o **tabla hash**).
- **Estructuras en Memoria durante `open()`:**
  1. Búsqueda en directorio para localizar el FCB.
  2. Carga del FCB en la **tabla global de archivos abiertos** (*system-wide open-file table*).
  3. Registro del descriptor en la **tabla de archivos abiertos por proceso** (*per-process open-file table*).
- **Consistencia de espacio libre y recuperación:**
  - La gestión de espacio libre (mapa/vector de bits, lista libre) debe mantener coherencia entre memoria volátil y disco.
  - La recuperación se valida mediante **chequeo de consistencia** comparando directorios contra bloques físicos asignados.

---

## 2. Metadatos Canónicos del Inodo / FCB

Según el diagrama **"Esquema combinado: UNIX (4K bytes / bloque)"** y la estructura general del FCB de las diapositivas, los campos centrales ilustrados son:

| Campo en diagrama UNIX | Equivalente / detalle verificado | Uso por el Sistema Operativo |
| :--- | :--- | :--- |
| **`inodo / fcb`** | Identificador único del FCB | Referenciado desde entradas de directorio y cargado en memoria en `open()`. |
| **`mode`** | Tipo de archivo (`-`, `d`, `l`) + permisos `rwx` (dueño, grupo, otros) + **ACL** | Verificado al abrir el archivo para autorizar o denegar el acceso. En Silberschatz se complementa con Listas de Control de Acceso (ACL). |
| **`owners (2)`** | Propietario (UID) y Grupo (GID) | Identifica dueño y grupo frente a la evaluación de permisos y ACL. |
| **`timestamps (3)`** | En FCB genérico: **creación, acceso y escritura** (*create, access, write*). En UNIX/Linux: `atime`, `mtime`, `ctime`. | Auditoría y seguimiento temporal de lecturas, escrituras y cambios de metadatos. |
| **`size`** | Tamaño lógico en bytes | Determina el fin válido de datos dentro del último bloque asignado. |
| **`block count`** | Bloques físicos ocupados (datos + bloques índice) | Mide el consumo físico real (relevante para *sparse files*), verificación de cuotas de disco (*disk quotas*), herramientas como `du`/`stat`, y recuperación física al desasignar. |

> **Nota sobre alcance:** Campos o utilidades POSIX como `nlink`, `df`, `Superbloque` o las reglas de grafos acíclicos con `ln` / `ln -s` / `unlink` no figuran explícitamente en las diapositivas de la libreta, por lo que no se presentan como metadatos obligatorios del diagrama base de la cátedra.

---

## 3. Fragmentación vs. Overhead Estructural

- **Sin fragmentación externa:** La asignación indexada asigna bloques dinámicamente a demanda sin fragmentación externa.
- **Fragmentación interna:** Únicamente puede aparecer en el **último bloque de datos** cuando el tamaño lógico no llena los 4 KB completos.
- **Overhead de índices:** Los bloques de índices (`N1`, `N2`, `N3`) constituyen **sobrecarga estructural (*overhead*)** necesaria para indexar, no fragmentación.

---

## 4. Esquema de Indexación y Criterio de Lecturas a Disco

### Diferencia entre fórmulas teóricas y SO de referencia

- **Fórmulas formales de la cátedra (bloques de 512 palabras):**
  - Índice simple: $\text{DL} / 512$ ($Q$ = entrada en tabla índice, $R$ = desplazamiento en el bloque).
  - Esquema ligado entre tablas índices / FAT: $\text{DL} / (512 \times 511)$.
  - Índice de dos niveles (índice exterior + tabla índice): $\text{DL} / (512 \times 512)$.
- **Esquema combinado UNIX de referencia en el simulador (4 KB / punteros de 32 bits = 1.024 entradas por bloque):**
  - `i_block[0..11]`: 12 punteros directos ($\le 48\text{ KB}$).
  - `i_block[12]`: Indirecto simple ($N_1 = L - 12$, hasta $1.024$ bloques / $+4\text{ MB}$).
  - `i_block[13]`: Indirecto doble ($N_1 = \lfloor N / 1024 \rfloor$, $N_2 = N \bmod 1024$, hasta $1.024^2$ bloques / $+4\text{ GB}$).
  - `i_block[14]`: Indirecto triple (3 niveles, hasta $1.024^3$ bloques / $\approx 4\text{ TB}$).

### Impacto del Caché (Buffer Cache / Page Cache)

- La cátedra **no** fija una tabla rígida de "1, 2, 3 o 4 lecturas físicas obligatorias a disco".
- El rendimiento real depende del **buffer cache** y **page cache**: los bloques de índice frecuentemente accedidos suelen permanecer cacheados en RAM luego de su primer uso. Por ese motivo se eliminó la etiqueta rígida de conteo fijo de lecturas a disco en el simulador y se incorporó la nota explícita sobre caché.

import { fmt, formatBytes } from '@/utils/format';
import { BLOCK_SIZE } from './blockMap';

export const BASE_INODE_METADATA = {
  inode_number: 24581,
  filename: 'documento.dat',
  mode_octal: '0644',
  mode_full_octal: '0100644',
  mode_str: '-rw-r--r--',
  user: 'usuario:grupo (1000:1000)',
  atime: '2026-11-10 12:45:02 UTC',
  mtime: '2026-11-10 12:48:30 UTC',
  ctime: '2026-11-10 12:48:30 UTC',
} as const;

export interface FcbFieldSpec {
  id: 'fcb_dir' | 'mode' | 'owners' | 'timestamps' | 'size' | 'blocks';
  name: string;
  fieldName: string;
  techField: string;
  value: string;
  summary: string;
  kernelRole: string;
  command: string;
}

export interface InodeDisplayMetadata {
  inode_number: number;
  filename: string;
  mode_octal: string;
  mode_full_octal: string;
  mode_str: string;
  user: string;
  atime: string;
  mtime: string;
  ctime: string;
  size_bytes: number;
  size_formatted: string;
}

export function createInodeDisplayMetadata(dataBlocks: number): InodeDisplayMetadata {
  const size_bytes = dataBlocks * BLOCK_SIZE;
  return {
    ...BASE_INODE_METADATA,
    size_bytes,
    size_formatted: formatBytes(size_bytes),
  };
}

/**
 * Single source of truth for canonical FCB / UNIX inode metadata fields across both the simulator and presentation.
 */
export function buildFcbMetadataItems(
  metadata: InodeDisplayMetadata,
  dataBlocks: number,
  indexBlocks: number,
): FcbFieldSpec[] {
  const totalBlocks = dataBlocks + indexBlocks;
  const blocksWord = totalBlocks === 1 ? 'bloque' : 'bloques';
  const dataWord = dataBlocks === 1 ? 'dato' : 'datos';
  const indexWord = indexBlocks === 1 ? 'índice' : 'índices';

  return [
    {
      id: 'fcb_dir',
      name: 'Identidad FCB',
      fieldName: 'inodo / fcb',
      techField: 'FCB · Estructura de Control de Archivo',
      value: `Inodo #${metadata.inode_number}`,
      summary: `El nombre reside en el directorio (${metadata.filename})`,
      kernelRole:
        'Al invocar open(), el sistema operativo localiza la entrada en el directorio para resolver el número de inodo, carga el FCB en la tabla global de archivos abiertos en memoria (system-wide open-file table) y crea el descriptor en la tabla de archivos abiertos por proceso (per-process open-file table).',
      command: 'ls -i documento.dat',
    },
    {
      id: 'mode',
      name: 'Permisos y ACL',
      fieldName: 'mode',
      techField: 'mode (Permisos / ACL · st_mode)',
      value: `${metadata.mode_str} · ${metadata.mode_octal}`,
      summary: `Tipo regular (${metadata.mode_full_octal}) + rwx + ACL`,
      kernelRole:
        'Cada vez que un proceso intenta abrir el archivo mediante open(), el sistema operativo verifica estos permisos y las Listas de Control de Acceso (ACL) contra la identidad del proceso para autorizar o denegar el acceso.',
      command: 'chmod 644 documento.dat',
    },
    {
      id: 'owners',
      name: 'Propietario y grupo',
      fieldName: 'owners (2)',
      techField: 'owners (2) · UID / GID',
      value: metadata.user,
      summary: 'owners (2): dueño y grupo del archivo',
      kernelRole:
        'El sistema operativo compara el UID y GID del proceso solicitante contra estos dos campos del FCB para determinar qué permisos le corresponden.',
      command: 'chown usuario:grupo documento.dat',
    },
    {
      id: 'timestamps',
      name: 'Timestamps (3)',
      fieldName: 'timestamps (3)',
      techField: 'timestamps (3) · Creación/Cambio, Acceso, Escritura',
      value: 'atime · mtime · ctime',
      summary: '3 marcas de tiempo del FCB',
      kernelRole:
        'El sistema operativo actualiza automáticamente estas marcas al leer, escribir o modificar atributos del archivo, permitiendo auditar su uso y controlar cambios.',
      command: 'stat documento.dat',
    },
    {
      id: 'size',
      name: 'Tamaño lógico',
      fieldName: 'size',
      techField: 'size · Longitud en bytes',
      value: `${metadata.size_formatted} (${metadata.size_bytes.toLocaleString('es-AR')} B)`,
      summary: 'Longitud exacta de datos escritos',
      kernelRole:
        'Permite al sistema operativo determinar dónde terminan los datos válidos dentro del último bloque de 4 KB asignado.',
      command: 'ls -lh documento.dat',
    },
    {
      id: 'blocks',
      name: 'Bloques en disco (4 KB)',
      fieldName: 'block count',
      techField: 'block count · Datos + Índices',
      value: `${fmt(totalBlocks)} ${blocksWord} (${fmt(dataBlocks)} ${dataWord} · ${fmt(indexBlocks)} ${indexWord})`,
      summary: 'Sin frag. externa · índices = overhead',
      kernelRole:
        'El sistema operativo utiliza este contador para medir el espacio físico realmente asignado en disco (bloques de datos más bloques de índices), alimentar herramientas como du y stat, y saber cuántos bloques debe liberar al eliminar el archivo.',
      command: 'ls -sh documento.dat',
    },
  ];
}

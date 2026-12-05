import {
  LuArrowDown,
  LuClock,
  LuCpu,
  LuDatabase,
  LuEye,
  LuFileCode,
  LuFolder,
  LuHardDrive,
  LuLayers,
  LuPen,
  LuUser,
  LuUsers,
} from 'react-icons/lu';
import { formatBytes } from '../../../../utils/format';

interface FcbIdentityDiagramProps {
  filename: string;
  inodeNumber: number;
}

export function FcbIdentityDiagram({ filename, inodeNumber }: FcbIdentityDiagramProps) {
  return (
    <div
      className="meta-mini-diagram fcb-identity-diagram"
      aria-label="Flujo de resolución de identidad FCB"
    >
      <div className="mini-diagram-flow">
        {/* Paso 1: Directorio */}
        <div className="mini-flow-card">
          <div className="flow-card-badge">1. Entrada de Directorio</div>
          <div className="flow-card-header">
            <LuFolder className="flow-card-icon text-amber" />
            <span className="flow-card-title font-mono">{filename}</span>
          </div>
          <div className="flow-card-body">
            Mapea el nombre del archivo al número de inodo <strong>#{inodeNumber}</strong> (el inodo
            no contiene el nombre).
          </div>
        </div>

        <div className="mini-flow-arrow">
          <LuArrowDown />
        </div>

        {/* Paso 2: Inodo / FCB */}
        <div className="mini-flow-card">
          <div className="flow-card-badge">2. Inodo en Disco (FCB)</div>
          <div className="flow-card-header">
            <LuFileCode className="flow-card-icon text-cyan" />
            <span className="flow-card-title font-mono">Inodo #{inodeNumber}</span>
          </div>
          <div className="flow-card-body">
            Bloque de Control de Archivo: almacena tipo, permisos, dueños, fechas, tamaño y 15
            punteros a bloques.
          </div>
        </div>

        <div className="mini-flow-arrow">
          <LuArrowDown />
        </div>

        {/* Paso 3: RAM (Tablas de archivos abiertos) */}
        <div className="mini-flow-card">
          <div className="flow-card-badge">3. Estructuras en Memoria (RAM)</div>
          <div className="flow-card-header">
            <LuCpu className="flow-card-icon text-emerald" />
            <span className="flow-card-title font-mono">Llamada open()</span>
          </div>
          <div className="flow-card-body">
            El SO carga el inodo en la <em>system-wide open-file table</em> y lo referencia desde la{' '}
            <em>per-process open-file table</em> (descriptor <code>fd</code>).
          </div>
        </div>
      </div>
    </div>
  );
}

interface OwnersDiagramProps {
  user: string;
}

export function OwnersDiagram({ user }: OwnersDiagramProps) {
  // e.g. "ubuntu:ubuntu (1000:1000)"
  const parts = user.split(' ');
  const names = (parts[0] || 'ubuntu:ubuntu').split(':');
  const ids = (parts[1] || '(1000:1000)').replace(/[()]/g, '').split(':');

  const uName = names[0] || 'ubuntu';
  const gName = names[1] || 'ubuntu';
  const uid = ids[0] || '1000';
  const gid = ids[1] || '1000';

  return (
    <div className="meta-mini-diagram owners-diagram" aria-label="Desglose de propietario y grupo">
      <div className="owners-split-grid">
        {/* UID */}
        <div className="owner-role-card">
          <div className="owner-card-header">
            <LuUser className="owner-icon text-cyan" />
            <div>
              <span className="owner-title">UID (User ID)</span>
              <span className="owner-id font-mono">
                ID {uid} · {uName}
              </span>
            </div>
          </div>
          <p className="owner-desc">
            Usuario propietario directo del archivo. El sistema operativo le aplica el{' '}
            <strong>primer triplete de permisos</strong> (<code>rwx------</code>).
          </p>
        </div>

        {/* GID */}
        <div className="owner-role-card">
          <div className="owner-card-header">
            <LuUsers className="owner-icon text-purple" />
            <div>
              <span className="owner-title">GID (Group ID)</span>
              <span className="owner-id font-mono">
                ID {gid} · {gName}
              </span>
            </div>
          </div>
          <p className="owner-desc">
            Grupo primario asignado. Procesos que pertenezcan a este grupo reciben los permisos del{' '}
            <strong>segundo triplete</strong> (<code>---rwx---</code>).
          </p>
        </div>
      </div>
    </div>
  );
}

interface TimestampsDiagramProps {
  atime: string;
  mtime: string;
  ctime: string;
}

export function TimestampsDiagram({ atime, mtime, ctime }: TimestampsDiagramProps) {
  return (
    <div
      className="meta-mini-diagram timestamps-diagram"
      aria-label="Desglose de marcas de tiempo FCB"
    >
      <div className="timestamps-compact-list">
        <div className="time-compact-row">
          <div className="time-row-left">
            <LuEye className="time-icon text-cyan" />
            <span className="time-row-label">Acceso de lectura (atime)</span>
            <span className="time-row-trigger">
              Lectura (ej: <code>read</code>, <code>cat</code>)
            </span>
          </div>
          <code className="time-row-value font-mono">{atime}</code>
        </div>

        <div className="time-compact-row">
          <div className="time-row-left">
            <LuPen className="time-icon text-emerald" />
            <span className="time-row-label">Escritura de datos (mtime)</span>
            <span className="time-row-trigger">
              Modificación de datos (ej: <code>write</code>)
            </span>
          </div>
          <code className="time-row-value font-mono">{mtime}</code>
        </div>

        <div className="time-compact-row">
          <div className="time-row-left">
            <LuClock className="time-icon text-amber" />
            <span className="time-row-label">Cambio de metadatos (ctime)</span>
            <span className="time-row-trigger">
              Metadatos del inodo (ej: <code>chmod</code>, <code>chown</code>)
            </span>
          </div>
          <code className="time-row-value font-mono">{ctime}</code>
        </div>
      </div>
    </div>
  );
}

interface SizeDiagramProps {
  sizeBytes: number;
  sizeFormatted: string;
  dataBlocks: number;
}

export function SizeDiagram({ sizeBytes, sizeFormatted, dataBlocks }: SizeDiagramProps) {
  const BLOCK_SIZE = 4096;
  const allocatedBytes = dataBlocks * BLOCK_SIZE;
  const internalFrag =
    dataBlocks > 0 && sizeBytes % BLOCK_SIZE !== 0 ? BLOCK_SIZE - (sizeBytes % BLOCK_SIZE) : 0;

  return (
    <div
      className="meta-mini-diagram size-diagram"
      aria-label="Desglose de tamaño lógico y fragmentación"
    >
      <div className="size-comparison-flow">
        <div className="size-metric-card">
          <div className="size-metric-header">
            <LuFileCode className="size-icon text-cyan" />
            <span className="size-title">Longitud lógica útil (EOF)</span>
            <code className="size-val font-mono">
              {sizeFormatted} ({sizeBytes.toLocaleString('es-AR')} B)
            </code>
          </div>
          <p className="size-desc">
            Cantidad exacta de bytes escritos. Delimita el Fin de Archivo (EOF); el sistema
            operativo detiene la lectura en esta posición.
          </p>
        </div>

        <div className="size-metric-card">
          <div className="size-metric-header">
            <LuHardDrive className="size-icon text-emerald" />
            <span className="size-title">Espacio en bloques ({dataBlocks} × 4 KB)</span>
            <code className="size-val font-mono">{formatBytes(allocatedBytes)}</code>
          </div>
          <p className="size-desc">
            {internalFrag > 0 ? (
              <>
                Fragmentación interna en el último bloque:{' '}
                <strong className="text-amber">
                  {formatBytes(internalFrag)} ({internalFrag} B)
                </strong>{' '}
                sin aprovechar.
              </>
            ) : dataBlocks === 0 ? (
              'Archivo vacío. No tiene bloques asignados en disco.'
            ) : (
              '0 B de fragmentación interna (los datos completan exactamente los bloques de 4 KB asignados).'
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

interface BlockCountDiagramProps {
  totalBlocks: number;
  dataBlocks: number;
  indexBlocks: number;
}

export function BlockCountDiagram({
  totalBlocks,
  dataBlocks,
  indexBlocks,
}: BlockCountDiagramProps) {
  const BLOCK_SIZE = 4096;

  return (
    <div
      className="meta-mini-diagram block-count-diagram"
      aria-label="Desglose de bloques de datos y sobrecarga de índices"
    >
      <div className="block-count-flow">
        <div className="block-tier-row">
          <div className="block-tier-item tier-data">
            <div className="tier-header">
              <LuDatabase className="tier-icon text-cyan" />
              <span className="tier-title">Bloques de Datos</span>
            </div>
            <div className="tier-value font-mono">
              <strong>{dataBlocks.toLocaleString('es-AR')}</strong>{' '}
              {dataBlocks === 1 ? 'bloque' : 'bloques'}
              <span className="tier-bytes">({formatBytes(dataBlocks * BLOCK_SIZE)})</span>
            </div>
            <span className="tier-note">Almacenan el contenido útil del archivo</span>
          </div>

          <div className="block-tier-item tier-index">
            <div className="tier-header">
              <LuLayers className="tier-icon text-purple" />
              <span className="tier-title">Bloques de Índice (Overhead)</span>
            </div>
            <div className="tier-value font-mono">
              <strong>{indexBlocks.toLocaleString('es-AR')}</strong>{' '}
              {indexBlocks === 1 ? 'bloque' : 'bloques'}
              <span className="tier-bytes">({formatBytes(indexBlocks * BLOCK_SIZE)})</span>
            </div>
            <span className="tier-note">
              Sobrecarga estructural de tablas de punteros N1, N2 y N3
            </span>
          </div>
        </div>

        <div className="block-total-banner">
          <span className="total-label">Total en disco (4 KB c/u):</span>
          <span className="total-val font-mono">
            {totalBlocks.toLocaleString('es-AR')} bloques ({formatBytes(totalBlocks * BLOCK_SIZE)})
            · Sin fragmentación externa
          </span>
        </div>
      </div>
    </div>
  );
}

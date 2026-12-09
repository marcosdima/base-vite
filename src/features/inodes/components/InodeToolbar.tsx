import { LuArrowRight, LuFileCode } from 'react-icons/lu';
import type { InodeDisplayMetadata } from '@/features/inodes/model/fcbMetadata';
import { fmt } from '@/utils/format';

interface InodeToolbarProps {
  metadata: InodeDisplayMetadata;
  dataBlocks: number;
  indexBlocks: number;
}

export function InodeToolbar({ metadata, dataBlocks, indexBlocks }: InodeToolbarProps) {
  return (
    <section className="inode-loading-toolbar" aria-label="Información del archivo e inodo">
      <div className="toolbar-identity">
        <span className="toolbar-dir-tag">
          Directorio: <strong>{metadata.filename}</strong>
        </span>
        <LuArrowRight className="toolbar-arrow" aria-hidden="true" />
        <span className="toolbar-inode-tag">
          <LuFileCode /> Inodo #{metadata.inode_number}
        </span>
      </div>

      <div className="toolbar-metrics">
        <span className="toolbar-size-summary">
          <strong>{metadata.size_formatted}</strong> · {fmt(dataBlocks)} datos + {fmt(indexBlocks)}{' '}
          {indexBlocks === 1 ? 'índice' : 'índices'}
        </span>
        <span
          className="toolbar-env-hint"
          title="Esquema combinado UNIX clásico (bloques de 4 KB · punteros de 32 bits = 1.024 por bloque)"
        >
          Esquema UNIX · 4 KB
        </span>
      </div>
    </section>
  );
}

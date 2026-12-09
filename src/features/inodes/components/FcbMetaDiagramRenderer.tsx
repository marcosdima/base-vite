import type { InodeDisplayMetadata } from '@/features/inodes/model/fcbMetadata';
import {
  BlockCountDiagram,
  FcbIdentityDiagram,
  OwnersDiagram,
  SizeDiagram,
  TimestampsDiagram,
} from './MetaFieldDiagrams';
import { ModeDiagram } from './ModeDiagram';

export interface FcbMetaDiagramRendererProps {
  metaId: string;
  metadata: InodeDisplayMetadata;
  dataBlocks: number;
  indexBlocks: number;
}

/**
 * Renders the visual mini-diagram corresponding to an FCB / UNIX inode field.
 * Shared across the Inodes simulator modal and the Presentation FCB anatomy slide.
 */
export function FcbMetaDiagramRenderer({
  metaId,
  metadata,
  dataBlocks,
  indexBlocks,
}: FcbMetaDiagramRendererProps) {
  const totalBlocks = dataBlocks + indexBlocks;

  switch (metaId) {
    case 'fcb_dir':
      return (
        <FcbIdentityDiagram filename={metadata.filename} inodeNumber={metadata.inode_number} />
      );
    case 'mode':
      return (
        <ModeDiagram
          modeStr={metadata.mode_str}
          modeOctal={metadata.mode_octal}
          modeFullOctal={metadata.mode_full_octal}
        />
      );
    case 'owners':
      return <OwnersDiagram user={metadata.user} />;
    case 'timestamps':
      return (
        <TimestampsDiagram atime={metadata.atime} mtime={metadata.mtime} ctime={metadata.ctime} />
      );
    case 'size':
      return (
        <SizeDiagram
          sizeBytes={metadata.size_bytes}
          sizeFormatted={metadata.size_formatted}
          dataBlocks={dataBlocks}
        />
      );
    case 'blocks':
      return (
        <BlockCountDiagram
          totalBlocks={totalBlocks}
          dataBlocks={dataBlocks}
          indexBlocks={indexBlocks}
        />
      );
    default:
      return null;
  }
}

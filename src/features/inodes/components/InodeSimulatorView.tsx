import { type DiagramTab, useInodeExplorer } from '../hooks/useInodeExplorer';
import { FcbMetaModal } from './FcbMetaModal';
import { InodeCard } from './InodeCard';
import { InodeToolbar } from './InodeToolbar';
import { LogicalAddressInspector } from './LogicalAddressInspector';
import { SizeControlCard } from './SizeControlCard';
import { BlockDiagram } from './diagram/BlockDiagram';

export interface InodeSimulatorViewProps {
  /** Modo compacto/embebido para diapositivas: oculta controles generales por defecto. */
  embedded?: boolean;
  /** Cantidad inicial de bloques de datos (cada bloque = 4 KB). */
  initialBlocks?: number;
  /** Bloque lógico inicialmente seleccionado en el árbol. */
  initialSelectedLogical?: number | null;
  /** Vista inicial de la columna del inodo ('pointers' | 'metadata'). */
  initialViewMode?: 'pointers' | 'metadata';
  /** Pestaña inicial del diagrama de bloques. */
  initialDiagramTab?: DiagramTab;
  /** Muestra la barra superior de identidad Directorio -> Inodo y resumen. */
  showToolbar?: boolean;
  /** Muestra la tarjeta de Control de Tamaño y presets de carga. */
  showSizeControls?: boolean;
  /** Muestra la tarjeta de Traducción lógico -> físico. */
  showTranslationCard?: boolean;
}

export function InodeSimulatorView({
  embedded = false,
  initialBlocks = 0,
  initialSelectedLogical = null,
  initialViewMode = 'pointers',
  initialDiagramTab = 'all',
  showToolbar = !embedded,
  showSizeControls = !embedded,
  showTranslationCard = !embedded,
}: InodeSimulatorViewProps = {}) {
  const explorer = useInodeExplorer({
    initialBlocks,
    initialSelectedLogical,
    initialViewMode,
    initialDiagramTab,
  });

  const showSideColumn = showSizeControls || showTranslationCard;

  return (
    <div
      className={`inode-simulation-fullscreen ${embedded ? 'is-embedded' : ''} ${
        !showSideColumn ? 'no-side-controls' : ''
      }`.trim()}
    >
      {showToolbar && (
        <InodeToolbar
          metadata={explorer.metadata}
          dataBlocks={explorer.dataBlocks}
          indexBlocks={explorer.indexBlocks}
        />
      )}

      <div className="simulation-grid">
        <InodeCard
          map={explorer.map}
          metadata={explorer.metadata}
          dataBlocks={explorer.dataBlocks}
          viewMode={explorer.viewMode}
          resolution={explorer.resolution}
          metaItems={explorer.metaItems}
          onChangeViewMode={explorer.setViewMode}
          onSelectLogical={(l) => explorer.selectLogical(l, explorer.dataBlocks)}
          onSelectMeta={explorer.setSelectedMetaId}
        />

        <div className="disk-column">
          <BlockDiagram
            map={explorer.map}
            dataBlocks={explorer.dataBlocks}
            selectedLogical={explorer.selectedLogical}
            onSelectLogical={(l) => explorer.selectLogical(l, explorer.dataBlocks)}
            tab={explorer.diagramTab}
            onTabChange={explorer.setDiagramTab}
            onQuickResize={explorer.resize}
          />
        </div>

        {showSideColumn && (
          <div className="side-column">
            {showSizeControls && (
              <SizeControlCard
                dataBlocks={explorer.dataBlocks}
                sizeInput={explorer.sizeInput}
                sizeUnit={explorer.sizeUnit}
                onSizeInputChange={explorer.setSizeInput}
                onSizeUnitChange={explorer.setSizeUnit}
                onApplyTypedSize={explorer.applyTypedSize}
                onResize={explorer.resize}
              />
            )}

            {showTranslationCard && (
              <LogicalAddressInspector
                dataBlocks={explorer.dataBlocks}
                selectedLogical={explorer.selectedLogical}
                logicalInput={explorer.logicalInput}
                resolution={explorer.resolution}
                calcDetails={explorer.calcDetails}
                onSelectLogical={(l) => explorer.selectLogical(l, explorer.dataBlocks)}
                onLogicalInputChange={explorer.setLogicalInput}
                onRawSelectedLogicalChange={explorer.setSelectedLogical}
                onOpenPathTab={() => explorer.setDiagramTab('path')}
              />
            )}
          </div>
        )}
      </div>

      <FcbMetaModal
        selectedMeta={explorer.selectedMeta}
        metadata={explorer.metadata}
        dataBlocks={explorer.dataBlocks}
        indexBlocks={explorer.indexBlocks}
        onClose={() => explorer.setSelectedMetaId(null)}
      />
    </div>
  );
}

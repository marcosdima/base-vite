import { useState } from 'react';
import { LuCheck, LuFile, LuFolder, LuGlobe, LuLink, LuUser, LuUsers, LuX } from 'react-icons/lu';

interface ModeDiagramProps {
  modeStr?: string;
  modeOctal?: string;
  modeFullOctal?: string;
}

export function ModeDiagram({
  modeStr = '-rw-r--r--',
  modeOctal = '0644',
  modeFullOctal = '0100644',
}: ModeDiagramProps) {
  const [hoveredSection, setHoveredSection] = useState<'type' | 'owner' | 'group' | 'other' | null>(
    null,
  );

  const typeChar = modeStr.charAt(0) || '-';
  const ownerChars = modeStr.slice(1, 4) || 'rw-';
  const groupChars = modeStr.slice(4, 7) || 'r--';
  const otherChars = modeStr.slice(7, 10) || 'r--';

  return (
    <div className="mode-diagram-container" aria-label="Diagrama de desglose del campo mode">
      {/* 1. Barra de valor principal con segmentos agrupados */}
      <div className="mode-value-bar">
        <div className="mode-value-meta">
          <span className="mode-value-lbl">Valor en este inodo:</span>
          <span className="mode-octal-badge font-mono" title="Octal con máscara de tipo">
            {modeFullOctal} ({modeOctal})
          </span>
        </div>

        <div className="mode-segments-row font-mono" role="group" aria-label="Segmentos del modo">
          {/* Segmento Tipo */}
          <div
            className={`mode-seg-box seg-type ${hoveredSection === 'type' ? 'is-hovered' : ''}`}
            onMouseEnter={() => setHoveredSection('type')}
            onMouseLeave={() => setHoveredSection(null)}
          >
            <span className="seg-char">{typeChar}</span>
            <span className="seg-sublabel">Tipo</span>
          </div>

          <span className="mode-seg-divider">·</span>

          {/* Segmento Propietario */}
          <div
            className={`mode-seg-box seg-owner ${hoveredSection === 'owner' ? 'is-hovered' : ''}`}
            onMouseEnter={() => setHoveredSection('owner')}
            onMouseLeave={() => setHoveredSection(null)}
          >
            <span className="seg-char">{ownerChars}</span>
            <span className="seg-sublabel">Dueño (6)</span>
          </div>

          <span className="mode-seg-divider">·</span>

          {/* Segmento Grupo */}
          <div
            className={`mode-seg-box seg-group ${hoveredSection === 'group' ? 'is-hovered' : ''}`}
            onMouseEnter={() => setHoveredSection('group')}
            onMouseLeave={() => setHoveredSection(null)}
          >
            <span className="seg-char">{groupChars}</span>
            <span className="seg-sublabel">Grupo (4)</span>
          </div>

          <span className="mode-seg-divider">·</span>

          {/* Segmento Otros */}
          <div
            className={`mode-seg-box seg-other ${hoveredSection === 'other' ? 'is-hovered' : ''}`}
            onMouseEnter={() => setHoveredSection('other')}
            onMouseLeave={() => setHoveredSection(null)}
          >
            <span className="seg-char">{otherChars}</span>
            <span className="seg-sublabel">Otros (4)</span>
          </div>
        </div>
      </div>

      {/* 2. Disposición vertical: filas explicativas apiladas una debajo de otra */}
      <div className="mode-vertical-flow">
        {/* FILA 1: TIPO DE ARCHIVO */}
        <div
          className={`mode-flow-row row-type ${hoveredSection === 'type' ? 'is-focused' : ''}`}
          onMouseEnter={() => setHoveredSection('type')}
          onMouseLeave={() => setHoveredSection(null)}
        >
          <div className="mode-connector-node">
            <span className="node-char font-mono">[{typeChar}]</span>
            <span className="node-line" />
          </div>

          <div className="mode-row-card">
            <div className="mode-row-header">
              <div className="mode-header-left">
                <LuFile className="mode-row-icon" />
                <span className="mode-row-title">Tipo de archivo</span>
              </div>
              <span className="mode-current-pill type-pill font-mono">
                {typeChar === '-' ? 'Archivo regular (-)' : typeChar}
              </span>
            </div>

            <div className="mode-row-content">
              <p className="mode-row-desc">
                El primer carácter determina la naturaleza del archivo en el sistema de archivos:
              </p>
              <div className="mode-types-chips">
                <span className={`type-chip ${typeChar === '-' ? 'is-active' : ''}`}>
                  <code>-</code> Archivo regular (datos/texto/binario)
                </span>
                <span className="type-chip">
                  <LuFolder className="chip-icon" /> <code>d</code> Directorio
                </span>
                <span className="type-chip">
                  <LuLink className="chip-icon" /> <code>l</code> Enlace simbólico
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* FILA 2: PROPIETARIO (DUEÑO) */}
        <div
          className={`mode-flow-row row-owner ${hoveredSection === 'owner' ? 'is-focused' : ''}`}
          onMouseEnter={() => setHoveredSection('owner')}
          onMouseLeave={() => setHoveredSection(null)}
        >
          <div className="mode-connector-node">
            <span className="node-char font-mono">[{ownerChars}]</span>
            <span className="node-line" />
          </div>

          <div className="mode-row-card">
            <div className="mode-row-header">
              <div className="mode-header-left">
                <LuUser className="mode-row-icon" />
                <span className="mode-row-title">Propietario (Dueño)</span>
              </div>
              <span className="mode-current-pill octal-pill font-mono">Octal 6 (4 + 2 + 0)</span>
            </div>

            <div className="mode-row-content">
              <div className="mode-perm-triplet">
                <span className="perm-chip granted">
                  <LuCheck className="chip-status-icon" />
                  <code>r</code> Lectura (4)
                </span>
                <span className="perm-chip granted">
                  <LuCheck className="chip-status-icon" />
                  <code>w</code> Escritura (2)
                </span>
                <span className="perm-chip denied">
                  <LuX className="chip-status-icon" />
                  <code>-</code> Sin ejecución (0)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* FILA 3: GRUPO */}
        <div
          className={`mode-flow-row row-group ${hoveredSection === 'group' ? 'is-focused' : ''}`}
          onMouseEnter={() => setHoveredSection('group')}
          onMouseLeave={() => setHoveredSection(null)}
        >
          <div className="mode-connector-node">
            <span className="node-char font-mono">[{groupChars}]</span>
            <span className="node-line" />
          </div>

          <div className="mode-row-card">
            <div className="mode-row-header">
              <div className="mode-header-left">
                <LuUsers className="mode-row-icon" />
                <span className="mode-row-title">Grupo</span>
              </div>
              <span className="mode-current-pill octal-pill font-mono">Octal 4 (4 + 0 + 0)</span>
            </div>

            <div className="mode-row-content">
              <div className="mode-perm-triplet">
                <span className="perm-chip granted">
                  <LuCheck className="chip-status-icon" />
                  <code>r</code> Lectura (4)
                </span>
                <span className="perm-chip denied">
                  <LuX className="chip-status-icon" />
                  <code>-</code> Sin escritura (0)
                </span>
                <span className="perm-chip denied">
                  <LuX className="chip-status-icon" />
                  <code>-</code> Sin ejecución (0)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* FILA 4: OTROS */}
        <div
          className={`mode-flow-row row-other ${hoveredSection === 'other' ? 'is-focused' : ''}`}
          onMouseEnter={() => setHoveredSection('other')}
          onMouseLeave={() => setHoveredSection(null)}
        >
          <div className="mode-connector-node">
            <span className="node-char font-mono">[{otherChars}]</span>
          </div>

          <div className="mode-row-card">
            <div className="mode-row-header">
              <div className="mode-header-left">
                <LuGlobe className="mode-row-icon" />
                <span className="mode-row-title">Otros (Resto de usuarios)</span>
              </div>
              <span className="mode-current-pill octal-pill font-mono">Octal 4 (4 + 0 + 0)</span>
            </div>

            <div className="mode-row-content">
              <div className="mode-perm-triplet">
                <span className="perm-chip granted">
                  <LuCheck className="chip-status-icon" />
                  <code>r</code> Lectura (4)
                </span>
                <span className="perm-chip denied">
                  <LuX className="chip-status-icon" />
                  <code>-</code> Sin escritura (0)
                </span>
                <span className="perm-chip denied">
                  <LuX className="chip-status-icon" />
                  <code>-</code> Sin ejecución (0)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

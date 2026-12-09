import { fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '../test/render';
import { InodesPage } from './InodesPage';

describe('InodesPage', () => {
  it('renders the directory-to-inode identity, inode card, and block diagram', () => {
    render(<InodesPage />);

    // Compact header toolbar context
    expect(screen.getByText(/documento\.dat/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Inodo #24581/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Esquema UNIX · 4 KB/i)).toBeInTheDocument();

    // Block Diagram panel (initially empty with NULL pointers and direct CTAs)
    expect(screen.getByText(/Diagrama de Bloques/i)).toBeInTheDocument();
    expect(screen.getByText(/Archivo vacío \(0 bytes asignados\)/i)).toBeInTheDocument();

    // Side column controls
    expect(screen.getByText(/Control de Tamaño/i)).toBeInTheDocument();
    expect(screen.getByText(/Direccionamiento/i)).toBeInTheDocument();
  });

  it('loads blocks dynamically via quick-load buttons (+1 Bloque, +1,024 Bloques, Vaciar)', () => {
    render(<InodesPage />);

    // Initially 0 blocks
    expect(screen.getAllByText(/0 B/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/0 datos \+ 0 índices/i)).toBeInTheDocument();

    // Click +1 Bloque (4 KB)
    const add1Btn = screen.getByRole('button', { name: /\+1 Bloque \(4 KB\)/i });
    fireEvent.click(add1Btn);

    expect(screen.getAllByText(/4 KB/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/1 datos \+ 0 índices/i)).toBeInTheDocument();

    // Direct pointer [0] is allocated and displays hexadecimal 32-bit physical address
    const ptr0 = document.getElementById('ptr-direct-0');
    expect(ptr0).toBeInTheDocument();
    expect(ptr0).toHaveClass('stack-direct');
    expect(ptr0).not.toHaveClass('stack-empty');
    expect(ptr0).toHaveTextContent(/0x001080b6/i);

    // Click +1,024 Bloques (4 MB)
    const add1024Btn = screen.getByRole('button', { name: /\+1,024 Bloques \(4 MB\)/i });
    fireEvent.click(add1024Btn);

    // 1 + 1024 = 1,025 blocks (enters simple indirect branch -> 1 index block)
    expect(screen.getByText(/1[.,]025 datos \+ 1 índice/i)).toBeInTheDocument();
    const ptrSimple = document.getElementById('ptr-indirect-1');
    expect(ptrSimple).toHaveClass('stack-indirect-1');
    expect(ptrSimple).toHaveTextContent(/0x001080c2/i);

    // Click Vaciar (0 B)
    const clearBtn = screen.getByRole('button', { name: /Vaciar \(0 B\)/i });
    fireEvent.click(clearBtn);

    expect(screen.getByText(/0 datos \+ 0 índices/i)).toBeInTheDocument();
    expect(screen.getByText(/Archivo vacío \(0 bytes asignados\)/i)).toBeInTheDocument();
  });

  it('supports presets and typed file size input', () => {
    render(<InodesPage />);

    // Click 48 KB preset chip (fills all 12 direct pointers)
    const preset48KB = screen.getByRole('button', { name: /48 KB - Llena los 12 directos/i });
    fireEvent.click(preset48KB);

    expect(screen.getAllByText(/48 KB/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/12 datos \+ 0 índices/i)).toBeInTheDocument();

    // All direct pointers are allocated, simple indirect pointer is still empty
    const ptr11 = document.getElementById('ptr-direct-11');
    expect(ptr11).toHaveClass('stack-direct');
    const ptr12 = document.getElementById('ptr-indirect-1');
    expect(ptr12).toHaveClass('stack-empty');

    // Use typed size input to set 100 MB
    const sizeInput = screen.getByLabelText(/Fijar tamaño:/i);
    const unitSelect = screen.getByRole('combobox', { name: /Unidad de tamaño/i });
    const applyBtn = screen.getByRole('button', { name: /Aplicar/i });

    fireEvent.change(sizeInput, { target: { value: '100' } });
    fireEvent.change(unitSelect, { target: { value: 'MB' } });
    fireEvent.click(applyBtn);

    // 100 MB uses double indirect addressing
    expect(screen.getAllByText(/100 MB/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/25[.,]600 datos \+/i)).toBeInTheDocument();
  });

  it('switches between block pointers view and stacked FCB metadata view with explanation modal', () => {
    render(<InodesPage />);

    // Initially in pointers view
    expect(screen.getByRole('button', { name: /Punteros \[0\.\.14\]/i })).toHaveClass('active');
    expect(document.getElementById('ptr-direct-0')).toBeInTheDocument();

    // Switch to FCB metadata view
    const metaSwitchBtn = screen.getByRole('button', { name: /Metadatos \(FCB\)/i });
    fireEvent.click(metaSwitchBtn);

    expect(metaSwitchBtn).toHaveClass('active');
    expect(screen.getByText(/Identidad FCB/i)).toBeInTheDocument();
    expect(screen.getByText(/Permisos y ACL/i)).toBeInTheDocument();
    expect(screen.getByText(/Propietario y grupo/i)).toBeInTheDocument();
    expect(screen.getByText(/Timestamps \(3\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Tamaño lógico/i)).toBeInTheDocument();
    expect(screen.getByText(/Bloques en disco \(4 KB\)/i)).toBeInTheDocument();

    // Click on Timestamps to verify structured 3-row detail table in modal and animated title
    fireEvent.click(screen.getByText(/Timestamps \(3\)/i));
    expect(screen.getAllByText(/^timestamps \(3\)$/i).length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/Desglose de marcas de tiempo FCB/i)).toBeInTheDocument();
    expect(screen.getByText(/^Acceso de lectura \(atime\)$/i)).toBeInTheDocument();
    expect(screen.getByText(/^Escritura de datos \(mtime\)$/i)).toBeInTheDocument();
    expect(screen.getByText(/^Cambio de metadatos \(ctime\)$/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Entendido/i }));

    // Click on Permisos y ACL to open the explanation modal with animated 'mode' title and vertical breakdown diagram
    fireEvent.click(screen.getByText(/Permisos y ACL/i));
    expect(screen.getAllByText(/^mode$/i).length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/Diagrama de desglose del campo mode/i)).toBeInTheDocument();
    expect(screen.getByText(/Tipo de archivo/i)).toBeInTheDocument();
    expect(screen.getByText(/Propietario \(Dueño\)/i)).toBeInTheDocument();
    expect(screen.getByText(/chmod 644 documento\.dat/i)).toBeInTheDocument();

    // Close via Escape key
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByLabelText(/Diagrama de desglose del campo mode/i)).not.toBeInTheDocument();

    // Switch back to pointers
    const pointersSwitchBtn = screen.getByRole('button', { name: /Punteros \[0\.\.14\]/i });
    fireEvent.click(pointersSwitchBtn);
    expect(document.getElementById('ptr-direct-0')).toBeInTheDocument();
  });

  it('inspects logical blocks, displays compact hops, and filters diagram branches', () => {
    render(<InodesPage />);

    // Load 100 MB preset
    const preset100MB = screen.getByRole('button', {
      name: /100 MB - Dentro del indirecto doble/i,
    });
    fireEvent.click(preset100MB);

    // Inspect logical block 2000 (allowing temporary empty input on backspace)
    const logicalInput = document.getElementById('logical-block-search') as HTMLInputElement;
    fireEvent.change(logicalInput, { target: { value: '' } });
    expect(logicalInput.value).toBe('');
    fireEvent.change(logicalInput, { target: { value: '2000' } });
    expect(logicalInput.value).toBe('2000');

    // Logical block 2000 is in double indirect branch
    expect(screen.getAllByText(/Ind\. Doble \(2 niveles\)/i).length).toBeGreaterThan(0);

    // Check resolution formula and hexadecimal hops
    expect(screen.getByText(/Fórmula de direccionamiento:/i)).toBeInTheDocument();
    expect(screen.getAllByText(/964/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/0x001085ac/i).length).toBeGreaterThan(0);

    // Filter diagram to Double Indirect tab
    const doubleTabBtn = screen.getByRole('tab', { name: /Ind\. Doble \[13\]/i });
    fireEvent.click(doubleTabBtn);
    expect(doubleTabBtn).toHaveClass('active');

    // Switch to focused path tab via the inspector shortcut button
    const openPathBtn = screen.getByRole('button', { name: /Ver ruta/i });
    fireEvent.click(openPathBtn);
    const pathTabBtn = screen.getByRole('tab', { name: /Ruta Bloque L/i });
    expect(pathTabBtn).toHaveClass('active');
    expect(screen.getByText(/Ruta Completa de Resolución/i)).toBeInTheDocument();

    // Switch to Double Indirect tab and then shrink file to 48 KB (only direct pointers)
    fireEvent.click(doubleTabBtn);
    expect(doubleTabBtn).toHaveClass('active');
    const preset48KB = screen.getByRole('button', { name: /48 KB - Llena los 12 directos/i });
    fireEvent.click(preset48KB);

    // Since Double Indirect is no longer allocated, active tab automatically falls back to 'Todas'
    const allTabBtn = screen.getByRole('tab', { name: /^Todas$/i });
    expect(allTabBtn).toHaveClass('active');
    expect(screen.getByText(/Punteros Directos:/i)).toBeInTheDocument();
  });

  it('supports embedded mode with initialBlocks and hides general size controls', () => {
    render(
      <InodesPage
        embedded
        initialBlocks={13}
        initialSelectedLogical={12}
        initialDiagramTab="simple"
      />,
    );

    expect(document.querySelector('.inode-loading-toolbar')).not.toBeInTheDocument();
    expect(document.querySelector('.side-column')).not.toBeInTheDocument();
    expect(document.getElementById('ptr-indirect-1')).toHaveClass('stack-indirect-1');
    expect(screen.getByRole('tab', { name: /Ind\. Simple \[12\]/i })).toHaveClass('active');
  });
});

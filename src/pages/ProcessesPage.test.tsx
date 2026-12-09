import { act, fireEvent, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '../test/render';
import { ProcessesPage } from './ProcessesPage';

function advanceFrames(totalMs: number, stepMs = 20) {
  const iterations = Math.ceil(totalMs / stepMs);
  for (let i = 0; i < iterations; i += 1) {
    act(() => {
      vi.advanceTimersByTime(stepMs);
    });
  }
}

describe('ProcessesPage', () => {
  afterEach(() => {
    vi.useRealTimers();
  });
  it('renders all 5 process lifecycle nodes and narration bar', () => {
    render(<ProcessesPage />);

    expect(screen.getByText('New')).toBeInTheDocument();
    expect(screen.getByText('Ready')).toBeInTheDocument();
    expect(screen.getByText('Running')).toBeInTheDocument();
    expect(screen.getByText('Terminated')).toBeInTheDocument();
    expect(screen.getByText('Waiting')).toBeInTheDocument();

    expect(screen.getByText(/Guía del Planificador/i)).toBeInTheDocument();
  });

  it('steps through the demo script when clicking step button', () => {
    render(<ProcessesPage />);

    const stepBtn = document.getElementById('btn-step');
    expect(stepBtn).toBeInTheDocument();

    // Initial state: Step 0 has P1, P2, P3 in NEW
    expect(document.getElementById('proc-token-1')).toBeInTheDocument();

    // Step forward: P1, P2, P3 admitted to READY
    if (stepBtn) fireEvent.click(stepBtn);
    expect(screen.getByText(/FCFS · Admisión/i)).toBeInTheDocument();

    // Step forward: P1 dispatched to RUNNING
    if (stepBtn) fireEvent.click(stepBtn);
    expect(screen.getByText(/FCFS · Despachar P1/i)).toBeInTheDocument();

    // Keyboard navigation: ArrowLeft steps back, ArrowRight steps forward
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByText(/FCFS · Admisión/i)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByText(/FCFS · Despachar P1/i)).toBeInTheDocument();
  });

  it('opens and closes the Theory modal via button and Escape key', () => {
    render(<ProcessesPage />);

    const openTheoryBtn = screen.getByText(/Guía del Planificador/i);
    fireEvent.click(openTheoryBtn);

    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByText('Políticas del Planificador de Corto Plazo'),
    ).toBeInTheDocument();
    expect(within(dialog).getByText('First-Come, First-Served (FCFS / FIFO)')).toBeInTheDocument();

    // Click Round Robin tab within the modal
    const rrTab = within(dialog).getByRole('button', { name: 'Round Robin' });
    fireEvent.click(rrTab);
    expect(within(dialog).getByText('Round Robin (Turno Rotatorio)')).toBeInTheDocument();

    // Close modal via Escape key
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText('Políticas del Planificador de Corto Plazo')).not.toBeInTheDocument();
  });

  it('switches to manual mode and creates a process', () => {
    render(<ProcessesPage />);

    const manualTab = document.getElementById('tab-manual');
    expect(manualTab).toBeInTheDocument();
    if (manualTab) fireEvent.click(manualTab);

    expect(screen.getByText(/Crear Proceso/i)).toBeInTheDocument();
    const addBtn = document.getElementById('btn-add-proc');
    if (addBtn) fireEvent.click(addBtn);

    // New process P1 created
    expect(document.getElementById('proc-token-1')).toBeInTheDocument();
  });

  it('filters PCB inspector fields to match the active scheduler and supports SJF', () => {
    render(<ProcessesPage />);

    // Select P1 in FCFS mode
    fireEvent.click(document.getElementById('proc-token-1')!);
    const inspector = document.getElementById('pcb-inspector')!;
    expect(within(inspector).getByText(/Ráfaga total:/i)).toBeInTheDocument();
    expect(within(inspector).queryByText(/Prioridad/i)).not.toBeInTheDocument();
    expect(within(inspector).queryByText(/Quantum/i)).not.toBeInTheDocument();

    // Switch to SJF
    fireEvent.click(screen.getByRole('button', { name: 'SJF' }));
    expect(screen.getByText(/SJF · Creación/i)).toBeInTheDocument();
    fireEvent.click(document.getElementById('proc-token-2')!);
    expect(within(inspector).getByText(/Ráfaga estimada:/i)).toBeInTheDocument();
    expect(within(inspector).queryByText(/Prioridad/i)).not.toBeInTheDocument();
    expect(within(inspector).queryByText(/Quantum/i)).not.toBeInTheDocument();

    // Switch to Round Robin
    fireEvent.click(screen.getByRole('button', { name: 'Round Robin' }));
    fireEvent.click(document.getElementById('proc-token-1')!);
    expect(within(inspector).getByText(/Quantum consumido:/i)).toBeInTheDocument();
    expect(within(inspector).queryByText(/Prioridad/i)).not.toBeInTheDocument();

    // Switch to Priority
    fireEvent.click(screen.getByRole('button', { name: 'Prioridades' }));
    fireEvent.click(document.getElementById('proc-token-2')!);
    expect(within(inspector).getByText(/Prioridad \(1-5\):/i)).toBeInTheDocument();
    expect(within(inspector).queryByText(/Quantum/i)).not.toBeInTheDocument();
  });

  it('allows editing burst_time only in NEW and locks it once admitted to READY', () => {
    render(<ProcessesPage />);

    // Switch to manual mode and create P1 (in NEW)
    fireEvent.click(document.getElementById('tab-manual')!);
    fireEvent.click(document.getElementById('btn-add-proc')!);
    fireEvent.click(document.getElementById('proc-token-1')!);

    const inspector = document.getElementById('pcb-inspector')!;
    expect(within(inspector).getByTitle('Aumentar ráfaga')).toBeInTheDocument();

    // Admit P1 -> READY
    fireEvent.click(document.querySelector('[data-action="admit"]')!);
    expect(within(inspector).queryByTitle('Aumentar ráfaga')).not.toBeInTheDocument();
    expect(within(inspector).queryByTitle('Reducir ráfaga')).not.toBeInTheDocument();
  });

  it('renders canonical PCB architectural cells: PC, registers, memory limits, and open files', () => {
    render(<ProcessesPage />);

    // Select P1
    fireEvent.click(document.getElementById('proc-token-1')!);
    const inspector = document.getElementById('pcb-inspector')!;

    // Check canonical cells
    expect(within(inspector).getByText(/program counter/i)).toBeInTheDocument();
    expect(within(inspector).getByText(/0x00401000/i)).toBeInTheDocument();
    expect(within(inspector).getByText(/registers \(Registros de CPU\)/i)).toBeInTheDocument();
    expect(within(inspector).getByText(/memory limits/i)).toBeInTheDocument();
    expect(within(inspector).getByText(/list of open files/i)).toBeInTheDocument();
    expect(within(inspector).getByText(/stdin \(\/dev\/tty\)/i)).toBeInTheDocument();
  });

  it('opens and closes the Context Switch modal showing the 3 dispatcher tasks', () => {
    render(<ProcessesPage />);

    // Open via narration bar button
    const openCsBtn = document.getElementById('btn-open-context-switch')!;
    expect(openCsBtn).toBeInTheDocument();
    fireEvent.click(openCsBtn);

    const csModal = document.getElementById('context-switch-modal')!;
    expect(csModal).toBeInTheDocument();
    expect(within(csModal).getByText(/Mecanismo de Cambio de Contexto/i)).toBeInTheDocument();
    expect(within(csModal).getByText(/save state into PCB₀/i)).toBeInTheDocument();
    expect(within(csModal).getByText(/reload state from PCB₁/i)).toBeInTheDocument();
    expect(
      within(csModal).getByText(/Las 3 Tareas Específicas del Despachador/i),
    ).toBeInTheDocument();
    expect(within(csModal).getByText(/Cambiar a Modo Usuario/i)).toBeInTheDocument();

    // Close via close button
    const closeBtn = document.getElementById('btn-close-cs-modal')!;
    fireEvent.click(closeBtn);
    expect(document.getElementById('context-switch-modal')).not.toBeInTheDocument();

    // Reopen and close via Escape
    fireEvent.click(openCsBtn);
    expect(document.getElementById('context-switch-modal')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.getElementById('context-switch-modal')).not.toBeInTheDocument();
  });

  it('shows CPU trabajando... while filling RUNNING border, accelerates on forced step, and updates Gantt modal', () => {
    vi.useFakeTimers();
    render(<ProcessesPage />);

    expect(document.getElementById('gantt-modal')).not.toBeInTheDocument();

    const stepBtn = document.getElementById('btn-step')!;
    fireEvent.click(stepBtn); // Step 1: admit
    fireEvent.click(stepBtn); // Step 2: dispatch P1

    // Step 3 has a CPU tick: enters "CPU trabajando..." with filling border on #node-RUNNING
    fireEvent.click(stepBtn);
    expect(screen.getByText('CPU trabajando...')).toBeInTheDocument();
    expect(document.getElementById('node-RUNNING')).toHaveClass('is-cpu-filling');

    // Forcing next step accelerates the border fill so it finishes quickly (< 250ms)
    fireEvent.click(stepBtn);
    advanceFrames(240);
    expect(screen.queryByText('CPU trabajando...')).not.toBeInTheDocument();
    expect(screen.getByText(/FCFS · Bloqueo de P1/i)).toBeInTheDocument();

    fireEvent.click(stepBtn); // Step 4: dispatch P2
    expect(document.getElementById('btn-open-context-switch')).toHaveClass('is-highlighted');

    const openGanttBtn = document.getElementById('btn-open-gantt')!;
    fireEvent.click(openGanttBtn);
    const ganttPanel = document.getElementById('gantt-panel')!;
    expect(ganttPanel).toBeInTheDocument();
    expect(
      within(ganttPanel).getByText(/Gráfica de Gantt y Métricas de Planificación/i),
    ).toBeInTheDocument();
    expect(within(ganttPanel).queryByText(/Utilización CPU/i)).not.toBeInTheDocument();
    expect(within(ganttPanel).getByText(/Desglose Analítico de Procesos/i)).toBeInTheDocument();
    expect(within(ganttPanel).getByText(/1 ticks/i)).toBeInTheDocument();
    expect(within(ganttPanel).getAllByText(/P1/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(document.getElementById('btn-close-gantt')!);
    expect(document.getElementById('gantt-modal')).not.toBeInTheDocument();

    fireEvent.click(openGanttBtn);
    expect(document.getElementById('gantt-modal')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.getElementById('gantt-modal')).not.toBeInTheDocument();
  });

  it('supports SRTF scheduler, Course Presets menu, and suggests Gantt modal on completion', () => {
    vi.useFakeTimers();
    render(<ProcessesPage />);

    // Switch to SRTF chip
    fireEvent.click(screen.getByRole('button', { name: 'SRTF' }));
    expect(screen.getByText(/SRTF · Llegada en t=0/i)).toBeInTheDocument();

    // Open Presets de Cátedra menu and load Efecto Convoy (24, 3, 3)
    const presetsBtn = document.getElementById('btn-presets-menu')!;
    fireEvent.click(presetsBtn);
    const convoyOption = screen.getByRole('menuitem', { name: /Efecto Convoy \(24, 3, 3\)/i });
    fireEvent.click(convoyOption);

    // Preset starts from step 0 (not already finished)
    expect(screen.getByText(/Preset Cátedra · Efecto Convoy/i)).toBeInTheDocument();
    expect(document.getElementById('btn-open-gantt')).not.toHaveClass('is-suggested');

    fireEvent.click(document.getElementById('btn-open-gantt')!);
    expect(
      within(document.getElementById('gantt-panel')!).getByText(/0 ticks/i),
    ).toBeInTheDocument();
    fireEvent.click(document.getElementById('btn-close-gantt')!);

    // Advance through all remaining 7 steps (accelerating CPU work steps) to finish the preset
    const stepBtn = document.getElementById('btn-step')!;
    for (let i = 0; i < 7; i += 1) {
      fireEvent.click(stepBtn);
      if (screen.queryByText(/CPU trabajando\.\.\./i)) {
        fireEvent.click(stepBtn);
        advanceFrames(260);
      }
    }

    const openGanttAfterBtn = document.getElementById('btn-open-gantt')!;
    expect(openGanttAfterBtn).toHaveClass('is-suggested');
    fireEvent.click(openGanttAfterBtn);
    expect(
      within(document.getElementById('gantt-panel')!).getAllByText(/17t/i).length,
    ).toBeGreaterThanOrEqual(1);

    // Open Theory modal and verify Fundamentos tab + formula
    fireEvent.click(document.getElementById('btn-open-theory')!);
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Fundamentos y Criterios' }));
    expect(within(dialog).getByText(/Los 3 Planificadores/i)).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Los 5 Criterios de Optimización Formales/i),
    ).toBeInTheDocument();
  });

  it('supports embedded mode with initialPresetId and hides general selectors', () => {
    render(<ProcessesPage embedded initialPresetId="convoy-fcfs" showGanttButton />);

    expect(screen.getByText(/Preset Cátedra · Efecto Convoy/i)).toBeInTheDocument();
    expect(document.querySelector('.footer-scheduler-bar')).not.toBeInTheDocument();
    expect(document.querySelector('.speed-segmented-control')).not.toBeInTheDocument();
    expect(document.getElementById('btn-open-gantt')).toBeInTheDocument();
    expect(document.getElementById('btn-open-theory')).not.toBeInTheDocument();
    expect(document.getElementById('btn-step')).toBeInTheDocument();
  });
});

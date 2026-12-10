import { StrictMode } from 'react';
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

    expect(screen.getByText(/Gráfica de Gantt/i)).toBeInTheDocument();
    expect(screen.queryByText(/Guía del Planificador/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Cambio de Contexto/i)).not.toBeInTheDocument();
  });

  it('steps through the demo script, locks Reiniciar until started, and hides Demostración button', () => {
    render(<ProcessesPage />);

    expect(document.getElementById('tab-demo')).not.toBeInTheDocument();
    const resetBtn = document.getElementById('btn-reset-demo')!;
    expect(resetBtn).toBeDisabled();

    const stepBtn = document.getElementById('btn-step');
    expect(stepBtn).toBeInTheDocument();

    // Initial state: Step 0 has P1, P2, P3 in NEW
    expect(document.getElementById('proc-token-1')).toBeInTheDocument();

    // Step forward: P1, P2, P3 admitted to READY
    if (stepBtn) fireEvent.click(stepBtn);
    expect(screen.getByText(/FCFS · Admisión/i)).toBeInTheDocument();
    expect(resetBtn).not.toBeDisabled();

    // Step forward: P1 dispatched to RUNNING
    if (stepBtn) fireEvent.click(stepBtn);
    expect(screen.getByText(/FCFS · Despachar P1/i)).toBeInTheDocument();

    // Keyboard navigation: ArrowLeft steps back, ArrowRight steps forward
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByText(/FCFS · Admisión/i)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByText(/FCFS · Despachar P1/i)).toBeInTheDocument();

    // Reset returns to step 0 and locks Reiniciar again
    fireEvent.click(resetBtn);
    expect(resetBtn).toBeDisabled();
  });

  it('switches to manual mode under StrictMode, creates up to 6 processes cleanly, and toggles back', () => {
    render(
      <StrictMode>
        <ProcessesPage />
      </StrictMode>,
    );

    const manualTab = document.getElementById('tab-manual')!;
    expect(manualTab).toBeInTheDocument();
    fireEvent.click(manualTab);
    expect(manualTab).toHaveAttribute('aria-pressed', 'true');

    const addBtn = document.getElementById('btn-add-proc')!;
    expect(addBtn).toHaveTextContent(/Crear Proceso \(0\/6\)/i);

    for (let pid = 1; pid <= 6; pid += 1) {
      fireEvent.click(addBtn);
      expect(document.getElementById(`proc-token-${pid}`)).toBeInTheDocument();
    }

    expect(screen.queryByText(/ya existe/i)).not.toBeInTheDocument();
    expect(addBtn).toHaveTextContent(/Crear Proceso \(6\/6\)/i);
    expect(addBtn).toBeDisabled();

    // Limpiar resets the counter and allows creating again
    fireEvent.click(document.getElementById('btn-reset-manual')!);
    expect(addBtn).not.toBeDisabled();
    expect(addBtn).toHaveTextContent(/Crear Proceso \(0\/6\)/i);

    // Clicking Modo Manual again returns to demo mode (with Reproducir button)
    fireEvent.click(manualTab);
    expect(document.getElementById('btn-play')).toBeInTheDocument();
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

    // Open Presets de Cátedra menu and load Efecto Convoy
    const presetsBtn = document.getElementById('btn-presets-menu')!;
    fireEvent.click(presetsBtn);
    const convoyOption = screen.getByRole('menuitem', { name: /^Efecto Convoy/i });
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

  it('includes priority starvation and aging presets and supports manual Aging toggle', () => {
    render(<ProcessesPage />);

    // Open Presets de Cátedra menu and verify both Priority presets exist
    fireEvent.click(document.getElementById('btn-presets-menu')!);
    expect(screen.getByRole('menuitem', { name: /Prioridades · Hambruna/i })).toBeInTheDocument();
    const agingOption = screen.getByRole('menuitem', { name: /Prioridades · Solución Aging/i });
    expect(agingOption).toBeInTheDocument();

    fireEvent.click(agingOption);
    expect(screen.getByText(/Aging · Llegada inicial/i)).toBeInTheDocument();

    // Select P2 in diagram and check priority + active aging hint in PCB inspector
    fireEvent.click(document.getElementById('proc-token-2')!);
    const inspector = document.getElementById('pcb-inspector')!;
    expect(within(inspector).getByText(/Aging activo \(\+1 cada 2t\)/i)).toBeInTheDocument();

    // Switch to manual mode with PRIORITY and toggle Aging button
    fireEvent.click(document.getElementById('tab-manual')!);
    const agingBtn = document.getElementById('btn-toggle-aging')!;
    expect(agingBtn).toHaveTextContent(/Aging \(\+1\/2t\): OFF/i);
    fireEvent.click(agingBtn);
    expect(agingBtn).toHaveTextContent(/Aging \(\+1\/2t\): ON/i);
    expect(agingBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('paginates state boxes into groups of 6 with dot matrix when processes exceed 6', () => {
    vi.useFakeTimers();
    render(<ProcessesPage />);

    fireEvent.click(document.getElementById('btn-presets-menu')!);
    fireEvent.click(screen.getByRole('menuitem', { name: /Prioridades · Hambruna/i }));

    const stepBtn = document.getElementById('btn-step') as HTMLButtonElement;
    for (let i = 0; i < 80; i += 1) {
      if (stepBtn.disabled) break;
      fireEvent.click(stepBtn);
      if (screen.queryByText(/CPU trabajando\.\.\./i)) {
        fireEvent.click(stepBtn);
        advanceFrames(260);
      }
      expect(document.querySelectorAll('#list-TERMINATED .proc-token').length).toBeLessThanOrEqual(
        6,
      );
    }

    expect(stepBtn).toBeDisabled();
    const terminatedNode = document.getElementById('node-TERMINATED')!;
    const dots = within(terminatedNode).getAllByRole('tab');
    expect(dots).toHaveLength(2);
    expect(dots[1]).toHaveAttribute('aria-selected', 'true');
    expect(document.querySelectorAll('#list-TERMINATED .proc-token')).toHaveLength(3);

    fireEvent.click(dots[0]);
    expect(dots[0]).toHaveAttribute('aria-selected', 'true');
    expect(document.querySelectorAll('#list-TERMINATED .proc-token')).toHaveLength(6);

    fireEvent.click(dots[1]);
    expect(dots[1]).toHaveAttribute('aria-selected', 'true');
    expect(document.querySelectorAll('#list-TERMINATED .proc-token')).toHaveLength(3);
  });
});

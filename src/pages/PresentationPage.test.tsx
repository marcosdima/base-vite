import { act, fireEvent, render, screen, within } from '../test/render';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PresentationPage } from './PresentationPage';

function advanceFrames(totalMs: number, stepMs = 20) {
  const iterations = Math.ceil(totalMs / stepMs);
  for (let i = 0; i < iterations; i += 1) {
    act(() => {
      vi.advanceTimersByTime(stepMs);
    });
  }
}

describe('PresentationPage', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the 12-slide presentation with all validated updates and closing slide', () => {
    render(<PresentationPage />);

    // Slide 1: Portada (sin botón CTA y con 4 características del SO)
    expect(document.getElementById('pres-counter')).toHaveTextContent('1 / 12');
    expect(
      screen.getByRole('heading', { level: 2, name: /Final de Sistemas Operativos/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Comenzar recorrido/i })).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /^Monoprocesador$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /Fuertemente acoplado/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /Multiprogramación concurrente/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /^Multiusuarios$/i })).toBeInTheDocument();

    expect(screen.getByText('Intro')).toBeInTheDocument();
    expect(screen.getByText('Procesos')).toBeInTheDocument();
    expect(screen.getByText('Archivos')).toBeInTheDocument();
    expect(screen.getByText('Inodos')).toBeInTheDocument();

    // Slide 2: Proceso en memoria y PCB sin el chip inferior removido
    fireEvent.click(screen.getByRole('tab', { name: '2' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('2 / 12');
    expect(
      screen.getByRole('heading', { level: 3, name: /¿Qué es un Proceso\?/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Diagrama Proceso en memoria/i)).toBeInTheDocument();
    expect(screen.getByText(/Espacio libre compartido/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/Reúne las 6 celdas del diagrama de bloques/i),
    ).not.toBeInTheDocument();
    expect(document.querySelector('.pres-stage')).toHaveClass('enter-next');

    // Slide 3: Simulación Ciclo de Vida atómica con foco dinámico en PCB (P1 -> P2) y feedback de cierre
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(document.getElementById('pres-counter')).toHaveTextContent('3 / 12');
    expect(screen.getByText(/Ciclo de Vida · Creación \(NEW\)/i)).toBeInTheDocument();
    expect(document.getElementById('pcb-inspector')).not.toHaveClass('is-hidden');
    expect(document.getElementById('pcb-pid-title')).toHaveTextContent('P1');

    vi.useFakeTimers();
    const stepBtn = document.getElementById('btn-step')!;
    for (let i = 0; i < 7; i += 1) {
      fireEvent.click(stepBtn);
      if (screen.queryByText(/CPU trabajando\.\.\./i)) {
        fireEvent.click(stepBtn);
        advanceFrames(260);
      }
    }
    expect(document.getElementById('pcb-pid-title')).toHaveTextContent('P2');
    expect(document.getElementById('proc-finish-badge')).toHaveTextContent(/Secuencia finalizada/i);
    vi.useRealTimers();

    // Slide 4: Teoría Cambio de Contexto en español capitalizado + 3 eventos de salida consistentes
    fireEvent.click(screen.getByRole('tab', { name: '4' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('4 / 12');
    expect(
      screen.getByRole('heading', { level: 3, name: /^Cambio de Contexto$/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/save state into/i)).not.toBeInTheDocument();
    expect(screen.getByText('Guardar estado en PCB₀')).toBeInTheDocument();
    expect(screen.getByText('Recargar estado desde PCB₁')).toBeInTheDocument();
    expect(screen.getByText(/interrupt \(Apropiación \/ Preemptive\)/i)).toBeInTheDocument();
    expect(screen.getByText(/I\/O or event wait \(Espera de E\/S\)/i)).toBeInTheDocument();
    expect(screen.getByText(/exit \(Terminación\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Saltar a la dirección adecuada/i)).toBeInTheDocument();

    // Back navigation via ArrowLeft applies enter-prev
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(document.getElementById('pres-counter')).toHaveTextContent('3 / 12');
    expect(document.querySelector('.pres-stage')).toHaveClass('enter-prev');

    // Slide 5: Planificadores sin chip 'swap out / in' y fórmulas claras sin T_X
    fireEvent.click(screen.getByRole('tab', { name: '5' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('5 / 12');
    expect(screen.queryByText(/^swap out \/ in$/i)).not.toBeInTheDocument();
    expect(screen.getByText(/No apropiativo \(Non-preemptive\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Apropiativo \(Preemptive\)/i)).toBeInTheDocument();
    expect(screen.getByText('Tᵥ = F − L')).toBeInTheDocument();
    expect(screen.getByText('Tₑ = Tᵥ − C')).toBeInTheDocument();
    expect(screen.queryByText(/T_CPU|T_f|T_ll/i)).not.toBeInTheDocument();

    // Slide 6: 6 Políticas de CPU (FCFS -> SJF/SRTF -> RR -> Prioridades -> MLQ -> MLFQ)
    fireEvent.click(screen.getByRole('tab', { name: '6' }));
    expect(screen.getByText(/1\. FCFS \(First-Come, First-Served\)/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Efecto Convoy/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(screen.getAllByText(/S\(n\+1\) = w · T\(n\)/i).length).toBeGreaterThanOrEqual(1);
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(screen.getByText(/1\. FCFS \(First-Come, First-Served\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /SJF \/ SRTF/i }));
    expect(screen.getAllByText(/S\(n\+1\) = w · T\(n\)/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('tab', { name: /Round Robin \(RR\)/i }));
    expect(screen.getByLabelText(/Gantt Round Robin con quantum 20/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Multinivel Retroalim\. \(MLFQ\)/i }));
    expect(
      screen.getByText(/6\. Colas Multinivel con Retroalimentación \(MLFQ\)/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/5 parámetros/i)).not.toBeInTheDocument();

    // Slide 7 (Archivos): Introducción al Sistema de Archivos, Diseño en Capas y FCB
    fireEvent.click(screen.getByRole('tab', { name: '7' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('7 / 12');
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /Sistema de Archivos y Almacenamiento Persistente/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /Diseño en Capas del Sistema de Archivos/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Programas de aplicación/i)).toBeInTheDocument();
    expect(screen.getByText(/Dispositivos físicos/i)).toBeInTheDocument();
    expect(screen.getByText(/Bloque de Control de Archivo \(FCB\)/i)).toBeInTheDocument();

    // Slide 8 (Archivos): Comparador de asignación (Contigua, Ligada/FAT e Indexada)
    fireEvent.click(screen.getByRole('tab', { name: '8' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('8 / 12');
    expect(screen.getByText(/Mainframes · Ext4 \/ Veritas/i)).toBeInTheDocument();
    expect(screen.getByText(/MS-DOS y OS\/2 \(FAT\)/i)).toBeInTheDocument();
    expect(screen.getByText(/UNIX · Combinado 4K bytes\/bloque/i)).toBeInTheDocument();
    fireEvent.click(document.getElementById('btn-alloc-run')!);
    expect(screen.getByText(/lee directo Bloque #2/i)).toBeInTheDocument();

    // Slide 9 (Archivos): Fragmentación Externa (FAT + Inodos) e Interna (rock_del_programador.txt 14 KB)
    fireEvent.click(screen.getByRole('tab', { name: '9' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('9 / 12');
    expect(screen.getByText(/1\. Fragmentación Externa/i)).toBeInTheDocument();
    expect(
      screen.getByText(/En asignación ligada \/ FAT e indexada \(Inodos\):/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/2\. Fragmentación Interna/i)).toBeInTheDocument();
    expect(screen.getByText(/rock_del_programador\.txt/i)).toBeInTheDocument();
    expect(screen.getByText(/2 KB frag\. interna/i)).toBeInTheDocument();
    expect(screen.getByText(/Overhead de índices ≠ Fragmentación/i)).toBeInTheDocument();

    // Slide 10 (Inodos): Directorio + operaciones open y read
    fireEvent.click(screen.getByRole('tab', { name: '10' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('10 / 12');
    expect(
      screen.getByRole('heading', { level: 3, name: /¿Qué es un Directorio\?/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/bucket/i)).toBeInTheDocument();
    expect(screen.getAllByText(/open\(nombre\)/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/read\(índice\)/i).length).toBeGreaterThanOrEqual(1);

    // Slide 11 (Inodos): Anatomía dedicada del FCB / Inodo
    fireEvent.click(screen.getByRole('tab', { name: '11' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('11 / 12');
    const fcbInspector = document.getElementById('fcb-inline-inspector')!;
    expect(fcbInspector).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(
      within(fcbInspector).getByLabelText(/Diagrama de desglose del campo mode/i),
    ).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(within(fcbInspector).getByText(/Llamada open\(\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Permisos y ACL/i }));
    expect(
      within(fcbInspector).getByLabelText(/Diagrama de desglose del campo mode/i),
    ).toBeInTheDocument();

    // Slide 12: Cierre de presentación y accesos directos a simuladores
    fireEvent.click(screen.getByRole('tab', { name: '12' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('12 / 12');
    expect(
      screen.getByRole('heading', { level: 2, name: /Fin de presentación\./i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Volver a la lámina anterior/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Volver al inicio/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Simulador de Procesos/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Simulador de Inodos/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Terminal POSIX/i })).toBeInTheDocument();

    // Back button returns to slide 11
    fireEvent.click(screen.getByRole('button', { name: /Volver a la lámina anterior/i }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('11 / 12');
  });
});

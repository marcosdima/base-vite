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

  it('renders the 11-slide presentation with updated cover, context switch, schedulers/criteria, and so.txt walkthrough', () => {
    render(<PresentationPage />);

    // Slide 1: Portada (sin botón CTA y con 4 características del SO)
    expect(document.getElementById('pres-counter')).toHaveTextContent('1 / 11');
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

    // Slide 2: Proceso en memoria (con explicación del espacio libre) y PCB sin gráfico redundante de estados
    fireEvent.click(screen.getByRole('tab', { name: '2' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('2 / 11');
    expect(
      screen.getByRole('heading', { level: 3, name: /¿Qué es un Proceso\?/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Diagrama Proceso en memoria/i)).toBeInTheDocument();
    expect(screen.getByText(/Espacio libre compartido/i)).toBeInTheDocument();
    expect(
      screen.queryByLabelText(/Diagrama dirigido de 5 estados y 6 transiciones/i),
    ).not.toBeInTheDocument();
    expect(document.querySelector('.pres-stage')).toHaveClass('enter-next');

    // Slide 3: Simulación Ciclo de Vida atómica con feedback de finalización al terminar
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(document.getElementById('pres-counter')).toHaveTextContent('3 / 11');
    expect(screen.getByText(/Ciclo de Vida · Creación \(NEW\)/i)).toBeInTheDocument();
    expect(document.getElementById('pcb-inspector')).not.toHaveClass('is-hidden');

    vi.useFakeTimers();
    const stepBtn = document.getElementById('btn-step')!;
    for (let i = 0; i < 7; i += 1) {
      fireEvent.click(stepBtn);
      if (screen.queryByText(/CPU trabajando\.\.\./i)) {
        fireEvent.click(stepBtn);
        advanceFrames(260);
      }
    }
    expect(document.getElementById('proc-finish-badge')).toHaveTextContent(/Secuencia finalizada/i);
    vi.useRealTimers();

    // Slide 4: Teoría Cambio de Contexto (título limpio, sin chip Eje temporal, SVG secuencial + Saltar)
    fireEvent.click(screen.getByRole('tab', { name: '4' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('4 / 11');
    expect(
      screen.getByRole('heading', { level: 3, name: /^Cambio de Contexto$/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Eje temporal/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Diagrama secuencial de cambio de contexto/i)).toBeInTheDocument();
    expect(screen.getByText(/Saltar a la dirección adecuada/i)).toBeInTheDocument();
    expect(screen.queryByText(/Brincar/i)).not.toBeInTheDocument();

    // Back navigation via ArrowLeft applies enter-prev
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(document.getElementById('pres-counter')).toHaveTextContent('3 / 11');
    expect(document.querySelector('.pres-stage')).toHaveClass('enter-prev');

    // Slide 5 & 6: Planificadores/Criterios (estados en inglés mayúscula y Non-preemptive) y Políticas CPU
    fireEvent.click(screen.getByRole('tab', { name: '5' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('5 / 11');
    expect(screen.getByText(/No apropiativo \(Non-preemptive\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Apropiativo \(Preemptive\)/i)).toBeInTheDocument();
    expect(screen.queryByText(/Cooperativo/i)).not.toBeInTheDocument();
    expect(screen.getByText('RUNNING → WAITING')).toBeInTheDocument();
    expect(screen.getByText('RUNNING → READY')).toBeInTheDocument();
    expect(screen.getByText('WAITING → READY')).toBeInTheDocument();
    expect(screen.getByText('RUNNING → TERMINATED')).toBeInTheDocument();
    expect(screen.getByText(/Los 5 Criterios de Evaluación de CPU/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: '6' }));
    expect(screen.getByLabelText(/Gantt Round Robin con quantum 20/i)).toBeInTheDocument();

    // Slide 7: Directorio (bucket en vez de cubeta) + operaciones open y read
    fireEvent.click(screen.getByRole('tab', { name: '7' }));
    expect(
      screen.getByRole('heading', { level: 3, name: /¿Qué es un Directorio\?/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/cubeta/i)).not.toBeInTheDocument();
    expect(screen.getByText(/bucket/i)).toBeInTheDocument();
    expect(screen.getAllByText(/open\(nombre\)/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/read\(índice\)/i).length).toBeGreaterThanOrEqual(1);

    // Slide 8: Anatomía dedicada del FCB / Inodo
    fireEvent.click(screen.getByRole('tab', { name: '8' }));
    const fcbInspector = document.getElementById('fcb-inline-inspector')!;
    expect(fcbInspector).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Permisos y ACL/i }));
    expect(
      within(fcbInspector).getByLabelText(/Diagrama de desglose del campo mode/i),
    ).toBeInTheDocument();

    // Slide 9: Comparador de asignación sin card de fragmentación inferior
    fireEvent.click(screen.getByRole('tab', { name: '9' }));
    expect(screen.getByText(/Ámbito: Mainframes/i)).toBeInTheDocument();
    expect(screen.getByText(/Ámbito: Windows/i)).toBeInTheDocument();
    expect(screen.getByText(/Ámbito: UNIX/i)).toBeInTheDocument();
    expect(screen.queryByText(/Espacio libre y fragmentación:/i)).not.toBeInTheDocument();
    fireEvent.click(document.getElementById('btn-alloc-run')!);
    expect(screen.getByText(/lee directo Bloque #2/i)).toBeInTheDocument();

    // Slide 10: Ventana dedicada de Fragmentación Externa, Interna y Overhead
    fireEvent.click(screen.getByRole('tab', { name: '10' }));
    expect(screen.getByText(/1\. Fragmentación Externa/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Fragmentación Interna/i)).toBeInTheDocument();
    expect(screen.getByText(/Overhead de índices ≠ Fragmentación/i)).toBeInTheDocument();

    // Slide 11: Ejemplo guiado so.txt + barra de cierre a simulaciones completas
    fireEvent.click(screen.getByRole('tab', { name: '11' }));
    expect(document.getElementById('pres-counter')).toHaveTextContent('11 / 11');
    expect(
      screen.getByText(/El proceso invoca open\("\/home\/catedra\/so\.txt"\)/i),
    ).toBeInTheDocument();
    fireEvent.click(document.getElementById('btn-example-next')!);
    expect(screen.getByText(/Con el nombre accedemos al número de FCB/i)).toBeInTheDocument();
    fireEvent.click(document.getElementById('btn-example-next')!);
    expect(screen.getByText(/sin cargar los bloques de datos/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Abrir Simulador de Inodos/i })).toBeInTheDocument();
    expect(document.querySelector('.terminal-page-fullscreen')).not.toBeInTheDocument();
  });
});

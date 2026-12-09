import { LuCpu, LuLayers, LuPresentation, LuTerminal } from 'react-icons/lu';
import { SpotlightCardGrid, type SpotlightCardItem } from '../components/ui/SpotlightCardGrid';

const PADS: SpotlightCardItem[] = [
  {
    id: 'presentation',
    title: 'Presentación',
    path: '/presentation',
    icon: <LuPresentation className="pad-icon" />,
    tag: 'Exposición · Teoría y Práctica',
    description:
      'Recorrido guiado que combina láminas teóricas de la materia con instancias de simulación específicas.',
    accentClass: 'pad-presentation',
    actionLabel: 'Abrir presentación',
  },
  {
    id: 'inodes',
    title: 'Inodes',
    path: '/inodes',
    icon: <LuLayers className="pad-icon" />,
    tag: 'Esquema UNIX · Bloques',
    description:
      'Estructura interna de inodos, indexación por punteros directos e indirectos y mapeo físico en disco.',
    accentClass: 'pad-inodes',
  },
  {
    id: 'processes',
    title: 'Procesos',
    path: '/processes',
    icon: <LuCpu className="pad-icon" />,
    tag: '5 Estados · Scheduler',
    description:
      'Ciclo de vida de procesos, diagramas de transición de estados y simulador interactivo de políticas.',
    accentClass: 'pad-processes',
  },
  {
    id: 'terminal',
    title: 'Terminal',
    path: '/terminal',
    icon: <LuTerminal className="pad-icon" />,
    tag: 'Shell POSIX · Inodos y Procesos',
    description:
      'Consola interactiva de comandos POSIX para inspeccionar inodos, consultar procesos y controlar el sistema.',
    accentClass: 'pad-terminal',
  },
];

export function HomePage() {
  return <SpotlightCardGrid items={PADS} columns={2} />;
}

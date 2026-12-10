import type React from 'react';
import { ProcessSimulatorView } from '@/features/processes/components/ProcessSimulatorView';
import { SCRIPT_LIFECYCLE_SHORT } from '@/features/processes/model/demoScripts';
import { AllocationCompareSlide } from './slides/AllocationCompareSlide';
import { ClosingSlide } from './slides/ClosingSlide';
import { ContextSwitchTheorySlide } from './slides/ContextSwitchTheorySlide';
import { CoverSlide } from './slides/CoverSlide';
import { CpuPoliciesSlide } from './slides/CpuPoliciesSlide';
import { DirectoryFcbRamSlide } from './slides/DirectoryFcbRamSlide';
import { DiskFragmentationSlide } from './slides/DiskFragmentationSlide';
import { FcbAnatomySlide } from './slides/FcbAnatomySlide';
import { FileSystemIntroSlide } from './slides/FileSystemIntroSlide';
import { ProcessMemoryPcbSlide } from './slides/ProcessMemoryPcbSlide';
import { SchedulersCriteriaSlide } from './slides/SchedulersCriteriaSlide';

export type SlideSection = 'intro' | 'processes' | 'files' | 'inodes';

export interface SlideRenderContext {
  onGoTo: (index: number) => void;
  onPrev: () => void;
}

export interface SlideDefinition {
  id: string;
  chapter: string;
  title: string;
  section: SlideSection;
  isSimStage?: boolean;
  Component: React.ComponentType<SlideRenderContext>;
}

function LifecycleSimSlide() {
  return (
    <div className="pres-sim-pane">
      <ProcessSimulatorView
        embedded
        customScript={SCRIPT_LIFECYCLE_SHORT}
        initialSelectedPid={1}
        pinInspectorPanel
        autoFollowFocus
      />
    </div>
  );
}

function DeckClosingSlide({ onGoTo, onPrev }: SlideRenderContext) {
  return <ClosingSlide onBackPrev={onPrev} onRestartDeck={() => onGoTo(0)} />;
}

export const SECTION_GROUPS: ReadonlyArray<{ id: SlideSection; label: string }> = [
  { id: 'intro', label: 'Intro' },
  { id: 'processes', label: 'Procesos' },
  { id: 'files', label: 'Archivos' },
  { id: 'inodes', label: 'Inodos' },
];

export const SLIDE_DECK: readonly SlideDefinition[] = [
  {
    id: 'portada',
    chapter: 'Portada · SO',
    title: 'Final de Sistemas Operativos',
    section: 'intro',
    Component: CoverSlide,
  },
  {
    id: 'proc-teoria',
    chapter: 'Cap. 3 · Procesos',
    title: '¿Qué es un Proceso? Memoria y Bloque de Control (PCB)',
    section: 'processes',
    Component: ProcessMemoryPcbSlide,
  },
  {
    id: 'proc-ciclo-vivo',
    chapter: 'Cap. 3 · Práctica',
    title: 'Ciclo de Vida de 5 Estados e Inspección de PCB',
    section: 'processes',
    isSimStage: true,
    Component: LifecycleSimSlide,
  },
  {
    id: 'context-switch-teoria',
    chapter: 'Cap. 3 · CPU',
    title: 'Cambio de Contexto y Tareas del Despachador',
    section: 'processes',
    Component: ContextSwitchTheorySlide,
  },
  {
    id: 'planificadores-criterios',
    chapter: 'Cap. 3 y 5 · Teoría',
    title: 'Planificadores, Circunstancias y Criterios de Evaluación',
    section: 'processes',
    Component: SchedulersCriteriaSlide,
  },
  {
    id: 'politicas-cpu',
    chapter: 'Cap. 5 · Algoritmos',
    title: 'Algoritmos de Planificación de CPU (FCFS a MLFQ)',
    section: 'processes',
    Component: CpuPoliciesSlide,
  },
  {
    id: 'archivos-intro',
    chapter: 'Cap. 11 · Archivos',
    title: 'Sistema de Archivos, Diseño en Capas y FCB',
    section: 'files',
    Component: FileSystemIntroSlide,
  },
  {
    id: 'alloc-compare',
    chapter: 'Cap. 11 · Disco',
    title: 'Asignación de Bloques: Contigua, Ligada/FAT e Indexada',
    section: 'files',
    Component: AllocationCompareSlide,
  },
  {
    id: 'fragmentacion-disco',
    chapter: 'Cap. 11 · Disco',
    title: 'Fragmentación Externa, Fragmentación Interna y Overhead',
    section: 'files',
    Component: DiskFragmentationSlide,
  },
  {
    id: 'dir-fcb-teoria',
    chapter: 'Cap. 11 · Inodos',
    title: '¿Qué es un Directorio? FCB y Operaciones en RAM',
    section: 'inodes',
    Component: DirectoryFcbRamSlide,
  },
  {
    id: 'inode-fcb-vivo',
    chapter: 'Cap. 11 · FCB',
    title: 'Anatomía del FCB / Inodo',
    section: 'inodes',
    Component: FcbAnatomySlide,
  },
  {
    id: 'cierre-presentacion',
    chapter: 'Cierre · Simuladores',
    title: 'Fin de Presentación y Acceso a Simuladores',
    section: 'inodes',
    Component: DeckClosingSlide,
  },
];

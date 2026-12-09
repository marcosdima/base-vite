import type React from 'react';
import { ProcessSimulatorView } from '@/features/processes/components/ProcessSimulatorView';
import {
  SCRIPT_CONTEXT_SWITCH,
  SCRIPT_LIFECYCLE_SHORT,
} from '@/features/processes/model/demoScripts';
import { AllocationCompareSlide } from './slides/AllocationCompareSlide';
import { ContextSwitchTheorySlide } from './slides/ContextSwitchTheorySlide';
import { CoverSlide } from './slides/CoverSlide';
import { CpuPoliciesSlide } from './slides/CpuPoliciesSlide';
import { DirectoryFcbRamSlide } from './slides/DirectoryFcbRamSlide';
import { DiskFragmentationSlide } from './slides/DiskFragmentationSlide';
import { FcbAnatomySlide } from './slides/FcbAnatomySlide';
import { GuidedFileExampleSlide } from './slides/GuidedFileExampleSlide';
import { ProcessMemoryPcbSlide } from './slides/ProcessMemoryPcbSlide';
import { SchedulersCriteriaSlide } from './slides/SchedulersCriteriaSlide';

export type SlideSection = 'intro' | 'processes' | 'inodes';

export interface SlideDefinition {
  id: string;
  chapter: string;
  title: string;
  section: SlideSection;
  isSimStage?: boolean;
  render: () => React.ReactNode;
}

export const SECTION_GROUPS: ReadonlyArray<{ id: SlideSection; label: string }> = [
  { id: 'intro', label: 'Intro' },
  { id: 'processes', label: 'Procesos' },
  { id: 'inodes', label: 'Inodos' },
];

export const SLIDE_DECK: readonly SlideDefinition[] = [
  {
    id: 'portada',
    chapter: 'Portada · SO',
    title: 'Final de Sistemas Operativos',
    section: 'intro',
    render: () => <CoverSlide />,
  },
  {
    id: 'proc-teoria',
    chapter: 'Cap. 3 · Procesos',
    title: '¿Qué es un Proceso? Memoria y Bloque de Control (PCB)',
    section: 'processes',
    render: () => <ProcessMemoryPcbSlide />,
  },
  {
    id: 'proc-ciclo-vivo',
    chapter: 'Cap. 3 · Práctica',
    title: 'Ciclo de Vida de 5 Estados e Inspección de PCB',
    section: 'processes',
    isSimStage: true,
    render: () => (
      <div className="pres-sim-pane">
        <ProcessSimulatorView
          embedded
          customScript={SCRIPT_LIFECYCLE_SHORT}
          initialSelectedPid={1}
          pinInspectorPanel
        />
      </div>
    ),
  },
  {
    id: 'context-switch-teoria',
    chapter: 'Cap. 3 · CPU',
    title: 'Cambio de Contexto y Tareas del Despachador',
    section: 'processes',
    render: () => <ContextSwitchTheorySlide />,
  },
  {
    id: 'context-switch-vivo',
    chapter: 'Cap. 3 · Práctica',
    title: 'Rutina de Cambio de Contexto en Vivo',
    section: 'processes',
    isSimStage: true,
    render: () => (
      <div className="pres-sim-pane">
        <ProcessSimulatorView
          embedded
          embeddedView="context-switch"
          customScript={SCRIPT_CONTEXT_SWITCH}
        />
      </div>
    ),
  },
  {
    id: 'planificadores-criterios',
    chapter: 'Cap. 3 y 5 · Teoría',
    title: 'Planificadores, Circunstancias y Criterios de Evaluación',
    section: 'processes',
    render: () => <SchedulersCriteriaSlide />,
  },
  {
    id: 'politicas-cpu',
    chapter: 'Cap. 5 · Algoritmos',
    title: 'Round Robin, Prioridades y Colas Multinivel (MLFQ)',
    section: 'processes',
    render: () => <CpuPoliciesSlide />,
  },
  {
    id: 'dir-fcb-teoria',
    chapter: 'Cap. 11 · Archivos',
    title: '¿Qué es un Directorio? FCB y Operaciones en RAM',
    section: 'inodes',
    render: () => <DirectoryFcbRamSlide />,
  },
  {
    id: 'inode-fcb-vivo',
    chapter: 'Cap. 11 · FCB',
    title: 'Anatomía del FCB / Inodo',
    section: 'inodes',
    render: () => <FcbAnatomySlide />,
  },
  {
    id: 'alloc-compare',
    chapter: 'Cap. 11 · Disco',
    title: 'Asignación de Bloques: Mainframes, Windows FAT y UNIX Inodos',
    section: 'inodes',
    render: () => <AllocationCompareSlide />,
  },
  {
    id: 'fragmentacion-disco',
    chapter: 'Cap. 11 · Disco',
    title: 'Fragmentación Externa, Fragmentación Interna y Overhead',
    section: 'inodes',
    render: () => <DiskFragmentationSlide />,
  },
  {
    id: 'ejemplo-so-txt',
    chapter: 'Cap. 11 · Ejemplo',
    title: 'Ejemplo Guiado: Apertura y Lectura de so.txt',
    section: 'inodes',
    render: () => <GuidedFileExampleSlide />,
  },
];

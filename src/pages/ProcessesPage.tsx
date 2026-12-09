import {
  ProcessSimulatorView,
  type ProcessSimulatorViewProps,
} from '@/features/processes/components/ProcessSimulatorView';

export type ProcessesPageProps = ProcessSimulatorViewProps;

export function ProcessesPage(props: ProcessesPageProps = {}) {
  return <ProcessSimulatorView {...props} />;
}

import {
  InodeSimulatorView,
  type InodeSimulatorViewProps,
} from '@/features/inodes/components/InodeSimulatorView';

export type InodesPageProps = InodeSimulatorViewProps;

export function InodesPage(props: InodesPageProps = {}) {
  return <InodeSimulatorView {...props} />;
}

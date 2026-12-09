import {
  TerminalWorkspace,
  type TerminalWorkspaceProps,
} from '@/features/terminal/components/TerminalWorkspace';

export type TerminalPageProps = TerminalWorkspaceProps;

export function TerminalPage(props: TerminalPageProps = {}) {
  return <TerminalWorkspace {...props} />;
}

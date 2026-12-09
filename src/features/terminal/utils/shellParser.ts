import { joinPath, normalizePath } from '@/features/os/filesystem';
import type { SchedulingAlgorithm } from '@/features/processes/model/types';

export const HOME_DIR = '/home/dev';
export const VALID_ALGORITHMS: readonly SchedulingAlgorithm[] = [
  'FCFS',
  'RR',
  'SJF',
  'SRTF',
  'PRIORITY',
];

export function resolveTarget(cwdPath: string, inputPath: string): string {
  if (inputPath === '~') return HOME_DIR;
  if (inputPath.startsWith('~/')) return normalizePath(joinPath(HOME_DIR, inputPath.slice(2)));
  return normalizePath(inputPath.startsWith('/') ? inputPath : joinPath(cwdPath, inputPath));
}

export function stripOuterQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export function parseEchoInput(rawInput: string): {
  text: string;
  operator: '>' | '>>' | null;
  target: string | null;
} {
  const body = rawInput.replace(/^echo\b\s*/i, '');
  const match = body.match(/^(.*?)\s*(>>|>)\s*(\S+)\s*$/);
  if (!match) {
    return { text: stripOuterQuotes(body), operator: null, target: null };
  }
  return {
    text: stripOuterQuotes(match[1] ?? ''),
    operator: (match[2] as '>' | '>>') ?? '>',
    target: match[3] ?? null,
  };
}

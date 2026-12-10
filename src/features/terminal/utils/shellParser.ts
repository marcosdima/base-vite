import { joinPath, normalizePath } from '@/features/os/filesystem';
import type { SchedulingAlgorithm } from '@/features/processes/model/types';
import { parseOctalMode } from '@/utils/fileMode';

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

export function tokenizeShellWords(input: string): { tokens: string[]; error?: string } {
  const tokens: string[] = [];
  let current = '';
  let hasToken = false;
  let inSingle = false;
  let inDouble = false;
  let escaped = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i]!;

    if (escaped) {
      current += ch;
      hasToken = true;
      escaped = false;
      continue;
    }

    if (inSingle) {
      if (ch === "'") {
        inSingle = false;
      } else {
        current += ch;
      }
      hasToken = true;
      continue;
    }

    if (inDouble) {
      if (ch === '\\') {
        const next = input[i + 1];
        if (next === '"' || next === '\\') {
          escaped = true;
          continue;
        }
        current += ch;
        hasToken = true;
        continue;
      }
      if (ch === '"') {
        inDouble = false;
      } else {
        current += ch;
      }
      hasToken = true;
      continue;
    }

    if (ch === '\\') {
      escaped = true;
      hasToken = true;
      continue;
    }

    if (ch === "'") {
      inSingle = true;
      hasToken = true;
      continue;
    }

    if (ch === '"') {
      inDouble = true;
      hasToken = true;
      continue;
    }

    if (/\s/.test(ch)) {
      if (hasToken) {
        tokens.push(current);
        current = '';
        hasToken = false;
      }
      continue;
    }

    current += ch;
    hasToken = true;
  }

  if (escaped || inSingle || inDouble) {
    return { tokens: [], error: 'syntax error: unclosed quote' };
  }

  if (hasToken) {
    tokens.push(current);
  }

  return { tokens };
}

function findUnquotedRedirection(body: string): { index: number; operator: '>' | '>>' } | null {
  let inSingle = false;
  let inDouble = false;
  let escaped = false;

  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i]!;

    if (escaped) {
      escaped = false;
      continue;
    }

    if (inSingle) {
      if (ch === "'") inSingle = false;
      continue;
    }

    if (inDouble) {
      if (ch === '\\') {
        const next = body[i + 1];
        if (next === '"' || next === '\\') escaped = true;
        continue;
      }
      if (ch === '"') inDouble = false;
      continue;
    }

    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      continue;
    }
    if (ch === '>') {
      const isAppend = body[i + 1] === '>';
      return { index: i, operator: isAppend ? '>>' : '>' };
    }
  }

  return null;
}

export function parseEchoInput(rawInput: string): {
  text: string;
  operator: '>' | '>>' | null;
  target: string | null;
  error?: string;
} {
  const body = rawInput.replace(/^echo\b\s*/, '');
  const redirect = findUnquotedRedirection(body);

  if (!redirect) {
    const parsed = tokenizeShellWords(body);
    if (parsed.error) {
      return { text: '', operator: null, target: null, error: `echo: ${parsed.error}` };
    }
    return { text: parsed.tokens.join(' '), operator: null, target: null };
  }

  const leftRaw = body.slice(0, redirect.index);
  const rightRaw = body.slice(redirect.index + redirect.operator.length);

  const leftParsed = tokenizeShellWords(leftRaw);
  if (leftParsed.error) {
    return {
      text: '',
      operator: redirect.operator,
      target: null,
      error: `echo: ${leftParsed.error}`,
    };
  }
  const text = leftParsed.tokens.join(' ');

  if (findUnquotedRedirection(rightRaw)) {
    return {
      text,
      operator: redirect.operator,
      target: null,
      error: "echo: syntax error near unexpected token '>'",
    };
  }

  const rightParsed = tokenizeShellWords(rightRaw);
  if (rightParsed.error) {
    return { text, operator: redirect.operator, target: null, error: `echo: ${rightParsed.error}` };
  }

  if (rightParsed.tokens.length === 0) {
    return {
      text,
      operator: redirect.operator,
      target: null,
      error: 'echo: syntax error: missing redirection target',
    };
  }

  if (rightParsed.tokens.length > 1) {
    return {
      text,
      operator: redirect.operator,
      target: null,
      error: 'echo: syntax error: ambiguous redirect',
    };
  }

  return {
    text,
    operator: redirect.operator,
    target: rightParsed.tokens[0] ?? null,
  };
}

export function parseStrictInt(value: string): number | null {
  const trimmed = value.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function parseIntInRange(value: string, min: number, max: number): number | null {
  const parsed = parseStrictInt(value);
  if (parsed === null || parsed < min || parsed > max) {
    return null;
  }
  return parsed;
}

export function parseChmodMode(spec: string, currentMode: number): number | null {
  const trimmed = spec.trim();
  if (/^[0-7]{3,4}$/.test(trimmed)) {
    return parseOctalMode(trimmed);
  }

  let perms = currentMode & 0o7777;
  const clauses = trimmed.split(',');
  if (clauses.length === 0) return null;

  for (const clause of clauses) {
    const match = clause.match(/^([ugoa]*)([+-=])([rwx]+)$/);
    if (!match) {
      return null;
    }

    const whoSpec = match[1] || 'a';
    const op = match[2]!;
    const permSpec = match[3]!;

    let whoMask = 0;
    if (whoSpec.includes('a')) {
      whoMask = 0o777;
    } else {
      if (whoSpec.includes('u')) whoMask |= 0o700;
      if (whoSpec.includes('g')) whoMask |= 0o070;
      if (whoSpec.includes('o')) whoMask |= 0o007;
    }

    let permBits = 0;
    if (permSpec.includes('r')) permBits |= 0o444;
    if (permSpec.includes('w')) permBits |= 0o222;
    if (permSpec.includes('x')) permBits |= 0o111;

    const masked = whoMask & permBits;
    if (op === '+') {
      perms |= masked;
    } else if (op === '-') {
      perms &= ~masked;
    } else {
      perms = (perms & ~whoMask) | masked;
    }
  }

  return perms;
}

export function parseChownSpec(args: string[]): {
  uid?: number;
  gid?: number;
  pathArg?: string;
  error?: string;
} {
  if (args.length < 2) {
    return { error: 'chown: missing operand' };
  }
  if (args.length > 3) {
    return { error: 'chown: too many arguments' };
  }

  if (args.length === 3) {
    const uid = parseStrictInt(args[0]!);
    const gid = parseStrictInt(args[1]!);
    if (uid === null || uid < 0 || gid === null || gid < 0) {
      return { error: `chown: invalid owner: '${args[0]}:${args[1]}'` };
    }
    return { uid, gid, pathArg: args[2]! };
  }

  const ownerSpec = args[0]!;
  const pathArg = args[1]!;

  if (ownerSpec.includes(':')) {
    const parts = ownerSpec.split(':');
    if (parts.length !== 2 || (!parts[0] && !parts[1])) {
      return { error: `chown: invalid spec: '${ownerSpec}'` };
    }
    const uid = parts[0] ? parseStrictInt(parts[0]) : undefined;
    const gid = parts[1] ? parseStrictInt(parts[1]) : undefined;
    if (
      (uid !== undefined && (uid === null || uid < 0)) ||
      (gid !== undefined && (gid === null || gid < 0))
    ) {
      return { error: `chown: invalid spec: '${ownerSpec}'` };
    }
    return { uid: uid ?? undefined, gid: gid ?? undefined, pathArg };
  }

  const uid = parseStrictInt(ownerSpec);
  if (uid === null || uid < 0) {
    return { error: `chown: invalid user: '${ownerSpec}'` };
  }
  return { uid, pathArg };
}

import { describe, expect, it } from 'vitest';
import {
  HOME_DIR,
  parseChmodMode,
  parseChownSpec,
  parseEchoInput,
  parseIntInRange,
  parseStrictInt,
  resolveTarget,
  stripOuterQuotes,
  tokenizeShellWords,
} from './shellParser';

describe('shellParser', () => {
  it('resolves home shortcuts, relative paths, and absolute paths', () => {
    expect(resolveTarget('/home/dev/projects', '~')).toBe(HOME_DIR);
    expect(resolveTarget('/home/dev/projects', '~/notes.md')).toBe('/home/dev/notes.md');
    expect(resolveTarget('/home/dev', '../dev/notes.md')).toBe('/home/dev/notes.md');
    expect(resolveTarget('/home/dev', '/etc/hosts')).toBe('/etc/hosts');
    expect(resolveTarget('/home/dev', '/')).toBe('/');
  });

  it('strips matching outer single or double quotes cleanly', () => {
    expect(stripOuterQuotes('"hola SO"')).toBe('hola SO');
    expect(stripOuterQuotes("'hola SO'")).toBe('hola SO');
    expect(stripOuterQuotes('  sin comillas  ')).toBe('sin comillas');
  });

  it('tokenizes words respecting single/double quotes and escapes', () => {
    expect(tokenizeShellWords('write "mi archivo.txt" "hola   mundo"')).toEqual({
      tokens: ['write', 'mi archivo.txt', 'hola   mundo'],
    });
    expect(tokenizeShellWords("echo '' 'a b'")).toEqual({
      tokens: ['echo', '', 'a b'],
    });
    expect(tokenizeShellWords('cat "sin cerrar')).toEqual({
      tokens: [],
      error: 'syntax error: unclosed quote',
    });
  });

  it('parses echo output without redirection, quoted operators, and > or >> redirections', () => {
    expect(parseEchoInput('echo "hola mundo"')).toEqual({
      text: 'hola mundo',
      operator: null,
      target: null,
    });
    expect(parseEchoInput('echo "a > b"')).toEqual({
      text: 'a > b',
      operator: null,
      target: null,
    });
    expect(parseEchoInput('echo "hola SO" > demo.txt')).toEqual({
      text: 'hola SO',
      operator: '>',
      target: 'demo.txt',
    });
    expect(parseEchoInput('echo "hola SO" > "mi archivo.txt"')).toEqual({
      text: 'hola SO',
      operator: '>',
      target: 'mi archivo.txt',
    });
    expect(parseEchoInput("echo 'linea 2' >> demo.txt")).toEqual({
      text: 'linea 2',
      operator: '>>',
      target: 'demo.txt',
    });
    expect(parseEchoInput('echo hola>out.txt')).toEqual({
      text: 'hola',
      operator: '>',
      target: 'out.txt',
    });
    expect(parseEchoInput('echo > empty.txt')).toEqual({
      text: '',
      operator: '>',
      target: 'empty.txt',
    });
    expect(parseEchoInput('echo "hola" >').error).toMatch(/missing redirection target/i);
    expect(parseEchoInput('echo "hola" > a b').error).toMatch(/ambiguous redirect/i);
  });

  it('validates strict integers without truncating floats or suffixes', () => {
    expect(parseStrictInt('42')).toBe(42);
    expect(parseStrictInt('-3')).toBe(-3);
    expect(parseStrictInt('4.5')).toBeNull();
    expect(parseStrictInt('4abc')).toBeNull();
    expect(parseStrictInt('')).toBeNull();

    expect(parseIntInRange('1', 1, 30)).toBe(1);
    expect(parseIntInRange('30', 1, 30)).toBe(30);
    expect(parseIntInRange('0', 1, 30)).toBeNull();
    expect(parseIntInRange('31', 1, 30)).toBeNull();
  });

  it('parses octal and symbolic chmod modes', () => {
    expect(parseChmodMode('755', 0o100644)).toBe(0o755);
    expect(parseChmodMode('0600', 0o100644)).toBe(0o600);
    expect(parseChmodMode('+x', 0o100644)).toBe(0o755);
    expect(parseChmodMode('u+x,go-r', 0o100644)).toBe(0o700);
    expect(parseChmodMode('a=r', 0o100755)).toBe(0o444);
    expect(parseChmodMode('999', 0o100644)).toBeNull();
    expect(parseChmodMode('+z', 0o100644)).toBeNull();
  });

  it('parses chown specifications in uid:gid, uid:, :gid, uid, and uid gid forms', () => {
    expect(parseChownSpec(['1000:1000', 'notes.md'])).toEqual({
      uid: 1000,
      gid: 1000,
      pathArg: 'notes.md',
    });
    expect(parseChownSpec(['1000:', 'notes.md'])).toEqual({
      uid: 1000,
      gid: undefined,
      pathArg: 'notes.md',
    });
    expect(parseChownSpec([':500', 'notes.md'])).toEqual({
      uid: undefined,
      gid: 500,
      pathArg: 'notes.md',
    });
    expect(parseChownSpec(['1000', 'notes.md'])).toEqual({
      uid: 1000,
      pathArg: 'notes.md',
    });
    expect(parseChownSpec(['1000', '2000', 'notes.md'])).toEqual({
      uid: 1000,
      gid: 2000,
      pathArg: 'notes.md',
    });
    expect(parseChownSpec(['-1:0', 'notes.md']).error).toMatch(/invalid spec/i);
    expect(parseChownSpec(['1000abc', '0', 'notes.md']).error).toMatch(/invalid owner/i);
  });
});

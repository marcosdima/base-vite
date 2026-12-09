import { describe, expect, it } from 'vitest';
import { HOME_DIR, parseEchoInput, resolveTarget, stripOuterQuotes } from './shellParser';

describe('shellParser', () => {
  it('resolves home shortcuts, relative paths, and absolute paths', () => {
    expect(resolveTarget('/home/dev/projects', '~')).toBe(HOME_DIR);
    expect(resolveTarget('/home/dev/projects', '~/notes.md')).toBe('/home/dev/notes.md');
    expect(resolveTarget('/home/dev', '../dev/notes.md')).toBe('/home/dev/notes.md');
    expect(resolveTarget('/home/dev', '/etc/hosts')).toBe('/etc/hosts');
  });

  it('strips matching outer single or double quotes cleanly', () => {
    expect(stripOuterQuotes('"hola SO"')).toBe('hola SO');
    expect(stripOuterQuotes("'hola SO'")).toBe('hola SO');
    expect(stripOuterQuotes('  sin comillas  ')).toBe('sin comillas');
  });

  it('parses echo output without redirection and with > or >> operators', () => {
    expect(parseEchoInput('echo "hola mundo"')).toEqual({
      text: 'hola mundo',
      operator: null,
      target: null,
    });
    expect(parseEchoInput('echo "hola SO" > demo.txt')).toEqual({
      text: 'hola SO',
      operator: '>',
      target: 'demo.txt',
    });
    expect(parseEchoInput("echo 'linea 2' >> demo.txt")).toEqual({
      text: 'linea 2',
      operator: '>>',
      target: 'demo.txt',
    });
  });
});

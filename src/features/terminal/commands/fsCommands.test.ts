import { describe, expect, it, vi } from 'vitest';
import type { TerminalContext, TerminalLineType } from '@/components/ui/Terminal';
import { BlockMap } from '@/features/inodes/model/blockMap';
import { createSeedFilesystem } from '@/features/os/seed';
import { ProcessLifecycleSimulation } from '@/features/processes/model/simulation';
import { HOME_DIR, tokenizeShellWords } from '../utils/shellParser';
import { buildTerminalCommands } from './buildTerminalCommands';
import { type ActionFeedback, createFilesystemCommands } from './fsCommands';

function createFsHarness() {
  const fs = createSeedFilesystem();
  const blockMap = new BlockMap(1234);
  let cwd = HOME_DIR;
  let prevCwd = HOME_DIR;
  const lines: Array<{ text: string; type: TerminalLineType }> = [];
  let lastAction: ActionFeedback | null = null;
  const bumpFs = vi.fn();

  const context: TerminalContext = {
    print: (text, type = 'output') => lines.push({ text, type }),
    clear: () => {
      lines.length = 0;
    },
    getHistory: () => [],
  };

  const commands = createFilesystemCommands({
    fs,
    blockMap,
    getCwd: () => cwd,
    getPrevCwd: () => prevCwd,
    updateCwd: (nextPath) => {
      prevCwd = cwd;
      cwd = nextPath;
    },
    bumpFs,
    setLastAction: (feedback) => {
      lastAction = feedback;
    },
  });

  const run = (rawInput: string) => {
    lines.length = 0;
    const parsed = tokenizeShellWords(rawInput.trim());
    if (parsed.error) {
      throw new Error(parsed.error);
    }
    const [cmdName, ...args] = parsed.tokens;
    const def = commands[cmdName!];
    if (!def) {
      throw new Error(`Unknown command: ${cmdName}`);
    }
    def.handler(args, context, rawInput.trim());
    return {
      lines: [...lines],
      text: lines.map((l) => l.text).join('\n'),
      errors: lines.filter((l) => l.type === 'error').map((l) => l.text),
      cwd,
      lastAction,
    };
  };

  return { fs, run, bumpFs };
}

describe('fsCommands', () => {
  it('registers help without /help in buildTerminalCommands', () => {
    const fs = createSeedFilesystem();
    const procSim = new ProcessLifecycleSimulation({ seed: 42 });
    const lines: string[] = [];
    const commands = buildTerminalCommands(
      {
        fs,
        blockMap: new BlockMap(1234),
        getCwd: () => HOME_DIR,
        updateCwd: () => {},
        bumpFs: () => {},
        setLastAction: () => {},
      },
      {
        procSim,
        bumpProc: () => {},
        setLastAction: () => {},
      },
      () => {},
    );

    expect(commands.help).toBeDefined();
    expect(commands['/help']).toBeUndefined();

    commands.help!.handler(
      [],
      { print: (t) => lines.push(t), clear: () => {}, getHistory: () => [] },
      'help',
    );
    const output = lines.join('\n');
    expect(output).toContain('Filesystem & Inodes:');
    expect(output).toContain('Processes & CPU Scheduler:');
    expect(output).not.toContain('/help');
  });

  it('handles pwd, ls flags, hidden files, symlinks, and invalid options', () => {
    const { run } = createFsHarness();

    expect(run('pwd').text).toBe('/home/dev');

    const defaultLs = run('ls');
    expect(defaultLs.text).toContain('notes.md');
    expect(defaultLs.text).not.toContain('.bashrc');

    const allLs = run('ls -a');
    expect(allLs.text).toContain('.bashrc');

    const symlinkLong = run('ls -l current');
    expect(symlinkLong.text).toContain('current -> /home/dev/projects');

    const symlinkTargetDir = run('ls current');
    expect(symlinkTargetDir.text).toContain('app.log');

    const multiLs = run('ls /etc /var/log');
    expect(multiLs.text).toContain('/etc:');
    expect(multiLs.text).toContain('hosts');
    expect(multiLs.text).toContain('syslog');

    expect(run('ls -z').errors).toContain("ls: invalid option -- 'z'");
    expect(run('ls missing').errors).toContain(
      "ls: cannot access 'missing': No such file or directory",
    );
  });

  it('handles cd navigation, cd -, symlink resolution, and non-directory errors', () => {
    const { run } = createFsHarness();

    expect(run('cd current').cwd).toBe('/home/dev/projects');
    expect(run('cd -').text).toBe('/home/dev');
    expect(run('cd ~/projects').cwd).toBe('/home/dev/projects');
    expect(run('cd ..').cwd).toBe('/home/dev');
    expect(run('cd notes.md').errors).toContain('cd: notes.md: Not a directory');

    run('ln -s notes.md notes-link');
    expect(run('cd notes-link').errors).toContain('cd: notes-link: Not a directory');
    expect(run('cd a b').errors).toContain('cd: too many arguments');
  });

  it('creates directories including -p and traverses intermediate symlinked parents', () => {
    const { run } = createFsHarness();

    expect(run('mkdir a/b/c').errors).toContain(
      "mkdir: cannot create directory 'a/b/c': No such file or directory",
    );
    expect(run('mkdir -p a/b/c').errors).toHaveLength(0);
    expect(run('cd a/b/c').cwd).toBe('/home/dev/a/b/c');

    run('cd ~');
    expect(run('mkdir current/nested').errors).toHaveLength(0);
    expect(run('ls projects').text).toContain('nested');
    expect(run('mkdir notes.md').errors).toContain(
      "mkdir: cannot create directory 'notes.md': File exists",
    );
    expect(run('mkdir -x bad').errors).toContain("mkdir: invalid option -- 'x'");
  });

  it('handles touch, cat, write, and echo without corrupting trailing newlines or quoted >', () => {
    const { run } = createFsHarness();

    expect(run('touch empty1.txt empty2.txt').errors).toHaveLength(0);
    expect(run('stat empty1.txt').text).toMatch(/Size:\s+0\s+Blocks:\s+0/);

    expect(run('write spaced.txt "hola   mundo"').errors).toHaveLength(0);
    expect(run('cat spaced.txt').text).toBe('hola   mundo');

    expect(run('echo "a > b"').text).toBe('a > b');
    expect(run('echo "primera" > current/log.txt').errors).toHaveLength(0);
    expect(run('echo "segunda" >> projects/log.txt').errors).toHaveLength(0);
    expect(run('cat projects/log.txt').text).toBe('primera\nsegunda');

    // Appending to a file that already ends with \n should not insert an extra blank line
    expect(run('echo "line 2" >> projects/app.log').errors).toHaveLength(0);
    expect(run('cat projects/app.log').text).toBe('boot ok\nline 2');

    expect(run('echo "fail" > projects').errors).toContain('echo: projects: Is a directory');
    expect(run('echo "fail" >').errors[0]).toMatch(/missing redirection target/i);
    expect(run('cat projects').errors).toContain('cat: projects: Is a directory');
  });

  it('handles hard links, symbolic links, rm, and rm -r safely', () => {
    const { run } = createFsHarness();

    run('echo "contenido" > orig.txt');
    expect(run('ln orig.txt hard.txt').errors).toHaveLength(0);
    expect(run('stat hard.txt').text).toMatch(/Links:\s+2/);

    expect(run('rm orig.txt').errors).toHaveLength(0);
    expect(run('cat hard.txt').text).toBe('contenido');
    expect(run('stat hard.txt').text).toMatch(/Links:\s+1/);

    expect(run('ln projects bad-hard').errors).toContain(
      "ln: 'projects': hard link not allowed for directory",
    );
    expect(run('ln -s /etc/hosts hosts-sym').errors).toHaveLength(0);
    expect(run('cat hosts-sym').text).toContain('127.0.0.1 localhost');

    // Removing a symlink leaves target intact
    expect(run('rm hosts-sym').errors).toHaveLength(0);
    expect(run('cat /etc/hosts').text).toContain('127.0.0.1 localhost');

    // Non-empty directory requires -r
    run('mkdir -p tree/sub');
    run('touch tree/sub/file.txt');
    expect(run('rm tree').errors).toContain("rm: cannot remove 'tree': Directory not empty");
    expect(run('rm -r tree').errors).toHaveLength(0);
    expect(run('ls tree').errors).toContain("ls: cannot access 'tree': No such file or directory");

    // Cannot remove current directory or root
    expect(run('rm -r .').errors).toContain("rm: cannot remove '.': Device or resource busy");
    expect(run('rm -rf /').errors).toContain("rm: cannot remove '/': Device or resource busy");
  });

  it('handles chmod (octal & symbolic), chown (uid:gid & legacy), df, uname, stat, and inodes', () => {
    const { run } = createFsHarness();

    expect(run('chmod +x notes.md').errors).toHaveLength(0);
    expect(run('stat notes.md').text).toContain('0755/-rwxr-xr-x');
    expect(run('chmod 600 notes.md').errors).toHaveLength(0);
    expect(run('stat notes.md').text).toContain('0600/-rw-------');
    expect(run('chmod invalid notes.md').errors).toContain("chmod: invalid mode: 'invalid'");

    expect(run('chown 1000:2000 notes.md').errors).toHaveLength(0);
    expect(run('stat notes.md').text).toContain('Uid: (1000)   Gid: (2000)');
    expect(run('chown 1001 2001 notes.md').errors).toHaveLength(0);
    expect(run('stat notes.md').text).toContain('Uid: (1001)   Gid: (2001)');
    expect(run('chown abc notes.md').errors).toContain("chown: invalid user: 'abc'");

    expect(run('df -h').text).toContain('/dev/vfs0');
    expect(run('df -z').errors).toContain("df: invalid option -- 'z'");

    expect(run('uname -a').text).toContain('Linux so-simulator');
    expect(run('uname -rm').text).toBe('6.8.0-generic x86_64');
    expect(run('uname -z').errors).toContain("uname: invalid option -- 'z'");

    expect(run('stat 0').text).toContain('i_block[0] (direct)');
    expect(run('stat 12').text).toContain('i_block[12] (simple)');
    expect(run('stat -1').errors[0]).toMatch(/logical block out of range/i);
    expect(run('inodes').text).toContain('i_block[14]');
  });
});

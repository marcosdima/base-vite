import type { TerminalCommandDefinition } from '@/components/ui/Terminal';
import {
  BlockMap,
  BLOCK_SIZE,
  BRANCH_FIRST_LOGICAL,
  DIRECT_COUNT,
  MAX_DATA_BLOCKS,
} from '@/features/inodes/model/blockMap';
import {
  type Filesystem,
  basename,
  chmod,
  chown,
  createFile,
  dirname,
  filesystemStats,
  followPath,
  joinPath,
  link,
  listDirectory,
  listWithStats,
  mkdir,
  readFile,
  readlink,
  resolveDirectory,
  stat as statPath,
  symlink,
  touchFile,
  unlink,
  writeFile,
} from '@/features/os/filesystem';
import { formatModeOctal, formatModeSymbolic, getFileType } from '@/utils/fileMode';
import { fmt, fmtHex, formatBytes } from '@/utils/format';
import {
  HOME_DIR,
  parseChmodMode,
  parseChownSpec,
  parseEchoInput,
  parseStrictInt,
  resolveTarget,
} from '../utils/shellParser';

export interface ActionFeedback {
  command: string;
  title: string;
  detail: string;
}

export interface FsCommandContext {
  fs: Filesystem;
  blockMap: BlockMap;
  initialCwd?: string;
  getCwd?: () => string;
  getPrevCwd?: () => string;
  updateCwd: (nextPath: string) => void;
  bumpFs: () => void;
  setLastAction: (feedback: ActionFeedback) => void;
}

function parseCommandArgs(
  args: string[],
  cmdName: string,
  allowedFlags: readonly string[],
): { flags: Set<string>; operands: string[]; error?: string } {
  const flags = new Set<string>();
  const operands: string[] = [];
  let stopFlags = false;

  for (const arg of args) {
    if (stopFlags) {
      operands.push(arg);
      continue;
    }
    if (arg === '--') {
      stopFlags = true;
      continue;
    }
    if (arg.startsWith('--')) {
      return { flags, operands, error: `${cmdName}: unrecognized option '${arg}'` };
    }
    if (arg.startsWith('-') && arg.length > 1) {
      for (const ch of arg.slice(1)) {
        if (!allowedFlags.includes(ch)) {
          return { flags, operands, error: `${cmdName}: invalid option -- '${ch}'` };
        }
        flags.add(ch);
      }
      continue;
    }
    operands.push(arg);
  }

  return { flags, operands };
}

/**
 * Resolves intermediate symlinked parent directories while keeping the final path component intact,
 * so lstat/unlink/ln operate on a final symlink rather than dereferencing it.
 */
function resolveVfsPath(fs: Filesystem, cwd: string, inputPath: string): string | undefined {
  const raw = resolveTarget(cwd, inputPath);
  if (raw === '/') {
    return '/';
  }
  const parent = dirname(raw);
  const resolvedParent = followPath(fs, parent);
  if (!resolvedParent) {
    return undefined;
  }
  return joinPath(resolvedParent, basename(raw));
}

function writeOrCreateFile(
  fs: Filesystem,
  cwd: string,
  rawTarget: string,
  content: string,
  append: boolean,
): { ok: boolean; error?: string; inodeNumber?: number } {
  const targetPath = resolveVfsPath(fs, cwd, rawTarget);
  if (!targetPath) {
    return { ok: false, error: 'No such file or directory' };
  }

  const existing = statPath(fs, targetPath);

  if (!existing) {
    const created = createFile(fs, targetPath, 0o644, content);
    if (!created) {
      return { ok: false, error: 'No such file or directory' };
    }
    return { ok: true, inodeNumber: created.number };
  }

  const resolved =
    getFileType(existing.mode) === 'symlink' ? followPath(fs, targetPath) : targetPath;
  const targetInode = resolved ? statPath(fs, resolved) : undefined;

  if (!targetInode) {
    return { ok: false, error: 'No such file or directory' };
  }

  if (getFileType(targetInode.mode) !== 'regular') {
    return { ok: false, error: 'Is a directory' };
  }

  const previous = append ? (readFile(fs, resolved!) ?? '') : '';
  let nextContent = content;
  if (append && previous.length > 0) {
    nextContent = previous.endsWith('\n') ? `${previous}${content}` : `${previous}\n${content}`;
  }

  const written = writeFile(fs, resolved!, nextContent);
  return written
    ? { ok: true, inodeNumber: targetInode.number }
    : { ok: false, error: 'Write failed' };
}

function removeRecursive(fs: Filesystem, targetPath: string): boolean {
  const inode = statPath(fs, targetPath);
  if (!inode) {
    return false;
  }
  if (getFileType(inode.mode) === 'directory') {
    for (const entry of [...listDirectory(fs, targetPath)]) {
      removeRecursive(fs, joinPath(targetPath, entry.name));
    }
  }
  return unlink(fs, targetPath);
}

function mkdirParents(
  fs: Filesystem,
  cwd: string,
  dirArg: string,
): { ok: boolean; target?: string; createdCount: number; lastInode?: number; error?: string } {
  const raw = resolveTarget(cwd, dirArg);
  if (raw === '/') {
    return { ok: true, target: '/', createdCount: 0 };
  }

  const segments = raw.split('/').filter(Boolean);
  let resolvedPrefix = '/';
  let createdCount = 0;
  let lastInode: number | undefined;

  for (const segment of segments) {
    const candidate = joinPath(resolvedPrefix, segment);
    const existing = statPath(fs, candidate);
    if (existing) {
      const fType = getFileType(existing.mode);
      if (fType === 'symlink') {
        const followed = followPath(fs, candidate);
        const targetInode = followed ? statPath(fs, followed) : undefined;
        if (!targetInode || getFileType(targetInode.mode) !== 'directory') {
          return {
            ok: false,
            createdCount,
            error: `mkdir: cannot create directory '${dirArg}': Not a directory`,
          };
        }
        resolvedPrefix = followed!;
      } else if (fType === 'directory') {
        resolvedPrefix = candidate;
      } else {
        return {
          ok: false,
          createdCount,
          error: `mkdir: cannot create directory '${dirArg}': File exists`,
        };
      }
      continue;
    }

    const created = mkdir(fs, candidate);
    if (!created) {
      return {
        ok: false,
        createdCount,
        error: `mkdir: cannot create directory '${dirArg}': No such file or directory`,
      };
    }
    createdCount += 1;
    lastInode = created.number;
    resolvedPrefix = candidate;
  }

  return { ok: true, target: resolvedPrefix, createdCount, lastInode };
}

export function createFilesystemCommands(
  ctx: FsCommandContext,
): Record<string, TerminalCommandDefinition> {
  const { fs, blockMap, bumpFs, setLastAction } = ctx;
  let internalCwd = ctx.initialCwd ?? HOME_DIR;
  let internalPrevCwd = internalCwd;

  const getCwd = () => (ctx.getCwd ? ctx.getCwd() : internalCwd);
  const getPrevCwd = () => (ctx.getPrevCwd ? ctx.getPrevCwd() : internalPrevCwd);
  const updateCwd = (nextPath: string) => {
    internalPrevCwd = getCwd();
    internalCwd = nextPath;
    ctx.updateCwd(nextPath);
  };

  return {
    pwd: {
      description: 'Print current working directory',
      usage: 'pwd',
      handler: (_args, { print }) => {
        const current = getCwd();
        print(current);
        setLastAction({
          command: 'pwd',
          title: 'Directorio actual',
          detail: `Estás ubicado en ${current}.`,
        });
      },
    },
    ls: {
      description: 'List directory entries with inode metadata',
      usage: 'ls [-a] [-l] [-i] [path...]',
      handler: (args, { print }) => {
        const parsed = parseCommandArgs(args, 'ls', ['a', 'l', 'i']);
        if (parsed.error) {
          print(parsed.error, 'error');
          return;
        }

        const showHidden = parsed.flags.has('a');
        const showLong = parsed.flags.has('l');
        const paths = parsed.operands;
        const current = getCwd();

        const printEntry = (entryPath: string, inode: NonNullable<ReturnType<typeof statPath>>) => {
          const name = basename(entryPath);
          const symlinkTarget =
            getFileType(inode.mode) === 'symlink' ? ` -> ${readlink(fs, entryPath)}` : '';
          print(
            `${String(inode.number).padStart(4)} ${formatModeSymbolic(inode.mode)} ${String(inode.nlink).padStart(2)} ${`${inode.uid}:${inode.gid}`.padEnd(6)} ${`${inode.size} B`.padStart(6)} ${name}${symlinkTarget}`,
          );
        };

        const printDir = (dirPath: string) => {
          const entries = listWithStats(fs, dirPath)
            .filter(({ path }) => showHidden || !basename(path).startsWith('.'))
            .sort((a, b) => basename(a.path).localeCompare(basename(b.path)));
          if (entries.length === 0) {
            print('total 0', 'muted');
          } else {
            print(`total ${entries.length}`, 'muted');
            entries.forEach(({ path, inode }) => printEntry(path, inode));
          }
          return entries.length;
        };

        if (paths.length === 0) {
          const visibleCount = printDir(current);
          setLastAction({
            command: args.length ? `ls ${args.join(' ')}` : 'ls',
            title: `Listado de ${current}`,
            detail: showHidden
              ? `Mostrando ${visibleCount} entradas incluyendo archivos ocultos (con punto inicial).`
              : `Mostrando ${visibleCount} entradas. Usá "ls -a" para ver ocultos como .bashrc.`,
          });
          return;
        }

        let lastTitle = '';
        let lastDetail = '';

        paths.forEach((pathArg, idx) => {
          const resolvedArg = resolveTarget(current, pathArg);
          const vfsTarget = resolveVfsPath(fs, current, pathArg) ?? resolvedArg;
          const directInode = statPath(fs, vfsTarget);
          const targetDir = resolveDirectory(fs, current, resolvedArg);

          const isSymlinkEntry =
            directInode &&
            getFileType(directInode.mode) === 'symlink' &&
            showLong &&
            !pathArg.endsWith('/');

          if (!isSymlinkEntry && targetDir) {
            if (paths.length > 1) {
              if (idx > 0) print('', 'output');
              print(`${pathArg}:`, 'info');
            }
            const visibleCount = printDir(targetDir);
            lastTitle = `Listado de ${targetDir}`;
            lastDetail = `El directorio asocia cada nombre con su número de inodo (${visibleCount} visibles).`;
            return;
          }

          if (directInode) {
            printEntry(vfsTarget, directInode);
            lastTitle = `Entrada inspeccionada: ${basename(vfsTarget)}`;
            lastDetail = `Inodo #${directInode.number}, permisos ${formatModeOctal(directInode.mode)}, ${directInode.nlink} enlace(s).`;
            return;
          }

          print(`ls: cannot access '${pathArg}': No such file or directory`, 'error');
        });

        if (lastTitle) {
          setLastAction({
            command: `ls ${args.join(' ')}`,
            title: lastTitle,
            detail: lastDetail,
          });
        }
      },
    },
    cd: {
      description: 'Change current working directory',
      usage: 'cd [path | -]',
      handler: (args, { print }) => {
        if (args.length > 1) {
          print('cd: too many arguments', 'error');
          return;
        }

        const current = getCwd();
        const rawArg = args[0] ?? '~';
        const isDash = rawArg === '-';
        const previousDir = getPrevCwd();
        const targetArg = isDash ? previousDir : resolveTarget(current, rawArg);
        const dest = resolveDirectory(fs, current, targetArg);

        if (!dest) {
          const vfsPath = resolveVfsPath(fs, current, targetArg) ?? targetArg;
          const followed = followPath(fs, vfsPath);
          const targetInode = followed ? statPath(fs, followed) : undefined;
          if (targetInode && getFileType(targetInode.mode) !== 'directory') {
            print(`cd: ${rawArg}: Not a directory`, 'error');
          } else {
            print(`cd: ${rawArg}: No such file or directory`, 'error');
          }
          return;
        }

        const followedSymlink = !isDash && targetArg !== dest;
        updateCwd(dest);
        if (isDash) {
          print(dest);
        }
        setLastAction({
          command: args[0] ? `cd ${args[0]}` : 'cd',
          title: `Directorio cambiado a ${dest}`,
          detail: followedSymlink
            ? `Se siguió el enlace simbólico "${rawArg}" hasta el directorio real ${dest}.`
            : `Navegaste hacia ${dest}.`,
        });
      },
    },
    mkdir: {
      description: 'Create directory',
      usage: 'mkdir [-p] <dir...>',
      handler: (args, { print }) => {
        const parsed = parseCommandArgs(args, 'mkdir', ['p']);
        if (parsed.error) {
          print(parsed.error, 'error');
          return;
        }
        if (parsed.operands.length === 0) {
          print('mkdir: missing operand', 'error');
          return;
        }

        const parents = parsed.flags.has('p');
        const current = getCwd();
        let lastCreatedTarget = '';
        let lastInode: number | undefined;

        for (const dirArg of parsed.operands) {
          if (parents) {
            const res = mkdirParents(fs, current, dirArg);
            if (!res.ok) {
              print(res.error!, 'error');
              continue;
            }
            if (res.lastInode !== undefined) {
              lastCreatedTarget = res.target ?? dirArg;
              lastInode = res.lastInode;
            }
            continue;
          }

          const target = resolveVfsPath(fs, current, dirArg);
          if (!target) {
            print(`mkdir: cannot create directory '${dirArg}': No such file or directory`, 'error');
            continue;
          }
          if (statPath(fs, target)) {
            print(`mkdir: cannot create directory '${dirArg}': File exists`, 'error');
            continue;
          }
          const created = mkdir(fs, target);
          if (!created) {
            print(`mkdir: cannot create directory '${dirArg}': No such file or directory`, 'error');
            continue;
          }
          lastCreatedTarget = target;
          lastInode = created.number;
        }

        if (lastInode !== undefined) {
          bumpFs();
          setLastAction({
            command: `mkdir ${args.join(' ')}`,
            title: `Directorio creado (${lastCreatedTarget})`,
            detail: `Se asignó el inodo #${lastInode} con tipo "d" y permisos 0755.`,
          });
        }
      },
    },
    touch: {
      description: 'Create empty file or update timestamps',
      usage: 'touch <file...>',
      handler: (args, { print }) => {
        const parsed = parseCommandArgs(args, 'touch', []);
        if (parsed.error) {
          print(parsed.error, 'error');
          return;
        }
        if (parsed.operands.length === 0) {
          print('touch: missing file operand', 'error');
          return;
        }

        const current = getCwd();
        let touchedCount = 0;
        let lastDetail: ActionFeedback | null = null;

        for (const fileArg of parsed.operands) {
          const target = resolveVfsPath(fs, current, fileArg);
          if (!target) {
            print(`touch: cannot touch '${fileArg}': No such file or directory`, 'error');
            continue;
          }
          const existed = Boolean(statPath(fs, target));
          const inode = touchFile(fs, target);
          if (!inode) {
            print(`touch: cannot touch '${fileArg}': No such file or directory`, 'error');
            continue;
          }
          touchedCount += 1;
          lastDetail = {
            command: `touch ${parsed.operands.join(' ')}`,
            title: existed ? `Timestamps actualizados (${fileArg})` : `Archivo creado (${target})`,
            detail: existed
              ? `Se actualizaron atime/mtime/ctime del inodo #${inode.number}.`
              : `Inodo #${inode.number} creado con size=0 B y 0 bloques de datos asignados.`,
          };
        }

        if (touchedCount > 0 && lastDetail) {
          bumpFs();
          setLastAction(lastDetail);
        }
      },
    },
    cat: {
      description: 'Read regular file contents',
      usage: 'cat <file...>',
      handler: (args, { print }) => {
        const parsed = parseCommandArgs(args, 'cat', []);
        if (parsed.error) {
          print(parsed.error, 'error');
          return;
        }
        if (parsed.operands.length === 0) {
          print('cat: missing file operand', 'error');
          return;
        }

        const current = getCwd();
        let lastRead: string | null = null;

        for (const fileArg of parsed.operands) {
          const target = resolveVfsPath(fs, current, fileArg);
          const content = target ? readFile(fs, target) : undefined;
          if (content === undefined) {
            const followed = target ? followPath(fs, target) : undefined;
            const inode = followed ? statPath(fs, followed) : undefined;
            if (inode && getFileType(inode.mode) === 'directory') {
              print(`cat: ${fileArg}: Is a directory`, 'error');
            } else {
              print(`cat: ${fileArg}: No such file or directory`, 'error');
            }
            continue;
          }
          if (content.length > 0) {
            print(content.replace(/\n$/, ''));
          }
          lastRead = fileArg;
        }

        if (lastRead) {
          setLastAction({
            command: `cat ${parsed.operands.join(' ')}`,
            title: `Lectura de ${lastRead}`,
            detail: 'Se leyó el contenido apuntado por el inodo y se actualizó su atime.',
          });
        }
      },
    },
    write: {
      description: 'Write text into a file',
      usage: 'write <file> <text>',
      handler: (args, { print }) => {
        if (args.length < 2) {
          print('usage: write <file> <text>', 'error');
          return;
        }
        const fileArg = args[0]!;
        const text = args.slice(1).join(' ');
        const res = writeOrCreateFile(fs, getCwd(), fileArg, text, false);
        if (!res.ok) {
          print(`write: ${fileArg}: ${res.error}`, 'error');
          return;
        }
        bumpFs();
        const resolved = resolveVfsPath(fs, getCwd(), fileArg)!;
        const inode = statPath(fs, resolved);
        setLastAction({
          command: `write ${fileArg} ...`,
          title: `Escritura en ${fileArg} (inodo #${res.inodeNumber})`,
          detail: `Tamaño lógico: ${inode?.size ?? 0} B. Al superar 0 B se reserva al menos 1 bloque de 4 KB (fragmentación interna en el resto).`,
        });
      },
    },
    echo: {
      description: 'Print text or redirect into a file',
      usage: 'echo <text> [>|>> file]',
      handler: (_args, { print }, rawInput) => {
        const parsed = parseEchoInput(rawInput);
        if (parsed.error) {
          print(parsed.error, 'error');
          return;
        }
        if (!parsed.operator || !parsed.target) {
          print(parsed.text);
          return;
        }
        const current = getCwd();
        const append = parsed.operator === '>>';
        const res = writeOrCreateFile(fs, current, parsed.target, parsed.text, append);
        if (!res.ok) {
          print(`echo: ${parsed.target}: ${res.error}`, 'error');
          return;
        }
        bumpFs();
        const targetPath = resolveVfsPath(fs, current, parsed.target)!;
        const inode = statPath(fs, targetPath);
        setLastAction({
          command: rawInput,
          title: append
            ? `Contenido agregado a ${parsed.target}`
            : `Archivo escrito (${parsed.target})`,
          detail: `Inodo #${res.inodeNumber}: size=${inode?.size ?? 0} B, sectores 512B=${inode?.blocks ?? 0} (1 bloque = 4 KB).`,
        });
      },
    },
    ln: {
      description: 'Create hard link or symbolic link (-s)',
      usage: 'ln [-s] <target> <link>',
      handler: (args, { print }) => {
        const parsed = parseCommandArgs(args, 'ln', ['s']);
        if (parsed.error) {
          print(parsed.error, 'error');
          return;
        }
        const isSym = parsed.flags.has('s');
        const operands = parsed.operands;
        if (operands.length < 2) {
          print('ln: missing file operand', 'error');
          return;
        }
        if (operands.length > 2) {
          print('ln: too many arguments', 'error');
          return;
        }

        const current = getCwd();
        const source = operands[0]!;
        const linkArg = operands[1]!;
        const linkPath = resolveVfsPath(fs, current, linkArg);

        if (!linkPath) {
          print(`ln: failed to create link '${linkArg}': No such file or directory`, 'error');
          return;
        }

        if (isSym) {
          const created = symlink(fs, linkPath, source);
          if (!created) {
            print(
              `ln: failed to create symbolic link '${linkArg}': File exists or invalid parent`,
              'error',
            );
            return;
          }
          bumpFs();
          setLastAction({
            command: `ln -s ${source} ${linkArg}`,
            title: `Enlace simbólico creado (inodo #${created.number})`,
            detail: `Tiene su propio inodo tipo "l" que guarda la ruta "${source}". Si borrás el destino, el symlink queda roto.`,
          });
          return;
        }

        const sourcePath = resolveVfsPath(fs, current, source);
        const sourceInode = sourcePath ? statPath(fs, sourcePath) : undefined;
        if (!sourcePath || !sourceInode) {
          print(`ln: failed to access '${source}': No such file or directory`, 'error');
          return;
        }
        if (getFileType(sourceInode.mode) === 'directory') {
          print(`ln: '${source}': hard link not allowed for directory`, 'error');
          setLastAction({
            command: `ln ${source} ${linkArg}`,
            title: 'Enlace duro a directorio rechazado',
            detail:
              'El SO prohíbe enlaces duros a directorios para evitar ciclos en el árbol (usá "ln -s").',
          });
          return;
        }

        const linked = link(fs, linkPath, sourcePath);
        if (!linked) {
          print(`ln: failed to create hard link '${linkArg}': File exists`, 'error');
          return;
        }
        bumpFs();
        setLastAction({
          command: `ln ${source} ${linkArg}`,
          title: `Enlace duro creado (inodo #${linked.number}, nlink=${linked.nlink})`,
          detail: `Dos nombres en directorio apuntan al mismo inodo #${linked.number}. Los datos solo se borran cuando nlink llega a 0.`,
        });
      },
    },
    rm: {
      description: 'Remove file, link, or directory',
      usage: 'rm [-r] [-f] <path...>',
      handler: (args, { print }) => {
        const parsed = parseCommandArgs(args, 'rm', ['r', 'R', 'f']);
        if (parsed.error) {
          print(parsed.error, 'error');
          return;
        }
        const recursive = parsed.flags.has('r') || parsed.flags.has('R');
        const force = parsed.flags.has('f');
        if (parsed.operands.length === 0) {
          if (!force) {
            print('rm: missing operand', 'error');
          }
          return;
        }

        const current = getCwd();
        let removedCount = 0;
        let lastFeedback: ActionFeedback | null = null;

        for (const pathArg of parsed.operands) {
          const target = resolveVfsPath(fs, current, pathArg);
          if (!target) {
            if (!force) {
              print(`rm: cannot remove '${pathArg}': No such file or directory`, 'error');
            }
            continue;
          }
          if (target === '/' || target === current || current.startsWith(`${target}/`)) {
            print(`rm: cannot remove '${pathArg}': Device or resource busy`, 'error');
            continue;
          }
          const inode = statPath(fs, target);
          if (!inode) {
            if (!force) {
              print(`rm: cannot remove '${pathArg}': No such file or directory`, 'error');
            }
            continue;
          }
          if (
            !recursive &&
            getFileType(inode.mode) === 'directory' &&
            listDirectory(fs, target).length > 0
          ) {
            print(`rm: cannot remove '${pathArg}': Directory not empty`, 'error');
            continue;
          }

          const prevNlink = inode.nlink;
          const ok = recursive ? removeRecursive(fs, target) : unlink(fs, target);
          if (!ok) {
            print(`rm: cannot remove '${pathArg}': Operation not permitted`, 'error');
            continue;
          }
          removedCount += 1;
          lastFeedback = {
            command: `rm ${args.join(' ')}`,
            title: `Entrada desvinculada (${target})`,
            detail:
              prevNlink > 1
                ? `Se eliminó la entrada de directorio; el inodo #${inode.number} sigue vivo con nlink=${prevNlink - 1}.`
                : `nlink llegó a 0: se liberó el inodo #${inode.number} y sus datos.`,
          };
        }

        if (removedCount > 0 && lastFeedback) {
          bumpFs();
          setLastAction(lastFeedback);
        }
      },
    },
    chmod: {
      description: 'Change file permissions (octal or symbolic)',
      usage: 'chmod <mode> <path...>',
      handler: (args, { print }) => {
        if (args.length < 2) {
          print('chmod: missing operand', 'error');
          return;
        }
        const modeSpec = args[0]!;
        const current = getCwd();
        let updatedCount = 0;
        let lastFeedback: ActionFeedback | null = null;

        for (const pathArg of args.slice(1)) {
          const vfsTarget = resolveVfsPath(fs, current, pathArg);
          const resolvedTarget = vfsTarget ? followPath(fs, vfsTarget) : undefined;
          const existing = resolvedTarget ? statPath(fs, resolvedTarget) : undefined;

          if (!resolvedTarget || !existing) {
            print(`chmod: cannot access '${pathArg}': No such file or directory`, 'error');
            continue;
          }

          const nextMode = parseChmodMode(modeSpec, existing.mode);
          if (nextMode === null) {
            print(`chmod: invalid mode: '${modeSpec}'`, 'error');
            return;
          }

          if (!chmod(fs, resolvedTarget, nextMode)) {
            print(`chmod: cannot access '${pathArg}': No such file or directory`, 'error');
            continue;
          }

          updatedCount += 1;
          const updated = statPath(fs, resolvedTarget);
          lastFeedback = {
            command: `chmod ${modeSpec} ${pathArg}`,
            title: `Permisos actualizados en ${pathArg}`,
            detail: `mode ahora es ${updated ? formatModeSymbolic(updated.mode) : formatModeOctal(nextMode)} (${formatModeOctal(nextMode)}) y cambió ctime.`,
          };
        }

        if (updatedCount > 0 && lastFeedback) {
          bumpFs();
          setLastAction(lastFeedback);
        }
      },
    },
    chown: {
      description: 'Change file owner (uid and gid)',
      usage: 'chown <uid[:gid]> <path>',
      handler: (args, { print }) => {
        const spec = parseChownSpec(args);
        if (spec.error || !spec.pathArg) {
          print(spec.error ?? 'chown: missing operand', 'error');
          return;
        }

        const vfsTarget = resolveVfsPath(fs, getCwd(), spec.pathArg);
        const resolvedTarget = vfsTarget ? followPath(fs, vfsTarget) : undefined;
        const existing = resolvedTarget ? statPath(fs, resolvedTarget) : undefined;

        if (!resolvedTarget || !existing) {
          print(`chown: cannot access '${spec.pathArg}': No such file or directory`, 'error');
          return;
        }

        const nextUid = spec.uid ?? existing.uid;
        const nextGid = spec.gid ?? existing.gid;

        if (!chown(fs, resolvedTarget, nextUid, nextGid)) {
          print(`chown: cannot access '${spec.pathArg}': No such file or directory`, 'error');
          return;
        }

        bumpFs();
        setLastAction({
          command: `chown ${args.join(' ')}`,
          title: `Propietario actualizado (${nextUid}:${nextGid})`,
          detail: `Se modificaron UID y GID en el inodo de ${spec.pathArg} y se actualizó ctime.`,
        });
      },
    },
    df: {
      description: 'Report VFS inode and block usage',
      usage: 'df [-h] [-i]',
      handler: (args, { print }) => {
        const parsed = parseCommandArgs(args, 'df', ['h', 'i']);
        if (parsed.error) {
          print(parsed.error, 'error');
          return;
        }

        const human = parsed.flags.has('h');
        const stats = filesystemStats(fs);
        const inodePct = Math.round((stats.usedInodes / stats.inodes) * 100);
        const blkPct = Math.round((stats.usedBlocks / stats.blocks) * 100);

        if (human) {
          const totalHuman = formatBytes(stats.blocks * BLOCK_SIZE);
          const usedHuman = formatBytes(stats.usedBlocks * BLOCK_SIZE);
          const availHuman = formatBytes(stats.freeBlocks * BLOCK_SIZE);
          print(
            'Filesystem     Inodes  IUsed  IFree IUse%      Size     Used    Avail Use% Mounted on',
            'info',
          );
          print(
            `/dev/vfs0      ${String(stats.inodes).padStart(6)} ${String(stats.usedInodes).padStart(6)} ${String(stats.freeInodes).padStart(6)} ${`${inodePct}%`.padStart(5)} ${totalHuman.padStart(9)} ${usedHuman.padStart(8)} ${availHuman.padStart(8)} ${`${blkPct}%`.padStart(4)} /`,
          );
        } else {
          print(
            'Filesystem     Inodes  IUsed  IFree IUse%  4K-Blks   Used  Avail Use% Mounted on',
            'info',
          );
          print(
            `/dev/vfs0      ${String(stats.inodes).padStart(6)} ${String(stats.usedInodes).padStart(6)} ${String(stats.freeInodes).padStart(6)} ${`${inodePct}%`.padStart(5)} ${String(stats.blocks).padStart(8)} ${String(stats.usedBlocks).padStart(6)} ${String(stats.freeBlocks).padStart(6)} ${`${blkPct}%`.padStart(4)} /`,
          );
        }

        setLastAction({
          command: args.length > 0 ? `df ${args.join(' ')}` : 'df',
          title: 'Uso del sistema de archivos',
          detail: `${stats.usedInodes} de ${stats.inodes} inodos en uso y ${stats.usedBlocks} bloques de 4 KB asignados.`,
        });
      },
    },
    uname: {
      description: 'Print system information',
      usage: 'uname [-a|-s|-n|-r|-m]',
      handler: (args, { print }) => {
        const parsed = parseCommandArgs(args, 'uname', ['a', 's', 'n', 'r', 'm']);
        if (parsed.error) {
          print(parsed.error, 'error');
          return;
        }
        if (parsed.operands.length > 0) {
          print(`uname: extra operand '${parsed.operands[0]}'`, 'error');
          return;
        }
        if (parsed.flags.has('a')) {
          print('Linux so-simulator 6.8.0-generic #24-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux');
          return;
        }
        if (parsed.flags.size === 0) {
          print('Linux');
          return;
        }
        const parts: string[] = [];
        if (parsed.flags.has('s')) parts.push('Linux');
        if (parsed.flags.has('n')) parts.push('so-simulator');
        if (parsed.flags.has('r')) parts.push('6.8.0-generic');
        if (parsed.flags.has('m')) parts.push('x86_64');
        print(parts.join(' '));
      },
    },
    stat: {
      description: 'Inspect inode metadata or translate logical block L',
      usage: 'stat <path | logical_block>',
      handler: (args, { print }) => {
        const arg = args[0];
        if (!arg) {
          print('stat: missing operand', 'error');
          return;
        }

        const current = getCwd();
        const targetPath = resolveVfsPath(fs, current, arg);
        const vfsInode = targetPath ? statPath(fs, targetPath) : undefined;

        if (targetPath && vfsInode) {
          const fType = getFileType(vfsInode.mode);
          const typeLabel =
            fType === 'directory'
              ? 'directory'
              : fType === 'symlink'
                ? 'symbolic link'
                : 'regular file';
          const blocks4K = Math.ceil(vfsInode.blocks / (BLOCK_SIZE / 512));
          const linkTarget = fType === 'symlink' ? readlink(fs, targetPath) : null;
          const firstPhysStr =
            vfsInode.size === 0 || vfsInode.blocks === 0
              ? '0x00000000 (NULL)'
              : fmtHex(new BlockMap(1234 + vfsInode.number).directPhysical(0));

          print(`  File: ${targetPath}${linkTarget ? ` -> ${linkTarget}` : ''}`, 'info');
          print(
            `  Size: ${String(vfsInode.size).padEnd(10)} Blocks: ${vfsInode.blocks} (4K: ${blocks4K})   IO Block: ${BLOCK_SIZE}   ${typeLabel}`,
          );
          print(`Inode: ${String(vfsInode.number).padEnd(10)} Links: ${vfsInode.nlink}`);
          print(
            `Access: (${formatModeOctal(vfsInode.mode)}/${formatModeSymbolic(vfsInode.mode)})  Uid: (${vfsInode.uid})   Gid: (${vfsInode.gid})`,
          );
          print(`Block[0]: ${firstPhysStr}`, 'muted');

          setLastAction({
            command: `stat ${arg}`,
            title: `Inodo #${vfsInode.number} (${typeLabel})`,
            detail:
              fType === 'symlink'
                ? `Enlace simbólico con su propio inodo; apunta a "${linkTarget}".`
                : `size=${vfsInode.size} B, nlink=${vfsInode.nlink}, ${blocks4K} bloque(s) de 4 KB asignados.`,
          });
          return;
        }

        const maybeBlock = parseStrictInt(arg);
        if (maybeBlock !== null) {
          if (maybeBlock < 0 || maybeBlock >= MAX_DATA_BLOCKS) {
            print(`stat: logical block out of range (0..${fmt(MAX_DATA_BLOCKS - 1)})`, 'error');
            return;
          }
          const res = blockMap.resolve(maybeBlock);
          const hopsStr =
            res.hops.length > 0
              ? res.hops
                  .map((h) => `${h.level}(${fmtHex(h.physical)})[${fmt(h.entry)}]`)
                  .join(' -> ') + ' -> '
              : '';
          print(
            `LBA ${fmt(res.logical)} (offset ${formatBytes(res.logical * BLOCK_SIZE)}) -> phys ${fmtHex(res.dataPhysical)}`,
            'info',
          );
          print(
            `route: i_block[${res.slot}] (${res.route}) -> ${hopsStr}data ${fmtHex(res.dataPhysical)}`,
          );
          print(`formula: ${res.formula}`, 'muted');
          print('note: physical index reads depend on kernel buffer/page cache', 'muted');

          setLastAction({
            command: `stat ${arg}`,
            title: `Traducción del bloque lógico L = ${fmt(res.logical)}`,
            detail:
              res.hops.length === 0
                ? `Acceso directo mediante i_block[${res.slot}] sin bloques de índice intermedios.`
                : `Usa i_block[${res.slot}] (${res.route}) atravesando ${res.hops.length} nivel(es) de índice.`,
          });
          return;
        }

        print(`stat: cannot stat '${arg}': No such file or directory`, 'error');
      },
    },
    inodes: {
      description: 'Summary of VFS inode table & UNIX combined-scheme pointers',
      usage: 'inodes',
      handler: (_args, { print }) => {
        const stats = filesystemStats(fs);
        const directSample = Array.from({ length: 4 }, (_, i) =>
          fmtHex(blockMap.directPhysical(i)),
        ).join(', ');
        const simpleRoot = fmtHex(blockMap.node({ branch: 'simple', path: [] }).physical);
        const doubleRoot = fmtHex(blockMap.node({ branch: 'double', path: [] }).physical);
        const tripleRoot = fmtHex(blockMap.node({ branch: 'triple', path: [] }).physical);

        print(
          `VFS inode table: ${stats.usedInodes}/${stats.inodes} active | block size: ${BLOCK_SIZE} B (${formatBytes(BLOCK_SIZE)})`,
          'info',
        );
        print(
          `i_block[0..${DIRECT_COUNT - 1}]  direct          (12 ptrs · 48 KB): ${directSample} ...`,
        );
        print(
          `i_block[12]     single indirect (L=${DIRECT_COUNT}..${fmt(BRANCH_FIRST_LOGICAL.double - 1)} · 4 MB): root ${simpleRoot}`,
        );
        print(
          `i_block[13]     double indirect (L=${fmt(BRANCH_FIRST_LOGICAL.double)}..${fmt(BRANCH_FIRST_LOGICAL.triple - 1)} · 4 GB): root N1 ${doubleRoot}`,
        );
        print(
          `i_block[14]     triple indirect (L=${fmt(BRANCH_FIRST_LOGICAL.triple)}..${fmt(MAX_DATA_BLOCKS - 1)} · 4 TB): root N1 ${tripleRoot}`,
        );
        setLastAction({
          command: 'inodes',
          title: 'Esquema combinado UNIX (15 punteros)',
          detail: '12 directos (48 KB) + indirecto simple (4 MB) + doble (4 GB) + triple (4 TB).',
        });
      },
    },
  };
}

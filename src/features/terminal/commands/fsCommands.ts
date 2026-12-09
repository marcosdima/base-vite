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
  filesystemStats,
  followPath,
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
import { formatModeOctal, formatModeSymbolic, getFileType, parseOctalMode } from '@/utils/fileMode';
import { fmt, fmtHex, formatBytes } from '@/utils/format';
import { HOME_DIR, parseEchoInput, resolveTarget, stripOuterQuotes } from '../utils/shellParser';

export interface ActionFeedback {
  command: string;
  title: string;
  detail: string;
}

export interface FsCommandContext {
  fs: Filesystem;
  blockMap: BlockMap;
  getCwd: () => string;
  updateCwd: (nextPath: string) => void;
  bumpFs: () => void;
  setLastAction: (feedback: ActionFeedback) => void;
}

function writeOrCreateFile(
  fs: Filesystem,
  targetPath: string,
  content: string,
  append: boolean,
): { ok: boolean; error?: string; inodeNumber?: number } {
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

  if (!targetInode || getFileType(targetInode.mode) !== 'regular') {
    return { ok: false, error: 'Is a directory or invalid target' };
  }

  const previous = append ? (readFile(fs, resolved!) ?? '') : '';
  const nextContent = append && previous ? `${previous}\n${content}` : `${previous}${content}`;
  const written = writeFile(fs, resolved!, nextContent);
  return written
    ? { ok: true, inodeNumber: targetInode.number }
    : { ok: false, error: 'Write failed' };
}

export function createFilesystemCommands(
  ctx: FsCommandContext,
): Record<string, TerminalCommandDefinition> {
  const { fs, blockMap, getCwd, updateCwd, bumpFs, setLastAction } = ctx;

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
      usage: 'ls [-a] [-l] [-i] [path]',
      handler: (args, { print }) => {
        let showHidden = false;
        let pathArg: string | undefined;

        for (const arg of args) {
          if (arg.startsWith('-')) {
            if (arg.includes('a')) showHidden = true;
          } else if (!pathArg) {
            pathArg = arg;
          }
        }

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
          const entries = listWithStats(fs, dirPath).filter(
            ({ path }) => showHidden || !basename(path).startsWith('.'),
          );
          if (entries.length === 0) {
            print('total 0', 'muted');
          } else {
            print(`total ${entries.length}`, 'muted');
            entries.forEach(({ path, inode }) => printEntry(path, inode));
          }
          return entries.length;
        };

        if (pathArg) {
          const rawTarget = resolveTarget(current, pathArg);
          const directInode = statPath(fs, rawTarget);
          const targetDir = resolveDirectory(fs, current, pathArg);

          if (!targetDir) {
            const followed = followPath(fs, rawTarget);
            const targetInode = followed ? statPath(fs, followed) : directInode;
            if (!targetInode) {
              print(`ls: cannot access '${pathArg}': No such file or directory`, 'error');
              return;
            }
            printEntry(rawTarget, targetInode);
            setLastAction({
              command: `ls ${pathArg}`,
              title: `Entrada inspeccionada: ${basename(rawTarget)}`,
              detail: `Inodo #${targetInode.number}, permisos ${formatModeOctal(targetInode.mode)}, ${targetInode.nlink} enlace(s).`,
            });
            return;
          }

          const visibleCount = printDir(targetDir);
          setLastAction({
            command: `ls ${args.join(' ')}`,
            title: `Listado de ${targetDir}`,
            detail: `El directorio asocia cada nombre con su número de inodo (${visibleCount} visibles).`,
          });
          return;
        }

        const visibleCount = printDir(current);
        setLastAction({
          command: args.length ? `ls ${args.join(' ')}` : 'ls',
          title: `Listado de ${current}`,
          detail: showHidden
            ? `Mostrando ${visibleCount} entradas incluyendo archivos ocultos (con punto inicial).`
            : `Mostrando ${visibleCount} entradas. Usá "ls -a" para ver ocultos como .bashrc.`,
        });
      },
    },
    cd: {
      description: 'Change current working directory',
      usage: 'cd [path]',
      handler: (args, { print }) => {
        const arg = args[0] ?? HOME_DIR;
        const targetArg =
          arg === '~' ? HOME_DIR : arg.startsWith('~/') ? `${HOME_DIR}/${arg.slice(2)}` : arg;
        const current = getCwd();
        const dest = resolveDirectory(fs, current, targetArg);

        if (!dest) {
          const rawPath = resolveTarget(current, targetArg);
          const rawInode = statPath(fs, rawPath);
          if (
            rawInode &&
            getFileType(rawInode.mode) !== 'directory' &&
            getFileType(rawInode.mode) !== 'symlink'
          ) {
            print(`cd: ${arg}: Not a directory`, 'error');
          } else {
            print(`cd: ${arg}: No such file or directory`, 'error');
          }
          return;
        }

        const rawTarget = resolveTarget(current, targetArg);
        const followedSymlink = rawTarget !== dest;
        updateCwd(dest);
        setLastAction({
          command: `cd ${arg}`,
          title: `Directorio cambiado a ${dest}`,
          detail: followedSymlink
            ? `Se siguió el enlace simbólico "${arg}" hasta el directorio real ${dest}.`
            : `Navegaste hacia ${dest}.`,
        });
      },
    },
    mkdir: {
      description: 'Create directory',
      usage: 'mkdir <dir>',
      handler: (args, { print }) => {
        if (!args[0]) {
          print('mkdir: missing operand', 'error');
          return;
        }
        const target = resolveTarget(getCwd(), args[0]);
        if (statPath(fs, target)) {
          print(`mkdir: cannot create directory '${args[0]}': File exists`, 'error');
          return;
        }
        const created = mkdir(fs, target);
        if (!created) {
          print(`mkdir: cannot create directory '${args[0]}': No such file or directory`, 'error');
          return;
        }
        bumpFs();
        setLastAction({
          command: `mkdir ${args[0]}`,
          title: `Directorio creado (${target})`,
          detail: `Se asignó el inodo #${created.number} con tipo "d" y permisos 0755.`,
        });
      },
    },
    touch: {
      description: 'Create empty file or update timestamps',
      usage: 'touch <file>',
      handler: (args, { print }) => {
        if (!args[0]) {
          print('touch: missing file operand', 'error');
          return;
        }
        const target = resolveTarget(getCwd(), args[0]);
        const existed = Boolean(statPath(fs, target));
        const inode = touchFile(fs, target);
        if (!inode) {
          print(`touch: cannot touch '${args[0]}': No such file or directory`, 'error');
          return;
        }
        bumpFs();
        setLastAction({
          command: `touch ${args[0]}`,
          title: existed ? `Timestamps actualizados (${args[0]})` : `Archivo creado (${target})`,
          detail: existed
            ? `Se actualizaron atime/mtime/ctime del inodo #${inode.number}.`
            : `Inodo #${inode.number} creado con size=0 B y 0 bloques de datos asignados.`,
        });
      },
    },
    cat: {
      description: 'Read regular file contents',
      usage: 'cat <file>',
      handler: (args, { print }) => {
        if (!args[0]) {
          print('cat: missing file operand', 'error');
          return;
        }
        const target = resolveTarget(getCwd(), args[0]);
        const content = readFile(fs, target);
        if (content === undefined) {
          const followed = followPath(fs, target);
          const inode = followed ? statPath(fs, followed) : undefined;
          if (inode && getFileType(inode.mode) === 'directory') {
            print(`cat: ${args[0]}: Is a directory`, 'error');
          } else {
            print(`cat: ${args[0]}: No such file or directory`, 'error');
          }
          return;
        }
        if (content.length > 0) {
          print(content.replace(/\n$/, ''));
        }
        setLastAction({
          command: `cat ${args[0]}`,
          title: `Lectura de ${args[0]}`,
          detail: 'Se leyó el contenido apuntado por el inodo y se actualizó su atime.',
        });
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
        const text = stripOuterQuotes(args.slice(1).join(' '));
        const target = resolveTarget(getCwd(), fileArg);
        const res = writeOrCreateFile(fs, target, text, false);
        if (!res.ok) {
          print(`write: ${fileArg}: ${res.error}`, 'error');
          return;
        }
        bumpFs();
        const inode = statPath(fs, target);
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
        if (!parsed.operator || !parsed.target) {
          print(parsed.text);
          return;
        }
        const target = resolveTarget(getCwd(), parsed.target);
        const append = parsed.operator === '>>';
        const res = writeOrCreateFile(fs, target, parsed.text, append);
        if (!res.ok) {
          print(`echo: ${parsed.target}: ${res.error}`, 'error');
          return;
        }
        bumpFs();
        const inode = statPath(fs, target);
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
        const current = getCwd();
        const isSym = args[0] === '-s';
        const operands = isSym ? args.slice(1) : args;
        if (operands.length < 2) {
          print('ln: missing file operand', 'error');
          return;
        }
        const source = operands[0]!;
        const linkPath = resolveTarget(current, operands[1]!);

        if (isSym) {
          const created = symlink(fs, linkPath, source);
          if (!created) {
            print(
              `ln: failed to create symbolic link '${operands[1]}': File exists or invalid parent`,
              'error',
            );
            return;
          }
          bumpFs();
          setLastAction({
            command: `ln -s ${source} ${operands[1]}`,
            title: `Enlace simbólico creado (inodo #${created.number})`,
            detail: `Tiene su propio inodo tipo "l" que guarda la ruta "${source}". Si borrás el destino, el symlink queda roto.`,
          });
          return;
        }

        const sourcePath = resolveTarget(current, source);
        const sourceInode = statPath(fs, sourcePath);
        if (!sourceInode) {
          print(`ln: failed to access '${source}': No such file or directory`, 'error');
          return;
        }
        if (getFileType(sourceInode.mode) === 'directory') {
          print(`ln: '${source}': hard link not allowed for directory`, 'error');
          setLastAction({
            command: `ln ${source} ${operands[1]}`,
            title: 'Enlace duro a directorio rechazado',
            detail:
              'El SO prohíbe enlaces duros a directorios para evitar ciclos en el árbol (usá "ln -s").',
          });
          return;
        }

        const linked = link(fs, linkPath, sourcePath);
        if (!linked) {
          print(`ln: failed to create hard link '${operands[1]}': File exists`, 'error');
          return;
        }
        bumpFs();
        setLastAction({
          command: `ln ${source} ${operands[1]}`,
          title: `Enlace duro creado (inodo #${linked.number}, nlink=${linked.nlink})`,
          detail: `Dos nombres en directorio apuntan al mismo inodo #${linked.number}. Los datos solo se borran cuando nlink llega a 0.`,
        });
      },
    },
    rm: {
      description: 'Remove file, link, or empty directory',
      usage: 'rm <path>',
      handler: (args, { print }) => {
        if (!args[0]) {
          print('rm: missing operand', 'error');
          return;
        }
        const current = getCwd();
        const target = resolveTarget(current, args[0]);
        if (target === current || current.startsWith(`${target}/`)) {
          print(`rm: cannot remove '${args[0]}': Device or resource busy`, 'error');
          return;
        }
        const inode = statPath(fs, target);
        if (!inode) {
          print(`rm: cannot remove '${args[0]}': No such file or directory`, 'error');
          return;
        }
        if (getFileType(inode.mode) === 'directory' && listDirectory(fs, target).length > 0) {
          print(`rm: cannot remove '${args[0]}': Directory not empty`, 'error');
          return;
        }
        const prevNlink = inode.nlink;
        if (!unlink(fs, target)) {
          print(`rm: cannot remove '${args[0]}': Operation not permitted`, 'error');
          return;
        }
        bumpFs();
        setLastAction({
          command: `rm ${args[0]}`,
          title: `Entrada desvinculada (${target})`,
          detail:
            prevNlink > 1
              ? `Se eliminó la entrada de directorio; el inodo #${inode.number} sigue vivo con nlink=${prevNlink - 1}.`
              : `nlink llegó a 0: se liberó el inodo #${inode.number} y sus datos.`,
        });
      },
    },
    chmod: {
      description: 'Change file permissions (octal)',
      usage: 'chmod <octal> <path>',
      handler: (args, { print }) => {
        if (args.length < 2) {
          print('chmod: missing operand', 'error');
          return;
        }
        if (!/^[0-7]{3,4}$/.test(args[0]!)) {
          print(`chmod: invalid mode: '${args[0]}'`, 'error');
          return;
        }
        const modeOctal = parseOctalMode(args[0]!);
        const target = resolveTarget(getCwd(), args[1]!);
        if (!chmod(fs, target, modeOctal)) {
          print(`chmod: cannot access '${args[1]}': No such file or directory`, 'error');
          return;
        }
        bumpFs();
        const updated = statPath(fs, target);
        setLastAction({
          command: `chmod ${args[0]} ${args[1]}`,
          title: `Permisos actualizados en ${args[1]}`,
          detail: `mode ahora es ${updated ? formatModeSymbolic(updated.mode) : formatModeOctal(modeOctal)} (${formatModeOctal(modeOctal)}) y cambió ctime.`,
        });
      },
    },
    chown: {
      description: 'Change file owner (uid and gid)',
      usage: 'chown <uid> <gid> <path>',
      handler: (args, { print }) => {
        if (args.length < 3) {
          print('chown: missing operand', 'error');
          return;
        }
        const uid = Number.parseInt(args[0]!, 10);
        const gid = Number.parseInt(args[1]!, 10);
        const target = resolveTarget(getCwd(), args[2]!);
        if (Number.isNaN(uid) || Number.isNaN(gid) || !chown(fs, target, uid, gid)) {
          print(`chown: cannot access '${args[2]}': No such file or directory`, 'error');
          return;
        }
        bumpFs();
        setLastAction({
          command: `chown ${uid} ${gid} ${args[2]}`,
          title: `Propietario actualizado (${uid}:${gid})`,
          detail: `Se modificaron UID y GID en el inodo de ${args[2]} y se actualizó ctime.`,
        });
      },
    },
    df: {
      description: 'Report VFS inode and block usage',
      usage: 'df',
      handler: (_args, { print }) => {
        const stats = filesystemStats(fs);
        const inodePct = Math.round((stats.usedInodes / stats.inodes) * 100);
        const blkPct = Math.round((stats.usedBlocks / stats.blocks) * 100);
        print(
          'Filesystem     Inodes  IUsed  IFree IUse%  4K-Blks   Used  Avail Use% Mounted on',
          'info',
        );
        print(
          `/dev/vfs0      ${String(stats.inodes).padStart(6)} ${String(stats.usedInodes).padStart(6)} ${String(stats.freeInodes).padStart(6)} ${`${inodePct}%`.padStart(5)} ${String(stats.blocks).padStart(8)} ${String(stats.usedBlocks).padStart(6)} ${String(stats.freeBlocks).padStart(6)} ${`${blkPct}%`.padStart(4)} /`,
        );
        setLastAction({
          command: 'df',
          title: 'Uso del sistema de archivos',
          detail: `${stats.usedInodes} de ${stats.inodes} inodos en uso y ${stats.usedBlocks} bloques de 4 KB asignados.`,
        });
      },
    },
    uname: {
      description: 'Print system information',
      usage: 'uname [-a]',
      handler: (args, { print }) => {
        if (args[0] === '-a') {
          print('Linux so-simulator 6.8.0-generic #24-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux');
        } else {
          print('Linux');
        }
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

        const targetPath = resolveTarget(getCwd(), arg);
        const vfsInode = statPath(fs, targetPath);

        if (vfsInode) {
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

        if (/^\d+$/.test(arg)) {
          const logical = Number.parseInt(arg, 10);
          if (logical < 0 || logical >= MAX_DATA_BLOCKS) {
            print(`stat: logical block out of range (0..${fmt(MAX_DATA_BLOCKS - 1)})`, 'error');
            return;
          }
          const res = blockMap.resolve(logical);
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

export interface ShortcutItem {
  label: string;
  command: string;
  hint: string;
}

export const FILE_SHORTCUTS: readonly ShortcutItem[] = [
  { label: 'ls', command: 'ls', hint: 'Listar directorio con número de inodo, modo y enlaces' },
  { label: 'ls -a', command: 'ls -a', hint: 'Incluir archivos ocultos como .bashrc' },
  {
    label: 'stat notes.md',
    command: 'stat notes.md',
    hint: 'Inspeccionar metadatos e inodo del archivo',
  },
  { label: 'stat 12', command: 'stat 12', hint: 'Traducir bloque lógico L=12 (indirecto simple)' },
  { label: 'cd current', command: 'cd current', hint: 'Seguir el enlace simbólico hacia projects' },
  {
    label: 'echo "..." > demo.txt',
    command: 'echo "hola SO" > demo.txt',
    hint: 'Crear o escribir un archivo y asignar bloques de 4 KB',
  },
  {
    label: 'ln run.sh alias.sh',
    command: 'ln run.sh alias.sh',
    hint: 'Crear enlace duro compartiendo el mismo inodo',
  },
  {
    label: 'ln -s projects link',
    command: 'ln -s projects link',
    hint: 'Crear enlace simbólico apuntando a un directorio',
  },
  { label: 'inodes', command: 'inodes', hint: 'Ver resumen de tabla de inodos y punteros' },
  { label: 'df', command: 'df', hint: 'Ver uso de inodos y bloques del sistema de archivos' },
];

export const PROCESS_SHORTCUTS: readonly ShortcutItem[] = [
  { label: 'ps', command: 'ps', hint: 'Ver tabla de procesos (PID, estado, ráfaga, restante)' },
  { label: 'tick', command: 'tick', hint: 'Avanzar 1 ciclo de reloj en la CPU' },
  { label: 'spawn 4 1', command: 'spawn 4 1', hint: 'Crear proceso nuevo (ráfaga=4, prioridad=1)' },
  { label: 'admit 4', command: 'admit 4', hint: 'Admitir proceso NEW hacia la cola READY' },
  { label: 'dispatch', command: 'dispatch', hint: 'Despachar siguiente proceso según algoritmo' },
  { label: 'iowait', command: 'iowait', hint: 'Bloquear el proceso en CPU por espera de E/S' },
  { label: 'sched RR 2', command: 'sched RR 2', hint: 'Cambiar planificador a Round Robin (q=2)' },
  { label: 'kill 2', command: 'kill 2', hint: 'Terminar el proceso PID 2' },
];

export const CONSOLE_SHORTCUTS: readonly ShortcutItem[] = [
  { label: '/help', command: '/help', hint: 'Listar todos los comandos disponibles' },
  { label: 'clear', command: 'clear', hint: 'Limpiar la salida de la terminal' },
];

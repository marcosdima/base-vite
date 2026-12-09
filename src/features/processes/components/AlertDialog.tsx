import { LuTriangleAlert } from 'react-icons/lu';
import type { AlertInfo } from '../hooks/useProcessManualController';

interface AlertDialogProps {
  alertInfo: AlertInfo | null;
  onClose: () => void;
}

export function AlertDialog({ alertInfo, onClose }: AlertDialogProps) {
  if (!alertInfo) return null;

  return (
    <dialog id="so-alert-dialog" className="so-alert-dialog" open>
      <div className="so-dialog-card">
        <div className="so-dialog-head">
          <LuTriangleAlert />
          <h4 id="so-dialog-title">{alertInfo.title}</h4>
        </div>
        <p id="so-dialog-msg" className="so-dialog-msg">
          {alertInfo.message}
        </p>
        <div className="so-dialog-footer">
          <button type="button" id="btn-close-so-dialog" className="btn btn-ctrl" onClick={onClose}>
            Entendido
          </button>
        </div>
      </div>
    </dialog>
  );
}

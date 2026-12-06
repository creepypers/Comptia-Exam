import { Trash2, X } from 'lucide-react';

interface WhiteboardModalProps {
  notes: string;
  onChangeNotes: (notes: string) => void;
  onClose: () => void;
}

export function WhiteboardModal({ notes, onChangeNotes, onClose }: WhiteboardModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 sm:bg-transparent sm:pointer-events-none flex items-end sm:items-start sm:justify-end sm:p-4 sm:pt-24">
      <div className="pointer-events-auto bg-white w-full sm:w-96 rounded-t-lg sm:rounded-md border border-[#005A9C] shadow-xl flex flex-col max-h-[80dvh]">
        <div className="bg-[#005A9C] text-white px-3.5 py-2 flex items-center justify-between rounded-t-md">
          <span className="font-semibold text-sm">Pearson VUE Whiteboard</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeNotes('')}
              title="Clear notes"
              className="p-1 rounded hover:bg-[#003E6B]"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Whiteboard"
              className="p-1 rounded hover:bg-[#003E6B]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-3 flex-1">
          <textarea
            value={notes}
            onChange={(e) => onChangeNotes(e.target.value)}
            placeholder="Scratchpad for ports, subnet masks, acronyms, or flagged question notes..."
            className="w-full h-56 sm:h-64 resize-none rounded border border-[#C5D1DC] p-2.5 font-mono text-xs sm:text-sm text-[#1A1F24] focus:outline-none focus:border-[#005A9C]"
          />
        </div>
      </div>
    </div>
  );
}

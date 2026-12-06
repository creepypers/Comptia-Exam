import { useState } from 'react';
import { MessageSquare, Trash2, X } from 'lucide-react';

interface CommentModalProps {
  questionLabel: string;
  initialComment: string;
  onSave: (comment: string) => void;
  onClose: () => void;
}

export function CommentModal({
  questionLabel,
  initialComment,
  onSave,
  onClose,
}: CommentModalProps) {
  const [text, setText] = useState(initialComment);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md rounded-[2px] border border-[#005A9C] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#005A9C] text-white px-3.5 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <MessageSquare className="w-4 h-4" />
            <span>Candidate Comment — {questionLabel}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Comment"
            className="p-1 rounded-[2px] hover:bg-[#003E6B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2.5">
          <p className="text-xs text-[#52606D]">
            Add a note or feedback for this exam item. Saved comments appear in your Score Report
            review.
          </p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            placeholder="Enter your comment on this question..."
            className="w-full rounded-[2px] border border-[#94A3B8] p-2.5 text-sm text-[#1A1F24] focus:outline-none focus:border-[#005A9C]"
          />
        </div>

        <div className="bg-[#D8E5F0] border-t border-[#9CB8D0] px-4 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onSave('');
              onClose();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[2px] text-xs font-semibold border border-[#94A3B8] bg-white hover:bg-[#F8FAFC] text-[#B91C1C]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-[2px] text-xs font-semibold border border-[#94A3B8] bg-white hover:bg-[#F8FAFC] text-[#1A1F24]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(text.trim());
                onClose();
              }}
              className="px-3.5 py-1.5 rounded-[2px] text-xs font-bold bg-[#005A9C] hover:bg-[#003E6B] text-white"
            >
              Save Comment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

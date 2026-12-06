import { RotateCcw } from 'lucide-react';

interface PbqHeaderProps {
  title?: string;
  subtitle?: string;
  disabled?: boolean;
  onReset: () => void;
}

export function PbqHeader({
  title = 'Performance-Based Question',
  subtitle,
  disabled,
  onReset,
}: PbqHeaderProps) {
  return (
    <div className="mb-4 pb-3 border-b border-[#C5D1DC] flex flex-wrap items-center justify-between gap-2">
      <div>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold bg-[#003E6B] text-white uppercase tracking-wide">
          {title}
        </span>
        {subtitle && <p className="text-xs text-[#52606D] mt-1">{subtitle}</p>}
      </div>

      {!disabled && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border border-[#C5D1DC] bg-white hover:bg-[#F8FAFC] text-[#1A1F24] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset PBQ</span>
        </button>
      )}
    </div>
  );
}

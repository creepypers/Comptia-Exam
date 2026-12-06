import { useState } from 'react';
import { Delete, X } from 'lucide-react';

interface CalculatorModalProps {
  onClose: () => void;
}

export function CalculatorModal({ onClose }: CalculatorModalProps) {
  const [display, setDisplay] = useState('0');
  const [stored, setStored] = useState<number | null>(null);
  const [op, setOp] = useState<'+' | '-' | '*' | '/' | null>(null);
  const [freshEntry, setFreshEntry] = useState(true);

  function inputDigit(d: string) {
    if (freshEntry) {
      setDisplay(d === '.' ? '0.' : d);
      setFreshEntry(false);
    } else if (d === '.' && display.includes('.')) {
      return;
    } else {
      setDisplay(display === '0' && d !== '.' ? d : display + d);
    }
  }

  function applyOp(a: number, b: number, operator: '+' | '-' | '*' | '/'): number {
    switch (operator) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '*':
        return a * b;
      case '/':
        return b === 0 ? NaN : a / b;
    }
  }

  function handleOperator(nextOp: '+' | '-' | '*' | '/') {
    const current = parseFloat(display);
    if (stored !== null && op && !freshEntry) {
      const result = applyOp(stored, current, op);
      setDisplay(Number.isNaN(result) ? 'Error' : String(Number(result.toFixed(8))));
      setStored(Number.isNaN(result) ? null : result);
    } else {
      setStored(current);
    }
    setOp(nextOp);
    setFreshEntry(true);
  }

  function handleEquals() {
    if (stored === null || !op) return;
    const current = parseFloat(display);
    const result = applyOp(stored, current, op);
    setDisplay(Number.isNaN(result) ? 'Error' : String(Number(result.toFixed(8))));
    setStored(null);
    setOp(null);
    setFreshEntry(true);
  }

  function handleClear() {
    setDisplay('0');
    setStored(null);
    setOp(null);
    setFreshEntry(true);
  }

  function handleBackspace() {
    if (freshEntry || display.length <= 1) {
      setDisplay('0');
      setFreshEntry(true);
    } else {
      setDisplay(display.slice(0, -1));
    }
  }

  const keys = [
    ['7', '8', '9', '/'],
    ['4', '5', '6', '*'],
    ['1', '2', '3', '-'],
    ['0', '.', '=', '+'],
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/40 sm:bg-transparent sm:pointer-events-none flex items-end sm:items-start sm:justify-end sm:p-4 sm:pt-24">
      <div className="pointer-events-auto bg-white w-full sm:w-72 rounded-t-lg sm:rounded-md border border-[#005A9C] shadow-xl overflow-hidden">
        <div className="bg-[#005A9C] text-white px-3.5 py-2 flex items-center justify-between">
          <span className="font-semibold text-sm">Calculator</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Calculator"
            className="p-1 rounded hover:bg-[#003E6B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 space-y-2.5 bg-[#F8FAFC]">
          <div className="bg-white border border-[#C5D1DC] rounded px-3 py-2 text-right font-mono text-xl font-bold text-[#1A1F24] overflow-x-auto">
            {display}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleClear}
              className="py-2 rounded border border-[#C5D1DC] bg-[#FEE2E2] text-[#B91C1C] text-xs font-bold hover:bg-[#FECACA]"
            >
              Clear (C)
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              className="py-2 rounded border border-[#C5D1DC] bg-white text-[#1A1F24] text-xs font-bold hover:bg-[#E8EEF3] inline-flex items-center justify-center gap-1"
            >
              <Delete className="w-3.5 h-3.5" /> Back
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {keys.flat().map((k) => {
              const isOperator = k === '+' || k === '-' || k === '*' || k === '/';
              const isEq = k === '=';
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    if (isEq) handleEquals();
                    else if (isOperator) handleOperator(k);
                    else inputDigit(k);
                  }}
                  className={`py-2.5 rounded border text-sm font-bold transition-colors ${
                    isEq
                      ? 'bg-[#005A9C] text-white border-[#003E6B] hover:bg-[#003E6B]'
                      : isOperator
                        ? 'bg-[#E8EEF3] text-[#003E6B] border-[#C5D1DC] hover:bg-[#DCE6EE]'
                        : 'bg-white text-[#1A1F24] border-[#C5D1DC] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {k === '*' ? '×' : k === '/' ? '÷' : k}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

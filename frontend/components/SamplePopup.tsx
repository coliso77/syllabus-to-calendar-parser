import { useState } from "react";

interface SelectPopupCardProps {
  isOpen: boolean;
  onClose: () => void;
  options: string[];
  onSelect: (option: number) => void;
}

export default function SelectPopupCard({
  isOpen,
  onClose,
  options,
  onSelect,
}: SelectPopupCardProps) {
  const [tempSelectedId, setTempSelectedId] = useState<number | null>(null);

  if (!isOpen) {
    if (tempSelectedId !== null) setTempSelectedId(null)
    return null;
  }

  const handleConfirm = () => {
    if (tempSelectedId !== null) {
      const chosen = options[tempSelectedId];
      if (chosen) {
        onSelect(tempSelectedId);
        onClose();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-gray-800 bg-gray-900 p-6 text-gray-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <h2 className="text-lg font-semibold">Select Sample Syllabus</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-800 hover:text-gray-200"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 max-h-64 space-y-2 overflow-y-auto pr-1">
          {options.map((option, index) => {
            const isSelected = tempSelectedId === index;

            return (
              <button
                key={index}
                type="button"
                onClick={() => setTempSelectedId(index)}
                className={`flex w-full items-center justify-between rounded-lg border p-3 text-left transition ${
                  isSelected
                    ? "border-blue-500 bg-blue-500/10 text-white"
                    : "border-gray-800 bg-gray-950/50 text-gray-300 hover:border-gray-700 hover:bg-gray-800/60"
                }`}
              >
                <div className="font-medium">{option}</div>

                {/* Custom Radio Circle */}
                <div
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    isSelected ? "border-blue-500" : "border-gray-600"
                  }`}
                >
                  {isSelected && (
                    <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end gap-3 border-t border-gray-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={tempSelectedId === null}
            onClick={handleConfirm}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

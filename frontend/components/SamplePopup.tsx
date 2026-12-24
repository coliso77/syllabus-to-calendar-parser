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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-lg border border-gray-700 bg-gray-900/95 p-4 text-gray-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between border-b border-gray-700 pb-2">
          <span className="text-sm font-medium text-gray-200">
            Select Sample Syllabus
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-1.5 py-0.5 text-xs font-medium text-gray-400 transition-colors hover:bg-gray-800/70 hover:text-gray-200"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {options.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-400">
            No sample syllabi available.
          </p>
        ) : (
          <ul className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {options.map((option, index) => {
              const isSelected = tempSelectedId === index;

              return (
                <li key={index}>
                  <label
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-md p-2 transition-colors ${
                      isSelected
                        ? "bg-blue-500/15 text-white ring-1 ring-blue-500/60"
                        : "text-gray-200 hover:bg-gray-800/70"
                    }`}
                  >
                    <div className="flex flex-1 items-center gap-3">
                      <input
                        type="radio"
                        name="sample-syllabus"
                        checked={isSelected}
                        onChange={() => setTempSelectedId(index)}
                        className="h-4 w-4 border-gray-600 bg-gray-800 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-100">
                        {option}
                      </span>
                    </div>
                  </label>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-4 flex justify-end gap-2 border-t border-gray-700 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-gray-700 bg-gray-900/50 px-3 py-1.5 text-xs font-medium text-gray-300 transition-colors hover:bg-gray-800/70 hover:text-gray-100"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={tempSelectedId === null}
            onClick={handleConfirm}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import type { Deadline } from "@/lib/types";

interface Props {
  deadlines: Deadline[];
  selectedIndices: Set<number>;
  onToggle: (index: number) => void;
  onToggleAll: () => void;
}

export default function DeadlineList({
  deadlines,
  selectedIndices,
  onToggle,
  onToggleAll,
}: Props) {
  const allSelected =
    deadlines.length > 0 && selectedIndices.size === deadlines.length;

  return (
    <div className="mt-8 w-full max-w-xl rounded-lg border border-gray-700 bg-gray-900/50 p-4">
      <div className="mb-3 flex items-center justify-between border-b border-gray-700 pb-2">
        <span className="text-sm font-medium text-gray-200">
          Deadlines ({selectedIndices.size} of {deadlines.length} selected)
        </span>
        {deadlines.length > 0 && (
          <button
            type="button"
            onClick={onToggleAll}
            className="text-xs font-medium text-blue-400 hover:text-blue-300"
          >
            {allSelected ? "Deselect All" : "Select All"}
          </button>
        )}
      </div>

      {deadlines.length === 0 ? (
        <p className="py-4 text-center text-sm text-gray-400">
          No deadlines found in this syllabus.
        </p>
      ) : (
        <ul className="max-h-80 space-y-2 overflow-y-auto pr-1">
          {deadlines.map((item, index) => (
            <li key={index}>
              <label className="flex cursor-pointer items-start gap-3 rounded-md p-2 transition-colors hover:bg-gray-800/70">
                <input
                  type="checkbox"
                  checked={selectedIndices.has(index)}
                  onChange={() => onToggle(index)}
                  className="mt-1 h-4 w-4 rounded border-gray-600 bg-gray-800 text-blue-600 focus:ring-blue-500"
                />
                <div className="flex flex-1 flex-col">
                  <span className="text-sm font-medium text-gray-100">
                    {item.title}
                  </span>
                  <span className="text-xs text-gray-400">{item.due_date}</span>
                  <span className="text-xs text-gray-100">{item.description}</span>
                </div>
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
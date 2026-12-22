"use client";

import { useState } from "react";

interface Props {
  value?: string;
  onChange?: (date: string) => void;
}

export default function ClassStartSelector({
  value,
  onChange,
}: Props) {
  const [internalDate, setInternalDate] = useState("");
  const selectedDate = value ?? internalDate;

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setInternalDate(newDate);
    onChange?.(newDate);
  };

  return (
    <div className="mx-auto max-w-sm pb-3 text-center">
      <label
        htmlFor="class-start-date"
        className="block text-sm font-medium text-gray-300"
      >
        Select The First Day of Class
      </label>

      <input
        id="class-start-date"
        type="date"
        value={selectedDate}
        onChange={handleDateChange}
        className="mt-3 w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 [color-scheme:dark]"
      />
    </div>
  );
}

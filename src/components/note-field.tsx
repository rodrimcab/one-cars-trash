"use client";

import { useState } from "react";

import { FieldError, FieldLabel, TextArea } from "@/components/form";

/** Optional note, behind a link until someone needs it. */
export function NoteField({
  value,
  onValueChange,
  placeholder,
  error,
}: {
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  error?: string;
}) {
  const [opened, setOpened] = useState(value !== "");

  if (!opened && !error) {
    return (
      <button
        type="button"
        onClick={() => setOpened(true)}
        className="-my-2 h-11 self-start rounded-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-primary/40"
      >
        Agregar una nota
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor="note">Nota</FieldLabel>
      <TextArea
        id="note"
        rows={3}
        maxLength={500}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "note-error" : undefined}
      />
      <FieldError id="note-error">{error}</FieldError>
    </div>
  );
}

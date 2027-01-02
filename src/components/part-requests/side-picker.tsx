"use client";

import { SegmentedControl } from "@/components/segmented-control";

export type SideValue = "left" | "right" | "";

const SIDES: { value: SideValue; label: string }[] = [
  { value: "left", label: "Izquierdo" },
  { value: "right", label: "Derecho" },
  { value: "", label: "No aplica" },
];

export function SidePicker({
  labelledBy,
  value,
  onValueChange,
}: {
  labelledBy: string;
  value: SideValue;
  onValueChange: (value: SideValue) => void;
}) {
  return (
    <SegmentedControl
      aria-labelledby={labelledBy}
      options={SIDES}
      value={value}
      onValueChange={onValueChange}
    />
  );
}

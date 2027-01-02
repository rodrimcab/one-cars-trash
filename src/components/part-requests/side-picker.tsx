"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";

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
    <RadioGroup
      aria-labelledby={labelledBy}
      value={value}
      onValueChange={onValueChange}
      className="grid grid-cols-3 gap-1 rounded-lg bg-secondary p-1"
    >
      {SIDES.map((side) => (
        <Radio.Root
          key={side.label}
          value={side.value}
          nativeButton
          render={<button type="button" />}
          className="flex h-11 items-center justify-center rounded-[0.75rem] text-[0.9375rem] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-primary/40 data-checked:bg-card data-checked:font-semibold data-checked:text-foreground"
        >
          {side.label}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}

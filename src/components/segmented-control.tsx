"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";

import { cn } from "@/lib/utils";

/** Three options side by side, one of them chosen. */
export function SegmentedControl<Value extends string>({
  options,
  value,
  onValueChange,
  invalid = false,
  large = false,
  ...props
}: {
  id?: string;
  "aria-labelledby": string;
  "aria-describedby"?: string;
  options: { value: Value; label: string }[];
  /** An empty string when nothing has been chosen yet. */
  value: Value | "";
  onValueChange: (value: Value) => void;
  invalid?: boolean;
  large?: boolean;
}) {
  return (
    <RadioGroup
      value={value}
      onValueChange={(next) => onValueChange(next as Value)}
      className={cn(
        "grid grid-cols-3 gap-1 rounded-lg bg-secondary p-1",
        invalid && "ring-2 ring-destructive",
      )}
      {...props}
    >
      {options.map((option) => (
        <Radio.Root
          key={option.label}
          value={option.value}
          nativeButton
          render={<button type="button" />}
          className={cn(
            "flex items-center justify-center rounded-[0.75rem] text-[0.9375rem] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-primary/40 data-checked:bg-card data-checked:font-semibold data-checked:text-foreground",
            large ? "h-14" : "h-11",
          )}
        >
          {option.label}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}

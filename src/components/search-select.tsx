"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Dialog } from "@base-ui/react/dialog";
import { Check, ChevronRight, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { SearchField } from "@/components/search-field";
import { Button } from "@/components/ui/button";
import { normalize, type SearchOption, searchOptions } from "@/lib/search";
import { cn } from "@/lib/utils";

type SearchSelectProps = {
  id: string;
  label: string;
  searchPlaceholder: string;
  options: SearchOption[];
  /** Selected option value, or an empty string. */
  value: string;
  onValueChange: (value: string) => void;
  error?: string;
  /** Option values offered as shortcuts above the list. */
  shortcuts?: string[];
  /** Lets people use what they typed when it is not in the list. */
  allowCustom?: boolean;
  loading?: boolean;
  inputMode?: "text" | "numeric";
};

/**
 * A row that opens a searchable list: a bottom sheet on phones and a centered
 * dialog on larger screens. Use it for every fixed list in the app.
 */
export function SearchSelect({
  id,
  label,
  searchPlaceholder,
  options,
  value,
  onValueChange,
  error,
  shortcuts = [],
  allowCustom = false,
  loading = false,
  inputMode = "text",
}: SearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  const collection = useMemo(
    () =>
      Combobox.createItems(options, {
        getValue: (option) => option.value,
        getLabel: (option) => option.label,
      }),
    [options],
  );
  const results = useMemo(() => searchOptions(options, query), [options, query]);

  const selected = options.find((option) => option.value === value);
  const valueText = selected?.label ?? value;
  const custom = query.trim();
  const showCustom =
    allowCustom &&
    custom !== "" &&
    !options.some((option) => normalize(option.label) === normalize(custom));

  function changeOpen(next: boolean) {
    setOpen(next);
    if (next) setQuery("");
  }

  function choose(next: string) {
    onValueChange(next);
    setOpen(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger
        id={id}
        className="flex min-h-14 w-full items-center gap-2 border-t border-border px-4 text-left outline-none first:border-t-0 hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:ring-inset"
      >
        <span className="text-muted-foreground">{label}</span>
        <span
          className={cn(
            "ml-auto min-w-0 truncate",
            valueText || error ? "font-semibold" : "text-muted-foreground",
            !valueText && error && "text-destructive",
          )}
        >
          {valueText || (error ? "Falta elegir" : "Elegir")}
        </span>
        <ChevronRight
          aria-hidden
          className="size-4.5 shrink-0 text-muted-foreground"
        />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          ref={popupRef}
          // Opening the keyboard right away would hide most of the list.
          initialFocus={(type) =>
            type === "touch" ? popupRef.current : inputRef.current
          }
          className="fixed inset-x-0 top-16 bottom-0 z-50 flex flex-col overflow-hidden rounded-t-[1.5rem] bg-card outline-none transition duration-200 ease-out data-ending-style:translate-y-8 data-ending-style:opacity-0 data-starting-style:translate-y-8 data-starting-style:opacity-0 motion-reduce:transition-none sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-[min(40rem,85dvh)] sm:w-[28rem] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[1.5rem] sm:data-ending-style:-translate-y-[calc(50%-1rem)] sm:data-starting-style:-translate-y-[calc(50%-1rem)]"
        >
          <Combobox.Root
            inline
            open={open}
            onOpenChange={changeOpen}
            items={collection}
            filteredItems={results}
            value={selected ? selected.value : null}
            onValueChange={(next) => next !== null && choose(next)}
            inputValue={query}
            onInputValueChange={(next, details) => {
              // Ignore the label that is written back when an item is picked.
              if (details.reason !== "item-press") setQuery(next);
            }}
            autoHighlight
          >
            <div className="flex shrink-0 flex-col gap-3 px-5 pt-4 pb-3.5">
              <div className="flex items-center justify-between">
                <Dialog.Title className="text-2xl font-bold tracking-[-0.03em]">
                  {label}
                </Dialog.Title>
                <Dialog.Close
                  aria-label="Cerrar"
                  className="-mr-2 flex size-11 items-center justify-center rounded-full bg-muted outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-primary/40"
                >
                  <X aria-hidden className="size-5" />
                </Dialog.Close>
              </div>
              <Combobox.Input
                ref={inputRef}
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                inputMode={inputMode}
                maxLength={60}
                render={<SearchField className="h-13 text-[1.0625rem]" />}
              />
              {shortcuts.length > 0 && query === "" && (
                <div className="flex flex-wrap gap-2">
                  {shortcuts
                    .flatMap((shortcut) =>
                      options.filter((option) => option.value === shortcut),
                    )
                    .map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={option.value === value}
                        onClick={() => choose(option.value)}
                        className="h-11 rounded-full bg-muted px-4 text-[0.9375rem] font-medium outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-primary/40 aria-pressed:bg-foreground aria-pressed:text-background"
                      >
                        {option.label}
                      </button>
                    ))}
                </div>
              )}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
              <Combobox.List>
                {(option: SearchOption) => (
                  <Combobox.Item
                    key={option.value}
                    value={option.value}
                    className="flex min-h-13 cursor-pointer items-center gap-3 border-t border-border text-[1.0625rem] outline-none select-none data-highlighted:-mx-3 data-highlighted:rounded-md data-highlighted:bg-muted data-highlighted:px-3 data-selected:font-semibold"
                  >
                    <span className="min-w-0 flex-1 py-2">{option.label}</span>
                    {option.hint && (
                      <span className="text-sm font-normal text-muted-foreground">
                        {option.hint}
                      </span>
                    )}
                    <Combobox.ItemIndicator>
                      <Check aria-hidden className="size-5.5 text-primary" />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
              {showCustom && (
                <div className="flex flex-col gap-2.5 border-t border-border pt-4">
                  <p className="text-muted-foreground">
                    ¿No aparece en la lista?
                  </p>
                  <Button
                    variant="secondary"
                    onClick={() => choose(custom)}
                    className="h-auto min-h-13 w-full py-2 font-semibold whitespace-normal"
                  >
                    Usar “{custom}”
                  </Button>
                </div>
              )}
              <p role="status" className="text-muted-foreground not-empty:py-4">
                {loading
                  ? "Cargando…"
                  : results.length === 0 && !showCustom
                    ? query
                      ? `No encontramos “${query}”. Revisa cómo está escrito.`
                      : "Escribe para buscar."
                    : null}
              </p>
            </div>
          </Combobox.Root>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

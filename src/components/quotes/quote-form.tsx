"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  FieldError,
  FormActions,
  FormSection,
  TextInput,
} from "@/components/form";
import { NoteField } from "@/components/note-field";
import { PageTitle } from "@/components/page-title";
import { QuoteCard } from "@/components/quotes/quote-card";
import { SegmentedControl } from "@/components/segmented-control";
import { Button } from "@/components/ui/button";
import { clearDraft, readDraft, saveDraft, useInBrowser } from "@/lib/draft";
import { firstErrors } from "@/lib/form-errors";
import { CONDITION_LABELS, type Condition } from "@/lib/format";
import { parsePriceCents } from "@/lib/price";
import { sendQuote } from "@/lib/quote-actions";

// The price is what the seller typed, in dollars. The server turns it into cents.
export type QuoteValues = {
  priceCents: string;
  condition: Condition | "";
  note: string;
};

const CONDITIONS: { value: Condition; label: string; help: string }[] = [
  {
    value: "like_new",
    label: CONDITION_LABELS.like_new,
    help: "Casi sin uso, sin golpes ni rayones.",
  },
  {
    value: "good",
    label: CONDITION_LABELS.good,
    help: "Uso normal y funciona bien.",
  },
  {
    value: "fair",
    label: CONDITION_LABELS.fair,
    help: "Funciona, pero tiene golpes, rayones o desgaste.",
  },
];

type QuoteFormProps = {
  partRequestId: string;
  initialValues: QuoteValues;
  /** True when the seller already sent a quote and is changing it. */
  editing: boolean;
  seller: { name: string; place: string };
  /** The part request, shown above the form on phones and beside it on desktop. */
  children: React.ReactNode;
};

const draftKey = (partRequestId: string) => `quote-draft-${partRequestId}`;

export function QuoteForm(props: QuoteFormProps) {
  const inBrowser = useInBrowser();
  const draft = inBrowser
    ? readDraft(draftKey(props.partRequestId), props.initialValues)
    : null;

  return (
    <Fields
      key={inBrowser ? "browser" : "server"}
      {...props}
      initialValues={draft ?? props.initialValues}
      restored={draft !== null}
    />
  );
}

function Fields({
  partRequestId,
  initialValues,
  restored: initiallyRestored,
  editing,
  seller,
  children,
}: QuoteFormProps & { restored: boolean }) {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [restored] = useState(initiallyRestored);
  const [errors, setErrors] = useState<
    Partial<Record<keyof QuoteValues, string>>
  >({});
  const [problem, setProblem] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function update(changes: Partial<QuoteValues>) {
    setValues((current) => ({ ...current, ...changes }));
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(changes)) {
        delete next[key as keyof QuoteValues];
      }
      return next;
    });
  }

  function send() {
    const key = draftKey(partRequestId);
    setProblem(null);
    // Saved beforehand: if the session has expired, Next.js leaves this page as
    // soon as the action responds.
    saveDraft(key, values);
    startTransition(async () => {
      try {
        const result = await sendQuote({ ...values, partRequestId });

        if (result.status === "signed-out") {
          router.push(`/ingresar?volver=/vender/pedidos/${partRequestId}`);
          return;
        }

        clearDraft(key);

        if (result.status === "invalid") {
          const { priceCents, condition, note } = firstErrors(result.errors);
          setErrors({ priceCents, condition, note });

          const first = priceCents
            ? "#priceCents"
            : condition
              ? "#condition button"
              : "#note";
          document.querySelector<HTMLElement>(first)?.focus();
        } else if (result.status === "unavailable") {
          setProblem("Este pedido ya no recibe cotizaciones.");
        } else {
          router.push(
            `/vender?cotizacion=${result.status === "sent" ? "enviada" : "cambiada"}`,
          );
        }
      } catch {
        clearDraft(key);
        setProblem("No pudimos enviar tu cotización. Intenta de nuevo.");
      }
    });
  }

  const help = CONDITIONS.find(({ value }) => value === values.condition)?.help;

  return (
    <div className="grid gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
      <section className="flex flex-col gap-3 lg:col-start-2 lg:pt-2">
        <h2 className="sr-only text-[0.9375rem] font-semibold lg:not-sr-only">
          Lo que buscan
        </h2>
        {children}
      </section>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="flex flex-col gap-5.5 lg:col-start-1 lg:row-span-2 lg:row-start-1"
      >
        <div className="flex flex-col gap-3.5">
          <PageTitle>
            <label htmlFor="priceCents">¿En cuánto la vendes?</label>
          </PageTitle>
          {restored && (
            <p role="status" className="text-primary">
              Guardamos lo que escribiste. Revísalo y envíalo.
            </p>
          )}
          <div className="relative">
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4.5 -translate-y-1/2 text-[1.75rem] font-semibold text-muted-foreground"
            >
              $
            </span>
            <TextInput
              id="priceCents"
              inputMode="decimal"
              autoComplete="off"
              maxLength={12}
              placeholder="0"
              value={values.priceCents}
              onChange={(event) => update({ priceCents: event.target.value })}
              aria-invalid={Boolean(errors.priceCents)}
              aria-describedby={errors.priceCents ? "priceCents-error" : undefined}
              className="h-17 border-[1.5px] border-foreground pl-11 text-[1.75rem] font-semibold tracking-[-0.02em]"
            />
          </div>
          <FieldError id="priceCents-error">{errors.priceCents}</FieldError>
        </div>

        <FormSection title="Estado de la pieza" id="condition-label">
          <SegmentedControl
            large
            id="condition"
            aria-labelledby="condition-label"
            aria-describedby="condition-help"
            options={CONDITIONS}
            value={values.condition}
            onValueChange={(condition) => update({ condition })}
            invalid={Boolean(errors.condition)}
          />
          <p
            id="condition-help"
            className={
              errors.condition
                ? "text-sm text-destructive"
                : "text-sm text-muted-foreground empty:hidden"
            }
          >
            {errors.condition ?? help}
          </p>
        </FormSection>

        <NoteField
          value={values.note}
          onValueChange={(note) => update({ note })}
          placeholder="Incluye el foco, tiene un rayón…"
          error={errors.note}
        />

        <FormActions>
          {problem && (
            <p role="alert" className="text-center text-destructive">
              {problem}
            </p>
          )}
          <Button type="submit" size="lg" disabled={pending}>
            {pending
              ? "Enviando…"
              : editing
                ? "Guardar cambios"
                : "Enviar cotización"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            El comprador verá tu negocio, municipio y WhatsApp.
          </p>
        </FormActions>
      </form>

      <aside className="hidden lg:col-start-2 lg:block">
        <div className="sticky top-8 flex flex-col gap-3">
          <h2 className="text-[0.9375rem] font-semibold">
            Así la verá el comprador
          </h2>
          <QuoteCard
            priceCents={parsePriceCents(values.priceCents) ?? 0}
            condition={values.condition || null}
            seller={seller.name}
            place={seller.place}
            note={values.note.trim()}
          />
        </div>
      </aside>
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";

import {
  FieldError,
  FieldLabel,
  FormActions,
  FormSection,
  TextArea,
} from "@/components/form";
import { PageTitle } from "@/components/page-title";
import { SearchField } from "@/components/search-field";
import { SearchSelect } from "@/components/search-select";
import { Button } from "@/components/ui/button";
import { COMMON_MAKES } from "@/lib/common-makes";
import { clearDraft, readDraft, saveDraft, useInBrowser } from "@/lib/draft";
import { firstErrors } from "@/lib/form-errors";
import { formatCar } from "@/lib/format";
import { publishPartRequest } from "@/lib/part-request-actions";
import type { SearchOption } from "@/lib/search";

import { PartRequestCard } from "./part-request-card";
import { SidePicker } from "./side-picker";
import { DRAFT_KEY, EMPTY_VALUES, type PartRequestValues } from "./values";

const toOptions = (names: string[]): SearchOption[] =>
  names.map((name) => ({ value: name, label: name }));

type PartRequestFormProps = {
  initialPart: string;
  makes: SearchOption[];
  municipalities: SearchOption[];
  years: string[];
};

export function PartRequestForm(props: PartRequestFormProps) {
  const inBrowser = useInBrowser();
  const draft =
    inBrowser && !props.initialPart ? readDraft(DRAFT_KEY, EMPTY_VALUES) : null;

  return (
    <Fields
      key={inBrowser ? "browser" : "server"}
      {...props}
      initialValues={draft ?? { ...EMPTY_VALUES, part: props.initialPart }}
      restored={draft !== null}
    />
  );
}

function Fields({
  makes,
  municipalities,
  years,
  initialValues,
  restored: initiallyRestored,
}: PartRequestFormProps & {
  initialValues: PartRequestValues;
  restored: boolean;
}) {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [restored] = useState(initiallyRestored);
  const [errors, setErrors] = useState<
    Partial<Record<keyof PartRequestValues, string>>
  >({});
  const [noteOpen, setNoteOpen] = useState(initialValues.note !== "");
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  const models = useModels(values.makeId);
  const modelOptions = useMemo(() => toOptions(models.names), [models.names]);
  const yearOptions = useMemo(() => toOptions(years), [years]);

  function update(changes: Partial<PartRequestValues>) {
    setValues((current) => ({ ...current, ...changes }));
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(changes)) {
        delete next[key as keyof PartRequestValues];
      }
      return next;
    });
  }

  function publish() {
    setFailed(false);
    startTransition(async () => {
      try {
        const result = await publishPartRequest(values);

        if (result.status === "signed-out") {
          saveDraft(DRAFT_KEY, values);
          router.push("/ingresar?volver=/pedir");
        } else if (result.status === "published") {
          clearDraft(DRAFT_KEY);
          router.push(`/pedidos/${result.id}?publicado=1`);
        } else {
          const found = firstErrors(result.errors);
          setErrors(found);
          if (found.note) setNoteOpen(true);

          const first = (Object.keys(EMPTY_VALUES) as (keyof typeof found)[]).find(
            (key) => found[key],
          );
          if (first) document.getElementById(first)?.focus();
        }
      } catch {
        setFailed(true);
      }
    });
  }

  const makeName = makes.find((make) => make.value === values.makeId)?.label;
  const place = municipalities.find(
    (option) => option.value === values.municipalityId,
  );

  return (
    <div className="grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          publish();
        }}
        className="flex flex-col gap-5.5"
      >
        <div className="flex flex-col gap-3.5">
          <PageTitle>
            <label htmlFor="part">¿Qué pieza necesitas?</label>
          </PageTitle>
          {restored && (
            <p role="status" className="text-primary">
              Guardamos lo que escribiste. Revísalo y publícalo.
            </p>
          )}
          <SearchField
            id="part"
            maxLength={80}
            placeholder="Faro, bómper, alternador…"
            value={values.part}
            onChange={(event) => update({ part: event.target.value })}
            aria-invalid={Boolean(errors.part)}
            aria-describedby={errors.part ? "part-error" : undefined}
          />
          <FieldError id="part-error">{errors.part}</FieldError>
        </div>

        <FormSection title="Tu carro">
          <div className="overflow-hidden rounded-lg bg-card">
            <SearchSelect
              id="makeId"
              label="Marca"
              searchPlaceholder="Busca la marca"
              options={makes}
              shortcuts={COMMON_MAKES}
              value={values.makeId}
              onValueChange={(makeId) =>
                update(
                  makeId === values.makeId ? { makeId } : { makeId, model: "" },
                )
              }
              error={errors.makeId}
            />
            <SearchSelect
              id="model"
              label="Modelo"
              searchPlaceholder="Busca o escribe el modelo"
              options={modelOptions}
              loading={models.loading}
              allowCustom
              value={values.model}
              onValueChange={(model) => update({ model })}
              error={errors.model}
            />
            <SearchSelect
              id="year"
              label="Año"
              searchPlaceholder="Busca el año"
              options={yearOptions}
              inputMode="numeric"
              value={values.year}
              onValueChange={(year) => update({ year })}
              error={errors.year}
            />
          </div>
        </FormSection>

        <FormSection title="Lado" id="side-label">
          <SidePicker
            labelledBy="side-label"
            value={values.side}
            onValueChange={(side) => update({ side })}
          />
        </FormSection>

        <FormSection title="Dónde estás">
          <div className="overflow-hidden rounded-lg bg-card">
            <SearchSelect
              id="municipalityId"
              label="Municipio"
              searchPlaceholder="Busca tu municipio"
              options={municipalities}
              value={values.municipalityId}
              onValueChange={(municipalityId) => update({ municipalityId })}
              error={errors.municipalityId}
            />
          </div>
        </FormSection>

        {noteOpen ? (
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="note">Nota</FieldLabel>
            <TextArea
              id="note"
              rows={3}
              maxLength={500}
              placeholder="Motor, versión, color u otro detalle"
              value={values.note}
              onChange={(event) => update({ note: event.target.value })}
              aria-invalid={Boolean(errors.note)}
              aria-describedby={errors.note ? "note-error" : undefined}
            />
            <FieldError id="note-error">{errors.note}</FieldError>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setNoteOpen(true)}
            className="-my-2 h-11 self-start rounded-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-primary/40"
          >
            Agregar una nota
          </button>
        )}

        <FormActions>
          {failed && (
            <p role="alert" className="text-center text-destructive">
              No pudimos publicar el pedido. Intenta de nuevo.
            </p>
          )}
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Publicando…" : "Publicar pedido"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            No pedimos tu número. Tú decides a quién escribir.
          </p>
        </FormActions>
      </form>

      <aside className="hidden lg:block">
        <div className="sticky top-8 flex flex-col gap-3 pt-2">
          <h2 className="text-[0.9375rem] font-semibold">
            Así lo verán los vendedores
          </h2>
          <PartRequestCard
            part={values.part.trim() || "Tu pieza"}
            car={
              formatCar({ ...values, make: makeName }) ||
              "Marca, modelo y año de tu carro"
            }
            place={place ? `${place.label}, ${place.hint}` : "Tu municipio"}
            note={values.note.trim()}
          />
        </div>
      </aside>
    </div>
  );
}

const NO_MODELS: string[] = [];

/** Model suggestions for a make. If they fail to load, typing still works. */
function useModels(makeId: string) {
  const [loaded, setLoaded] = useState({ makeId: "", names: NO_MODELS });

  useEffect(() => {
    if (!makeId) return;

    const controller = new AbortController();

    fetch(`/api/models/${makeId}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : NO_MODELS))
      .catch(() => NO_MODELS)
      .then((names: string[]) => {
        if (!controller.signal.aborted) setLoaded({ makeId, names });
      });

    return () => controller.abort();
  }, [makeId]);

  const ready = loaded.makeId === makeId;
  return { names: ready ? loaded.names : NO_MODELS, loading: !ready };
}

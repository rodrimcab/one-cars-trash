"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  FieldError,
  FieldLabel,
  FormActions,
  FormSection,
  TextInput,
} from "@/components/form";
import { PageTitle } from "@/components/page-title";
import { QuoteCard } from "@/components/quotes/quote-card";
import { SearchSelect } from "@/components/search-select";
import { Button } from "@/components/ui/button";
import { clearDraft, readDraft, saveDraft, useInBrowser } from "@/lib/draft";
import { firstErrors } from "@/lib/form-errors";
import type { SearchOption } from "@/lib/search";
import { saveSellerProfile } from "@/lib/seller-actions";

export type SellerProfileValues = {
  businessName: string;
  whatsapp: string;
  municipalityId: string;
  makeIds: string[];
};

// In the order they appear, to focus the first one with an error.
const FIELDS = ["businessName", "whatsapp", "municipalityId", "makeIds"] as const;

const DRAFT_KEY = "seller-profile-draft";

type SellerProfileFormProps = {
  initialValues: SellerProfileValues;
  makes: SearchOption[];
  municipalities: SearchOption[];
};

export function SellerProfileForm(props: SellerProfileFormProps) {
  const inBrowser = useInBrowser();
  const draft = inBrowser ? readDraft(DRAFT_KEY, props.initialValues) : null;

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
  initialValues,
  restored: initiallyRestored,
  makes,
  municipalities,
}: SellerProfileFormProps & { restored: boolean }) {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [restored] = useState(initiallyRestored);
  const [errors, setErrors] = useState<
    Partial<Record<keyof SellerProfileValues, string>>
  >({});
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function update<Field extends keyof SellerProfileValues>(
    field: Field,
    value: SellerProfileValues[Field],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function save() {
    setFailed(false);
    // Saved beforehand: if the session has expired, Next.js leaves this page as
    // soon as the action responds.
    saveDraft(DRAFT_KEY, values);
    startTransition(async () => {
      try {
        const result = await saveSellerProfile(values);

        if (result.status === "signed-out") {
          router.push("/ingresar?volver=/vender/perfil");
          return;
        }

        clearDraft(DRAFT_KEY);

        if (result.status === "saved") {
          router.push("/vender");
        } else {
          const found = firstErrors(result.errors);
          setErrors(found);

          const first = FIELDS.find((field) => found[field]);
          if (first) document.getElementById(first)?.focus();
        }
      } catch {
        clearDraft(DRAFT_KEY);
        setFailed(true);
      }
    });
  }

  const place = municipalities.find(
    (option) => option.value === values.municipalityId,
  );

  return (
    <div className="grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        className="flex flex-col gap-5.5"
      >
        <div className="flex flex-col gap-2.5">
          <PageTitle>Tu perfil de vendedor</PageTitle>
          <p className="text-[1.0625rem] text-pretty text-muted-foreground">
            Con esto te mostramos los pedidos que puedes cotizar.
          </p>
          {restored && (
            <p role="status" className="text-primary">
              Guardamos lo que escribiste. Revísalo y guarda tu perfil.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="businessName">Nombre de tu negocio</FieldLabel>
          <TextInput
            id="businessName"
            autoComplete="organization"
            maxLength={80}
            placeholder="Como te conocen tus clientes"
            value={values.businessName}
            onChange={(event) => update("businessName", event.target.value)}
            aria-invalid={Boolean(errors.businessName)}
            aria-describedby={
              errors.businessName ? "businessName-error" : undefined
            }
          />
          <FieldError id="businessName-error">{errors.businessName}</FieldError>
        </div>

        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor="whatsapp">WhatsApp</FieldLabel>
          <div className="relative">
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[1.0625rem] text-muted-foreground"
            >
              +503
            </span>
            <TextInput
              id="whatsapp"
              type="tel"
              autoComplete="tel-national"
              maxLength={20}
              placeholder="7000-0000"
              value={values.whatsapp}
              onChange={(event) => update("whatsapp", event.target.value)}
              aria-invalid={Boolean(errors.whatsapp)}
              aria-describedby={
                errors.whatsapp ? "whatsapp-error whatsapp-hint" : "whatsapp-hint"
              }
              className="pl-16.5"
            />
          </div>
          <FieldError id="whatsapp-error">{errors.whatsapp}</FieldError>
          <p id="whatsapp-hint" className="text-sm text-muted-foreground">
            Solo lo ven los compradores a los que les cotizas.
          </p>
        </div>

        <FormSection title="Dónde estás">
          <div className="overflow-hidden rounded-lg bg-card">
            <SearchSelect
              id="municipalityId"
              label="Municipio"
              searchPlaceholder="Busca tu municipio"
              options={municipalities}
              value={values.municipalityId}
              onValueChange={(value) => update("municipalityId", value)}
              error={errors.municipalityId}
            />
          </div>
        </FormSection>

        <FormSection title="Qué marcas manejas">
          <div className="overflow-hidden rounded-lg bg-card">
            <SearchSelect
              multiple
              id="makeIds"
              label="Marcas"
              title="Marcas que manejas"
              searchPlaceholder="Busca una marca"
              allLabel="Todas las marcas"
              doneLabel={doneLabel}
              options={makes}
              value={values.makeIds}
              onValueChange={(value) => update("makeIds", value)}
              error={errors.makeIds}
            />
          </div>
        </FormSection>

        <FormActions>
          {failed && (
            <p role="alert" className="text-center text-destructive">
              No pudimos guardar tu perfil. Intenta de nuevo.
            </p>
          )}
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Guardando…" : "Guardar y ver pedidos"}
          </Button>
        </FormActions>
      </form>

      <aside className="hidden lg:block">
        <div className="sticky top-8 flex flex-col gap-3 pt-2">
          <h2 className="text-[0.9375rem] font-semibold">
            Así te verán los compradores
          </h2>
          <QuoteCard
            priceCents={4500}
            condition="good"
            seller={values.businessName.trim() || "Tu negocio"}
            place={place ? `${place.label}, ${place.hint}` : "Tu municipio"}
          />
          <p className="text-sm text-muted-foreground">
            El precio y el estado son un ejemplo.
          </p>
        </div>
      </aside>
    </div>
  );
}

function doneLabel(count: number) {
  if (count === 0) return "Listo";
  return count === 1 ? "Listo, 1 marca" : `Listo, ${count} marcas`;
}

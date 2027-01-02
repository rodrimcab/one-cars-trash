import { cn } from "@/lib/utils";

/** Pieces shared by every form, so they all look and behave the same. */

export function FormSection({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 id={id} className="text-[0.9375rem] font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function FieldLabel({
  className,
  ...props
}: React.ComponentProps<"label">) {
  return (
    <label
      className={cn("text-[0.9375rem] font-semibold", className)}
      {...props}
    />
  );
}

export function FieldError({
  id,
  children,
}: {
  id: string;
  children?: string;
}) {
  return children ? (
    <p id={id} className="-mt-1 text-sm text-destructive">
      {children}
    </p>
  ) : null;
}

const field =
  "w-full rounded-lg border border-input bg-card px-4 outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-primary/40 aria-invalid:border-destructive";

export function TextInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      type="text"
      className={cn(field, "h-14 text-[1.0625rem]", className)}
      {...props}
    />
  );
}

export function TextArea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(field, "resize-none py-3.5", className)}
      {...props}
    />
  );
}

/** Holds the submit button: stuck to the bottom on phones, in place on desktop. */
export function FormActions({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 -mx-5 flex flex-col gap-2.5 bg-background px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:px-0">
      {children}
    </div>
  );
}

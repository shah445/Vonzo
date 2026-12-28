import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const control =
  "block w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 shadow-xs placeholder:text-zinc-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none disabled:bg-zinc-50 disabled:text-zinc-500 aria-invalid:border-red-500 aria-invalid:focus:ring-red-500/20";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(control, "min-h-24 py-2 leading-relaxed", className)}
      {...props}
    />
  );
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(control, "h-10 pr-8", className)} {...props} />;
}

/**
 * An input with a fixed unit shown inside it, e.g. "£" before or "%" after.
 */
export function AffixInput({
  prefix,
  suffix,
  className,
  inputClassName,
  ...props
}: Omit<ComponentProps<"input">, "prefix"> & {
  prefix?: string;
  suffix?: string;
  inputClassName?: string;
}) {
  return (
    <span className={cn("relative block", className)}>
      {prefix ? (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-zinc-500">
          {prefix}
        </span>
      ) : null}
      <Input
        className={cn(prefix && "pl-7", suffix && "pr-8", inputClassName)}
        {...props}
      />
      {suffix ? (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-zinc-500">
          {suffix}
        </span>
      ) : null}
    </span>
  );
}

/**
 * Label, control, hint and error stacked. Wraps a single control in a
 * <label>; pass as="div" when the field holds several controls. The hint and
 * error sit outside the label so the control's name stays short.
 */
export function Field({
  label,
  hint,
  error,
  optional,
  as: Wrapper = "label",
  className,
  children,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  as?: "label" | "div";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <Wrapper className="block">
        <span className="mb-1.5 flex items-baseline gap-2 text-sm font-medium text-zinc-800">
          {label}
          {optional ? (
            <span className="text-xs font-normal text-zinc-400">Optional</span>
          ) : null}
        </span>
        {children}
      </Wrapper>
      {error ? (
        <p className="mt-1.5 text-sm text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-sm text-zinc-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function Checkbox({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      type="checkbox"
      className={cn(
        "size-4 shrink-0 rounded border-zinc-300 accent-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600",
        className,
      )}
      {...props}
    />
  );
}

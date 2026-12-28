import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Small pieces of printer's furniture used as decoration: trim marks, the
// colour control strip and the registration target.

/**
 * Trim marks just outside the four corners of the box they sit in. The parent
 * needs `relative`; the marks take the current text colour.
 */
export function CropMarks({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0", className)}
    >
      <span className="absolute -top-4 left-0 h-2.5 w-px bg-current" />
      <span className="absolute top-0 -left-4 h-px w-2.5 bg-current" />
      <span className="absolute -top-4 right-0 h-2.5 w-px bg-current" />
      <span className="absolute top-0 -right-4 h-px w-2.5 bg-current" />
      <span className="absolute -bottom-4 left-0 h-2.5 w-px bg-current" />
      <span className="absolute bottom-0 -left-4 h-px w-2.5 bg-current" />
      <span className="absolute right-0 -bottom-4 h-2.5 w-px bg-current" />
      <span className="absolute -right-4 bottom-0 h-px w-2.5 bg-current" />
    </span>
  );
}

/** Cyan, magenta, yellow, key: a full-width band of the four inks. */
export function InkBand({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("flex h-1", className)}>
      <span className="flex-1 bg-process-cyan" />
      <span className="flex-1 bg-process-magenta" />
      <span className="flex-1 bg-process-yellow" />
      <span className="flex-1 bg-ink" />
    </div>
  );
}

const STRIP = [
  "bg-process-cyan",
  "bg-process-cyan/50",
  "bg-process-magenta",
  "bg-process-magenta/50",
  "bg-process-yellow",
  "bg-process-yellow/50",
  "bg-ink",
  "bg-ink/50",
  "bg-ink/20",
];

/** The row of ink patches a press operator checks colour against. */
export function ControlStrip({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex gap-px", className)}>
      {STRIP.map((swatch) => (
        <span key={swatch} className={cn("size-2.5", swatch)} />
      ))}
    </span>
  );
}

/** The crosshair target used to line up the four plates. */
export function RegistrationMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      className={cn("size-5", className)}
    >
      <circle cx="12" cy="12" r="6" />
      <path d="M12 1v22M1 12h22" />
    </svg>
  );
}

/** Three overlapping ink dots: the shop's logo. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className={cn("size-8 shrink-0", className)}
    >
      <g style={{ mixBlendMode: "multiply" }}>
        <circle cx="12" cy="12" r="9" fill="var(--color-process-cyan)" />
      </g>
      <g style={{ mixBlendMode: "multiply" }}>
        <circle cx="20" cy="12" r="9" fill="var(--color-process-magenta)" />
      </g>
      <g style={{ mixBlendMode: "multiply" }}>
        <circle cx="16" cy="20" r="9" fill="var(--color-process-yellow)" />
      </g>
    </svg>
  );
}

/** A small mono caption above a heading. */
export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-2 font-mono text-[0.6875rem] font-medium tracking-[0.18em] text-ink-faint uppercase",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-process-magenta"
      />
      {children}
    </p>
  );
}

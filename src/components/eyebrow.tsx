import type { ReactNode } from "react";

export function Eyebrow({
  children,
  inverse = false,
}: {
  children: ReactNode;
  inverse?: boolean;
}) {
  return (
    <p
      className={`mb-4 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.11em] before:h-0.5 before:w-6 before:bg-honey before:content-[''] ${
        inverse ? "text-brand-100" : "text-brand-800"
      }`}
    >
      {children}
    </p>
  );
}

import type { ReactNode } from "react";
import { Eyebrow } from "@/components/eyebrow";

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  description?: ReactNode;
}) {
  return (
    <header className="mb-8 max-w-3xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="text-4xl font-extrabold tracking-[-0.035em] text-brand-950 sm:text-5xl">
        {title}
      </h1>
      {description ? (
        <p className="mt-4 text-base leading-7 text-muted">{description}</p>
      ) : null}
    </header>
  );
}

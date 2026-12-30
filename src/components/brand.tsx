import Link from "next/link";

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Sale’s FCE Startseite"
      className={`inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-honey ${
        inverse ? "text-white" : "text-brand-950"
      }`}
    >
      <span
        data-testid="brand-mark"
        className={`grid h-11 w-11 flex-none place-items-center rounded-2xl ${
          inverse ? "bg-white/10 text-white" : "bg-brand-900 text-white"
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none">
          <path
            d="M25.5 5.5C16 5.8 9.2 10.1 8.2 17.1c-.7 4.8 3.1 8.2 7.4 7.4 6.7-1.2 9.7-8.7 9.9-19Z"
            fill="currentColor"
          />
          <path
            d="M6 27c3.1-6.7 7.7-11.2 14-14.5"
            stroke="#E8A54B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span>
        <span className="block text-lg font-extrabold leading-tight tracking-tight">
          Sale’s FCE
        </span>
        <span
          className={`mt-1 block text-xs ${
            inverse ? "text-brand-100" : "text-muted"
          }`}
        >
          Regional für Freyung-Grafenau
        </span>
      </span>
    </Link>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-green-800">
        404
      </p>
      <h1 className="mt-2 text-4xl font-bold">Seite nicht gefunden</h1>
      <p className="mt-4 leading-7 text-stone-600">
        Die angeforderte Seite oder der Händler ist nicht verfügbar.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-11 items-center rounded-full bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
      >
        Zur Startseite
      </Link>
    </div>
  );
}

"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="print-hidden min-h-11 rounded-full bg-green-800 px-5 py-2 font-semibold text-white hover:bg-green-900">
      Liste drucken
    </button>
  );
}

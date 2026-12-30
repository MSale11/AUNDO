import Image from "next/image";
import type { ReactNode } from "react";

type IllustrationFrameProps = {
  name: string;
  decorative: boolean;
  children: ReactNode;
};

function IllustrationFrame({
  name,
  decorative,
  children,
}: IllustrationFrameProps) {
  return (
    <svg
      viewBox="0 0 400 220"
      className="h-full w-full"
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : `Illustration: ${name}`}
    >
      {children}
    </svg>
  );
}

function ProductIllustration({
  name,
  categoryName,
  decorative,
}: {
  name: string;
  categoryName: string | null;
  decorative: boolean;
}) {
  const value = `${name} ${categoryName ?? ""}`.toLowerCase();
  let variant = "default";
  if (value.includes("strudel")) variant = "strudel";
  else if (value.includes("fleisch") || value.includes("wurst")) variant = "meat";
  else if (value.includes("eier")) variant = "eggs";
  else if (value.includes("brot") || value.includes("brötchen") || value.includes("backwaren")) variant = "bread";
  else if (value.includes("käse")) variant = "cheese";
  else if (value.includes("honig")) variant = "honey";
  else if (value.includes("apfel")) variant = "apples";

  if (variant === "bread") {
    return (
      <IllustrationFrame name={name} decorative={decorative}>
        <rect width="400" height="220" fill="#E8DDC8" />
        <ellipse cx="200" cy="124" rx="125" ry="72" fill="#B97440" />
        <path d="M115 105c45-30 115-30 170 0M105 135c55-25 135-25 190 0" stroke="#E7B978" strokeWidth="13" strokeLinecap="round" />
        <path d="M155 70l-20 45M205 62l-20 48M255 70l-20 45" stroke="#F3D49C" strokeWidth="10" strokeLinecap="round" />
      </IllustrationFrame>
    );
  }

  if (variant === "eggs") {
    return (
      <IllustrationFrame name={name} decorative={decorative}>
        <rect width="400" height="220" fill="#DDE8D5" />
        <path d="M75 135h250l-25 65H100Z" fill="#A8B7A0" />
        <path d="M75 135 110 90h180l35 45" fill="#C8D3BE" />
        <ellipse cx="145" cy="105" rx="35" ry="45" fill="#FFF9E9" />
        <ellipse cx="205" cy="95" rx="35" ry="45" fill="#F5EDD8" />
        <ellipse cx="265" cy="105" rx="35" ry="45" fill="#FFF9E9" />
        <path d="M95 160h210" stroke="#7E9177" strokeWidth="8" />
      </IllustrationFrame>
    );
  }

  if (variant === "strudel") {
    return (
      <IllustrationFrame name={name} decorative={decorative}>
        <rect width="400" height="220" fill="#E9D9C4" />
        <path d="M75 155c25-85 80-110 125-70 45-40 100-15 125 70-70 35-180 35-250 0Z" fill="#C98545" />
        <path d="M105 140c60-35 130-35 190 0M120 115c50-25 110-25 160 0M145 90c35-15 75-15 110 0" stroke="#F0C17D" strokeWidth="10" strokeLinecap="round" />
        <circle cx="305" cy="65" r="22" fill="#A94D3F" />
      </IllustrationFrame>
    );
  }

  if (variant === "meat") {
    return (
      <IllustrationFrame name={name} decorative={decorative}>
        <rect width="400" height="220" fill="#DDE3DA" />
        <rect x="85" y="45" width="230" height="140" rx="18" fill="#F5F1E8" stroke="#9AA99B" strokeWidth="6" />
        <path d="M85 85h230" stroke="#A94F46" strokeWidth="28" />
        <path d="M140 125c35-35 85-35 120 0-35 35-85 35-120 0Z" fill="#B96A5E" />
        <circle cx="200" cy="125" r="22" fill="#F1D7C8" />
      </IllustrationFrame>
    );
  }

  if (variant === "cheese") {
    return (
      <IllustrationFrame name={name} decorative={decorative}>
        <rect width="400" height="220" fill="#EEE5C9" />
        <path d="m80 155 190-95 55 100-245 20Z" fill="#E7B94F" />
        <path d="m80 155 245-95-10 35-235 85Z" fill="#F5D77E" />
        <circle cx="190" cy="145" r="13" fill="#C8933D" />
        <circle cx="260" cy="120" r="10" fill="#C8933D" />
        <circle cx="150" cy="165" r="8" fill="#C8933D" />
      </IllustrationFrame>
    );
  }

  if (variant === "honey") {
    return (
      <IllustrationFrame name={name} decorative={decorative}>
        <rect width="400" height="220" fill="#EEE5C9" />
        <path d="M145 55h110v35c25 20 35 45 35 75v25H110v-25c0-30 10-55 35-75Z" fill="#D99A37" />
        <path d="M140 45h120v25H140z" fill="#1D4938" />
        <path d="M130 125h140v45H130z" fill="#F7E8BD" />
        <path d="M200 135c-20 0-30 15-20 28 8 10 32 10 40 0 10-13 0-28-20-28Z" fill="#D99A37" />
      </IllustrationFrame>
    );
  }

  if (variant === "apples") {
    return (
      <IllustrationFrame name={name} decorative={decorative}>
        <rect width="400" height="220" fill="#DCE8D2" />
        <circle cx="155" cy="125" r="65" fill="#B94F42" />
        <circle cx="245" cy="125" r="65" fill="#D66A45" />
        <path d="M155 65c0-25 15-35 35-40M245 65c0-25 15-35 35-40" stroke="#5D743F" strokeWidth="9" strokeLinecap="round" />
        <path d="M180 45c25-20 50-15 60 5-25 15-45 12-60-5ZM270 45c25-20 50-15 60 5-25 15-45 12-60-5Z" fill="#6E9654" />
      </IllustrationFrame>
    );
  }

  return (
    <IllustrationFrame name={name} decorative={decorative}>
      <rect width="400" height="220" fill="#DDE8D5" />
      <path d="M105 85h190l-15 110H120Z" fill="#B97842" />
      <path d="M105 85h190l-5 30H110Z" fill="#D99A5F" />
      <path d="M200 85C160 65 165 30 205 20c35 25 35 45-5 65Z" fill="#5E9164" />
      <path d="M200 85c40-20 35-50 0-65" stroke="#39704C" strokeWidth="8" strokeLinecap="round" />
    </IllustrationFrame>
  );
}

export function ProductVisual({
  name,
  categoryName = null,
  imageUrl,
  className = "",
  decorative = false,
}: {
  name: string;
  categoryName?: string | null;
  imageUrl: string | null;
  className?: string;
  decorative?: boolean;
}) {
  const photoUrl =
    imageUrl && imageUrl !== "/images/produkt-demo.svg" ? imageUrl : null;

  return (
    <div
      data-testid={photoUrl ? "product-photo" : "product-illustration"}
      className={`overflow-hidden bg-[#edf0e5] ${className}`}
    >
      {photoUrl ? (
        <Image
          src={photoUrl}
          alt={decorative ? "" : `Produktbild: ${name}`}
          width={800}
          height={500}
          unoptimized
          className="h-full w-full object-cover"
        />
      ) : (
        <ProductIllustration
          name={name}
          categoryName={categoryName}
          decorative={decorative}
        />
      )}
    </div>
  );
}

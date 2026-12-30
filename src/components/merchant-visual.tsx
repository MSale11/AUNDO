import Image from "next/image";

function MerchantIllustration({
  slug,
  name,
  decorative,
}: {
  slug: string;
  name: string;
  decorative: boolean;
}) {
  const accessibility = {
    role: decorative ? undefined : ("img" as const),
    "aria-hidden": decorative || undefined,
    "aria-label": decorative ? undefined : `Illustration: ${name}`,
  };

  if (slug === "metzgerei-hoefl") {
    return (
      <svg viewBox="0 0 500 360" className="h-full w-full" {...accessibility}>
        <rect width="500" height="360" fill="#D9E1D5" />
        <circle cx="80" cy="70" r="70" fill="#EDF2E8" />
        <path d="M45 150 250 45l205 105" fill="#5E6D62" />
        <path d="M75 150h350v160H75z" fill="#F1EEE4" />
        <path d="M110 190h280v65H110z" fill="#9E4E45" />
        <path d="M110 190h280" stroke="#F7F2E8" strokeWidth="12" strokeDasharray="28 16" />
        <path d="M120 310v30M380 310v30" stroke="#5E6D62" strokeWidth="16" />
      </svg>
    );
  }

  if (slug === "hofladen-perlesreut") {
    return (
      <svg viewBox="0 0 500 360" className="h-full w-full" {...accessibility}>
        <rect width="500" height="360" fill="#DCE8D2" />
        <circle cx="410" cy="70" r="52" fill="#F2C66D" />
        <path d="M0 275 140 120l95 90 90-125 175 155v120H0Z" fill="#9EB98D" />
        <path d="M0 310 160 200l110 100 95-75 135 85v50H0Z" fill="#6F9464" />
        <path d="M175 190h155v130H175z" fill="#F2E5C9" />
        <path d="m150 190 102-80 103 80" fill="#A65E42" />
        <path d="M225 320v-80h50v80" fill="#7B513B" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 500 360" className="h-full w-full" {...accessibility}>
      <rect width="500" height="360" fill="#E8D7BC" />
      <circle cx="415" cy="65" r="70" fill="#F5E9D2" />
      <path d="M45 145 250 45l205 100" fill="#9A5D3B" />
      <path d="M75 145h350v165H75z" fill="#F7E9D2" />
      <path d="M105 180h100v130H105zM295 180h100v130H295z" fill="#7EA0A0" />
      <path d="M225 310v-95h50v95" fill="#9A5D3B" />
      <path d="M40 310h420" stroke="#B98B5E" strokeWidth="16" strokeLinecap="round" />
      <path d="M140 115h220" stroke="#F7E9D2" strokeWidth="16" strokeLinecap="round" />
    </svg>
  );
}

export function MerchantVisual({
  slug,
  name,
  photoUrl,
  className = "",
  decorative = false,
}: {
  slug: string;
  name: string;
  photoUrl: string | null;
  className?: string;
  decorative?: boolean;
}) {
  const showDemoPlaceholder = photoUrl?.startsWith("/images/haendler-") ?? false;
  const visiblePhoto = photoUrl && !showDemoPlaceholder ? photoUrl : null;

  return (
    <div
      data-testid={visiblePhoto ? "merchant-photo" : "merchant-illustration"}
      className={`overflow-hidden bg-[#e7ecdf] ${className}`}
    >
      {visiblePhoto ? (
        <Image
          src={visiblePhoto}
          alt={decorative ? "" : `Bild: ${name}`}
          width={800}
          height={500}
          unoptimized
          className="h-full w-full object-cover"
        />
      ) : (
        <MerchantIllustration
          slug={slug}
          name={name}
          decorative={decorative}
        />
      )}
    </div>
  );
}

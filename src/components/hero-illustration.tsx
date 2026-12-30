export function HeroIllustration() {
  return (
    <svg
      data-testid="hero-illustration"
      viewBox="0 0 560 410"
      className="h-auto w-full rounded-[2rem] shadow-soft"
      role="img"
      aria-labelledby="hero-illustration-title"
    >
      <title id="hero-illustration-title">
        Regionale Lieferkiste mit Brot, Gemüse und Eiern
      </title>
      <rect width="560" height="410" rx="32" fill="#DDE8D5" />
      <circle cx="458" cy="72" r="42" fill="#F3C877" opacity=".85" />
      <path
        d="M0 310C125 250 220 290 325 250c105-40 155-30 235 10v150H0Z"
        fill="#B8CDA9"
      />
      <path
        d="M0 350c140-55 265-20 360-55 70-25 135-20 200 5v110H0Z"
        fill="#8FAF82"
      />
      <path d="M128 180h304l-24 170H152Z" fill="#B97842" />
      <path d="M128 180h304l-8 45H136Z" fill="#D99A5F" />
      <path
        d="M172 180l20 170M388 180l-20 170"
        stroke="#8E552F"
        strokeWidth="12"
        opacity=".55"
      />
      <path
        d="M110 180h340"
        stroke="#754325"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <path
        d="M205 178c-14-52 12-92 62-92 48 0 72 40 58 92"
        fill="#D99A55"
      />
      <path
        d="M225 112c18 8 32 8 48 0M218 137c25 9 52 9 78 0"
        stroke="#F4D49C"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M350 178c-5-70 12-112 55-126M380 178c10-55 34-82 70-91"
        stroke="#39704C"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M405 52c-35 2-52 20-52 48 30 2 49-15 52-48ZM450 87c-32-5-52 8-58 34 27 9 48-5 58-34Z"
        fill="#5E9164"
      />
      <circle cx="170" cy="155" r="34" fill="#F5F0DF" />
      <circle cx="205" cy="150" r="34" fill="#FFF9EA" />
      <circle cx="188" cy="125" r="34" fill="#F5F0DF" />
      <path d="M420 290h74v58h-74z" fill="#F7F1DF" />
      <path
        d="M420 290l37-28 37 28"
        fill="none"
        stroke="#1D4938"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <path
        d="M457 262v86"
        stroke="#1D4938"
        strokeWidth="8"
      />
    </svg>
  );
}

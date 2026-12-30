export class AdminValidationError extends Error {}

export type MerchantInput = {
  id?: string;
  slug: string;
  name: string;
  story: string | null;
  photoUrl: string | null;
  email: string | null;
  phone: string | null;
  street: string | null;
  postalCode: string | null;
  city: string | null;
  country: string;
  isFoundingPartner: boolean;
  isActive: boolean;
  partnerSince: Date;
  commissionPercent: number;
  commissionTestStart: Date | null;
};

export type ProductInput = {
  id?: string;
  merchantId: string;
  categoryId: string | null;
  slug: string;
  name: string;
  description: string | null;
  priceCents: number;
  unit: string;
  imageUrl: string | null;
  isActive: boolean;
};

function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function requiredText(
  formData: FormData,
  key: string,
  label: string,
  maximumLength: number,
): string {
  const value = field(formData, key);

  if (!value) {
    throw new AdminValidationError(`${label} ist erforderlich.`);
  }

  if (value.length > maximumLength) {
    throw new AdminValidationError(
      `${label} darf höchstens ${maximumLength} Zeichen enthalten.`,
    );
  }

  return value;
}

export function optionalText(
  formData: FormData,
  key: string,
  label: string,
  maximumLength: number,
): string | null {
  const value = field(formData, key);

  if (!value) {
    return null;
  }

  if (value.length > maximumLength) {
    throw new AdminValidationError(
      `${label} darf höchstens ${maximumLength} Zeichen enthalten.`,
    );
  }

  return value;
}

function parseSlug(formData: FormData): string {
  const slug = requiredText(formData, "slug", "Slug", 80);

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new AdminValidationError(
      "Der Slug darf nur Kleinbuchstaben, Ziffern und einzelne Bindestriche enthalten.",
    );
  }

  return slug;
}

function parseOptionalEmail(formData: FormData): string | null {
  const email = optionalText(formData, "email", "E-Mail-Adresse", 254);

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AdminValidationError("Die E-Mail-Adresse ist ungültig.");
  }

  return email?.toLowerCase() ?? null;
}

function parseOptionalPostalCode(formData: FormData): string | null {
  const postalCode = optionalText(formData, "postalCode", "Postleitzahl", 5);

  if (postalCode && !/^\d{5}$/.test(postalCode)) {
    throw new AdminValidationError("Die Postleitzahl muss aus fünf Ziffern bestehen.");
  }

  return postalCode;
}

function parseLocalPath(formData: FormData, key: string, label: string): string | null {
  const path = optionalText(formData, key, label, 500);

  if (path && (!path.startsWith("/") || path.startsWith("//") || path.includes(".."))) {
    throw new AdminValidationError(`${label} muss ein lokaler Pfad ohne „..“ sein.`);
  }

  return path;
}

export function parseDateValue(raw: string, label: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    throw new AdminValidationError(`${label} muss im Format JJJJ-MM-TT angegeben werden.`);
  }

  const date = new Date(`${raw}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== raw) {
    throw new AdminValidationError(`${label} ist kein gültiges Datum.`);
  }

  return date;
}

function parseOptionalDate(formData: FormData, key: string, label: string): Date | null {
  const raw = field(formData, key);
  return raw ? parseDateValue(raw, label) : null;
}

export function parseNumberValue(
  raw: string,
  label: string,
  minimum: number,
  maximum: number,
  integer = false,
): number {
  const value = Number(raw.replace(",", "."));

  if (
    !raw ||
    !Number.isFinite(value) ||
    value < minimum ||
    value > maximum ||
    (integer && !Number.isInteger(value))
  ) {
    const expectation = integer ? "eine ganze Zahl" : "eine Zahl";
    throw new AdminValidationError(
      `${label} muss ${expectation} zwischen ${minimum} und ${maximum} sein.`,
    );
  }

  return value;
}

function parsePercent(formData: FormData, key: string, label: string): number {
  return parseNumberValue(field(formData, key), label, 0, 100);
}

export function parseMerchantInput(formData: FormData): MerchantInput {
  const id = optionalText(formData, "id", "Händler-ID", 100);

  return {
    ...(id ? { id } : {}),
    slug: parseSlug(formData),
    name: requiredText(formData, "name", "Name", 120),
    story: optionalText(formData, "story", "Story", 5000),
    photoUrl: parseLocalPath(formData, "photoUrl", "Foto-Pfad"),
    email: parseOptionalEmail(formData),
    phone: optionalText(formData, "phone", "Telefon", 40),
    street: optionalText(formData, "street", "Straße", 160),
    postalCode: parseOptionalPostalCode(formData),
    city: optionalText(formData, "city", "Ort", 100),
    country: "DE",
    isFoundingPartner: formData.get("isFoundingPartner") === "on",
    isActive: formData.get("isActive") === "on",
    partnerSince: parseDateValue(
      field(formData, "partnerSince"),
      "Partner seit",
    ),
    commissionPercent: parsePercent(
      formData,
      "commissionPercent",
      "Provisionssatz",
    ),
    commissionTestStart: parseOptionalDate(
      formData,
      "commissionTestStart",
      "Start der 0-%-Testphase",
    ),
  };
}

export function parseProductInput(formData: FormData): ProductInput {
  const id = optionalText(formData, "id", "Produkt-ID", 100);

  return {
    ...(id ? { id } : {}),
    merchantId: requiredText(formData, "merchantId", "Händler", 100),
    categoryId: optionalText(formData, "categoryId", "Kategorie", 100),
    slug: parseSlug(formData),
    name: requiredText(formData, "name", "Produktname", 120),
    description: optionalText(formData, "description", "Beschreibung", 5000),
    priceCents: parseNumberValue(
      field(formData, "priceCents"),
      "Preis in Cent",
      0,
      10_000_000,
      true,
    ),
    unit: requiredText(formData, "unit", "Einheit", 40),
    imageUrl: parseLocalPath(formData, "imageUrl", "Bild-Pfad"),
    isActive: formData.get("isActive") === "on",
  };
}

"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/auth/session";
import { runtimeConfigKeys } from "@/config/runtime-shared";
import { prisma } from "@/lib/prisma";
import { parseSettingsInput, settingsConfigEntries } from "./settings";
import { storeProductImage } from "./upload";
import {
  AdminValidationError,
  parseMerchantInput,
  parseProductInput,
} from "./validation";

export type AdminActionState = {
  error: string | null;
};

function actionError(error: unknown, fallback: string): AdminActionState {
  if (error instanceof AdminValidationError) {
    return { error: error.message };
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return { error: "Dieser Slug ist für den gewählten Händler bereits vergeben." };
    }

    if (error.code === "P2003" || error.code === "P2025") {
      return { error: "Der gewählte Händler oder die Kategorie ist nicht verfügbar." };
    }
  }

  return { error: fallback };
}

async function refreshShop() {
  revalidatePath("/", "layout");
}

export async function saveMerchant(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  if (!(await getAdminSession())) {
    return { error: "Zugriff verweigert. Bitte melde dich als Administrator an." };
  }

  let destination = "/admin/haendler";

  try {
    const { id, ...data } = parseMerchantInput(formData);

    if (id) {
      await prisma.merchant.update({ where: { id }, data });
      destination = `/admin/haendler/${id}`;
    } else {
      await prisma.merchant.create({ data });
    }
  } catch (error) {
    return actionError(error, "Der Händler konnte nicht gespeichert werden.");
  }

  await refreshShop();
  redirect(`${destination}?saved=1`);
}

export async function setMerchantActive(id: string, isActive: boolean) {
  if (!(await getAdminSession())) {
    redirect("/admin/login?reason=access");
  }

  await prisma.merchant.update({ where: { id }, data: { isActive } });
  await refreshShop();
}

export async function saveProduct(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  if (!(await getAdminSession())) {
    return { error: "Zugriff verweigert. Bitte melde dich als Administrator an." };
  }

  let destination = "/admin/produkte";

  try {
    const { id, ...data } = parseProductInput(formData);
    const image = formData.get("image");

    if (typeof File !== "undefined" && image instanceof File && image.size > 0) {
      data.imageUrl = await storeProductImage(image);
    }

    if (id) {
      await prisma.product.update({ where: { id }, data });
      destination = `/admin/produkte/${id}`;
    } else {
      await prisma.product.create({ data });
    }
  } catch (error) {
    return actionError(error, "Das Produkt konnte nicht gespeichert werden.");
  }

  await refreshShop();
  redirect(`${destination}?saved=1`);
}

export async function setProductActive(id: string, isActive: boolean) {
  if (!(await getAdminSession())) {
    redirect("/admin/login?reason=access");
  }

  await prisma.product.update({ where: { id }, data: { isActive } });
  await refreshShop();
}

export async function saveSettings(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  if (!(await getAdminSession())) {
    return { error: "Zugriff verweigert. Bitte melde dich als Administrator an." };
  }

  try {
    const entries = settingsConfigEntries(parseSettingsInput(formData));
    await prisma.$transaction(
      entries.map((entry) =>
        prisma.config.upsert({
          where: { key: entry.key },
          update: { value: entry.value, description: entry.description },
          create: entry,
        }),
      ),
    );
  } catch (error) {
    return actionError(error, "Die Einstellungen konnten nicht gespeichert werden.");
  }

  await refreshShop();
  redirect("/admin/einstellungen?saved=1");
}

export async function resetSettings() {
  if (!(await getAdminSession())) {
    redirect("/admin/login?reason=access");
  }

  await prisma.config.deleteMany({
    where: { key: { in: [...runtimeConfigKeys] } },
  });
  await refreshShop();
  redirect("/admin/einstellungen?reset=1");
}

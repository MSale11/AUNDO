import { prisma } from "@/lib/prisma";
import { resolveRuntimeConfig, type RuntimeConfig } from "./runtime-shared";

export async function getRuntimeConfig(): Promise<RuntimeConfig> {
  const entries = await prisma.config.findMany({
    select: { key: true, value: true },
  });

  return resolveRuntimeConfig(entries);
}

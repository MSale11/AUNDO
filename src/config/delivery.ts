export type DeliveryConfig = {
  startHour: number;
  endHour: number;
  cutoffHour: number;
  cutoffMinute: number;
};

export const defaultDeliveryConfig: DeliveryConfig = {
  startHour: 12,
  endHour: 20,
  cutoffHour: 23,
  cutoffMinute: 59,
};

type Environment = Record<string, string | undefined>;

function readInteger(
  env: Environment,
  key: string,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  const raw = env[key];

  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }

  const value = Number(raw);

  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new Error(`${key} must be an integer between ${minimum} and ${maximum}.`);
  }

  return value;
}

export function loadDeliveryConfig(
  env: Environment = process.env,
): DeliveryConfig {
  const startHour = readInteger(env, "DELIVERY_START_HOUR", 12, 0, 23);
  const endHour = readInteger(env, "DELIVERY_END_HOUR", 20, 1, 23);
  const cutoff = env.DELIVERY_CUTOFF_TIME?.trim() || "23:59";
  const match = /^(\d{2}):(\d{2})$/.exec(cutoff);

  if (!match) {
    throw new Error("DELIVERY_CUTOFF_TIME must use the HH:MM format.");
  }

  const cutoffHour = Number(match[1]);
  const cutoffMinute = Number(match[2]);

  if (cutoffHour > 23 || cutoffMinute > 59) {
    throw new Error("DELIVERY_CUTOFF_TIME must be a valid time.");
  }

  if (startHour >= endHour) {
    throw new Error("DELIVERY_START_HOUR must be earlier than DELIVERY_END_HOUR.");
  }

  return { startHour, endHour, cutoffHour, cutoffMinute };
}

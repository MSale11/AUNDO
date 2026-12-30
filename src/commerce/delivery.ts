import {
  defaultDeliveryConfig,
  type DeliveryConfig,
} from "@/config/delivery";

const TIME_ZONE = "Europe/Berlin";

type CalendarDate = {
  year: number;
  month: number;
  day: number;
};

type ZonedParts = CalendarDate & {
  hour: number;
  minute: number;
  second: number;
};

type TourCandidate = {
  deliveryDate: CalendarDate;
  cutoffAt: Date;
  deliveryStart: Date;
  deliveryEnd: Date;
};

export type DeliveryWindow = {
  tourDate: string;
  weekday: "Dienstag" | "Freitag";
  dateLabel: string;
  timeLabel: string;
  cutoffLabel: string;
  cutoffAt: string;
  deliveryStart: string;
  deliveryEnd: string;
};

const zonedPartsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

const dateFormatter = new Intl.DateTimeFormat("de-DE", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const cutoffFormatter = new Intl.DateTimeFormat("de-DE", {
  timeZone: TIME_ZONE,
  weekday: "long",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function getZonedParts(date: Date): ZonedParts {
  const values: Record<string, number> = {};

  for (const part of zonedPartsFormatter.formatToParts(date)) {
    if (part.type !== "literal") {
      values[part.type] = Number(part.value);
    }
  }

  return {
    year: values.year,
    month: values.month,
    day: values.day,
    hour: values.hour,
    minute: values.minute,
    second: values.second,
  };
}

function getCalendarDate(date: Date): CalendarDate {
  const parts = getZonedParts(date);
  return { year: parts.year, month: parts.month, day: parts.day };
}

function toUtcCalendarDate(date: CalendarDate): Date {
  return new Date(Date.UTC(date.year, date.month - 1, date.day));
}

function fromUtcCalendarDate(date: Date): CalendarDate {
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
}

function addCalendarDays(date: CalendarDate, amount: number): CalendarDate {
  const result = toUtcCalendarDate(date);
  result.setUTCDate(result.getUTCDate() + amount);
  return fromUtcCalendarDate(result);
}

function getWeekday(date: CalendarDate): number {
  return toUtcCalendarDate(date).getUTCDay();
}

function getTimeZoneOffset(date: Date): number {
  const parts = getZonedParts(date);
  const zonedAsUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  const wholeSecondTimestamp = Math.floor(date.getTime() / 1000) * 1000;
  return zonedAsUtc - wholeSecondTimestamp;
}

function zonedDateTimeToUtc(
  date: CalendarDate,
  hour: number,
  minute: number,
): Date {
  const wallClockAsUtc = Date.UTC(
    date.year,
    date.month - 1,
    date.day,
    hour,
    minute,
    0,
  );
  let timestamp = wallClockAsUtc;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const offset = getTimeZoneOffset(new Date(timestamp));
    const adjusted = wallClockAsUtc - offset;

    if (adjusted === timestamp) {
      break;
    }

    timestamp = adjusted;
  }

  return new Date(timestamp);
}

function createCandidate(
  deliveryDate: CalendarDate,
  config: DeliveryConfig,
): TourCandidate | null {
  const weekday = getWeekday(deliveryDate);

  if (weekday !== 2 && weekday !== 5) {
    return null;
  }

  const cutoffDate = addCalendarDays(deliveryDate, -2);

  return {
    deliveryDate,
    cutoffAt: zonedDateTimeToUtc(
      cutoffDate,
      config.cutoffHour,
      config.cutoffMinute,
    ),
    deliveryStart: zonedDateTimeToUtc(
      deliveryDate,
      config.startHour,
      0,
    ),
    deliveryEnd: zonedDateTimeToUtc(deliveryDate, config.endHour, 0),
  };
}

function formatTourDate(date: CalendarDate): string {
  const month = String(date.month).padStart(2, "0");
  const day = String(date.day).padStart(2, "0");
  return `${date.year}-${month}-${day}`;
}

export function getNextDeliveryWindow(
  instant: Date,
  config: DeliveryConfig = defaultDeliveryConfig,
): DeliveryWindow {
  if (Number.isNaN(instant.getTime())) {
    throw new Error("A valid instant is required.");
  }

  const today = getCalendarDate(instant);
  const candidates: TourCandidate[] = [];

  for (let offset = -7; offset <= 21; offset += 1) {
    const candidate = createCandidate(addCalendarDays(today, offset), config);

    if (candidate && instant.getTime() <= candidate.cutoffAt.getTime()) {
      candidates.push(candidate);
    }
  }

  candidates.sort(
    (left, right) => left.deliveryStart.getTime() - right.deliveryStart.getTime(),
  );

  const next = candidates[0];

  if (!next) {
    throw new Error("No upcoming delivery window could be determined.");
  }

  const weekday = getWeekday(next.deliveryDate) === 2 ? "Dienstag" : "Freitag";

  return {
    tourDate: formatTourDate(next.deliveryDate),
    weekday,
    dateLabel: dateFormatter.format(next.deliveryStart),
    timeLabel: `${config.startHour}–${config.endHour} Uhr`,
    cutoffLabel: `${cutoffFormatter.format(next.cutoffAt)} Uhr`,
    cutoffAt: next.cutoffAt.toISOString(),
    deliveryStart: next.deliveryStart.toISOString(),
    deliveryEnd: next.deliveryEnd.toISOString(),
  };
}

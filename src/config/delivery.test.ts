import { describe, expect, it } from "vitest";
import { loadDeliveryConfig } from "./delivery";

describe("loadDeliveryConfig", () => {
  it("uses the approved delivery defaults", () => {
    expect(loadDeliveryConfig({})).toEqual({
      startHour: 12,
      endHour: 20,
      cutoffHour: 23,
      cutoffMinute: 59,
    });
  });

  it("reads delivery overrides", () => {
    expect(
      loadDeliveryConfig({
        DELIVERY_START_HOUR: "9",
        DELIVERY_END_HOUR: "17",
        DELIVERY_CUTOFF_TIME: "18:30",
      }),
    ).toEqual({
      startHour: 9,
      endHour: 17,
      cutoffHour: 18,
      cutoffMinute: 30,
    });
  });

  it.each(["24:00", "12:60", "invalid"])(
    "rejects an invalid cutoff time: %s",
    (value) => {
      expect(() =>
        loadDeliveryConfig({ DELIVERY_CUTOFF_TIME: value }),
      ).toThrow("DELIVERY_CUTOFF_TIME");
    },
  );

  it("rejects a delivery window without positive duration", () => {
    expect(() =>
      loadDeliveryConfig({
        DELIVERY_START_HOUR: "18",
        DELIVERY_END_HOUR: "18",
      }),
    ).toThrow("DELIVERY_START_HOUR");
  });
});

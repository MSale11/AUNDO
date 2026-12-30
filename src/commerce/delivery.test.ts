import { describe, expect, it } from "vitest";
import { getNextDeliveryWindow } from "./delivery";

describe("getNextDeliveryWindow", () => {
  it("includes the exact winter cutoff and uses UTC correctly", () => {
    const window = getNextDeliveryWindow(
      new Date("2026-01-04T22:59:00.000Z"),
    );

    expect(window).toMatchObject({
      tourDate: "2026-01-06",
      weekday: "Dienstag",
      timeLabel: "12–20 Uhr",
      deliveryStart: "2026-01-06T11:00:00.000Z",
      deliveryEnd: "2026-01-06T19:00:00.000Z",
      cutoffAt: "2026-01-04T22:59:00.000Z",
    });
    expect(window.cutoffLabel).toContain("23:59");
  });

  it("moves to Friday immediately after the Tuesday cutoff", () => {
    const window = getNextDeliveryWindow(
      new Date("2026-01-04T23:00:00.000Z"),
    );

    expect(window.tourDate).toBe("2026-01-09");
    expect(window.weekday).toBe("Freitag");
  });

  it("handles the exact summer cutoff and daylight saving time", () => {
    const window = getNextDeliveryWindow(
      new Date("2026-07-01T21:59:00.000Z"),
    );

    expect(window).toMatchObject({
      tourDate: "2026-07-03",
      weekday: "Freitag",
      deliveryStart: "2026-07-03T10:00:00.000Z",
      deliveryEnd: "2026-07-03T18:00:00.000Z",
      cutoffAt: "2026-07-01T21:59:00.000Z",
    });
  });

  it("moves to Tuesday immediately after the Friday cutoff in summer", () => {
    const window = getNextDeliveryWindow(
      new Date("2026-07-01T22:00:00.000Z"),
    );

    expect(window.tourDate).toBe("2026-07-07");
    expect(window.weekday).toBe("Dienstag");
  });

  it("finds the next Tuesday from a Saturday", () => {
    const window = getNextDeliveryWindow(
      new Date("2026-07-04T12:00:00.000Z"),
    );

    expect(window.tourDate).toBe("2026-07-07");
  });

  it("handles the spring daylight saving transition", () => {
    const window = getNextDeliveryWindow(
      new Date("2026-03-29T21:59:00.000Z"),
    );

    expect(window).toMatchObject({
      tourDate: "2026-03-31",
      cutoffAt: "2026-03-29T21:59:00.000Z",
      deliveryStart: "2026-03-31T10:00:00.000Z",
      deliveryEnd: "2026-03-31T18:00:00.000Z",
    });
  });

  it("handles the autumn daylight saving transition", () => {
    const window = getNextDeliveryWindow(
      new Date("2026-10-25T22:59:00.000Z"),
    );

    expect(window).toMatchObject({
      tourDate: "2026-10-27",
      cutoffAt: "2026-10-25T22:59:00.000Z",
      deliveryStart: "2026-10-27T11:00:00.000Z",
      deliveryEnd: "2026-10-27T19:00:00.000Z",
    });
  });

  it("rejects an invalid instant", () => {
    expect(() => getNextDeliveryWindow(new Date("invalid"))).toThrow("valid");
  });
});

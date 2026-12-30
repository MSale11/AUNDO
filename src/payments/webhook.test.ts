import { describe, expect, it } from "vitest";
import { extractPaymentId } from "./webhook";

describe("extractPaymentId", () => {
  it("reads a form webhook", () => {
    expect(
      extractPaymentId("id=tr_test_123", "application/x-www-form-urlencoded"),
    ).toBe("tr_test_123");
  });

  it("reads a JSON webhook", () => {
    expect(
      extractPaymentId('{"id":"tr_test_123"}', "application/json"),
    ).toBe("tr_test_123");
  });

  it.each(["", "id=unknown", "not-json"])(
    "rejects invalid input %s",
    (body) => {
      expect(() => extractPaymentId(body, "application/json")).toThrow();
    },
  );
});

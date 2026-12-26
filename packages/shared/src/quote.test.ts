import { describe, expect, it } from "vitest";
import { validateQuote } from "./quote";

const valid = {
  name: "Nimal Perera",
  phone: "071 333 9203",
  address: "Green Road, Trincomalee",
  email: "nimal@example.com",
  message: "5 kW rooftop system for a house",
};

describe("validateQuote", () => {
  it("accepts a complete request and tidies the phone number", () => {
    expect(validateQuote(valid)).toEqual({
      ok: true,
      data: { ...valid, phone: "0713339203" },
    });
  });

  it("accepts an international number and an empty email", () => {
    const result = validateQuote({ ...valid, phone: "+94 71-333-9203", email: "" });
    expect(result).toMatchObject({ ok: true, data: { phone: "+94713339203", email: "" } });
  });

  it("reports one error for each missing field", () => {
    const result = validateQuote({ name: " ", phone: "", address: "", email: "", message: "" });
    expect(result).toEqual({
      ok: false,
      errors: {
        name: "nameMissing",
        phone: "phoneMissing",
        address: "addressMissing",
        message: "messageMissing",
      },
    });
  });

  it.each(["12345", "call me", "+94 71 333 9203 ext 5"])("rejects the phone number %s", (phone) => {
    expect(validateQuote({ ...valid, phone })).toMatchObject({
      ok: false,
      errors: { phone: "phoneInvalid" },
    });
  });

  it("rejects a malformed email", () => {
    expect(validateQuote({ ...valid, email: "nimal@" })).toMatchObject({
      ok: false,
      errors: { email: "optionalEmailInvalid" },
    });
  });
});

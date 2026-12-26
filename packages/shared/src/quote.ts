import { z } from "zod";
import { phoneNumber, requiredText, validate, type ErrorCode } from "./validation";

/** Rules for a quote request. The backend checks the same rules again in Java. */
export const quoteRequestSchema = z.object({
  name: requiredText("nameMissing", 100),
  phone: phoneNumber,
  address: requiredText("addressMissing", 300),
  email: z
    .string()
    .trim()
    .pipe(z.union([z.literal(""), z.email("optionalEmailInvalid" satisfies ErrorCode)])),
  message: requiredText("messageMissing", 2000),
});

export type QuoteRequest = z.output<typeof quoteRequestSchema>;
export type QuoteField = keyof QuoteRequest;

export function validateQuote(input: Record<QuoteField, unknown>) {
  return validate(quoteRequestSchema, input);
}

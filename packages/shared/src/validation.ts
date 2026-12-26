import { z } from "zod";
import type { Messages } from "./messages";

/** What is wrong with a field. The text for each code is in messages/, under `errors`. */
export type ErrorCode = keyof Messages["errors"];

export const requiredText = (missing: ErrorCode, max: number) =>
  z
    .string()
    .trim()
    .min(1, missing)
    .max(max, "tooLong" satisfies ErrorCode);

/** Accepts local and international numbers, and returns them without spaces or dashes. */
export const phoneNumber = z
  .string()
  .transform((value) => value.replace(/[\s().-]/g, ""))
  .pipe(
    z
      .string()
      .min(1, "phoneMissing" satisfies ErrorCode)
      .regex(/^\+?\d{9,15}$/, "phoneInvalid" satisfies ErrorCode),
  );

export type FieldErrors<Field extends string> = Partial<Record<Field, ErrorCode>>;

export type Validation<Output, Field extends string> =
  | { ok: true; data: Output }
  | { ok: false; errors: FieldErrors<Field> };

/** Checks the input and keeps the first error for each field. */
export function validate<Output, Field extends string>(
  schema: z.ZodType<Output>,
  input: Record<Field, unknown>,
): Validation<Output, Field> {
  const result = schema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };

  const errors: FieldErrors<Field> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as Field;
    errors[field] ??= issue.message as ErrorCode;
  }
  return { ok: false, errors };
}

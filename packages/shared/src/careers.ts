import { z } from "zod";
import { phoneNumber, requiredText, validate, type ErrorCode } from "./validation";

/** Open positions. The title and requirements of each are in messages/, under `jobs`. */
export const jobIds = ["marketing-associate"] as const;

export const contactMethods = ["phone", "email"] as const;
export type ContactMethod = (typeof contactMethods)[number];

export const attachmentTypes = [".pdf", ".doc", ".docx"] as const;

/** For both files together. The forms service on AWS Lambda can't receive much more. */
export const maxAttachmentsMb = 4;
const maxAttachmentsBytes = maxAttachmentsMb * 1024 * 1024;

/** The parts of a chosen file that the rules need. A browser File fits this. */
export interface Attachment {
  name: string;
  size: number;
}

const attachment = z
  .custom<Attachment>((value) => value != null, {
    error: "resumeMissing" satisfies ErrorCode,
    abort: true,
  })
  .refine(({ name }) => attachmentTypes.some((type) => name.toLowerCase().endsWith(type)), {
    error: "fileType" satisfies ErrorCode,
    abort: true,
  })
  .refine(({ size }) => size <= maxAttachmentsBytes, "fileSize" satisfies ErrorCode);

export const jobApplicationSchema = z
  .object({
    name: requiredText("nameMissing", 100),
    phone: phoneNumber,
    email: z
      .string()
      .trim()
      .min(1, "emailMissing" satisfies ErrorCode)
      .pipe(z.email("emailInvalid" satisfies ErrorCode)),
    preferredContact: z.array(z.enum(contactMethods)),
    position: z.enum(jobIds, "positionMissing" satisfies ErrorCode),
    availability: requiredText("availabilityMissing", 200),
    resume: attachment,
    coverLetter: attachment.nullable(),
  })
  .refine(
    ({ resume, coverLetter }) =>
      !coverLetter || resume.size + coverLetter.size <= maxAttachmentsBytes,
    { error: "fileSize" satisfies ErrorCode, path: ["coverLetter"] },
  );

export type JobApplication = z.output<typeof jobApplicationSchema>;
export type JobApplicationField = keyof JobApplication;

export function validateJobApplication(input: Record<JobApplicationField, unknown>) {
  return validate(jobApplicationSchema, input);
}

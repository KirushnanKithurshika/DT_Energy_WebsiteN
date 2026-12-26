import { describe, expect, it } from "vitest";
import { maxAttachmentsMb, validateJobApplication } from "./careers";

const valid = {
  name: "Nimal Perera",
  phone: "071 333 9203",
  email: "nimal@example.com",
  preferredContact: ["email"],
  position: "marketing-associate",
  availability: "From 1 February",
  resume: { name: "Nimal.PDF", size: 200_000 },
  coverLetter: null,
};

describe("validateJobApplication", () => {
  it("accepts an application without a cover letter", () => {
    expect(validateJobApplication(valid)).toEqual({
      ok: true,
      data: { ...valid, phone: "0713339203" },
    });
  });

  it("reports one error for each missing field", () => {
    const result = validateJobApplication({
      name: "",
      phone: "",
      email: "",
      preferredContact: [],
      position: "",
      availability: "",
      resume: null,
      coverLetter: null,
    });
    expect(result).toEqual({
      ok: false,
      errors: {
        name: "nameMissing",
        phone: "phoneMissing",
        email: "emailMissing",
        position: "positionMissing",
        availability: "availabilityMissing",
        resume: "resumeMissing",
      },
    });
  });

  it("rejects the wrong kind of file", () => {
    const photo = { name: "photo.jpg", size: 1000 };
    expect(validateJobApplication({ ...valid, resume: photo, coverLetter: photo })).toEqual({
      ok: false,
      errors: { resume: "fileType", coverLetter: "fileType" },
    });
  });

  it("rejects a file over the size limit", () => {
    const large = { name: "cv.docx", size: maxAttachmentsMb * 1024 * 1024 + 1 };
    expect(validateJobApplication({ ...valid, resume: large })).toEqual({
      ok: false,
      errors: { resume: "fileSize" },
    });
  });

  it("rejects two files that are too large together", () => {
    const half = { name: "file.pdf", size: (maxAttachmentsMb / 2) * 1024 * 1024 };
    const more = { ...half, size: half.size + 1 };
    expect(validateJobApplication({ ...valid, resume: half, coverLetter: half }).ok).toBe(true);
    expect(validateJobApplication({ ...valid, resume: half, coverLetter: more })).toEqual({
      ok: false,
      errors: { coverLetter: "fileSize" },
    });
  });
});

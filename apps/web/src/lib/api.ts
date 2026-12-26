import {
  electricityRatesSchema,
  sunshineSchema,
  type FieldErrors,
  type JobApplication,
  type JobApplicationField,
  type QuoteField,
  type QuoteRequest,
  type SolarOutput,
} from "@dt-energy/shared";

/** People never see this field. Programs that send spam fill it in. */
export const trapField = "website";

const backend = process.env.NEXT_PUBLIC_API_URL;

/** Without the backend there are no forms and no weather, so the website shows other ways to reach the company. */
export const hasBackend = Boolean(backend);

function addressOf(path: string): URL {
  if (!backend) throw new Error("Set NEXT_PUBLIC_API_URL to use the backend.");
  return new URL(path, backend);
}

let wokenAt = 0;

/**
 * Call this when somebody starts to fill in a form. After a quiet time the forms service needs about five seconds to
 * start, so it can do that while they type. It stays awake for some minutes.
 */
export function wakeBackend() {
  const now = Date.now();
  if (!hasBackend || now - wokenAt < 5 * 60_000) return;
  wokenAt = now;
  // If this fails, sending the form shows the problem.
  fetch(addressOf("/actuator/health/liveness"), { mode: "no-cors" }).catch(() => {});
}

/** Sends a form to the backend. Returns the fields that the backend refused, if there are any. */
async function post<Field extends string>(
  path: string,
  body: FormData,
): Promise<FieldErrors<Field> | null> {
  const response = await fetch(addressOf(path), {
    method: "POST",
    body,
    signal: AbortSignal.timeout(60_000),
  });
  if (response.ok) return null;

  const answer = await response.json().catch(() => null);
  if (answer?.errors && Object.keys(answer.errors).length > 0) return answer.errors;
  throw new Error(`${path} failed: ${response.status}`);
}

export function sendQuote(quote: QuoteRequest, trap: string) {
  const body = new FormData();
  for (const [name, value] of Object.entries(quote)) body.append(name, value);
  body.append(trapField, trap);
  return post<QuoteField>("/api/dt-energy/quote-requests", body);
}

export function sendJobApplication(
  application: Omit<JobApplication, "position" | "resume" | "coverLetter">,
  /** The English title, because the company's staff read it. */
  position: string,
  files: { resume: File; coverLetter: File | null },
  trap: string,
) {
  const body = new FormData();
  for (const name of ["name", "phone", "email", "availability"] as const) {
    body.append(name, application[name]);
  }
  body.append("position", position);
  for (const method of application.preferredContact) body.append("preferredContact", method);
  body.append("resume", files.resume);
  if (files.coverLetter) body.append("coverLetter", files.coverLetter);
  body.append(trapField, trap);
  return post<JobApplicationField>("/api/dt-energy/job-applications", body);
}

async function get<Answer>(path: string, schema: { parse(answer: unknown): Answer }) {
  const response = await fetch(addressOf(path), { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`${path} failed: ${response.status}`);
  return schema.parse(await response.json());
}

/** What customers pay for electricity now. An admin publishes new rates on the admin page. */
export function fetchElectricityRates() {
  return get("/api/dt-energy/electricity-rates", electricityRatesSchema);
}

/** How strong the sun was in a district. Days that are not known yet are missing. */
export function fetchSunshine({ district, from, to }: SolarOutput) {
  const question = new URLSearchParams({ district, from, to });
  return get(`/api/dt-energy/sunshine?${question}`, sunshineSchema);
}

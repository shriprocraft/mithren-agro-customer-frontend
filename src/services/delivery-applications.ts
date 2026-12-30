import { apiBaseUrl, apiEndpoints } from "@/config/api";
import { ApiError, createApiClient, type ApiClient } from "@/lib/api-client";

// Delivery Partner applications from the Delivery Opportunities page. The backend emails them to the Mithren Agro team;
// the browser never sees where they go, and nothing is stored here.

export interface DeliveryApplication {
  name: string;
  phone: string;
  address: string;
  pincode: string;
  email: string;
  /** Honeypot: always empty for people. */
  website?: string;
}

export type DeliveryApplicationField = Exclude<keyof DeliveryApplication, "website">;
export type FieldErrors = Partial<Record<DeliveryApplicationField, string>>;

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** A 10-digit Indian mobile number, accepting +91, 91 or 0 in front and spaces or dashes. */
export function normalisePhone(value: string): string | null {
  const digits = value.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** The same checks the backend makes, so most mistakes are caught before sending. */
export function validateDeliveryApplication(form: DeliveryApplication): FieldErrors {
  const errors: FieldErrors = {};
  const name = form.name.trim();
  if (!name) errors.name = "Enter your name";
  else if (name.length < 2) errors.name = "Enter your full name";
  if (!form.phone.trim()) errors.phone = "Enter your mobile number";
  else if (!normalisePhone(form.phone)) errors.phone = "Enter a valid 10-digit mobile number";
  // Address is optional; when given, it must be a usable address.
  const address = form.address.trim();
  if (address && address.length < 5) errors.address = "Enter your full address";
  if (!form.pincode.trim()) errors.pincode = "Enter your pincode";
  else if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) errors.pincode = "Enter a valid 6-digit pincode";
  if (!form.email.trim()) errors.email = "Enter your email address";
  else if (!EMAIL.test(form.email.trim())) errors.email = "Enter a valid email address";
  return errors;
}

export type SubmitResult<Fields = FieldErrors> = { ok: true } | { ok: false; message: string; fields?: Fields };

const UNAVAILABLE = "We couldn’t send your application right now. Please try again in a moment.";

/** Posts an application (this form or the Agent form) and turns every failure into a message for the applicant. */
export async function sendApplication<Fields>(client: ApiClient, path: string, body: object): Promise<SubmitResult<Fields>> {
  try {
    await client.request(path, { method: "POST", body });
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.code === "validation_error") {
        return { ok: false, message: "Please check the highlighted details.", fields: (error.details?.fields ?? {}) as Fields };
      }
      if (error.code === "rate_limited") return { ok: false, message: error.message };
    }
    return { ok: false, message: UNAVAILABLE };
  }
}

export function createDeliveryApplicationService(client: ApiClient) {
  return {
    submit: (form: DeliveryApplication): Promise<SubmitResult> =>
      sendApplication(client, apiEndpoints.deliveryApplications, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        pincode: form.pincode.trim(),
        email: form.email.trim(),
        website: form.website ?? "",
      }),
  };
}

export type DeliveryApplicationService = ReturnType<typeof createDeliveryApplicationService>;

export const deliveryApplicationService: DeliveryApplicationService | null = apiBaseUrl
  ? createDeliveryApplicationService(createApiClient(apiBaseUrl))
  : null;

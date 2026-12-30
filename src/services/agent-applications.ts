import { apiBaseUrl, apiEndpoints } from "@/config/api";
import { createApiClient, type ApiClient } from "@/lib/api-client";
import { sendApplication, validateDeliveryApplication, type SubmitResult } from "@/services/delivery-applications";

// Agent applications from the Agent Benefits page. The backend emails them to the Mithren Agro team; nothing is stored
// here. No identity or bank details are asked for.

export const occupations = [
  { value: "salaried", label: "Salaried employee" },
  { value: "self_employed", label: "Self-employed or business owner" },
  { value: "farmer", label: "Farmer" },
  { value: "finance", label: "Insurance, finance or real estate" },
  { value: "student", label: "Student" },
  { value: "retired", label: "Retired" },
  { value: "other", label: "Other" },
] as const;

export const MESSAGE_MAX = 1000;

export interface AgentApplication {
  name: string;
  phone: string;
  email: string;
  city: string;
  pincode: string;
  /** One of `occupations`, or "" until chosen. */
  occupation: string;
  message: string;
  consent: boolean;
  /** Honeypot: always empty for people. */
  website: string;
}

export type AgentFieldErrors = Partial<Record<Exclude<keyof AgentApplication, "website">, string>>;

/** The same checks the backend makes, so most mistakes are caught before sending. */
export function validateAgentApplication(form: AgentApplication): AgentFieldErrors {
  const { name, phone, pincode, email } = validateDeliveryApplication({ ...form, address: "" });
  const errors: AgentFieldErrors = {
    ...(name && { name }),
    ...(phone && { phone }),
    ...(email && { email }),
    ...(pincode && { pincode }),
  };
  if (form.city.trim().length < 2) errors.city = "Enter your city or town";
  if (!occupations.some((o) => o.value === form.occupation)) errors.occupation = "Choose your occupation";
  if (form.message.trim().length > MESSAGE_MAX) errors.message = `Use ${MESSAGE_MAX} characters or fewer`;
  if (!form.consent) errors.consent = "Tick the box to continue";
  return errors;
}

export function createAgentApplicationService(client: ApiClient) {
  return {
    submit: (form: AgentApplication): Promise<SubmitResult<AgentFieldErrors>> =>
      sendApplication(client, apiEndpoints.agentApplications, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        city: form.city.trim(),
        pincode: form.pincode.trim(),
        occupation: form.occupation,
        message: form.message.trim(),
        consent: form.consent,
        website: form.website,
      }),
  };
}

export type AgentApplicationService = ReturnType<typeof createAgentApplicationService>;

export const agentApplicationService: AgentApplicationService | null = apiBaseUrl
  ? createAgentApplicationService(createApiClient(apiBaseUrl))
  : null;

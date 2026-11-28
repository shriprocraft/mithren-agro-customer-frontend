import { apiBaseUrl, apiEndpoints } from "@/config/api";
import { createApiClient, type ApiClient } from "@/lib/api-client";

// The signed-in customer's profile on the backend. The name can be changed; email and phone are verified
// contacts. A customer missing one adds it with a one-time code, so phone and email sign-in open the same account.

export interface AccountProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  /** E.164, such as +919876543210. */
  phone: string | null;
  missing?: ("full_name" | "phone" | "email")[];
  profile_complete?: boolean;
}

export interface ProfileService {
  get(): Promise<AccountProfile>;
  updateName(fullName: string): Promise<AccountProfile>;
  /** Sends a code to the phone or email to add; returns the challenge id. */
  requestContact(channel: "phone" | "email", value: string): Promise<string>;
  /** Adds it (merging an empty account that held it). Refused with `contact_in_use` when that account has orders. */
  verifyContact(channel: "phone" | "email", challengeId: string, code: string): Promise<{ profile: AccountProfile; merged: boolean }>;
}

export function createHttpProfileService(client: ApiClient): ProfileService {
  const { profile } = apiEndpoints.customer;
  return {
    get: () => client.request<AccountProfile>(profile),
    updateName: (fullName) => client.request<AccountProfile>(profile, { method: "PATCH", body: { full_name: fullName.trim() } }),
    requestContact: async (channel, value) =>
      (await client.request<{ challenge_id: string }>(`/customer/contacts/${channel}/request`, { method: "POST", body: channel === "phone" ? { phone: value } : { email: value } })).challenge_id,
    verifyContact: (channel, challengeId, code) =>
      client.request<{ profile: AccountProfile; merged: boolean }>(`/customer/contacts/${channel}/verify`, { method: "POST", body: { challenge_id: challengeId, code } }),
  };
}

export const accountProfileService: ProfileService | null = apiBaseUrl ? createHttpProfileService(createApiClient(apiBaseUrl)) : null;

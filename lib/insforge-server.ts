import { cookies } from "next/headers";
import type { InsForgeClient } from "@insforge/sdk";
import { createServerClient } from "@insforge/sdk/ssr";

export async function createInsForgeServerClient(): Promise<InsForgeClient> {
  return createServerClient({ cookies: await cookies() });
}

export function createInsForgeServerClientWithAccessToken(
  accessToken: string,
): InsForgeClient {
  return createServerClient({ accessToken });
}

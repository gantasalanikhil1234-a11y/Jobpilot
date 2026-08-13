import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { createAuthActions } from "@insforge/sdk/ssr";
import { ensureProfileForUser } from "@/lib/profiles";
import { createInsForgeServerClientWithAccessToken } from "@/lib/insforge-server";

async function redirectToLogin(
  request: NextRequest,
  error: string,
): Promise<NextResponse> {
  const response = NextResponse.redirect(
    new URL(`/login?error=${error}`, request.url),
  );

  response.cookies.delete("insforge_code_verifier");

  return response;
}

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get("insforge_code");
    const oauthError = request.nextUrl.searchParams.get("error");

    if (oauthError || !code) {
      return redirectToLogin(request, "oauth_failed");
    }

    const cookieStore = await cookies();
    const codeVerifier = cookieStore.get("insforge_code_verifier")?.value;

    if (!codeVerifier) {
      return redirectToLogin(request, "missing_verifier");
    }

    const response = NextResponse.redirect(new URL("/dashboard", request.url));
    const auth = createAuthActions({
      requestCookies: request.cookies,
      responseCookies: response.cookies,
    });
    const { data, error } = await auth.exchangeOAuthCode(code, codeVerifier);

    if (error || !data?.user) {
      console.error("[api/auth/callback] OAuth code exchange failed", error);
      return redirectToLogin(request, "exchange_failed");
    }

    const accessToken = response.cookies.get("insforge_access_token")?.value;

    if (accessToken) {
      const profileResult = await ensureProfileForUser(
        createInsForgeServerClientWithAccessToken(accessToken),
        data.user.id,
        data.user.email,
      );

      if (!profileResult.success) {
        console.error("[api/auth/callback] Profile provisioning failed");
      }
    }

    response.cookies.delete("insforge_code_verifier");

    return response;
  } catch (error) {
    console.error("[api/auth/callback] OAuth callback failed", error);
    return redirectToLogin(request, "exchange_failed");
  }
}

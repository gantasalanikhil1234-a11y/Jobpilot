"use client";

import { useEffect } from "react";
import posthog from "posthog-js";

interface PostHogIdentifierProps {
  userId: string;
}

/**
 * Identifies the authenticated user in PostHog on the client side.
 * Rendered as a null UI node — only exists for its side-effect.
 */
export function PostHogIdentifier({ userId }: PostHogIdentifierProps): null {
  useEffect(() => {
    posthog.identify(userId);
  }, [userId]);

  return null;
}

import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPostHogServer } from "@/lib/posthog-server";

const postHogConstructor = vi.hoisted(() => vi.fn());

vi.mock("posthog-node", () => ({
  PostHog: postHogConstructor,
}));

describe("createPostHogServer", () => {
  beforeEach(() => {
    postHogConstructor.mockReset();
    process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN = "project-token";
    process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://us.i.posthog.com";
  });

  it("creates a short-lived client configured for immediate delivery", () => {
    createPostHogServer();

    expect(postHogConstructor).toHaveBeenCalledWith("project-token", {
      host: "https://us.i.posthog.com",
      flushAt: 1,
      flushInterval: 0,
    });
  });

  it("does not create a client without PostHog configuration", () => {
    delete process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;

    expect(createPostHogServer()).toBeNull();
    expect(postHogConstructor).not.toHaveBeenCalled();
  });
});

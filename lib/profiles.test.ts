import { beforeEach, describe, expect, it, vi } from "vitest";
import { ensureProfileForUser } from "@/lib/profiles";

type QueryResult = {
  data: { id: string } | null;
  error: Error | null;
};

function createInsForgeClient({
  lookups,
  insertError = null,
}: {
  lookups: QueryResult[];
  insertError?: Error | null;
}) {
  const maybeSingle = vi.fn();
  for (const result of lookups) {
    maybeSingle.mockResolvedValueOnce(result);
  }

  const eq = vi.fn(() => ({ maybeSingle }));
  const select = vi.fn(() => ({ eq }));
  const insert = vi.fn().mockResolvedValue({ error: insertError });
  const from = vi.fn(() => ({ select, insert }));

  return {
    client: { database: { from } },
    from,
    insert,
  };
}

describe("ensureProfileForUser", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns success without inserting when the profile already exists", async () => {
    const { client, insert } = createInsForgeClient({
      lookups: [{ data: { id: "user-1" }, error: null }],
    });

    const result = await ensureProfileForUser(client as never, "user-1", "ada@example.test");

    expect(result).toEqual({ success: true });
    expect(insert).not.toHaveBeenCalled();
  });

  it("creates a missing profile with a nullable email", async () => {
    const { client, insert } = createInsForgeClient({
      lookups: [{ data: null, error: null }],
    });

    const result = await ensureProfileForUser(client as never, "user-1", undefined);

    expect(result).toEqual({ success: true });
    expect(insert).toHaveBeenCalledWith([{ id: "user-1", email: null }]);
  });

  it("reports a lookup failure without attempting a profile insert", async () => {
    const lookupError = new Error("database unavailable");
    const { client, insert } = createInsForgeClient({
      lookups: [{ data: null, error: lookupError }],
    });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const result = await ensureProfileForUser(client as never, "user-1", "ada@example.test");

    expect(result).toEqual({ success: false, error: "profile_lookup_failed" });
    expect(insert).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalledWith(
      "[lib/profiles] Profile lookup failed",
      lookupError,
    );
  });

  it("treats a profile created concurrently as a successful provision", async () => {
    const insertError = new Error("duplicate key");
    const { client, insert } = createInsForgeClient({
      lookups: [
        { data: null, error: null },
        { data: { id: "user-1" }, error: null },
      ],
      insertError,
    });

    const result = await ensureProfileForUser(client as never, "user-1", "ada@example.test");

    expect(result).toEqual({ success: true });
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it("returns a safe provisioning failure when retry cannot find a profile", async () => {
    const insertError = new Error("write denied");
    const { client } = createInsForgeClient({
      lookups: [
        { data: null, error: null },
        { data: null, error: new Error("database unavailable") },
      ],
      insertError,
    });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const result = await ensureProfileForUser(client as never, "user-1", "ada@example.test");

    expect(result).toEqual({ success: false, error: "profile_provision_failed" });
    expect(consoleError).toHaveBeenCalledWith(
      "[lib/profiles] Profile provisioning failed",
      insertError,
    );
  });
});

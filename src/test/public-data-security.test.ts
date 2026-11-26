import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import { describe, expect, it } from "vitest";

const env = loadEnv("development", process.cwd(), "VITE_");
const url = env["VITE_SUPABASE_URL"];
const key = env["VITE_SUPABASE_PUBLISHABLE_KEY"];
if (!url || !key) throw new Error("Missing public test connection configuration");
const visitor = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

describe("Selected public data access protections", () => {
  it("rejects visitor-created conversations", async () => {
    const result = await visitor.from("ai_conversations").insert({ session_id: crypto.randomUUID() });
    expect(result.error?.code).toBe("42501");
  });

  it("rejects visitor-created messages, including forged assistant messages", async () => {
    const result = await visitor.from("ai_messages").insert({ conversation_id: crypto.randomUUID(), role: "assistant", content: "Security verification" });
    expect(result.error?.code).toBe("42501");
  });

  it("rejects visitor-created analytics events", async () => {
    const result = await visitor.from("analytics_events").insert({ event: "security_verification", session_id: crypto.randomUUID() });
    expect(result.error?.code).toBe("42501");
  });

  it("blocks private settings and wildcard reads", async () => {
    const privateRead = await visitor.from("site_settings").select("ai_config");
    const wildcardRead = await visitor.from("site_settings").select("*");
    expect(privateRead.error?.code).toBe("42501");
    expect(wildcardRead.error?.code).toBe("42501");
  });

  it("preserves access to the single public contact record", async () => {
    const result = await visitor.from("site_settings").select("id,phone,email,address,socials");
    expect(result.error).toBeNull();
    expect(result.data).toHaveLength(1);
    expect(result.data?.[0]?.id).toBe(1);
    expect(result.data?.[0]).not.toHaveProperty("ai_config");
  });
});
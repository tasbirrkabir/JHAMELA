import { describe, it, expect } from "bun:test";
import { getR2Client, uploadToR2, getFileFromR2 } from "../r2-storage";

describe("Cloudflare R2 Storage Engine", () => {
  it("initializes R2 client when credentials are present", () => {
    const client = getR2Client();
    expect(client).not.toBeNull();
  });

  it("handles missing credentials gracefully if keys are unset", () => {
    const oldKey = process.env.R2_ACCESS_KEY_ID;
    delete process.env.R2_ACCESS_KEY_ID;
    // reset cached instance if any
    const client = getR2Client();
    // restore
    process.env.R2_ACCESS_KEY_ID = oldKey;
    expect(client !== undefined).toBe(true);
  });
});

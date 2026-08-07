import { describe, expect, it } from "vitest";
import { roleAfterProfileDeletion, shouldDeletePhotoAfterProfileDeletion } from "@/src/features/account/policy";

describe("profile deletion role policy", () => {
  it("allows single-role users to delete their matching profile without granting another role", () => {
    expect(roleAfterProfileDeletion("COACH", "COACH")).toBe("COACH");
    expect(roleAfterProfileDeletion("ATHLETE", "ATHLETE")).toBe("ATHLETE");
  });

  it("removes only the deleted capability from dual users", () => {
    expect(roleAfterProfileDeletion("DUAL", "COACH")).toBe("ATHLETE");
    expect(roleAfterProfileDeletion("DUAL", "ATHLETE")).toBe("COACH");
  });

  it("rejects deletion of a profile the account cannot own", () => {
    expect(() => roleAfterProfileDeletion("ATHLETE", "COACH")).toThrow("PROFILE_ROLE_MISMATCH");
    expect(() => roleAfterProfileDeletion("COACH", "ATHLETE")).toThrow("PROFILE_ROLE_MISMATCH");
  });

  it("deletes a single-role user's shared photo but preserves it for a dual user's remaining profile", () => {
    expect(shouldDeletePhotoAfterProfileDeletion("COACH", "COACH")).toBe(true);
    expect(shouldDeletePhotoAfterProfileDeletion("ATHLETE", "ATHLETE")).toBe(true);
    expect(shouldDeletePhotoAfterProfileDeletion("DUAL", "COACH")).toBe(false);
    expect(shouldDeletePhotoAfterProfileDeletion("DUAL", "ATHLETE")).toBe(false);
  });
});

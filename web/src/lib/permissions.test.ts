import { describe, expect, it } from "vitest";
import { can, canEditItem } from "./permissions";

describe("permissions", () => {
  it("lets only Head of E&P change settings", () => {
    expect(can("head_ep", "settings.edit")).toBe(true);
    expect(can("section_head", "settings.edit")).toBe(false);
    expect(can("head_mkt", "settings.edit")).toBe(false);
  });
  it("splits design approval between Supervisor Design and Head of E&P", () => {
    expect(can("spv_design", "design.approveSpv")).toBe(true);
    expect(can("spv_design", "design.approveHead")).toBe(false);
    expect(can("head_ep", "design.approveHead")).toBe(true);
  });
  it("keeps Head of Marketing read-only on items", () => {
    expect(canEditItem("head_mkt", "u_alese", "u_alese")).toBe(false);
  });
  it("lets staff edit only their own items", () => {
    expect(canEditItem("staff_event", "u_rizky", "u_rizky")).toBe(true);
    expect(canEditItem("staff_event", "u_rizky", "u_salsa")).toBe(false);
    expect(canEditItem("staff_event", undefined, undefined)).toBe(false);
  });
  it("lets managers edit any item", () => {
    expect(canEditItem("section_head", "u_nadia", "u_rizky")).toBe(true);
  });
  it("denies everything without a role", () => {
    expect(can(undefined, "item.updateOwn")).toBe(false);
  });
});

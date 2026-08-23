import { describe, expect, it } from "vitest";
import { getGrowthStageName, resolveGrowthStage } from "@/lib/utils/petGrowth";

const config = JSON.stringify({
  stages: [
    { stage: 1, name: "幼年体", expNeeded: 0 },
    { stage: 2, name: "成长体", expNeeded: 70 },
    { stage: 3, name: "完全体", expNeeded: 140 },
  ],
});

describe("resolveGrowthStage", () => {
  it("resolves stages by experience", () => {
    expect(resolveGrowthStage(config, 0)).toBe(1);
    expect(resolveGrowthStage(config, 69)).toBe(1);
    expect(resolveGrowthStage(config, 70)).toBe(2);
    expect(resolveGrowthStage(config, 139)).toBe(2);
    expect(resolveGrowthStage(config, 140)).toBe(3);
  });

  it("falls back when config is invalid", () => {
    expect(resolveGrowthStage("not-json", 999)).toBe(1);
  });

  it("returns a readable stage name", () => {
    expect(getGrowthStageName(config, 2)).toBe("成长体");
    expect(getGrowthStageName(config, 9)).toBe("阶段 9");
  });
});

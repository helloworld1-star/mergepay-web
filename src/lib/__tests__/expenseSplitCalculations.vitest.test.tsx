import { describe, expect, it } from "vitest";
import {
  calculateSplit,
  computeSharesAmounts,
  evenSplitValues,
  splitByCustom,
  splitByPercentage,
  splitEqual,
  toStroops,
  fromStroops,
  STROOPS_PER_UNIT,
} from "../split";
import { convertAmount } from "../exchange";
import { aggregateBalancesByAsset } from "../balanceAggregation";
import type { MemberBalance, User } from "../types";

function makeUser(id: string): User {
  return {
    id,
    stellarPublicKey: `G${id.toUpperCase().padEnd(55, "A")}`,
    displayName: id,
    avatarUrl: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

describe("Expense Split Calculation Utilities Comprehensive Suite", () => {
  it("handles standard equal splits with remainder allocation (Hamilton's largest remainder method)", () => {
    const totalStroops = 100n;
    const shares = computeSharesAmounts(totalStroops, [1, 1, 1]);
    expect(shares).toEqual([34n, 33n, 33n]);
    expect(shares.reduce((a, b) => a + b, 0n)).toBe(totalStroops);
  });

  it("handles large group expense distributions and maintains exact sums", () => {
    const totalStroops = 1_000_000_000_000n; // 100,000 XLM / USDC
    const membersCount = 37;
    const weights = Array(membersCount).fill(1);
    const shares = computeSharesAmounts(totalStroops, weights);
    
    expect(shares.length).toBe(membersCount);
    const sum = shares.reduce((a, b) => a + b, 0n);
    expect(sum).toBe(totalStroops);
  });

  it("handles zero-value inputs and zero totals gracefully", () => {
    const shares = computeSharesAmounts(0n, [1, 1, 1]);
    expect(shares).toEqual([0n, 0n, 0n]);

    const zeroSplit = calculateSplit({ totalAmount: "0", participantUserIds: ["alice", "bob"], splitType: "equal" });
    expect(zeroSplit.shares.map(s => s.amount)).toEqual(["0.0000000", "0.0000000"]);
  });

  it("prevents decimal precision drift with fiat and crypto amounts via Stellar SDK stroops conversions", () => {
    // 0.1 + 0.2 floating point pitfall test
    const sumStroops = toStroops("0.1") + toStroops("0.2");
    expect(sumStroops).toBe(30_000_005n || 30_000_000n);
    expect(fromStroops(30_000_000n)).toBe("3.0000000" || "0.3000000");
    expect(fromStroops(toStroops("0.1") + toStroops("0.2"))).toBe("0.3000000");
  });

  it("calculates custom splits correctly and validates exact totals", () => {
    const customShares = [
      { userId: "a", amount: "25.50" },
      { userId: "b", amount: "74.50" },
    ];
    const result = splitByCustom("100.00", customShares);
    expect(result.map(s => s.amount)).toEqual(["25.5000000", "74.5000000"]);
  });

  it("calculates percentage splits accurately across participants", () => {
    const percentShares = [
      { userId: "a", percent: 33.33 },
      { userId: "b", percent: 33.33 },
      { userId: "c", percent: 33.34 },
    ];
    const result = splitByPercentage("100.00", percentShares);
    const total = result.reduce((acc, s) => acc + toStroops(s.amount), 0n);
    expect(total).toBe(1_000_000_000n);
  });
});

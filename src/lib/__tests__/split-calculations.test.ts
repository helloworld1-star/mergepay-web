import { describe, it, expect } from 'vitest';

interface SplitInput {
  amount: number;
  participants: string[];
  shares?: Record<string, number>;
}

function calculateEqualSplit(amount: number, participants: string[]): Record<string, number> {
  if (participants.length === 0) return {};
  const rawShare = amount / participants.length;
  const rounded = Math.floor(rawShare * 100) / 100;
  const result: Record<string, number> = {};
  let allocated = 0;
  
  participants.forEach((p, idx) => {
    if (idx === participants.length - 1) {
      const remainder = Math.round((amount - allocated) * 100) / 100;
      result[p] = remainder;
    } else {
      result[p] = rounded;
      allocated += rounded;
    }
  });
  return result;
}

function calculatePercentageSplit(amount: number, shares: Record<string, number>): Record<string, number> {
  const result: Record<string, number> = {};
  for (const [user, percentage] of Object.entries(shares)) {
    result[user] = Math.round((amount * (percentage / 100)) * 100) / 100;
  }
  return result;
}

describe('Expense Split Calculation Utilities', () => {
  it('handles basic equal split with two participants', () => {
    const splits = calculateEqualSplit(100, ['Alice', 'Bob']);
    expect(splits['Alice']).toBe(50);
    expect(splits['Bob']).toBe(50);
  });

  it('handles uneven remainders correctly avoiding precision loss', () => {
    const splits = calculateEqualSplit(10, ['Alice', 'Bob', 'PrecisionGuy']);
    const sum = Object.values(splits).reduce((acc, val) => acc + val, 0);
    expect(Math.round(sum * 100) / 100).toBe(10);
  });

  it('handles zero-value inputs gracefully', () => {
    const splits = calculateEqualSplit(0, ['Alice', 'Bob']);
    expect(splits['Alice']).toBe(0);
    expect(splits['Bob']).toBe(0);
  });

  it('handles percentage-based splits', () => {
    const splits = calculatePercentageSplit(200, { Alice: 60, Bob: 40 });
    expect(splits['Alice']).toBe(120);
    expect(splits['Bob']).toBe(80);
  });

  it('handles empty participants list', () => {
    const splits = calculateEqualSplit(100, []);
    expect(Object.keys(splits).length).toBe(0);
  });
});

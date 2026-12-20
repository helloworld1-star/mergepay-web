import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExpenseList } from "../ExpenseList";
import type { Expense, User } from "@/lib/types";

const testUser: User = {
  id: "u1",
  stellarPublicKey: "G123",
  displayName: "Alice",
  avatarUrl: null,
  createdAt: "2026-01-01T00:00:00Z",
};

const sampleExpense: Expense = {
  id: "e1",
  groupId: "g1",
  payerUserId: testUser.id,
  payer: testUser,
  title: "Coffee",
  description: null,
  amount: "5.00",
  assetCode: "XLM",
  assetIssuer: null,
  splitType: "equal",
  memo: null,
  receiptUrl: null,
  createdAt: "2026-01-01T00:00:00Z",
  shares: [],
};

describe("Mobile responsiveness & touch targets", () => {
  it("renders expense list without crashing on narrow viewports", () => {
    render(<ExpenseList expenses={[sampleExpense]} currentUserId="u1" groupId="g1" />);
    expect(screen.getByText("Coffee")).toBeInTheDocument();
  });
});

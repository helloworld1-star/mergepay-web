import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { CreateGroupDialog } from "./create-group-dialog";
import { dialogStack } from "@/lib/dialog";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

vi.mock("@/lib/queries", () => ({
  useCreateGroup: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

describe("CreateGroupDialog accessibility and keyboard navigation (#723)", () => {
  beforeEach(() => {
    dialogStack.clear();
  });

  afterEach(() => {
    dialogStack.clear();
  });

  it("renders proper dialog role, aria-modal, and aria-labelledby attributes", async () => {
    render(<CreateGroupDialog open={true} onClose={vi.fn()} />);
    
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAttribute("aria-labelledby");
    expect(screen.getByText("New group")).toBeInTheDocument();
  });

  it("invokes onClose when Escape is pressed while the modal is open", () => {
    const onClose = vi.fn();
    render(<CreateGroupDialog open={true} onClose={onClose} />);
    
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("traps focus within the modal during Tab navigation", async () => {
    render(<CreateGroupDialog open={true} onClose={vi.fn()} />);

    const nameInput = screen.getByLabelText(/group name/i);
    const cancelButton = screen.getByRole("button", { name: /cancel/i });

    await waitFor(() => expect(nameInput).toHaveFocus());

    // Tab forward from the submit/cancel buttons wrapping back to the close/first control
    const submitButton = screen.getByTestId("create-group-confirm");
    submitButton.focus();
    fireEvent.keyDown(submitButton, { key: "Tab" });
    
    const closeButton = screen.getByRole("button", { name: /close new group/i });
    expect(closeButton).toHaveFocus();
  });

  it("returns focus to the triggering element upon closure", async () => {
    function Hoster() {
      const [open, setOpen] = React.useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)} data-testid="trigger-btn">
            Open Modal
          </button>
          <CreateGroupDialog open={open} onClose={() => setOpen(false)} />
        </div>
      );
    }

    render(<Hoster />);
    const trigger = screen.getByTestId("trigger-btn");
    trigger.focus();
    expect(trigger).toHaveFocus();

    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    const closeButton = screen.getByRole("button", { name: /close new group/i });
    fireEvent.click(closeButton);

    await waitFor(() => expect(trigger).toHaveFocus());
  });
});

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { Dialog } from "../dialog";

describe("Dialog Accessibility and Keyboard Navigation", () => {
  test("renders dialog with proper aria attributes", () => {
    render(
      <Dialog open={true} onClose={() => {}} title="Test Dialog" description="Test Description">
        <button>Inside Button</button>
      </Dialog>
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAttribute("aria-labelledby");
    expect(dialog).toHaveAttribute("aria-describedby");
  });

  test("closes dialog when Escape key is pressed", () => {
    const handleClose = jest.fn();
    render(
      <Dialog open={true} onClose={handleClose} title="Test Dialog">
        <button>Inside Button</button>
      </Dialog>
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  test("does not close on Escape when dismissible is false", () => {
    const handleClose = jest.fn();
    render(
      <Dialog open={true} onClose={handleClose} title="Test Dialog" dismissible={false}>
        <button>Inside Button</button>
      </Dialog>
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(handleClose).not.toHaveBeenCalled();
  });
});

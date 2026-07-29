import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { App } from "../demo/src/app.js";

describe("panel demo", () => {
  it("submits an invitation and restores a dismissed panel", () => {
    const view = render(<App />);

    fireEvent.submit(view.container.querySelector("form")!);
    expect(
      screen.getByText("Your collaborator was invited as Editor."),
    ).toBeDefined();
    fireEvent.change(screen.getByRole("combobox", { name: "Role" }), {
      target: { value: "Administrator" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Email address" }), {
      target: { value: "alex@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send invitation" }));
    expect(
      screen.getByText("alex@example.com was invited as Administrator."),
    ).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(
      screen.getByText(
        "Invite cancelled. The panel stayed entirely under your control.",
      ),
    ).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss panel" }));
    expect(screen.getByText("Panel dismissed")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Restore panel" }));
    expect(
      screen.getByRole("heading", { name: "Invite a collaborator" }),
    ).toBeDefined();
  });
});

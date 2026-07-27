import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Panel,
  PanelActions,
  PanelButtons,
  PanelContent,
  PanelHeader,
  PanelRoot,
  PanelTitle,
} from "../src/index.js";

afterEach(() => {
  vi.restoreAllMocks();
});

async function flushValidation(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
  });
}

function ServerPanel(): ReactElement {
  return (
    <PanelRoot>
      <PanelHeader>
        <PanelTitle>Server title</PanelTitle>
      </PanelHeader>
      <PanelContent>Server content</PanelContent>
    </PanelRoot>
  );
}

describe("Panel", () => {
  it("composes and styles every public part", async () => {
    const close = vi.fn<() => void>();
    const cancel = vi.fn<() => void>();
    const confirm = vi.fn<() => void>();
    const rootReference = createRef<HTMLElement>();
    const headerReference = createRef<HTMLElement>();
    const titleReference = createRef<HTMLHeadingElement>();
    const actionsReference = createRef<HTMLDivElement>();
    const contentReference = createRef<HTMLDivElement>();
    const buttonsReference = createRef<HTMLElement>();

    const view = render(
      <Panel.Root className="panel" ref={rootReference}>
        <Panel.Header className="panel-header" ref={headerReference}>
          <Panel.Title className="panel-title" ref={titleReference}>
            Delete account?
          </Panel.Title>
          <Panel.Actions className="panel-actions" ref={actionsReference}>
            <button aria-label="Close" onClick={close} type="button">
              ×
            </button>
          </Panel.Actions>
        </Panel.Header>
        <Panel.Content className="panel-content" ref={contentReference}>
          <p>This action cannot be undone.</p>
        </Panel.Content>
        <Panel.Buttons className="panel-buttons" ref={buttonsReference}>
          <button onClick={cancel} type="button">
            Cancel
          </button>
          <button onClick={confirm} type="button">
            Confirm
          </button>
        </Panel.Buttons>
      </Panel.Root>,
    );
    await flushValidation();

    expect(rootReference.current?.tagName).toBe("SECTION");
    expect(headerReference.current?.tagName).toBe("HEADER");
    expect(titleReference.current?.tagName).toBe("H2");
    expect(actionsReference.current?.className).toBe("panel-actions");
    expect(contentReference.current?.className).toBe("panel-content");
    expect(buttonsReference.current?.tagName).toBe("FOOTER");
    expect(
      screen.getByRole("heading", { level: 2, name: "Delete account?" }),
    ).toBeDefined();
    expect(screen.getByText("This action cannot be undone.")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(close).toHaveBeenCalledOnce();
    expect(cancel).toHaveBeenCalledOnce();
    expect(confirm).toHaveBeenCalledOnce();

    view.unmount();
    await flushValidation();
  });

  it("allows optional actions and buttons to be omitted", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <Panel.Root>
        <Panel.Header>
          <Panel.Title>Information</Panel.Title>
        </Panel.Header>
        <Panel.Content>Nothing else is required.</Panel.Content>
      </Panel.Root>,
    );
    await flushValidation();

    expect(screen.getByText("Information")).toBeDefined();
    expect(screen.getByText("Nothing else is required.")).toBeDefined();
    expect(error).not.toHaveBeenCalled();
  });

  it("reports missing and duplicate parts without repeating an error", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const view = render(<Panel.Root>Empty</Panel.Root>);
    await flushValidation();

    expect(error).toHaveBeenCalledWith(
      "Invalid Panel composition: Panel.Header is required. Panel.Title is required. Panel.Content is required.",
    );

    view.rerender(<Panel.Root>Still empty</Panel.Root>);
    await flushValidation();
    expect(error).toHaveBeenCalledOnce();

    view.rerender(
      <Panel.Root>
        <Panel.Header>
          <Panel.Title>First title</Panel.Title>
          <Panel.Title>Second title</Panel.Title>
          <Panel.Actions>First actions</Panel.Actions>
          <Panel.Actions>Second actions</Panel.Actions>
        </Panel.Header>
        <Panel.Header>
          <span>Second header</span>
        </Panel.Header>
        <Panel.Content>First content</Panel.Content>
        <Panel.Content>Second content</Panel.Content>
        <Panel.Buttons>First buttons</Panel.Buttons>
        <Panel.Buttons>Second buttons</Panel.Buttons>
      </Panel.Root>,
    );
    await flushValidation();

    expect(error).toHaveBeenLastCalledWith(
      "Invalid Panel composition: Panel.Header must only be used once. Panel.Title must only be used once. Panel.Content must only be used once. Panel.Actions must only be used once. Panel.Buttons must only be used once.",
    );

    view.rerender(
      <Panel.Root>
        <Panel.Header>
          <Panel.Title>Valid title</Panel.Title>
        </Panel.Header>
        <Panel.Content>Valid content</Panel.Content>
      </Panel.Root>,
    );
    await flushValidation();
    expect(error).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["Panel.Header", <PanelHeader>Header</PanelHeader>],
    ["Panel.Content", <PanelContent>Content</PanelContent>],
    ["Panel.Buttons", <PanelButtons>Buttons</PanelButtons>],
  ])("requires %s to be within Panel.Root", (name, part) => {
    expect(() => render(part)).toThrow(
      `${name} must be used within Panel.Root.`,
    );
  });

  it.each([
    ["Panel.Title", <PanelTitle>Title</PanelTitle>],
    ["Panel.Actions", <PanelActions>Actions</PanelActions>],
  ])("requires %s to be within Panel.Header", (name, part) => {
    expect(() =>
      render(
        <PanelRoot>
          {part}
          <PanelContent>Content</PanelContent>
        </PanelRoot>,
      ),
    ).toThrow(`${name} must be used within Panel.Header.`);
  });

  it("supports server rendering", () => {
    expect(renderToString(<ServerPanel />)).toContain("Server content");
  });
});

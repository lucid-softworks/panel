import { Panel } from "@lucid-softworks/panel";
import { useId, useState, type FormEvent, type ReactElement } from "react";

const roles = ["Viewer", "Editor", "Administrator"] as const;

export function App(): ReactElement {
  const emailId = useId();
  const formId = useId();
  const roleId = useId();
  const titleId = useId();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(
    "The panel is composed from semantic, directly styleable parts.",
  );
  const [role, setRole] = useState<(typeof roles)[number]>("Editor");
  const [visible, setVisible] = useState(true);

  function cancel(): void {
    setEmail("");
    setRole("Editor");
    setMessage(
      "Invite cancelled. The panel stayed entirely under your control.",
    );
  }

  function invite(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setMessage(`${email || "Your collaborator"} was invited as ${role}.`);
  }

  if (!visible) {
    return (
      <main className="demo-shell">
        <div className="dismissed-card">
          <span className="eyebrow">Panel dismissed</span>
          <h1>Nothing was hidden behind an internal API.</h1>
          <p>
            The close action is an ordinary button controlled by the consuming
            application.
          </p>
          <button
            className="button button-primary"
            onClick={() => {
              setVisible(true);
              setMessage("Panel restored.");
            }}
            type="button"
          >
            Restore panel
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="demo-shell">
      <div className="demo-introduction">
        <span className="eyebrow">Compound component · unstyled</span>
        <p>
          This presentation belongs to the demo. The package only supplies the
          accessible structure.
        </p>
      </div>

      <Panel.Root aria-labelledby={titleId} className="panel">
        <Panel.Header className="panel-header">
          <div>
            <span className="panel-kicker">Workspace access</span>
            <Panel.Title className="panel-title" id={titleId}>
              Invite a collaborator
            </Panel.Title>
          </div>
          <Panel.Actions className="panel-actions">
            <button
              aria-label="Dismiss panel"
              className="icon-button"
              onClick={() => setVisible(false)}
              type="button"
            >
              <svg
                aria-hidden="true"
                fill="none"
                height="20"
                viewBox="0 0 20 20"
                width="20"
              >
                <path d="m5 5 10 10M15 5 5 15" />
              </svg>
            </button>
          </Panel.Actions>
        </Panel.Header>

        <Panel.Content className="panel-content">
          <p className="panel-description">
            Give someone access without sharing credentials. You can change or
            revoke their role whenever you need to.
          </p>

          <form className="invite-form" id={formId} onSubmit={invite}>
            <label htmlFor={emailId}>
              Email address
              <input
                autoComplete="email"
                id={emailId}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="alex@example.com"
                required
                type="email"
                value={email}
              />
            </label>
            <label htmlFor={roleId}>
              Role
              <select
                id={roleId}
                onChange={(event) =>
                  setRole(event.target.value as (typeof roles)[number])
                }
                value={role}
              >
                {roles.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
          </form>

          <div className="permission-note">
            <span aria-hidden="true">↳</span>
            <p>
              <strong>{role}</strong> access can be adjusted later from your
              workspace settings.
            </p>
          </div>
        </Panel.Content>

        <Panel.Buttons className="panel-buttons">
          <button
            className="button button-secondary"
            onClick={cancel}
            type="button"
          >
            Cancel
          </button>
          <button className="button button-primary" form={formId} type="submit">
            Send invitation
          </button>
        </Panel.Buttons>
      </Panel.Root>

      <p aria-live="polite" className="status">
        {message}
      </p>
    </main>
  );
}

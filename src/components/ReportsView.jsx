import React from "react";
import { VisualPanel } from "./VisualPanel.jsx";

export function ReportsView({
  reportText,
  copyLabel,
  onCopy,
  emailRecipients,
  onEmailChange,
  onSendEmail,
  reportLogs,
  user,
  focusedVisual,
  setFocusedVisual
}) {
  const canTriggerEmail = user.role === "Administrator" || user.role === "Operations";

  return (
    <div className="reports-layout-grid">
      <div style={{ display: "flex", flexDirection: "column" }}>
        <VisualPanel
          visualId="visual-report-preview"
          title="Generated Operations Digest"
          eyebrow="Summary Visual"
          focusedVisual={focusedVisual}
          setFocusedVisual={setFocusedVisual}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <p style={{ color: "var(--text-muted)", fontSize: "12px" }}>
              The following automated summary text is compiled based on active date slicers and
              shipment metrics.
            </p>
            <pre className="reports-preview-box">{reportText}</pre>
          </div>
        </VisualPanel>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <VisualPanel
          visualId="visual-dispatch"
          title="Daily Email Dispatch"
          eyebrow="Utility Action"
          focusedVisual={focusedVisual}
          setFocusedVisual={setFocusedVisual}
        >
          <div className="reports-dispatch-form">
            <label className="dispatch-input-label">Recipients List (Comma-separated)</label>
            <input
              type="text"
              className="dispatch-input-text"
              value={emailRecipients}
              onChange={(e) => onEmailChange(e.target.value)}
              disabled={!canTriggerEmail}
            />
            <div className="dispatch-button-row">
              <button
                className="ribbon-btn"
                style={{ flex: 1, justifyContent: "center" }}
                onClick={onCopy}
              >
                📋 {copyLabel}
              </button>
              {canTriggerEmail && (
                <button
                  className="ribbon-btn ribbon-btn-primary"
                  style={{ flex: 1, justifyContent: "center" }}
                  onClick={onSendEmail}
                >
                  🚀 Send Email
                </button>
              )}
            </div>
          </div>
        </VisualPanel>

        <VisualPanel
          visualId="visual-audit-logs"
          title="Sent Email Audit Log"
          eyebrow="System Journal"
          focusedVisual={focusedVisual}
          setFocusedVisual={setFocusedVisual}
        >
          <div className="dispatch-logs-list">
            {reportLogs.length ? (
              reportLogs.map((log) => (
                <div className="dispatch-log-item" key={log.id}>
                  <div className="dispatch-log-details">
                    <span className="dispatch-log-recipients" title={log.recipient}>
                      To: {log.recipient}
                    </span>
                    <span className="dispatch-log-meta">
                      Sent by: {log.sentBy} | {new Date(log.sentAt).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <span className="badge-status delivered" style={{ padding: "2px 8px" }}>
                    {log.status}
                  </span>
                </div>
              ))
            ) : (
              <div
                style={{
                  color: "var(--text-muted)",
                  fontSize: "11px",
                  textAlign: "center",
                  padding: "10px 0"
                }}
              >
                No automated reports dispatched yet.
              </div>
            )}
          </div>
        </VisualPanel>
      </div>
    </div>
  );
}

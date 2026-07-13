import React from "react";

export function VisualPanel({
  visualId,
  title,
  eyebrow,
  onExport,
  focusedVisual,
  setFocusedVisual,
  children
}) {
  const isFocused = focusedVisual === visualId;

  const handleToggleFocus = () => {
    setFocusedVisual(isFocused ? null : visualId);
  };

  const panelContent = (
    <article className="powerbi-panel">
      <div className="panel-visual-header">
        <div className="panel-visual-title-group">
          {eyebrow && <span className="panel-visual-eyebrow">{eyebrow}</span>}
          <h3 className="panel-visual-title">{title}</h3>
        </div>
        <div className="panel-visual-toolbar">
          <button
            className="toolbar-icon-btn"
            data-tooltip="Slicer filters active"
            aria-label="Filter status indicator"
          >
            🔍
          </button>
          <button
            className="toolbar-icon-btn"
            data-tooltip={isFocused ? "Exit Focus Mode" : "Focus Mode"}
            onClick={handleToggleFocus}
          >
            {isFocused ? "🗖" : "🗗"}
          </button>
          {onExport && (
            <button
              className="toolbar-icon-btn"
              data-tooltip="Export data (CSV)"
              onClick={onExport}
            >
              📥
            </button>
          )}
          <button className="toolbar-icon-btn" data-tooltip="Options">
            ⋮
          </button>
        </div>
      </div>
      <div className="panel-visual-content">{children}</div>
    </article>
  );

  if (isFocused) {
    return (
      <div className="visual-focus-overlay" onClick={() => setFocusedVisual(null)}>
        <div className="visual-focus-container" onClick={(e) => e.stopPropagation()}>
          <div
            className="panel-visual-header"
            style={{ borderTop: "4px solid var(--orange-primary)" }}
          >
            <div className="panel-visual-title-group">
              {eyebrow && <span className="panel-visual-eyebrow">{eyebrow}</span>}
              <h3 className="panel-visual-title">{title} [Focus Mode]</h3>
            </div>
            <div className="panel-visual-toolbar">
              <button
                className="toolbar-icon-btn"
                data-tooltip="Close Focus Mode"
                onClick={handleToggleFocus}
                style={{ fontSize: "16px" }}
              >
                ✕
              </button>
            </div>
          </div>
          <div className="panel-visual-content">{children}</div>
        </div>
      </div>
    );
  }

  return panelContent;
}

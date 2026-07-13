import React from "react";
import zipaworldLogo from "../assets/zipaworld-logo.png";

export function LoginScreen({
  loginUsername,
  setLoginUsername,
  loginPassword,
  setLoginPassword,
  loginError,
  handleLogin
}) {
  return (
    <div className="login-screen">
      <form onSubmit={handleLogin} className="login-card">
        <div className="login-header-group">
          <img className="login-logo-img" src={zipaworldLogo} alt="Zipaworld Logistics" />
          <h2>Operations Analytics Portal</h2>
          <p>Shipment monitoring and performance reporting workspace</p>
        </div>

        {loginError && <div className="login-error-alert">{loginError}</div>}

        <div className="login-fields-form">
          <label>
            Username
            <input
              type="text"
              required
              value={loginUsername}
              onChange={(e) => setLoginUsername(e.target.value)}
              placeholder="e.g. admin, ops, viewer"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="••••••••"
            />
          </label>
          <button
            type="submit"
            className="ribbon-btn ribbon-btn-primary"
            style={{ height: "42px", justifyContent: "center", marginTop: "8px" }}
          >
            Sign In
          </button>
        </div>

        <div className="login-hints-panel">
          <h4>Demo Accounts Available:</h4>
          <ul className="login-hints-list">
            <li>
              <strong>admin</strong> / password: <strong>admin123</strong> (Administrator)
            </li>
            <li>
              <strong>ops</strong> / password: <strong>ops123</strong> (Operations)
            </li>
            <li>
              <strong>viewer</strong> / password: <strong>viewer123</strong> (Viewer - Read-only)
            </li>
          </ul>
        </div>
      </form>
    </div>
  );
}

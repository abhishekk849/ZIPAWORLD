import { useState, useEffect, useCallback } from "react";
import { api } from "./services/api.js";

import { LoginScreen } from "./components/LoginScreen.jsx";
import { Header } from "./components/Header.jsx";
import { Navigation } from "./components/Navigation.jsx";
import { Filters } from "./components/Filters.jsx";
import { DashboardView } from "./components/DashboardView.jsx";
import { ShipmentsView } from "./components/ShipmentsView.jsx";
import { ReportsView } from "./components/ReportsView.jsx";
import { ShipmentModal } from "./components/ShipmentModal.jsx";
import { ZipaPilotAI } from "./components/zipapilot_ai.jsx";

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("zipaworld_token") || "");
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("zipaworld_user")) || null;
    } catch {
      return null;
    }
  });

  const [activeView, setActiveView] = useState("dashboard");
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    mode: "all",
    alert: "all",
    date: "2026-06-16"
  });

  const [shipments, setShipments] = useState([]);
  const [dashboardData, setDashboardData] = useState({
    metrics: { total: 0, deliveredToday: 0, inTransit: 0, delayed: 0, customsHold: 0 },
    statusMix: {},
    trend: []
  });
  const [reportText, setReportText] = useState("");
  const [reportLogs, setReportLogs] = useState([]);
  const [emailRecipients, setEmailRecipients] = useState(
    "ops.manager@zipaworld.com, leadership@zipaworld.com"
  );
  const [copyLabel, setCopyLabel] = useState("Copy Summary");

  const [focusedVisual, setFocusedVisual] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShipment, setEditingShipment] = useState(null);

  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const handleLogout = useCallback(() => {
    localStorage.removeItem("zipaworld_token");
    localStorage.removeItem("zipaworld_user");
    setToken("");
    setUser(null);
    setShipments([]);
  }, []);

  const fetchShipments = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.getShipments(filters, token);
      setShipments(data);
    } catch (err) {
      if (err.message === "UNAUTHORIZED") {
        handleLogout();
      } else {
        console.error("Error fetching shipments:", err);
      }
    }
  }, [filters.search, filters.status, filters.mode, filters.alert, token, handleLogout]);

  const fetchDashboardData = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.getDashboardSummary(filters.date, token);
      setDashboardData(data);
    } catch (err) {
      if (err.message === "UNAUTHORIZED") {
        handleLogout();
      } else {
        console.error("Error fetching dashboard stats:", err);
      }
    }
  }, [filters.date, token, handleLogout]);

  const fetchReportText = useCallback(async () => {
    if (!token) return;
    try {
      const text = await api.getDailyReportText(filters.date, token);
      setReportText(text);
    } catch (err) {
      if (err.message === "UNAUTHORIZED") {
        handleLogout();
      } else {
        console.error("Error fetching report text:", err);
      }
    }
  }, [filters.date, token, handleLogout]);

  const fetchReportLogs = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.getReportLogs(token);
      setReportLogs(data);
    } catch (err) {
      if (err.message === "UNAUTHORIZED") {
        handleLogout();
      } else {
        console.error("Error fetching report logs:", err);
      }
    }
  }, [token, handleLogout]);

  useEffect(() => {
    if (token) {
      fetchShipments();
      fetchDashboardData();
      fetchReportText();
      fetchReportLogs();
    }
  }, [token, filters, fetchShipments, fetchDashboardData, fetchReportText, fetchReportLogs]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    try {
      const data = await api.login(loginUsername, loginPassword);
      localStorage.setItem("zipaworld_token", data.token);
      localStorage.setItem("zipaworld_user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setLoginUsername("");
      setLoginPassword("");
    } catch (err) {
      setLoginError(err.message || "Failed to connect to authentication server");
    }
  };

  const updateFilter = (key, value) => {
    setFilters((currentFilters) => ({ ...currentFilters, [key]: value }));
  };

  const resetAllFilters = () => {
    setFilters({
      search: "",
      status: "all",
      mode: "all",
      alert: "all",
      date: "2026-06-16"
    });
  };

  const triggerEmailReport = async () => {
    try {
      const data = await api.sendEmailReport(filters.date, emailRecipients, token);
      alert(data.message);
      fetchReportLogs();
    } catch (err) {
      alert("Email failure: " + err.message);
    }
  };

  const copySummary = async () => {
    await navigator.clipboard.writeText(reportText);
    setCopyLabel("Copied");
    window.setTimeout(() => setCopyLabel("Copy Summary"), 1600);
  };

  const handleAddShipment = () => {
    setEditingShipment({
      shipmentId: "",
      customer: "",
      origin: "",
      destination: "",
      status: "Booked",
      bookingDate: new Date().toISOString().split("T")[0],
      eta: new Date().toISOString().split("T")[0],
      deliveredDate: "",
      delayDays: 0,
      mode: "Air",
      customsHold: false
    });
    setIsModalOpen(true);
  };

  const handleEditShipment = (shipment) => {
    setEditingShipment({
      ...shipment,
      customsHold: !!shipment.customsHold // convert 0/1 to boolean
    });
    setIsModalOpen(true);
  };

  const handleSaveShipment = async (e) => {
    e.preventDefault();
    try {
      await api.saveShipment(editingShipment, token);
      setIsModalOpen(false);
      setEditingShipment(null);
      fetchShipments();
      fetchDashboardData();
      fetchReportText();
    } catch (err) {
      alert("Error saving shipment: " + err.message);
    }
  };

  const handleExportCSV = () => {
    const downloadUrl = api.getExportCSVUrl(filters, token);
    window.open(downloadUrl);
  };

  if (!token) {
    return (
      <LoginScreen
        loginUsername={loginUsername}
        setLoginUsername={setLoginUsername}
        loginPassword={loginPassword}
        setLoginPassword={setLoginPassword}
        loginError={loginError}
        handleLogin={handleLogin}
      />
    );
  }

  const activeFiltersCount = [
    filters.search ? 1 : 0,
    filters.status !== "all" ? 1 : 0,
    filters.mode !== "all" ? 1 : 0,
    filters.alert !== "all" ? 1 : 0
  ].reduce((a, b) => a + b, 0);

  return (
    <div className="app-shell">
      {/* 1. Top Ribbon Header */}
      <Header
        user={user}
        activeFiltersCount={activeFiltersCount}
        resetAllFilters={resetAllFilters}
        handleAddShipment={handleAddShipment}
        handleExportCSV={handleExportCSV}
        handleLogout={handleLogout}
      />

      {/* 2. Power BI Page Navigation Tabs */}
      <Navigation activeView={activeView} setActiveView={setActiveView} />

      {/* 3. Main Workspace */}
      <div className="report-workspace">
        {/* Left Slicers Pane */}
        <aside className="slicers-panel">
          <div className="slicers-header">
            <h3>Report Slicers</h3>
            <button className="slicer-clear-all" onClick={resetAllFilters}>
              Reset All
            </button>
          </div>
          <div className="slicers-container">
            <Filters filters={filters} onFilterChange={updateFilter} />
          </div>
        </aside>

        {/* Right Canvas Area */}
        <main className="report-canvas">
          {activeView === "dashboard" && (
            <DashboardView
              dashboardData={dashboardData}
              shipments={shipments}
              onExport={handleExportCSV}
              focusedVisual={focusedVisual}
              setFocusedVisual={setFocusedVisual}
              onFilterChange={updateFilter}
            />
          )}

          {activeView === "shipments" && (
            <ShipmentsView
              shipments={shipments}
              user={user}
              onEditShipment={handleEditShipment}
              onExport={handleExportCSV}
              focusedVisual={focusedVisual}
              setFocusedVisual={setFocusedVisual}
            />
          )}

          {activeView === "reports" && (
            <ReportsView
              reportText={reportText}
              copyLabel={copyLabel}
              onCopy={copySummary}
              emailRecipients={emailRecipients}
              onEmailChange={setEmailRecipients}
              onSendEmail={triggerEmailReport}
              reportLogs={reportLogs}
              user={user}
              focusedVisual={focusedVisual}
              setFocusedVisual={setFocusedVisual}
            />
          )}
        </main>
      </div>

      {/* Edit/Create Shipment Modal */}
      {isModalOpen && (
        <ShipmentModal
          shipment={editingShipment}
          onChange={(field, val) => setEditingShipment((curr) => ({ ...curr, [field]: val }))}
          onClose={() => {
            setIsModalOpen(false);
            setEditingShipment(null);
          }}
          onSave={handleSaveShipment}
        />
      )}

      {/* AI Operations Copilot */}
      {token && (
        <>
          <button
            className="copilot-trigger-btn"
            onClick={() => setIsCopilotOpen((prev) => !prev)}
            aria-label="Open ZipaPilot BOT "
          >
            <span className="spark-icon">✨</span> ZipaPilot BOT
          </button>
          <ZipaPilotAI
            isOpen={isCopilotOpen}
            onClose={() => setIsCopilotOpen(false)}
            shipments={shipments}
            dashboardData={dashboardData}
          />
        </>
      )}
    </div>
  );
}

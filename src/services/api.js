

const getHeaders = (token) => {
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  login: async (username, password) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Authentication failed");
    }
    return data;
  },

  getShipments: async (filters, token) => {
    const query = new URLSearchParams({
      search: filters.search || "",
      status: filters.status || "all",
      mode: filters.mode || "all",
      alert: filters.alert || "all"
    }).toString();

    const res = await fetch(`/api/shipments?${query}`, {
      headers: getHeaders(token)
    });
    
    if (res.status === 401 || res.status === 403) {
      throw new Error("UNAUTHORIZED");
    }
    if (!res.ok) {
      throw new Error("Failed to load shipments");
    }
    return res.json();
  },

  getDashboardSummary: async (date, token) => {
    const res = await fetch(`/api/dashboard/summary?date=${date}`, {
      headers: getHeaders(token)
    });
    
    if (res.status === 401 || res.status === 403) {
      throw new Error("UNAUTHORIZED");
    }
    if (!res.ok) {
      throw new Error("Failed to load dashboard summary");
    }
    return res.json();
  },

  getDailyReportText: async (date, token) => {
    const res = await fetch(`/api/reports/daily?date=${date}`, {
      headers: getHeaders(token)
    });
    
    if (res.status === 401 || res.status === 403) {
      throw new Error("UNAUTHORIZED");
    }
    if (!res.ok) {
      throw new Error("Failed to load daily report text");
    }
    return res.text();
  },

  getReportLogs: async (token) => {
    const res = await fetch("/api/reports/logs", {
      headers: getHeaders(token)
    });
    
    if (res.status === 401 || res.status === 403) {
      throw new Error("UNAUTHORIZED");
    }
    if (!res.ok) {
      throw new Error("Failed to load report logs");
    }
    return res.json();
  },

  saveShipment: async (shipment, token) => {
    const res = await fetch("/api/shipments", {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify(shipment)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to save shipment");
    }
    return data;
  },

  sendEmailReport: async (date, recipients, token) => {
    const res = await fetch("/api/reports/email", {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify({ date, recipients })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to send email");
    }
    return data;
  },

  getExportCSVUrl: (filters, token) => {
    const query = new URLSearchParams({
      search: filters.search || "",
      status: filters.status || "all",
      mode: filters.mode || "all",
      alert: filters.alert || "all",
      token: token
    }).toString();
    return `/api/reports/export?${query}`;
  }
};

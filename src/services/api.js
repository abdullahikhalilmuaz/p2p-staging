const API_URL = "https://peerlink-backend-azpq.onrender.com/api";

const getToken = () => localStorage.getItem("token");

const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

export const api = {
  // Auth
  register: async (data) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },
  login: async (data) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Rooms
  createRoom: async (data) => {
    const res = await fetch(`${API_URL}/rooms`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(data),
    });
    return res.json();
  },
  joinRoom: async (data) => {
    const res = await fetch(`${API_URL}/rooms/join`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(data),
    });
    return res.json();
  },
  getMyRooms: async () => {
    const res = await fetch(`${API_URL}/rooms/my-rooms`, {
      headers: headers(),
    });
    return res.json();
  },

  // Transfers
  getTransfers: async (page = 1, limit = 50) => {
    const res = await fetch(
      `${API_URL}/transfers?page=${page}&limit=${limit}`,
      {
        headers: headers(),
      },
    );
    return res.json();
  },
  getRecentTransfers: async () => {
    const res = await fetch(`${API_URL}/transfers/recent`, {
      headers: headers(),
    });
    return res.json();
  },
  getTransferStats: async () => {
    const res = await fetch(`${API_URL}/transfers/stats`, {
      headers: headers(),
    });
    return res.json();
  },
  createTransfer: async (data) => {
    const res = await fetch(`${API_URL}/transfers`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(data),
    });
    return res.json();
  },
  updateTransferStatus: async (id, data) => {
    const res = await fetch(`${API_URL}/transfers/${id}/status`, {
      method: "PATCH",
      headers: headers(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Users
  getProfile: async () => {
    const res = await fetch(`${API_URL}/users/me`, {
      headers: headers(),
    });
    return res.json();
  },
  updateProfile: async (data) => {
    const res = await fetch(`${API_URL}/users/me`, {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify(data),
    });
    return res.json();
  },
};

function formatBytes(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

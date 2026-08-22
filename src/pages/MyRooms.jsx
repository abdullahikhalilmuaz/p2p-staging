import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";

export default function MyRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      const data = await api.getMyRooms();
      if (data.success) {
        setRooms(
          data.rooms.map((r) => ({
            code: r.roomCode,
            created: new Date(r.createdAt).toLocaleString("en-US", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }),
            members: r.members?.length || 0,
            expires: getExpiryTime(r.expiresAt),
            status: new Date(r.expiresAt) > new Date() ? "active" : "expired",
          })),
        );
      }
      setLoading(false);
    };
    fetchRooms();
  }, []);

  function getExpiryTime(expiresAt) {
    const diff = new Date(expiresAt) - new Date();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  }

  return (
    <div style={styles.container}>
      <div style={styles.sidebar}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>🔗</span>
          <span style={styles.logoText}>PeerLink</span>
        </div>
        <nav style={styles.sidebarNav}>
          <Link to="/dashboard" style={styles.sidebarLink}>
            Dashboard
          </Link>
          <Link to="/create-room" style={styles.sidebarLink}>
            Create Room
          </Link>
          <Link to="/join-room" style={styles.sidebarLink}>
            Join Room
          </Link>
          <Link to="/my-rooms" style={styles.sidebarLinkActive}>
            My Rooms
          </Link>
          <Link to="/history" style={styles.sidebarLink}>
            History
          </Link>
          <Link to="/profile" style={styles.sidebarLink}>
            Profile
          </Link>
          <button
            style={styles.logoutBtn}
            onClick={() => {
              localStorage.clear();
              window.location.href = "/login";
            }}
          >
            Logout
          </button>
        </nav>
      </div>

      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>My Rooms</h1>
            <p style={styles.subtitle}>Manage your created and joined rooms</p>
          </div>
          <Link to="/create-room" style={styles.createBtn}>
            + Create New Room
          </Link>
        </header>

        {loading ? (
          <p style={{ color: "#64748b" }}>Loading...</p>
        ) : rooms.length === 0 ? (
          <p style={{ color: "#64748b" }}>No rooms yet. Create one!</p>
        ) : (
          <div style={styles.roomsGrid}>
            {rooms.map((room, index) => (
              <Link
                to={`/room/${room.code}`}
                key={index}
                style={styles.roomCard}
              >
                <div style={styles.roomHeader}>
                  <div>
                    <span style={styles.roomCode}>{room.code}</span>
                    <div style={styles.roomMeta}>Created: {room.created}</div>
                  </div>
                  <span
                    style={{
                      ...styles.roomStatus,
                      ...(room.status === "active"
                        ? styles.statusActive
                        : styles.statusExpiring),
                    }}
                  >
                    {room.status === "active" ? "● Active" : "⚠️ Expired"}
                  </span>
                </div>
                <div style={styles.roomFooter}>
                  <span style={styles.roomMembers}>
                    👥 {room.members} members
                  </span>
                  <span style={styles.roomExpires}>
                    ⏱ Expires in {room.expires}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    background: "#050816",
    color: "#ffffff",
    fontFamily: "Inter, sans-serif",
  },
  sidebar: {
    width: "240px",
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    borderRight: "1px solid rgba(255,255,255,0.05)",
    padding: "30px 20px",
    position: "fixed",
    height: "100vh",
    top: 0,
    left: 0,
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "40px",
    paddingLeft: "10px",
  },
  logoIcon: { fontSize: "28px" },
  logoText: { fontSize: "22px", fontWeight: "700", color: "#ffffff" },
  sidebarNav: { display: "flex", flexDirection: "column", gap: "4px", flex: 1 },
  sidebarLink: {
    color: "#94a3b8",
    textDecoration: "none",
    padding: "12px 16px",
    borderRadius: "12px",
    fontSize: "14px",
  },
  sidebarLinkActive: {
    color: "#ffffff",
    textDecoration: "none",
    padding: "12px 16px",
    borderRadius: "12px",
    fontSize: "14px",
    background: "rgba(124, 58, 237, 0.15)",
    border: "1px solid rgba(124, 58, 237, 0.2)",
  },
  logoutBtn: {
    marginTop: "20px",
    background: "none",
    border: "none",
    color: "#ef4444",
    padding: "12px 16px",
    borderRadius: "12px",
    fontSize: "14px",
    cursor: "pointer",
    textAlign: "left",
  },
  main: { marginLeft: "240px", padding: "40px", flex: 1, maxWidth: "1200px" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
  },
  title: {
    fontSize: "32px",
    fontWeight: "700",
    marginBottom: "8px",
    background: "linear-gradient(135deg, #ffffff, #94a3b8)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: { fontSize: "16px", color: "#94a3b8" },
  createBtn: {
    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
    color: "#ffffff",
    padding: "12px 24px",
    borderRadius: "50px",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "600",
    boxShadow: "0 0 30px rgba(124, 58, 237, 0.3)",
  },
  roomsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: "20px",
  },
  roomCard: {
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    padding: "20px",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.06)",
    textDecoration: "none",
  },
  roomHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "12px",
  },
  roomCode: { fontSize: "18px", fontWeight: "600", color: "#ffffff" },
  roomMeta: { fontSize: "12px", color: "#64748b", marginTop: "4px" },
  roomStatus: {
    fontSize: "12px",
    fontWeight: "500",
    padding: "4px 12px",
    borderRadius: "50px",
  },
  statusActive: { background: "rgba(16, 185, 129, 0.15)", color: "#10B981" },
  statusExpiring: { background: "rgba(245, 158, 11, 0.15)", color: "#f59e0b" },
  roomFooter: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "13px",
    color: "#94a3b8",
    paddingTop: "12px",
    borderTop: "1px solid rgba(255,255,255,0.05)",
  },
  roomMembers: { color: "#e2e8f0" },
  roomExpires: { color: "#64748b" },
};

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import "../styles/dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [recentTransfers, setRecentTransfers] = useState([]);
  const [activeRooms, setActiveRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
  }, [token, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [transfersRes, roomsRes] = await Promise.all([
          api.getRecentTransfers(),
          api.getMyRooms(),
        ]);

        if (transfersRes.success) {
          setRecentTransfers(
            transfersRes.transfers.map((t) => ({
              name: t.filename,
              to: t.receiver?.name || "Unknown",
              size: formatBytes(t.filesize),
              date: new Date(t.createdAt).toLocaleString("en-US", {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              }),
              status: t.status,
            })),
          );
        }

        if (roomsRes.success) {
          setActiveRooms(
            roomsRes.rooms.map((r) => ({
              code: r.roomCode,
              members: r.members?.length || 0,
              expires: getExpiryTime(r.expiresAt),
            })),
          );
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  const handleCreateRoom = () => navigate("/create-room");
  const handleJoinRoom = () => navigate("/join-room");

  return (
    <div style={styles.container} className="dashboard-container">
      {/* Hamburger Menu Button */}
      <button
        style={styles.menuBtn}
        className="menu-btn"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? "✕" : "☰"}
      </button>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          style={styles.overlay}
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          ...styles.sidebar,
          transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
        }}
        className={`sidebar${sidebarOpen ? " open" : ""}`}
      >
        <div style={styles.logo} className="logo">
          <span style={styles.logoIcon}>🔗</span>
          <span style={styles.logoText}>PeerLink</span>
        </div>
        <nav style={styles.sidebarNav}>
          <Link
            to="/dashboard"
            style={styles.sidebarLinkActive}
            onClick={() => setSidebarOpen(false)}
          >
            Dashboard
          </Link>
          <Link
            to="/create-room"
            style={styles.sidebarLink}
            onClick={() => setSidebarOpen(false)}
          >
            Create Room
          </Link>
          <Link
            to="/join-room"
            style={styles.sidebarLink}
            onClick={() => setSidebarOpen(false)}
          >
            Join Room
          </Link>
          <Link
            to="/my-rooms"
            style={styles.sidebarLink}
            onClick={() => setSidebarOpen(false)}
          >
            My Rooms
          </Link>
          <Link
            to="/history"
            style={styles.sidebarLink}
            onClick={() => setSidebarOpen(false)}
          >
            History
          </Link>
          <Link
            to="/profile"
            style={styles.sidebarLink}
            onClick={() => setSidebarOpen(false)}
          >
            Profile
          </Link>
          <button
            style={styles.logoutBtn}
            className="logout-btn"
            onClick={() => {
              localStorage.clear();
              navigate("/login");
            }}
          >
            Logout
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main style={styles.main} className="main-dashboard-container">
        <header style={styles.header} className="dashboard-header">
          <div>
            <h1 style={styles.title} className="title">
              Dashboard
            </h1>
            <p style={styles.welcome} className="welcome">
              Welcome back,{" "}
              <span style={styles.userName}>{user.name || "User"}!</span> Ready
              to transfer files securely?
            </p>
          </div>
          <div style={styles.headerActions} className="header-actions">
            <span style={styles.onlineDot}>●</span>
            <span style={styles.onlineText} className="online-text">
              {user.name || "User"}
            </span>
          </div>
        </header>

        <div style={styles.quickActions} className="quick-actions">
          <div
            style={styles.actionCard}
            className="action-card"
            onClick={handleCreateRoom}
          >
            <div style={styles.actionIcon} className="action-icon">
              📁
            </div>
            <h3 style={styles.actionTitle} className="action-title">
              Create Room
            </h3>
            <p style={styles.actionDesc} className="action-desc">
              Create a new transfer room and invite others.
            </p>
            <button style={styles.actionBtn} className="action-btn">
              Create Room
            </button>
          </div>
          <div
            style={styles.actionCard}
            className="action-card"
            onClick={handleJoinRoom}
          >
            <div style={styles.actionIcon} className="action-icon">
              🚪
            </div>
            <h3 style={styles.actionTitle} className="action-title">
              Join Room
            </h3>
            <p style={styles.actionDesc} className="action-desc">
              Join an existing room using a room code or QR code.
            </p>
            <button style={styles.actionBtn} className="action-btn">
              Join Room
            </button>
          </div>
        </div>

        <div style={styles.bottomSection} className="bottom-section">
          <div style={styles.recentTransfers} className="recent-transfers">
            <div style={styles.sectionHeader} className="section-header">
              <h2 style={styles.sectionTitle} className="section-title">
                Recent Transfers
              </h2>
              <Link to="/history" style={styles.viewAll} className="view-all">
                View All →
              </Link>
            </div>
            {loading ? (
              <p style={{ color: "#64748b" }}>Loading...</p>
            ) : recentTransfers.length === 0 ? (
              <p style={{ color: "#64748b" }}>No transfers yet</p>
            ) : (
              <div style={styles.transferList}>
                {recentTransfers.map((transfer, index) => (
                  <div
                    key={index}
                    style={styles.transferItem}
                    className="transfer-item"
                  >
                    <div style={styles.transferIcon}>📄</div>
                    <div style={styles.transferInfo} className="transfer-info">
                      <div
                        style={styles.transferName}
                        className="transfer-name"
                      >
                        {transfer.name}
                      </div>
                      <div
                        style={styles.transferDetails}
                        className="transfer-details"
                      >
                        To: {transfer.to} • {transfer.size} • {transfer.date}
                      </div>
                    </div>
                    <div style={styles.transferStatus}>
                      {transfer.status === "completed" ? "✅" : "⏳"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={styles.activeRooms} className="active-rooms">
            <div style={styles.sectionHeader} className="section-header">
              <h2 style={styles.sectionTitle} className="section-title">
                Active Rooms
              </h2>
              <Link to="/my-rooms" style={styles.viewAll} className="view-all">
                View All →
              </Link>
            </div>
            {loading ? (
              <p style={{ color: "#64748b" }}>Loading...</p>
            ) : activeRooms.length === 0 ? (
              <p style={{ color: "#64748b" }}>No active rooms</p>
            ) : (
              <div style={styles.roomList}>
                {activeRooms.map((room, index) => (
                  <Link
                    to={`/room/${room.code}`}
                    key={index}
                    style={styles.roomCard}
                    className="room-card"
                  >
                    <div style={styles.roomHeader} className="room-header">
                      <span style={styles.roomCode} className="room-code">
                        {room.code}
                      </span>
                      <span style={styles.roomExpires} className="room-expires">
                        Expires in {room.expires}
                      </span>
                    </div>
                    <div style={styles.roomMembers} className="room-members">
                      👥 {room.members} members
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function formatBytes(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function getExpiryTime(expiresAt) {
  const diff = new Date(expiresAt) - new Date();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours > 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    background: "#050816",
    color: "#ffffff",
    fontFamily: "Inter, sans-serif",
  },
  menuBtn: {
    display: "none",
    position: "fixed",
    top: "16px",
    left: "16px",
    zIndex: 1001,
    background: "rgba(124, 58, 237, 0.2)",
    border: "1px solid rgba(124, 58, 237, 0.3)",
    color: "#ffffff",
    fontSize: "22px",
    padding: "8px 14px",
    borderRadius: "10px",
    cursor: "pointer",
    backdropFilter: "blur(10px)",
    transition: "all 0.3s",
  },
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.6)",
    zIndex: 998,
    backdropFilter: "blur(4px)",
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
    overflowY: "auto",
    zIndex: 999,
    transition: "transform 0.3s ease",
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
    transition: "all 0.3s",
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
    width: "100%",
  },
  main: {
    marginLeft: "240px",
    padding: "80px",
    flex: 1,
    maxWidth: "1200px",
    width: "100%",
    // background: "red",
    boxSizing: "border-box",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "40px",
    flexWrap: "wrap",
    gap: "12px",
  },
  title: {
    fontSize: "32px",
    fontWeight: "700",
    marginBottom: "8px",
    color: "#ffffff",
    letterSpacing: "-0.5px",
  },
  welcome: { fontSize: "16px", color: "#94a3b8" },
  userName: { color: "#7C3AED", fontWeight: "600" },
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "rgba(255,255,255,0.05)",
    padding: "8px 16px",
    borderRadius: "50px",
    border: "1px solid rgba(255,255,255,0.06)",
  },
  onlineDot: { color: "#10B981", fontSize: "12px" },
  onlineText: { fontSize: "14px", color: "#94a3b8" },
  quickActions: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
    marginBottom: "40px",
  },
  actionCard: {
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    padding: "30px",
    borderRadius: "20px",
    border: "1px solid rgba(255,255,255,0.06)",
    cursor: "pointer",
    transition: "all 0.3s",
    textAlign: "center",
  },
  actionIcon: { fontSize: "40px", marginBottom: "12px" },
  actionTitle: {
    fontSize: "20px",
    fontWeight: "600",
    marginBottom: "8px",
    color: "#ffffff",
  },
  actionDesc: { fontSize: "14px", color: "#94a3b8", marginBottom: "16px" },
  actionBtn: {
    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
    color: "#ffffff",
    padding: "10px 24px",
    borderRadius: "50px",
    border: "none",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "transform 0.2s",
  },
  bottomSection: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: "24px",
  },
  recentTransfers: {
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    padding: "24px",
    borderRadius: "20px",
    border: "1px solid rgba(255,255,255,0.06)",
  },
  activeRooms: {
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    padding: "24px",
    borderRadius: "20px",
    border: "1px solid rgba(255,255,255,0.06)",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    flexWrap: "wrap",
    gap: "8px",
  },
  sectionTitle: { fontSize: "18px", fontWeight: "600", color: "#ffffff" },
  viewAll: {
    color: "#7C3AED",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: "500",
  },
  transferList: { display: "flex", flexDirection: "column", gap: "12px" },
  transferItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    borderRadius: "12px",
    background: "rgba(255,255,255,0.03)",
    flexWrap: "wrap",
  },
  transferIcon: { fontSize: "24px" },
  transferInfo: { flex: 1, minWidth: "120px" },
  transferName: { fontSize: "14px", fontWeight: "500", color: "#ffffff" },
  transferDetails: { fontSize: "12px", color: "#64748b", marginTop: "2px" },
  transferStatus: { fontSize: "16px" },
  roomList: { display: "flex", flexDirection: "column", gap: "12px" },
  roomCard: {
    background: "rgba(255,255,255,0.03)",
    padding: "16px",
    borderRadius: "12px",
    textDecoration: "none",
    border: "1px solid rgba(255,255,255,0.06)",
    transition: "all 0.3s",
    display: "block",
  },
  roomHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "6px",
    flexWrap: "wrap",
    gap: "4px",
  },
  roomCode: { fontSize: "14px", fontWeight: "600", color: "#ffffff" },
  roomExpires: { fontSize: "12px", color: "#f59e0b" },
  roomMembers: { fontSize: "12px", color: "#64748b" },
};

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";

export default function Profile() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState({ name: "", email: "" });
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [autoAccept, setAutoAccept] = useState(false);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const data = await api.getProfile();
      if (data.success) {
        setUser(data.user);
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const data = await api.updateProfile(user);
    if (data.success) {
      alert("Profile updated!");
      localStorage.setItem("user", JSON.stringify(data.user));
    }
    setSaving(false);
  };

  return (
    <div style={styles.container}>
      {/* Hamburger Menu Button */}
      <button
        style={styles.menuBtn}
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? "✕" : "☰"}
      </button>

      {/* Overlay */}
      {sidebarOpen && (
        <div style={styles.overlay} onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div
        style={{
          ...styles.sidebar,
          transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
        }}
      >
        <div style={styles.logo}>
          <span style={styles.logoIcon}>🔗</span>
          <span style={styles.logoText}>PeerLink</span>
        </div>
        <nav style={styles.sidebarNav}>
          <Link
            to="/dashboard"
            style={styles.sidebarLink}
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
            style={styles.sidebarLinkActive}
            onClick={() => setSidebarOpen(false)}
          >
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

      {/* Main Content */}
      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>Profile</h1>
            <p style={styles.subtitle}>Manage your account settings</p>
          </div>
          <div style={styles.statusBadge}>
            <span style={styles.onlineDot}>●</span>
            <span style={styles.statusText}>Online</span>
          </div>
        </header>

        {loading ? (
          <p style={{ color: "#64748b" }}>Loading...</p>
        ) : (
          <div style={styles.profileGrid}>
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Account Information</h3>
              <div style={styles.formGroup}>
                <label style={styles.label}>Full Name</label>
                <input
                  type="text"
                  value={user.name || ""}
                  onChange={(e) => setUser({ ...user, name: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Email Address</label>
                <input
                  type="email"
                  value={user.email || ""}
                  onChange={(e) => setUser({ ...user, email: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Member Since</label>
                <input
                  type="text"
                  value={new Date(
                    user.createdAt || Date.now(),
                  ).toLocaleDateString("en-US", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                  style={{ ...styles.input, opacity: 0.5 }}
                  disabled
                />
              </div>
              <button
                onClick={handleSave}
                style={styles.saveBtn}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>

            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Preferences</h3>
              <div style={styles.preferenceItem}>
                <div>
                  <div style={styles.preferenceLabel}>Dark Mode</div>
                  <div style={styles.preferenceDesc}>
                    Enable dark theme across the app
                  </div>
                </div>
                <label style={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={darkMode}
                    onChange={() => setDarkMode(!darkMode)}
                  />
                  <span style={styles.toggleSlider}></span>
                </label>
              </div>
              <div style={styles.preferenceItem}>
                <div>
                  <div style={styles.preferenceLabel}>Email Notifications</div>
                  <div style={styles.preferenceDesc}>
                    Receive email updates about transfers
                  </div>
                </div>
                <label style={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={() => setNotifications(!notifications)}
                  />
                  <span style={styles.toggleSlider}></span>
                </label>
              </div>
              <div style={styles.preferenceItem}>
                <div>
                  <div style={styles.preferenceLabel}>Auto Accept Files</div>
                  <div style={styles.preferenceDesc}>
                    Automatically accept incoming files
                  </div>
                </div>
                <label style={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={autoAccept}
                    onChange={() => setAutoAccept(!autoAccept)}
                  />
                  <span style={styles.toggleSlider}></span>
                </label>
              </div>
              <div style={styles.preferenceItem}>
                <div>
                  <div style={styles.preferenceLabel}>Sound Alerts</div>
                  <div style={styles.preferenceDesc}>
                    Play sounds for transfers and events
                  </div>
                </div>
                <label style={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={soundAlerts}
                    onChange={() => setSoundAlerts(!soundAlerts)}
                  />
                  <span style={styles.toggleSlider}></span>
                </label>
              </div>
            </div>

            <div style={{ ...styles.card, gridColumn: "1 / -1" }}>
              <h3 style={styles.cardTitle}>Storage Used</h3>
              <div style={styles.storageContainer}>
                <div style={styles.storageBar}>
                  <div style={{ ...styles.storageFill, width: "32.4%" }} />
                </div>
                <div style={styles.storageInfo}>
                  <span style={styles.storageUsed}>3.24 GB</span>
                  <span style={styles.storageTotal}>/ 10 GB</span>
                </div>
              </div>
            </div>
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
    padding: "40px",
    flex: 1,
    maxWidth: "1200px",
    width: "100%",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
    flexWrap: "wrap",
    gap: "12px",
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
  statusBadge: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(16, 185, 129, 0.15)",
    padding: "8px 16px",
    borderRadius: "50px",
    border: "1px solid rgba(16, 185, 129, 0.2)",
  },
  onlineDot: { color: "#10B981", fontSize: "12px" },
  statusText: { fontSize: "14px", color: "#10B981" },
  profileGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" },
  card: {
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    padding: "24px",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.06)",
  },
  cardTitle: {
    fontSize: "18px",
    fontWeight: "600",
    marginBottom: "20px",
    color: "#e2e8f0",
  },
  formGroup: { marginBottom: "16px" },
  label: {
    display: "block",
    fontSize: "13px",
    color: "#94a3b8",
    marginBottom: "6px",
  },
  input: {
    width: "100%",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "8px",
    padding: "10px 14px",
    color: "#ffffff",
    fontSize: "14px",
    outline: "none",
  },
  saveBtn: {
    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
    color: "#ffffff",
    padding: "10px 24px",
    borderRadius: "50px",
    border: "none",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    width: "100%",
  },
  preferenceItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 0",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
  },
  preferenceLabel: { fontSize: "14px", color: "#e2e8f0" },
  preferenceDesc: { fontSize: "12px", color: "#64748b" },
  toggle: {
    position: "relative",
    display: "inline-block",
    width: "48px",
    height: "26px",
    cursor: "pointer",
  },
  toggleSlider: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(255,255,255,0.1)",
    borderRadius: "50px",
    transition: "all 0.3s",
  },
  storageContainer: { display: "flex", flexDirection: "column", gap: "8px" },
  storageBar: {
    width: "100%",
    height: "8px",
    background: "rgba(255,255,255,0.05)",
    borderRadius: "4px",
    overflow: "hidden",
  },
  storageFill: {
    height: "100%",
    background: "linear-gradient(90deg, #7C3AED, #06B6D4)",
    borderRadius: "4px",
    transition: "width 0.5s",
  },
  storageInfo: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "14px",
  },
  storageUsed: { color: "#e2e8f0" },
  storageTotal: { color: "#64748b" },
};

// Mobile responsive styles
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @media (max-width: 992px) {
    .profileGrid {
      grid-template-columns: 1fr !important;
    }
    .profileGrid .card:last-child {
      grid-column: 1 !important;
    }
    .title {
      font-size: 28px !important;
    }
    .subtitle {
      font-size: 14px !important;
    }
  }

  @media (max-width: 768px) {
    .menuBtn {
      display: block !important;
    }
    .sidebar {
      transform: translateX(-100%);
      width: 280px !important;
    }
    .sidebar.open {
      transform: translateX(0);
    }
    .main {
      margin-left: 0 !important;
      padding: 20px 16px !important;
    }
    .header {
      flex-direction: column !important;
      align-items: flex-start !important;
      padding-top: 10px !important;
    }
    .title {
      font-size: 24px !important;
    }
    .subtitle {
      font-size: 13px !important;
    }
    .statusBadge {
      align-self: flex-start !important;
    }
    .card {
      padding: 18px !important;
    }
    .cardTitle {
      font-size: 16px !important;
    }
    .profileGrid {
      gap: 16px !important;
    }
    .input {
      font-size: 13px !important;
      padding: 8px 12px !important;
    }
    .saveBtn {
      font-size: 13px !important;
      padding: 10px !important;
    }
    .preferenceLabel {
      font-size: 13px !important;
    }
    .preferenceDesc {
      font-size: 11px !important;
    }
    .storageInfo {
      font-size: 13px !important;
    }
  }

  @media (max-width: 480px) {
    .menuBtn {
      top: 12px;
      left: 12px;
      font-size: 18px;
      padding: 6px 12px;
    }
    .main {
      padding: 16px 12px !important;
    }
    .title {
      font-size: 20px !important;
    }
    .subtitle {
      font-size: 12px !important;
    }
    .statusBadge {
      padding: 4px 12px !important;
    }
    .statusText {
      font-size: 12px !important;
    }
    .onlineDot {
      font-size: 10px !important;
    }
    .card {
      padding: 14px !important;
      border-radius: 14px !important;
    }
    .cardTitle {
      font-size: 15px !important;
      margin-bottom: 14px !important;
    }
    .formGroup {
      margin-bottom: 12px !important;
    }
    .label {
      font-size: 12px !important;
    }
    .input {
      font-size: 12px !important;
      padding: 8px 10px !important;
    }
    .saveBtn {
      font-size: 12px !important;
      padding: 8px !important;
    }
    .preferenceItem {
      padding: 10px 0 !important;
    }
    .preferenceLabel {
      font-size: 12px !important;
    }
    .preferenceDesc {
      font-size: 10px !important;
    }
    .toggle {
      width: 40px !important;
      height: 22px !important;
    }
    .storageInfo {
      font-size: 12px !important;
    }
    .storageBar {
      height: 6px !important;
    }
    .sidebar {
      width: 260px !important;
      padding: 20px 16px !important;
    }
    .logoText {
      font-size: 18px !important;
    }
    .logoIcon {
      font-size: 22px !important;
    }
    .sidebarLink, .sidebarLinkActive {
      font-size: 13px !important;
      padding: 10px 14px !important;
    }
    .logoutBtn {
      font-size: 13px !important;
      padding: 10px 14px !important;
    }
  }
`;
document.head.appendChild(styleSheet);

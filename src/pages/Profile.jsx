import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";

export default function Profile() {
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
          <Link to="/my-rooms" style={styles.sidebarLink}>
            My Rooms
          </Link>
          <Link to="/history" style={styles.sidebarLink}>
            History
          </Link>
          <Link to="/profile" style={styles.sidebarLinkActive}>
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

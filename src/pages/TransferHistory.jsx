import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";

export default function TransferHistory() {
  const [transfers, setTransfers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    sent: 0,
    received: 0,
    totalSize: "0 GB",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [transfersData, statsData] = await Promise.all([
          api.getTransfers(),
          api.getTransferStats(),
        ]);

        if (transfersData.success) {
          setTransfers(
            transfersData.transfers.map((t) => ({
              name: t.filename,
              type: t.mimeType.split("/")[1]?.toUpperCase() || "FILE",
              to: t.receiver?.name || "Unknown",
              from: t.sender?.name || "Unknown",
              size: formatBytes(t.filesize),
              date: new Date(t.createdAt).toLocaleString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }),
              status: t.status.charAt(0).toUpperCase() + t.status.slice(1),
              integrity: t.sha256 ? "Verified" : "—",
              isSent:
                t.sender?._id ===
                JSON.parse(localStorage.getItem("user") || "{}").id,
            })),
          );
        }

        if (statsData.success) {
          setStats({
            total: statsData.stats.total,
            sent: statsData.stats.sent,
            received: statsData.stats.received,
            totalSize: statsData.stats.totalSize,
          });
        }
      } catch (error) {
        console.error("Error fetching history:", error);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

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
          <Link to="/history" style={styles.sidebarLinkActive}>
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
            <h1 style={styles.title}>Transfer History</h1>
            <p style={styles.subtitle}>View all your past file transfers</p>
          </div>
        </header>

        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.total}</div>
            <div style={styles.statLabel}>Total Transfers</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.sent}</div>
            <div style={styles.statLabel}>Files Sent</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.received}</div>
            <div style={styles.statLabel}>Files Received</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats.totalSize}</div>
            <div style={styles.statLabel}>Total Size</div>
          </div>
        </div>

        <div style={styles.tableContainer}>
          {loading ? (
            <p
              style={{ color: "#64748b", textAlign: "center", padding: "40px" }}
            >
              Loading...
            </p>
          ) : transfers.length === 0 ? (
            <p
              style={{ color: "#64748b", textAlign: "center", padding: "40px" }}
            >
              No transfers yet
            </p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeader}>
                  <th style={styles.th}>File Name</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>From / To</th>
                  <th style={styles.th}>Size</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Integrity</th>
                </tr>
              </thead>
              <tbody>
                {transfers.map((transfer, index) => (
                  <tr key={index} style={styles.tr}>
                    <td style={styles.td}>
                      <span style={styles.fileIcon}>📄</span>
                      {transfer.name}
                    </td>
                    <td style={styles.td}>{transfer.type}</td>
                    <td style={styles.td}>
                      {transfer.isSent
                        ? `To: ${transfer.to}`
                        : `From: ${transfer.from}`}
                    </td>
                    <td style={styles.td}>{transfer.size}</td>
                    <td style={styles.td}>{transfer.date}</td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.statusBadge,
                          ...(transfer.status === "Completed"
                            ? styles.statusCompleted
                            : transfer.status === "Failed"
                              ? styles.statusFailed
                              : styles.statusPending),
                        }}
                      >
                        {transfer.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {transfer.integrity === "Verified" ? "✅ Verified" : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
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
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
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
  header: { marginBottom: "30px" },
  title: {
    fontSize: "32px",
    fontWeight: "700",
    marginBottom: "8px",
    background: "linear-gradient(135deg, #ffffff, #94a3b8)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: { fontSize: "16px", color: "#94a3b8" },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "16px",
    marginBottom: "30px",
  },
  statCard: {
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    padding: "20px",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.06)",
    textAlign: "center",
  },
  statValue: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#7C3AED",
    marginBottom: "4px",
  },
  statLabel: { fontSize: "13px", color: "#94a3b8" },
  tableContainer: {
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.06)",
    overflow: "auto",
    padding: "20px",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  tableHeader: { borderBottom: "1px solid rgba(255,255,255,0.06)" },
  th: {
    textAlign: "left",
    padding: "12px 16px",
    fontSize: "12px",
    fontWeight: "600",
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  tr: { borderBottom: "1px solid rgba(255,255,255,0.03)" },
  td: { padding: "12px 16px", fontSize: "14px", color: "#e2e8f0" },
  fileIcon: { marginRight: "8px" },
  statusBadge: {
    padding: "4px 12px",
    borderRadius: "50px",
    fontSize: "12px",
    fontWeight: "500",
  },
  statusCompleted: { background: "rgba(16, 185, 129, 0.15)", color: "#10B981" },
  statusFailed: { background: "rgba(239, 68, 68, 0.15)", color: "#ef4444" },
  statusPending: { background: "rgba(245, 158, 11, 0.15)", color: "#f59e0b" },
};

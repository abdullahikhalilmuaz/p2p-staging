import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function JoinRoom() {
  const navigate = useNavigate();
  const [roomCode, setRoomCode] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);
  const token = localStorage.getItem("token");

  const handleJoinRoom = async () => {
    if (!roomCode.trim()) {
      setError("Please enter a room code");
      return;
    }

    try {
      const res = await fetch(
        "https://peerlink-backend-azpq.onrender.com/api/rooms/join",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ roomCode: roomCode.trim().toUpperCase() }),
        },
      );
      const data = await res.json();

      if (data.success) {
        navigate(`/room/${roomCode.trim().toUpperCase()}`);
      } else {
        setError(data.message || "Failed to join room");
      }
    } catch (error) {
      setError("Failed to join room. Please try again.");
    }
  };

  const handleScanQR = () => {
    setIsScanning(true);
    setError("");

    setTimeout(() => {
      const mockScannedCode = "ROOM-8X7K2";
      setRoomCode(mockScannedCode);
      setIsScanning(false);
      alert(`QR Code scanned! Room: ${mockScannedCode}`);
    }, 2000);
  };

  return (
    <div style={styles.container}>
      <Link to="/dashboard" style={styles.backLink}>
        ← Back to Dashboard
      </Link>

      <div style={styles.mainContainer}>
        {/* Left Panel - Join Form */}
        <div style={styles.formPanel}>
          <h1 style={styles.title}>Join a Room</h1>
          <p style={styles.subtitle}>
            Enter a room code or scan a QR code to join instantly.
          </p>

          <div style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Enter Room Code</label>
              <div style={styles.inputWrapper}>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => {
                    setRoomCode(e.target.value.toUpperCase());
                    setError("");
                  }}
                  placeholder="ROOM-XXXX"
                  style={styles.input}
                  maxLength={10}
                />
              </div>
              {error && <p style={styles.error}>{error}</p>}
            </div>

            <button onClick={handleJoinRoom} style={styles.joinBtn}>
              Join Room
            </button>

            <div style={styles.divider}>
              <span style={styles.dividerLine}></span>
              <span style={styles.dividerText}>OR</span>
              <span style={styles.dividerLine}></span>
            </div>

            <button
              onClick={handleScanQR}
              style={styles.scanBtn}
              disabled={isScanning}
            >
              <span style={styles.scanIcon}>📷</span>
              {isScanning ? "Scanning..." : "Scan QR Code"}
            </button>
          </div>
        </div>

        {/* Right Panel - QR Scanner Visual */}
        <div style={styles.scannerPanel}>
          <div style={styles.scannerCard}>
            <div style={styles.scannerGlow} />
            <div style={styles.scannerFrame}>
              <div style={{ ...styles.scannerCorner, ...styles.cornerTL }} />
              <div style={{ ...styles.scannerCorner, ...styles.cornerTR }} />
              <div style={{ ...styles.scannerCorner, ...styles.cornerBL }} />
              <div style={{ ...styles.scannerCorner, ...styles.cornerBR }} />
              <div style={styles.scannerIcon}>📷</div>
              <p style={styles.scannerText}>
                Position the QR code
                <br />
                within the frame
              </p>
              {isScanning && <div style={styles.scanningLine} />}
            </div>
            <p style={styles.scannerSubtext}>
              {isScanning ? "Scanning..." : "Ready to scan"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "#050816",
    color: "#ffffff",
    fontFamily: "Inter, sans-serif",
    padding: "40px 20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  backLink: {
    color: "#94a3b8",
    textDecoration: "none",
    fontSize: "14px",
    alignSelf: "flex-start",
    maxWidth: "1100px",
    width: "100%",
    marginBottom: "20px",
    transition: "color 0.3s",
  },
  mainContainer: {
    maxWidth: "1100px",
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "40px",
    alignItems: "center",
  },
  formPanel: {
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    padding: "40px",
    borderRadius: "20px",
    border: "1px solid rgba(255,255,255,0.06)",
  },
  title: {
    fontSize: "32px",
    fontWeight: "700",
    marginBottom: "8px",
    background: "linear-gradient(135deg, #ffffff, #94a3b8)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: {
    fontSize: "16px",
    color: "#94a3b8",
    marginBottom: "30px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  label: {
    fontSize: "14px",
    fontWeight: "500",
    color: "#e2e8f0",
  },
  inputWrapper: {
    position: "relative",
  },
  input: {
    width: "100%",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px",
    padding: "14px 16px",
    color: "#ffffff",
    fontSize: "18px",
    fontWeight: "600",
    letterSpacing: "2px",
    outline: "none",
    transition: "border-color 0.3s",
    textTransform: "uppercase",
  },
  error: {
    color: "#ef4444",
    fontSize: "13px",
    marginTop: "4px",
  },
  joinBtn: {
    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
    color: "#ffffff",
    padding: "16px",
    borderRadius: "50px",
    border: "none",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s",
    boxShadow: "0 0 30px rgba(124, 58, 237, 0.3)",
  },
  divider: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    margin: "8px 0",
  },
  dividerLine: {
    flex: 1,
    height: "1px",
    background: "rgba(255,255,255,0.1)",
  },
  dividerText: {
    color: "#64748b",
    fontSize: "13px",
    fontWeight: "500",
  },
  scanBtn: {
    background: "rgba(255,255,255,0.05)",
    color: "#ffffff",
    padding: "16px",
    borderRadius: "50px",
    border: "1px solid rgba(255,255,255,0.1)",
    fontSize: "16px",
    fontWeight: "500",
    cursor: "pointer",
    transition: "all 0.3s",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
  },
  scanIcon: {
    fontSize: "20px",
  },
  scannerPanel: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  scannerCard: {
    position: "relative",
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    padding: "40px",
    borderRadius: "20px",
    border: "1px solid rgba(255,255,255,0.06)",
    textAlign: "center",
    width: "100%",
    maxWidth: "400px",
  },
  scannerGlow: {
    position: "absolute",
    top: "-30%",
    left: "-30%",
    width: "160%",
    height: "160%",
    background:
      "radial-gradient(circle, rgba(6, 182, 212, 0.08) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  scannerFrame: {
    position: "relative",
    width: "240px",
    height: "240px",
    margin: "0 auto",
    background: "rgba(255,255,255,0.02)",
    borderRadius: "20px",
    border: "2px solid rgba(6, 182, 212, 0.2)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
  },
  scannerCorner: {
    position: "absolute",
    width: "20px",
    height: "20px",
    borderColor: "#06B6D4",
    borderStyle: "solid",
    borderWidth: "0",
  },
  cornerTL: {
    top: "-2px",
    left: "-2px",
    borderTopWidth: "3px",
    borderLeftWidth: "3px",
    borderRadius: "4px 0 0 0",
  },
  cornerTR: {
    top: "-2px",
    right: "-2px",
    borderTopWidth: "3px",
    borderRightWidth: "3px",
    borderRadius: "0 4px 0 0",
  },
  cornerBL: {
    bottom: "-2px",
    left: "-2px",
    borderBottomWidth: "3px",
    borderLeftWidth: "3px",
    borderRadius: "0 0 0 4px",
  },
  cornerBR: {
    bottom: "-2px",
    right: "-2px",
    borderBottomWidth: "3px",
    borderRightWidth: "3px",
    borderRadius: "0 0 4px 0",
  },
  scannerIcon: {
    fontSize: "48px",
    opacity: 0.5,
  },
  scannerText: {
    fontSize: "14px",
    color: "#94a3b8",
    lineHeight: "1.6",
  },
  scanningLine: {
    position: "absolute",
    top: "20%",
    left: "10%",
    width: "80%",
    height: "2px",
    background: "linear-gradient(90deg, transparent, #06B6D4, transparent)",
    animation: "scan 2s ease-in-out infinite",
    boxShadow: "0 0 20px rgba(6, 182, 212, 0.3)",
  },
  scannerSubtext: {
    marginTop: "16px",
    fontSize: "13px",
    color: "#64748b",
  },
};

// Add CSS animations
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes scan {
    0% { top: 20%; }
    50% { top: 70%; }
    100% { top: 20%; }
  }

  @media (max-width: 992px) {
    .mainContainer {
      grid-template-columns: 1fr !important;
      gap: 24px !important;
    }
    .formPanel {
      order: 1 !important;
    }
    .scannerPanel {
      order: 2 !important;
    }
    .scannerCard {
      max-width: 100% !important;
      padding: 24px !important;
    }
    .scannerFrame {
      width: 200px !important;
      height: 200px !important;
    }
    .scannerIcon {
      font-size: 36px !important;
    }
    .scannerText {
      font-size: 12px !important;
    }
    .title {
      font-size: 28px !important;
    }
    .subtitle {
      font-size: 14px !important;
    }
    .formPanel {
      padding: 30px !important;
    }
  }

  @media (max-width: 768px) {
    .container {
      padding: 20px 12px !important;
    }
    .formPanel {
      padding: 24px !important;
    }
    .title {
      font-size: 24px !important;
    }
    .subtitle {
      font-size: 13px !important;
    }
    .input {
      font-size: 16px !important;
      padding: 12px 14px !important;
    }
    .joinBtn, .scanBtn {
      padding: 14px !important;
      font-size: 14px !important;
    }
    .scannerFrame {
      width: 180px !important;
      height: 180px !important;
    }
    .scannerIcon {
      font-size: 32px !important;
    }
    .scannerCard {
      padding: 20px !important;
    }
    .scannerSubtext {
      font-size: 12px !important;
    }
    .backLink {
      font-size: 13px !important;
    }
    .dividerText {
      font-size: 12px !important;
    }
  }

  @media (max-width: 480px) {
    .container {
      padding: 16px 10px !important;
    }
    .formPanel {
      padding: 18px !important;
      border-radius: 16px !important;
    }
    .title {
      font-size: 20px !important;
    }
    .subtitle {
      font-size: 12px !important;
      margin-bottom: 20px !important;
    }
    .label {
      font-size: 12px !important;
    }
    .input {
      font-size: 14px !important;
      padding: 10px 12px !important;
      letter-spacing: 1px !important;
    }
    .joinBtn, .scanBtn {
      padding: 12px !important;
      font-size: 13px !important;
    }
    .scannerFrame {
      width: 150px !important;
      height: 150px !important;
    }
    .scannerIcon {
      font-size: 28px !important;
    }
    .scannerText {
      font-size: 11px !important;
    }
    .scannerCard {
      padding: 16px !important;
      border-radius: 16px !important;
    }
    .scannerSubtext {
      font-size: 11px !important;
      margin-top: 12px !important;
    }
    .scanIcon {
      font-size: 16px !important;
    }
    .error {
      font-size: 12px !important;
    }
    .backLink {
      font-size: 12px !important;
    }
    .divider {
      gap: 10px !important;
    }
    .dividerText {
      font-size: 11px !important;
    }
  }
`;
document.head.appendChild(styleSheet);

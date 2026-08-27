import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import QRCode from "qrcode";

export default function CreateRoom() {
  const navigate = useNavigate();
  const [roomName, setRoomName] = useState("My Project Room");
  const [expiry, setExpiry] = useState("24 Hours");
  const [roomCreated, setRoomCreated] = useState(false);
  const [roomCode, setRoomCode] = useState("ROOM-8X7K2");
  const [expiryDate, setExpiryDate] = useState("22 Aug 2026, 10:30 AM");
  const qrRef = useRef(null);
  const token = localStorage.getItem("token");

  // Generate QR code when room is created
  useEffect(() => {
    if (roomCreated && qrRef.current) {
      QRCode.toCanvas(
        qrRef.current,
        `http://localhost:5173/join/${roomCode}`,
        {
          width: 200,
          margin: 2,
          color: {
            dark: "#7C3AED",
            light: "#050816",
          },
        },
        function (error) {
          if (error) console.error(error);
          console.log("QR code generated!");
        },
      );
    }
  }, [roomCreated, roomCode]);

  const handleCreateRoom = async () => {
    // Simulate room creation - Replace with actual API call
    try {
      const res = await fetch(
        "https://peerlink-backend-azpq.onrender.com/api/rooms",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: roomName || "Untitled Room",
            expiryHours:
              expiry === "1 Hour"
                ? 1
                : expiry === "24 Hours"
                  ? 24
                  : expiry === "7 Days"
                    ? 168
                    : 720,
          }),
        },
      );
      const data = await res.json();
      if (data.success) {
        setRoomCode(data.room.roomCode);
        setExpiryDate(
          new Date(data.room.expiresAt).toLocaleString("en-US", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        );
        setRoomCreated(true);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Create room error:", error);
      // Fallback: use mock data
      setRoomCode("ROOM-8X7K2");
      setExpiryDate("22 Aug 2026, 10:30 AM");
      setRoomCreated(true);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
    alert("Room code copied!");
  };

  const handleDownloadQR = () => {
    if (qrRef.current) {
      const url = qrRef.current.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `${roomCode}-qr.png`;
      a.click();
    }
  };

  return (
    <div style={styles.container}>
      {/* Back Button */}
      <Link to="/dashboard" style={styles.backLink}>
        ← Back to Dashboard
      </Link>

      {!roomCreated ? (
        // Create Room Form
        <div style={styles.formContainer}>
          <h1 style={styles.title}>Create New Room</h1>
          <p style={styles.subtitle}>
            Set up your room and share the code or QR with others.
          </p>

          <div style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Room Name (Optional)</label>
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                style={styles.input}
                placeholder="My Project Room"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Room Expiry</label>
              <select
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                style={styles.select}
              >
                <option value="1 Hour">1 Hour</option>
                <option value="24 Hours">24 Hours</option>
                <option value="7 Days">7 Days</option>
                <option value="30 Days">30 Days</option>
              </select>
            </div>

            <div style={styles.expiryPreview}>
              <p style={styles.expiryLabel}>Room will expire on:</p>
              <p style={styles.expiryDate}>22 Aug 2026, 10:30 AM</p>
            </div>

            <button onClick={handleCreateRoom} style={styles.createBtn}>
              Create Room
            </button>
          </div>
        </div>
      ) : (
        // Room Created Success
        <div style={styles.successContainer}>
          <div style={styles.glowEffect} />
          <div style={styles.successCard}>
            <div style={styles.successEmoji}>🎉</div>
            <h2 style={styles.successTitle}>Your Room Is Ready!</h2>
            <p style={styles.successSubtitle}>
              Share this code or QR with others to join.
            </p>

            <div style={styles.codeSection}>
              <div style={styles.roomCodeDisplay}>
                <span style={styles.roomCodeText}>{roomCode}</span>
                <button onClick={handleCopyCode} style={styles.copyBtn}>
                  📋
                </button>
              </div>
            </div>

            <div style={styles.qrSection}>
              <div style={styles.qrWrapper}>
                <canvas ref={qrRef} style={styles.qrCanvas} />
                <div style={styles.qrGlow} />
              </div>
              <button onClick={handleDownloadQR} style={styles.downloadQrBtn}>
                Download QR Code
              </button>
            </div>

            <button
              onClick={() => navigate(`/room/${roomCode}`)}
              style={styles.goToRoomBtn}
            >
              Go to Room →
            </button>
          </div>
        </div>
      )}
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
    maxWidth: "600px",
    width: "100%",
    marginBottom: "20px",
    transition: "color 0.3s",
  },
  formContainer: {
    maxWidth: "600px",
    width: "100%",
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
    gap: "24px",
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
  input: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px",
    padding: "14px 16px",
    color: "#ffffff",
    fontSize: "16px",
    outline: "none",
    transition: "border-color 0.3s",
  },
  select: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px",
    padding: "14px 16px",
    color: "#ffffff",
    fontSize: "16px",
    outline: "none",
    transition: "border-color 0.3s",
    appearance: "none",
    cursor: "pointer",
  },
  expiryPreview: {
    background: "rgba(124, 58, 237, 0.05)",
    padding: "16px",
    borderRadius: "12px",
    border: "1px solid rgba(124, 58, 237, 0.1)",
  },
  expiryLabel: {
    fontSize: "13px",
    color: "#94a3b8",
    marginBottom: "4px",
  },
  expiryDate: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#7C3AED",
  },
  createBtn: {
    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
    color: "#ffffff",
    padding: "16px",
    borderRadius: "50px",
    border: "none",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s",
    marginTop: "8px",
    boxShadow: "0 0 30px rgba(124, 58, 237, 0.3)",
  },
  successContainer: {
    maxWidth: "600px",
    width: "100%",
    position: "relative",
  },
  glowEffect: {
    position: "absolute",
    top: "-50%",
    left: "-50%",
    width: "200%",
    height: "200%",
    background:
      "radial-gradient(circle, rgba(124, 58, 237, 0.15) 0%, transparent 70%)",
    animation: "pulse 3s ease-in-out infinite",
    pointerEvents: "none",
  },
  successCard: {
    position: "relative",
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    padding: "40px",
    borderRadius: "20px",
    border: "1px solid rgba(124, 58, 237, 0.2)",
    textAlign: "center",
    boxShadow: "0 0 60px rgba(124, 58, 237, 0.1)",
  },
  successEmoji: {
    fontSize: "56px",
    marginBottom: "12px",
  },
  successTitle: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: "8px",
  },
  successSubtitle: {
    fontSize: "16px",
    color: "#94a3b8",
    marginBottom: "30px",
  },
  codeSection: {
    marginBottom: "30px",
  },
  roomCodeDisplay: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    background: "rgba(124, 58, 237, 0.1)",
    padding: "16px 24px",
    borderRadius: "50px",
    border: "1px solid rgba(124, 58, 237, 0.2)",
    maxWidth: "300px",
    margin: "0 auto",
  },
  roomCodeText: {
    fontSize: "24px",
    fontWeight: "700",
    letterSpacing: "2px",
    color: "#7C3AED",
  },
  copyBtn: {
    background: "rgba(255,255,255,0.1)",
    border: "none",
    borderRadius: "8px",
    padding: "6px 12px",
    fontSize: "18px",
    cursor: "pointer",
    transition: "background 0.3s",
  },
  qrSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
    marginBottom: "30px",
  },
  qrWrapper: {
    position: "relative",
    padding: "20px",
    background: "rgba(255,255,255,0.05)",
    borderRadius: "16px",
    border: "1px solid rgba(124, 58, 237, 0.15)",
  },
  qrCanvas: {
    width: "180px",
    height: "180px",
    display: "block",
  },
  qrGlow: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "220px",
    height: "220px",
    background:
      "radial-gradient(circle, rgba(124, 58, 237, 0.2) 0%, transparent 70%)",
    pointerEvents: "none",
    borderRadius: "16px",
  },
  downloadQrBtn: {
    background: "rgba(255,255,255,0.05)",
    color: "#ffffff",
    padding: "10px 24px",
    borderRadius: "50px",
    border: "1px solid rgba(255,255,255,0.1)",
    fontSize: "14px",
    cursor: "pointer",
    transition: "all 0.3s",
  },
  goToRoomBtn: {
    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
    color: "#ffffff",
    padding: "14px 40px",
    borderRadius: "50px",
    border: "none",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s",
    boxShadow: "0 0 30px rgba(124, 58, 237, 0.3)",
  },
};

// Add CSS animation
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes pulse {
    0%, 100% { opacity: 0.5; transform: scale(1); }
    50% { opacity: 1; transform: scale(1.1); }
  }
`;
document.head.appendChild(styleSheet);

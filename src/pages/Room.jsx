import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import io from "socket.io-client";

// FIX: backend URL now comes from an env var, with your Render URL as a fallback
// so nothing breaks if the env var isn't set. On Vercel, set VITE_BACKEND_URL
// in your project's Environment Variables to your Render backend URL.
const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL ||
  "https://peerlink-backend-azpq.onrender.com";

export default function Room() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");
  const [members, setMembers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [connectedPeers, setConnectedPeers] = useState([]);
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferName, setTransferName] = useState("");
  const [roomInfo] = useState({
    createdBy: user.name || "Muaz",
    createdAt: new Date().toLocaleString(),
    expiresIn: "23h 45m 10s",
  });

  const socketRef = useRef();
  const peerConnections = useRef({});
  const dataChannels = useRef({});

  const iceServers = [
    {
      urls: "stun:jb-turn1.xirsys.com",
    },
    {
      username:
        "MjqyCxsmAcz0CQDjk2OZV30d7PIMzmD7KS9J9Zn7zb2mSobKu5gKNMQpON-zmRzQAAAAAGqJZ0BBYmR1bGxhaGk=",
      credential: "2919622a-9e09-11f1-a3d0-b258a05ff34b",
      urls: [
        "turn:jb-turn1.xirsys.com:80?transport=udp",
        "turn:jb-turn1.xirsys.com:3478?transport=udp",
        "turn:jb-turn1.xirsys.com:80?transport=tcp",
        "turn:jb-turn1.xirsys.com:3478?transport=tcp",
        "turns:jb-turn1.xirsys.com:443?transport=tcp",
        "turns:jb-turn1.xirsys.com:5349?transport=tcp",
      ],
    },
  ];

  const setupDataChannel = (channel, peerId) => {
    channel.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "file") {
        console.log(`📥 Received chunk ${data.sequence}/${data.total}`);
        if (!window.fileChunks) {
          window.fileChunks = [];
          window.fileName = data.filename;
          window.totalChunks = data.total;
        }
        window.fileChunks.push(new Uint8Array(data.chunk));
        setProgress((window.fileChunks.length / window.totalChunks) * 100);
        if (data.sequence === data.total) {
          const totalLength = window.fileChunks.reduce(
            (acc, chunk) => acc + chunk.length,
            0,
          );
          const fileData = new Uint8Array(totalLength);
          let position = 0;
          for (const chunk of window.fileChunks) {
            fileData.set(chunk, position);
            position += chunk.length;
          }
          const blob = new Blob([fileData]);
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = window.fileName;
          a.click();
          alert(`File received: ${window.fileName}`);
          window.fileChunks = null;
          window.fileName = null;
          window.totalChunks = null;
          setProgress(0);
          setIsTransferring(false);
        }
      } else if (data.type === "message") {
        setMessages((prev) => [
          ...prev,
          `Peer ${peerId.substring(0, 6)}: ${data.text}`,
        ]);
      }
    };

    channel.onopen = () => {
      console.log("✅ Data channel OPEN with:", peerId);
      setConnectedPeers((prev) => [...new Set([...prev, peerId])]);
    };

    channel.onclose = () => {
      console.log("🔴 Data channel closed with:", peerId);
      setConnectedPeers((prev) => prev.filter((id) => id !== peerId));
    };
  };

  const connectToPeer = async (peerId) => {
    if (peerConnections.current[peerId]) {
      console.log("Already connected to peer:", peerId);
      return;
    }
    console.log("🔗 Connecting to peer:", peerId);
    const pc = new RTCPeerConnection({ iceServers });
    // FIX: register the pc immediately, not after the async offer exchange.
    // Previously this was only set at the end of the try block below, which
    // left a window where an incoming offer from the same peer (glare) would
    // create a second, separate RTCPeerConnection for the same peer ID —
    // whichever one lost the race to write peerConnections.current[peerId]
    // never got its remote description set, causing ICE candidates to pile
    // up against a dead connection and eventually time out.
    peerConnections.current[peerId] = pc;
    const channel = pc.createDataChannel("fileTransfer");
    dataChannels.current[peerId] = channel;
    setupDataChannel(channel, peerId);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current.emit("ice-candidate", {
          roomId: roomCode,
          candidate: event.candidate,
        });
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log("ICE state for", peerId, ":", pc.iceConnectionState);
      if (
        pc.iceConnectionState === "connected" ||
        pc.iceConnectionState === "completed"
      ) {
        console.log("✅ P2P connected with:", peerId);
        setConnectedPeers((prev) => [...new Set([...prev, peerId])]);
      }
    };

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socketRef.current.emit("offer", {
        roomId: roomCode,
        offer: pc.localDescription,
      });
    } catch (error) {
      console.error("❌ Error creating offer:", error);
      pc.close();
      delete peerConnections.current[peerId];
      delete dataChannels.current[peerId];
    }
  };

  useEffect(() => {
    console.log("🔵 Room mounted for:", roomCode);

    socketRef.current = io(BACKEND_URL, {
      auth: { token },
    });

    socketRef.current.on("connect", () => {
      console.log("🟢 Socket connected:", socketRef.current.id);
      socketRef.current.emit("join-room", roomCode);
      socketRef.current.emit("user-online", user.id);
    });

    socketRef.current.on("existing-members", (memberIds) => {
      console.log("👥 Existing members:", memberIds);
      setMembers(memberIds);
    });

    socketRef.current.on("user-joined", (peerId) => {
      console.log("👤 New member joined:", peerId);
      setMembers((prev) => [...new Set([...prev, peerId])]);
      if (peerId !== socketRef.current.id) {
        setTimeout(() => connectToPeer(peerId), 500);
      }
    });

    socketRef.current.on("offer", async ({ from, offer }) => {
      const existingPc = peerConnections.current[from];

      if (existingPc) {
        // FIX: glare — both peers tried to connect to each other at the same
        // time, so we already have our own pc/offer out for `from`. Instead
        // of just dropping their offer (which left the other side's pc
        // permanently waiting on a remote description that never arrives),
        // decide deterministically who backs off by comparing socket IDs.
        // Both sides run this same comparison, so they always agree.
        const weArePolite = socketRef.current.id < from;
        if (!weArePolite) {
          console.log(
            "⏭️ Glare with",
            from,
            "- keeping our own offer, ignoring theirs",
          );
          return;
        }
        console.log(
          "🔁 Glare with",
          from,
          "- backing off, closing our offer and accepting theirs",
        );
        existingPc.close();
        delete peerConnections.current[from];
        delete dataChannels.current[from];
      }

      console.log("📥 Offer from:", from);
      const pc = new RTCPeerConnection({ iceServers });
      peerConnections.current[from] = pc; // register immediately, same reasoning as connectToPeer

      pc.ondatachannel = (event) => {
        console.log("📦 Data channel from:", from);
        const channel = event.channel;
        dataChannels.current[from] = channel;
        setupDataChannel(channel, from);
        setConnectedPeers((prev) => [...new Set([...prev, from])]);
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socketRef.current.emit("ice-candidate", {
            roomId: roomCode,
            candidate: event.candidate,
          });
        }
      };

      pc.oniceconnectionstatechange = () => {
        console.log("ICE state for", from, ":", pc.iceConnectionState);
        if (
          pc.iceConnectionState === "connected" ||
          pc.iceConnectionState === "completed"
        ) {
          console.log("✅ P2P connected with:", from);
          setConnectedPeers((prev) => [...new Set([...prev, from])]);
        }
      };

      try {
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socketRef.current.emit("answer", {
          roomId: roomCode,
          answer: pc.localDescription,
        });
      } catch (error) {
        console.error("❌ Offer handler error:", error);
        pc.close();
        delete peerConnections.current[from];
        delete dataChannels.current[from];
      }
    });

    socketRef.current.on("answer", async ({ from, answer }) => {
      console.log("📥 Answer from:", from);
      const pc = peerConnections.current[from];
      if (!pc) {
        console.log("❌ No PC found for:", from);
        return;
      }
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
        console.log("✅ Remote description set for:", from);
      } catch (error) {
        console.error("❌ Answer handler error:", error);
        pc.close();
        delete peerConnections.current[from];
      }
    });

    // Wait for remote description before adding ICE candidates
    socketRef.current.on("ice-candidate", async ({ from, candidate }) => {
      const pc = peerConnections.current[from];
      if (!pc) return;

      // FIX: original loop was missing braces, so `await`/`attempts++` ran
      // outside the loop body — meaning the loop never actually waited and
      // could spin forever (freezing the tab) if the remote description
      // wasn't set yet. This is very likely to happen on a real deployment
      // (network latency) even if it never showed up on localhost.
      let attempts = 0;
      while (!pc.remoteDescription && attempts < 100) {
        console.log(
          "ICE received from",
          from,
          "remoteDescription:",
          !!pc.remoteDescription,
        );
        await new Promise((resolve) => setTimeout(resolve, 100));
        attempts++;
      }

      if (!pc.remoteDescription) {
        console.log("❌ Timeout waiting for remote description");
        return;
      }

      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
        console.log("✅ ICE candidate added for:", from);
      } catch (error) {
        console.error("❌ ICE candidate error:", error);
      }
    });

    return () => {
      socketRef.current.disconnect();
      Object.values(peerConnections.current).forEach((pc) => pc.close());
    };
  }, [roomCode, token, user.id]);

  const sendFile = () => {
    if (!file) return alert("Select a file");
    const channels = Object.values(dataChannels.current).filter(
      (ch) => ch.readyState === "open",
    );
    if (channels.length === 0) {
      alert("No data channels open. Waiting for peers to connect...");
      return;
    }
    setIsTransferring(true);
    setTransferName(file.name);
    console.log("📁 Sending file:", file.name, file.size, "bytes");
    const CHUNK_SIZE = 16384;
    const reader = new FileReader();
    let offset = 0;

    reader.onload = (e) => {
      const chunk = new Uint8Array(e.target.result);
      const data = {
        type: "file",
        filename: file.name,
        chunk: Array.from(chunk),
        total: Math.ceil(file.size / CHUNK_SIZE),
        sequence: Math.floor(offset / CHUNK_SIZE) + 1,
      };
      channels.forEach((ch) => ch.send(JSON.stringify(data)));
      console.log(`📤 Sent chunk ${data.sequence}/${data.total}`);
      setProgress((data.sequence / data.total) * 100);
      offset += CHUNK_SIZE;
      if (offset < file.size) {
        const slice = file.slice(offset, offset + CHUNK_SIZE);
        reader.readAsArrayBuffer(slice);
      } else {
        console.log("✅ File sent completely!");
        setTimeout(() => {
          setProgress(0);
          setIsTransferring(false);
        }, 2000);
      }
    };

    const firstSlice = file.slice(0, CHUNK_SIZE);
    reader.readAsArrayBuffer(firstSlice);
  };

  const sendMessage = (text) => {
    const channels = Object.values(dataChannels.current).filter(
      (ch) => ch.readyState === "open",
    );
    const data = { type: "message", text };
    channels.forEach((ch) => ch.send(JSON.stringify(data)));
  };

  return (
    <div style={styles.container} className="room-page">
      <style>{`
        @media (max-width: 900px) {
          .room-page { padding: 14px !important; }
          .room-header { padding: 14px 16px !important; }
          .room-main { gap: 16px !important; }
        }
        @media (max-width: 768px) {
          .room-main {
            display: flex !important;
            flex-direction: column !important;
          }
          .room-left-panel,
          .room-right-panel {
            width: 100% !important;
          }
          .room-title { font-size: 20px !important; }
          .room-header { flex-wrap: wrap !important; gap: 10px !important; }
          .room-header-left { flex-wrap: wrap !important; gap: 12px !important; }
        }
        @media (max-width: 480px) {
          .room-page { padding: 10px !important; }
          .room-header {
            flex-direction: column !important;
            align-items: flex-start !important;
          }
          .room-member-item { flex-wrap: wrap !important; row-gap: 4px !important; }
          .room-code-display { flex-wrap: wrap !important; }
          .room-dropzone { padding: 18px !important; }
          .room-send-btn { width: 100% !important; }
          .room-chat-input { flex-wrap: wrap !important; }
          .room-chat-text-field { width: 100% !important; flex: 1 1 100% !important; }
        }
      `}</style>
      <div style={styles.header} className="room-header">
        <div style={styles.headerLeft} className="room-header-left">
          <Link to="/dashboard" style={styles.backBtn}>
            ← Back
          </Link>
          <div>
            <h1 style={styles.roomTitle} className="room-title">
              Room: {roomCode}
            </h1>
            <p style={styles.roomSubtitle}>
              End-to-end encrypted • {members.length} members
            </p>
          </div>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.onlineDot}>●</span>
          <span style={styles.onlineText}>{user.name || "Muaz"}</span>
        </div>
      </div>

      <div style={styles.mainContent} className="room-main">
        <div style={styles.leftPanel} className="room-left-panel">
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Members ({members.length})</h3>
            <div style={styles.memberList}>
              <div style={styles.memberItem} className="room-member-item">
                <span style={styles.memberStatus}>●</span>
                <span style={styles.memberName}>{user.name || "Muaz"}</span>
                <span style={styles.memberBadge}>You</span>
                <span style={styles.memberRole}>Sender</span>
              </div>
              {members
                .filter((id) => id !== socketRef.current?.id)
                .map((id, index) => (
                  <div
                    key={id}
                    style={styles.memberItem}
                    className="room-member-item"
                  >
                    <span style={styles.memberStatus}>
                      {connectedPeers.includes(id) ? "●" : "○"}
                    </span>
                    <span style={styles.memberName}>User {index + 1}</span>
                    <span style={styles.memberBadge}>
                      {connectedPeers.includes(id) ? "Online" : "Offline"}
                    </span>
                    <span style={styles.memberRole}>Receiver</span>
                  </div>
                ))}
            </div>
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Room Info</h3>
            <div style={styles.roomInfo}>
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Created by:</span>
                <span style={styles.infoValue}>{roomInfo.createdBy}</span>
              </div>
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Created on:</span>
                <span style={styles.infoValue}>{roomInfo.createdAt}</span>
              </div>
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Expires in:</span>
                <span style={{ ...styles.infoValue, color: "#f59e0b" }}>
                  {roomInfo.expiresIn}
                </span>
              </div>
            </div>
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Room Code</h3>
            <div style={styles.roomCodeDisplay} className="room-code-display">
              <span style={styles.roomCodeText}>{roomCode}</span>
              <button
                style={styles.copyBtn}
                onClick={() => {
                  navigator.clipboard.writeText(roomCode);
                  alert("Room code copied!");
                }}
              >
                📋
              </button>
            </div>
          </div>
        </div>

        <div style={styles.rightPanel} className="room-right-panel">
          <div style={{ ...styles.card, flex: 1 }}>
            <h3 style={styles.cardTitle}>Transfers</h3>
            <div style={styles.transferArea}>
              <div style={styles.dropZone} className="room-dropzone">
                <div style={styles.dropIcon}>📤</div>
                <p style={styles.dropText}>Drag & Drop files here</p>
                <p style={styles.dropSubtext}>or click to browse</p>
                <p style={{ color: "#64748b", fontSize: "12px" }}>
                  Supports any file type
                </p>
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files[0])}
                  style={styles.fileInput}
                />
              </div>

              {isTransferring && (
                <div style={styles.transferProgress}>
                  <div style={styles.progressHeader}>
                    <span style={styles.progressName}>{transferName}</span>
                    <span style={styles.progressPercent}>
                      {Math.round(progress)}%
                    </span>
                  </div>
                  <div style={styles.progressBar}>
                    <div
                      style={{ ...styles.progressFill, width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                onClick={sendFile}
                disabled={!file || connectedPeers.length === 0}
                style={styles.sendBtn}
                className="room-send-btn"
              >
                {connectedPeers.length === 0
                  ? "Waiting for peers..."
                  : "Send File"}
              </button>
            </div>
          </div>

          <div style={{ ...styles.card, flex: 0.6 }}>
            <h3 style={styles.cardTitle}>Chat</h3>
            <div style={styles.chatArea}>
              <div style={styles.chatMessages}>
                {messages.map((msg, i) => (
                  <div key={i} style={styles.chatMessage}>
                    {msg}
                  </div>
                ))}
              </div>
              <div style={styles.chatInput} className="room-chat-input">
                <input
                  onKeyPress={(e) =>
                    e.key === "Enter" && sendMessage(e.target.value)
                  }
                  placeholder="Type a message..."
                  style={styles.chatTextField}
                  className="room-chat-text-field"
                />
                <button
                  onClick={() => {
                    const input = document.querySelector(
                      'input[placeholder="Type a message..."]',
                    );
                    if (input) {
                      sendMessage(input.value);
                      input.value = "";
                    }
                  }}
                  style={styles.chatSendBtn}
                >
                  Send
                </button>
              </div>
            </div>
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
    padding: "20px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 24px",
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.06)",
    marginBottom: "24px",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },
  backBtn: {
    color: "#94a3b8",
    textDecoration: "none",
    fontSize: "14px",
  },
  roomTitle: {
    fontSize: "24px",
    fontWeight: "700",
    marginBottom: "4px",
  },
  roomSubtitle: {
    fontSize: "13px",
    color: "#94a3b8",
  },
  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  onlineDot: {
    color: "#10B981",
    fontSize: "12px",
  },
  onlineText: {
    fontSize: "14px",
    color: "#94a3b8",
  },
  mainContent: {
    display: "grid",
    gridTemplateColumns: "300px 1fr",
    gap: "24px",
  },
  leftPanel: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  rightPanel: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  card: {
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    padding: "20px",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.06)",
  },
  cardTitle: {
    fontSize: "16px",
    fontWeight: "600",
    marginBottom: "12px",
    color: "#e2e8f0",
  },
  memberList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  memberItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 12px",
    background: "rgba(255,255,255,0.03)",
    borderRadius: "8px",
  },
  memberStatus: {
    fontSize: "10px",
    color: "#10B981",
  },
  memberName: {
    fontSize: "14px",
    flex: 1,
  },
  memberBadge: {
    fontSize: "11px",
    padding: "2px 10px",
    borderRadius: "50px",
    background: "rgba(255,255,255,0.05)",
    color: "#94a3b8",
  },
  memberRole: {
    fontSize: "11px",
    color: "#64748b",
    background: "rgba(124, 58, 237, 0.1)",
    padding: "2px 10px",
    borderRadius: "50px",
  },
  roomInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  infoRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "13px",
  },
  infoLabel: {
    color: "#94a3b8",
  },
  infoValue: {
    color: "#e2e8f0",
  },
  roomCodeDisplay: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "rgba(124, 58, 237, 0.1)",
    padding: "12px 16px",
    borderRadius: "12px",
    border: "1px solid rgba(124, 58, 237, 0.2)",
  },
  roomCodeText: {
    fontSize: "20px",
    fontWeight: "700",
    letterSpacing: "2px",
    color: "#7C3AED",
    flex: 1,
  },
  copyBtn: {
    background: "rgba(255,255,255,0.1)",
    border: "none",
    borderRadius: "8px",
    padding: "6px 12px",
    fontSize: "16px",
    cursor: "pointer",
  },
  transferArea: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  dropZone: {
    border: "2px dashed rgba(255,255,255,0.1)",
    borderRadius: "12px",
    padding: "30px",
    textAlign: "center",
    position: "relative",
    transition: "border-color 0.3s",
  },
  dropIcon: {
    fontSize: "40px",
    marginBottom: "8px",
  },
  dropText: {
    fontSize: "16px",
    fontWeight: "500",
    color: "#e2e8f0",
  },
  dropSubtext: {
    fontSize: "13px",
    color: "#94a3b8",
  },
  fileInput: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    opacity: 0,
    cursor: "pointer",
  },
  transferProgress: {
    background: "rgba(255,255,255,0.05)",
    padding: "12px 16px",
    borderRadius: "8px",
  },
  progressHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "6px",
  },
  progressName: {
    fontSize: "13px",
    color: "#e2e8f0",
  },
  progressPercent: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#7C3AED",
  },
  progressBar: {
    width: "100%",
    height: "4px",
    background: "rgba(255,255,255,0.1)",
    borderRadius: "4px",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    background: "linear-gradient(90deg, #7C3AED, #06B6D4)",
    transition: "width 0.3s",
    borderRadius: "4px",
  },
  sendBtn: {
    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
    color: "#ffffff",
    padding: "12px 24px",
    borderRadius: "50px",
    border: "none",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s",
  },
  chatArea: {
    display: "flex",
    flexDirection: "column",
    height: "200px",
  },
  chatMessages: {
    flex: 1,
    overflowY: "auto",
    padding: "8px",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    marginBottom: "8px",
  },
  chatMessage: {
    fontSize: "13px",
    padding: "6px 12px",
    background: "rgba(255,255,255,0.05)",
    borderRadius: "8px",
    color: "#e2e8f0",
  },
  chatInput: {
    display: "flex",
    gap: "8px",
  },
  chatTextField: {
    flex: 1,
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "50px",
    padding: "10px 16px",
    color: "#ffffff",
    fontSize: "14px",
    outline: "none",
  },
  chatSendBtn: {
    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
    color: "#ffffff",
    padding: "10px 20px",
    borderRadius: "50px",
    border: "none",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
  },
};

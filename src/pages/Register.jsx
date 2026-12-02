import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const styles = `
  .pl-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: radial-gradient(ellipse at top left, #13294b 0%, #0a1628 45%, #050b15 100%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    color: #e2e8f0;
  }
  .pl-card {
    width: 100%;
    max-width: 420px;
    background: linear-gradient(180deg, #0f1f35 0%, #0d1a2e 100%);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 20px;
    padding: 40px 32px 32px;
    box-shadow: 0 25px 70px rgba(0,0,0,0.55), 0 0 0 1px rgba(59,130,246,0.05);
    animation: pl-fadeUp 0.4s ease;
  }
  @keyframes pl-fadeUp {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .pl-header { text-align: center; margin-bottom: 28px; }
  .pl-logo {
    width: 56px; height: 56px;
    margin: 0 auto 16px;
    display: flex; align-items: center; justify-content: center;
    border-radius: 16px;
    background: linear-gradient(135deg, #3b82f6, #2563eb);
    color: #fff;
    box-shadow: 0 8px 24px rgba(59,130,246,0.35);
  }
  .pl-header h1 {
    margin: 0 0 6px;
    font-size: 24px; font-weight: 700;
    color: #f1f5f9; letter-spacing: -0.02em;
  }
  .pl-header p { margin: 0; font-size: 14px; color: #94a3b8; }
  .pl-form { display: flex; flex-direction: column; gap: 16px; }
  .pl-field { display: flex; flex-direction: column; gap: 6px; }
  .pl-field label {
    font-size: 13px; font-weight: 500; color: #cbd5e1; margin-left: 2px;
  }
  .pl-input {
    width: 100%;
    padding: 12px 14px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.09);
    border-radius: 10px;
    color: #e2e8f0;
    font-size: 14px;
    outline: none;
    transition: all 0.2s ease;
    font-family: inherit;
  }
  .pl-input::placeholder { color: #64748b; }
  .pl-input:hover { border-color: rgba(255,255,255,0.15); }
  .pl-input:focus {
    border-color: #3b82f6;
    background: rgba(59,130,246,0.07);
    box-shadow: 0 0 0 3px rgba(59,130,246,0.15);
  }
  .pl-btn {
    width: 100%;
    padding: 13px;
    margin-top: 6px;
    background: linear-gradient(135deg, #3b82f6, #2563eb);
    border: none;
    border-radius: 10px;
    color: #fff;
    font-size: 15px; font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex; align-items: center; justify-content: center; gap: 10px;
    font-family: inherit;
  }
  .pl-btn:hover:not(:disabled) {
    background: linear-gradient(135deg, #60a5fa, #3b82f6);
    transform: translateY(-1px);
    box-shadow: 0 10px 28px rgba(59,130,246,0.35);
  }
  .pl-btn:active:not(:disabled) { transform: translateY(0); }
  .pl-btn:disabled { opacity: 0.75; cursor: not-allowed; }
  .pl-spinner {
    width: 18px; height: 18px;
    border: 2px solid rgba(255,255,255,0.35);
    border-top-color: #fff;
    border-radius: 50%;
    animation: pl-spin 0.7s linear infinite;
    display: inline-block;
  }
  @keyframes pl-spin { to { transform: rotate(360deg); } }
  .pl-message {
    padding: 12px 14px;
    border-radius: 10px;
    font-size: 14px;
    margin-bottom: 18px;
    display: flex; align-items: center; gap: 10px;
    animation: pl-slideIn 0.3s ease;
    line-height: 1.4;
  }
  .pl-message.error {
    background: rgba(239,68,68,0.1);
    border: 1px solid rgba(239,68,68,0.3);
    color: #fca5a5;
  }
  .pl-message.success {
    background: rgba(16,185,129,0.1);
    border: 1px solid rgba(16,185,129,0.3);
    color: #6ee7b7;
  }
  .pl-message svg { flex-shrink: 0; }
  @keyframes pl-slideIn {
    from { opacity: 0; transform: translateY(-6px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .pl-footer {
    text-align: center;
    margin: 24px 0 0;
    font-size: 14px;
    color: #94a3b8;
  }
  .pl-footer a {
    color: #60a5fa;
    font-weight: 600;
    text-decoration: none;
    transition: color 0.2s;
  }
  .pl-footer a:hover { color: #93c5fd; text-decoration: underline; }
`;

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const res = await fetch(
        "https://peerlink-backend-azpq.onrender.com/api/auth/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        },
      );
      const data = await res.json();

      if (data.success) {
        setMessage({
          type: "success",
          text: "Account created! Redirecting...",
        });
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        // Keep loading state active until navigation completes
        setTimeout(() => navigate("/dashboard"), 800);
      } else {
        setMessage({
          type: "error",
          text: data.message || "Registration failed.",
        });
        setLoading(false);
      }
    } catch (err) {
      setMessage({ type: "error", text: "Network error. Please try again." });
      setLoading(false);
    }
  };

  return (
    <div className="pl-page">
      <style>{styles}</style>

      <div className="pl-card">
        <div className="pl-header">
          <div className="pl-logo">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="2.5" />
              <circle cx="5" cy="5" r="2" />
              <circle cx="19" cy="5" r="2" />
              <circle cx="5" cy="19" r="2" />
              <circle cx="19" cy="19" r="2" />
              <line x1="6.5" y1="6.5" x2="10" y2="10" />
              <line x1="17.5" y1="6.5" x2="14" y2="10" />
              <line x1="6.5" y1="17.5" x2="10" y2="14" />
              <line x1="17.5" y1="17.5" x2="14" y2="14" />
            </svg>
          </div>
          <h1>Create account</h1>
          <p>Join PeerLink and start sharing securely</p>
        </div>

        {message && (
          <div className={`pl-message ${message.type}`}>
            {message.type === "success" ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="8 12 11 15 16 9" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            )}
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="pl-form">
          <div className="pl-field">
            <label htmlFor="reg-name">Name</label>
            <input
              id="reg-name"
              className="pl-input"
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="pl-field">
            <label htmlFor="reg-email">Email</label>
            <input
              id="reg-email"
              className="pl-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="pl-field">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              className="pl-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="pl-btn" disabled={loading}>
            {loading ? (
              <>
                <span className="pl-spinner" />
                <span>
                  {message?.type === "success"
                    ? "Redirecting..."
                    : "Creating account..."}
                </span>
              </>
            ) : (
              "Register"
            )}
          </button>
        </form>

        <p className="pl-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

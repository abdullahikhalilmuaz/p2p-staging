import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div style={styles.container}>
      {/* Navbar */}
      <nav style={styles.navbar}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>🔗</span>
          <span style={styles.logoText}>PeerLink</span>
          <span style={styles.logoSub}>Secure P2P Transfer</span>
        </div>
        <div style={styles.navLinks}>
          <a href="#features" style={styles.navLink}>
            Features
          </a>
          <a href="#how-it-works" style={styles.navLink}>
            How It Works
          </a>
          <a href="#security" style={styles.navLink}>
            Security
          </a>
          <a href="#about" style={styles.navLink}>
            About
          </a>
          <Link to="/login" style={styles.getStartedBtn}>
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.heroBadge}>Decentralized. Secure. Fast.</div>
        <h1 style={styles.heroTitle}>
          Share Files Directly.
          <br />
          <span style={styles.heroHighlight}>Privately. Securely.</span>
        </h1>
        <p style={styles.heroDescription}>
          PeerLink is a decentralized peer-to-peer file transfer platform with
          end-to-end encryption. Your files go directly to the receiver, with no
          servers storing your data and complete privacy.
        </p>
        <div style={styles.heroButtons}>
          <Link to="/dashboard" style={styles.primaryBtn}>
            Get Started
          </Link>
          <a href="#how-it-works" style={styles.secondaryBtn}>
            How It Works
          </a>
        </div>
      </section>

      {/* Feature Cards */}
      <section id="features" style={styles.features}>
        <div style={styles.featuresGrid}>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🔒</div>
            <h3 style={styles.featureTitle}>End-to-End Encryption</h3>
            <p style={styles.featureDesc}>
              Military-grade encryption for complete privacy.
            </p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>⚡</div>
            <h3 style={styles.featureTitle}>Peer-to-Peer</h3>
            <p style={styles.featureDesc}>
              Direct file transfer between devices.
            </p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>📦</div>
            <h3 style={styles.featureTitle}>No File Size Limits</h3>
            <p style={styles.featureDesc}>
              Transfer large files without restrictions.
            </p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>👥</div>
            <h3 style={styles.featureTitle}>Multi-User Rooms</h3>
            <p style={styles.featureDesc}>
              Share files with multiple participants.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "#050816",
    color: "#ffffff",
    fontFamily: "Inter, sans-serif",
    padding: "0 20px",
  },
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 20px",
    maxWidth: "1200px",
    margin: "0 auto",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
    flexWrap: "wrap",
    gap: "10px",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },
  logoIcon: {
    fontSize: "24px",
  },
  logoText: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#ffffff",
  },
  logoSub: {
    fontSize: "12px",
    color: "#7C3AED",
    marginLeft: "4px",
    fontWeight: "400",
  },
  navLinks: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
  },
  navLink: {
    color: "#94a3b8",
    textDecoration: "none",
    fontSize: "13px",
    transition: "color 0.3s",
  },
  getStartedBtn: {
    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
    color: "#ffffff",
    padding: "8px 18px",
    borderRadius: "50px",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: "600",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  hero: {
    textAlign: "center",
    padding: "60px 10px 40px",
    maxWidth: "900px",
    margin: "0 auto",
  },
  heroBadge: {
    display: "inline-block",
    background: "rgba(124, 58, 237, 0.15)",
    color: "#7C3AED",
    padding: "6px 16px",
    borderRadius: "50px",
    fontSize: "12px",
    fontWeight: "600",
    marginBottom: "20px",
    border: "1px solid rgba(124, 58, 237, 0.2)",
  },
  heroTitle: {
    fontSize: "36px",
    fontWeight: "800",
    lineHeight: "1.2",
    marginBottom: "16px",
    letterSpacing: "-1px",
  },
  heroHighlight: {
    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  heroDescription: {
    fontSize: "16px",
    color: "#94a3b8",
    maxWidth: "650px",
    margin: "0 auto 30px",
    lineHeight: "1.7",
    padding: "0 10px",
  },
  heroButtons: {
    display: "flex",
    gap: "12px",
    justifyContent: "center",
    flexWrap: "wrap",
  },
  primaryBtn: {
    background: "linear-gradient(135deg, #7C3AED, #06B6D4)",
    color: "#ffffff",
    padding: "12px 30px",
    borderRadius: "50px",
    textDecoration: "none",
    fontSize: "15px",
    fontWeight: "600",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  secondaryBtn: {
    background: "rgba(255,255,255,0.05)",
    color: "#ffffff",
    padding: "12px 30px",
    borderRadius: "50px",
    textDecoration: "none",
    fontSize: "15px",
    fontWeight: "600",
    border: "1px solid rgba(255,255,255,0.1)",
    transition: "background 0.3s",
  },
  features: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "40px 10px",
  },
  featuresGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px",
  },
  featureCard: {
    background: "rgba(255,255,255,0.03)",
    backdropFilter: "blur(10px)",
    padding: "24px 16px",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.06)",
    textAlign: "center",
    transition: "transform 0.3s, border-color 0.3s",
  },
  featureIcon: {
    fontSize: "32px",
    marginBottom: "12px",
  },
  featureTitle: {
    fontSize: "16px",
    fontWeight: "600",
    marginBottom: "8px",
    color: "#ffffff",
  },
  featureDesc: {
    fontSize: "13px",
    color: "#94a3b8",
    lineHeight: "1.5",
  },
};

// Mobile responsive styles using media queries
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @media (max-width: 768px) {
    .navbar {
      flex-direction: column;
      align-items: center;
      padding: 15px !important;
    }
    .navLinks {
      justify-content: center;
      gap: 12px !important;
    }
    .navLink {
      font-size: 12px !important;
    }
    .getStartedBtn {
      padding: 6px 14px !important;
      font-size: 12px !important;
    }
    .heroTitle {
      font-size: 28px !important;
    }
    .heroDescription {
      font-size: 14px !important;
    }
    .heroButtons {
      flex-direction: column;
      align-items: center;
    }
    .primaryBtn, .secondaryBtn {
      width: 100%;
      text-align: center;
      padding: 12px 20px !important;
    }
    .featuresGrid {
      grid-template-columns: 1fr 1fr !important;
    }
    .logoSub {
      display: none;
    }
  }

  @media (max-width: 480px) {
    .logoText {
      font-size: 16px !important;
    }
    .heroTitle {
      font-size: 24px !important;
    }
    .heroBadge {
      font-size: 10px !important;
      padding: 4px 12px !important;
    }
    .featuresGrid {
      grid-template-columns: 1fr !important;
    }
    .navLinks {
      gap: 8px !important;
    }
    .navLink {
      font-size: 11px !important;
    }
    .getStartedBtn {
      padding: 4px 12px !important;
      font-size: 11px !important;
    }
  }
`;
document.head.appendChild(styleSheet);

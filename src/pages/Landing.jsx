import { Link } from 'react-router-dom';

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
          <a href="#features" style={styles.navLink}>Features</a>
          <a href="#how-it-works" style={styles.navLink}>How It Works</a>
          <a href="#security" style={styles.navLink}>Security</a>
          <a href="#about" style={styles.navLink}>About</a>
          <Link to="/login" style={styles.getStartedBtn}>Get Started</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.heroBadge}>Decentralized. Secure. Fast.</div>
        <h1 style={styles.heroTitle}>
          Share Files Directly.<br />
          <span style={styles.heroHighlight}>Privately. Securely.</span>
        </h1>
        <p style={styles.heroDescription}>
          PeerLink is a decentralized peer-to-peer file transfer platform
          with end-to-end encryption. Your files go directly to the receiver,
          with no servers storing your data and complete privacy.
        </p>
        <div style={styles.heroButtons}>
          <Link to="/dashboard" style={styles.primaryBtn}>Get Started</Link>
          <a href="#how-it-works" style={styles.secondaryBtn}>How It Works</a>
        </div>
      </section>

      {/* Feature Cards */}
      <section id="features" style={styles.features}>
        <div style={styles.featuresGrid}>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🔒</div>
            <h3 style={styles.featureTitle}>End-to-End Encryption</h3>
            <p style={styles.featureDesc}>Military-grade encryption for complete privacy.</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>⚡</div>
            <h3 style={styles.featureTitle}>Peer-to-Peer</h3>
            <p style={styles.featureDesc}>Direct file transfer between devices.</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>📦</div>
            <h3 style={styles.featureTitle}>No File Size Limits</h3>
            <p style={styles.featureDesc}>Transfer large files without restrictions.</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>👥</div>
            <h3 style={styles.featureTitle}>Multi-User Rooms</h3>
            <p style={styles.featureDesc}>Share files with multiple participants.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#050816',
    color: '#ffffff',
    fontFamily: 'Inter, sans-serif',
    padding: '0 20px',
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 40px',
    maxWidth: '1200px',
    margin: '0 auto',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoIcon: {
    fontSize: '28px',
  },
  logoText: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#ffffff',
  },
  logoSub: {
    fontSize: '14px',
    color: '#7C3AED',
    marginLeft: '8px',
    fontWeight: '400',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '30px',
  },
  navLink: {
    color: '#94a3b8',
    textDecoration: 'none',
    fontSize: '14px',
    transition: 'color 0.3s',
  },
  getStartedBtn: {
    background: 'linear-gradient(135deg, #7C3AED, #06B6D4)',
    color: '#ffffff',
    padding: '10px 24px',
    borderRadius: '50px',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  hero: {
    textAlign: 'center',
    padding: '80px 20px 60px',
    maxWidth: '900px',
    margin: '0 auto',
  },
  heroBadge: {
    display: 'inline-block',
    background: 'rgba(124, 58, 237, 0.15)',
    color: '#7C3AED',
    padding: '8px 20px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '30px',
    border: '1px solid rgba(124, 58, 237, 0.2)',
  },
  heroTitle: {
    fontSize: '64px',
    fontWeight: '800',
    lineHeight: '1.1',
    marginBottom: '20px',
    letterSpacing: '-2px',
  },
  heroHighlight: {
    background: 'linear-gradient(135deg, #7C3AED, #06B6D4)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  heroDescription: {
    fontSize: '18px',
    color: '#94a3b8',
    maxWidth: '650px',
    margin: '0 auto 40px',
    lineHeight: '1.8',
  },
  heroButtons: {
    display: 'flex',
    gap: '16px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  primaryBtn: {
    background: 'linear-gradient(135deg, #7C3AED, #06B6D4)',
    color: '#ffffff',
    padding: '14px 40px',
    borderRadius: '50px',
    textDecoration: 'none',
    fontSize: '16px',
    fontWeight: '600',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  secondaryBtn: {
    background: 'rgba(255,255,255,0.05)',
    color: '#ffffff',
    padding: '14px 40px',
    borderRadius: '50px',
    textDecoration: 'none',
    fontSize: '16px',
    fontWeight: '600',
    border: '1px solid rgba(255,255,255,0.1)',
    transition: 'background 0.3s',
  },
  features: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '60px 20px',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '24px',
  },
  featureCard: {
    background: 'rgba(255,255,255,0.03)',
    backdropFilter: 'blur(10px)',
    padding: '32px 24px',
    borderRadius: '20px',
    border: '1px solid rgba(255,255,255,0.06)',
    textAlign: 'center',
    transition: 'transform 0.3s, border-color 0.3s',
  },
  featureIcon: {
    fontSize: '40px',
    marginBottom: '16px',
  },
  featureTitle: {
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '10px',
    color: '#ffffff',
  },
  featureDesc: {
    fontSize: '14px',
    color: '#94a3b8',
    lineHeight: '1.6',
  },
};

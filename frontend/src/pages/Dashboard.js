import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setActiveSection, toggleSidebar } from '../store';
import LoginModal from '../components/LoginModal';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import DashboardHome from '../components/DashboardHome';
import PaperSubmission from '../components/PaperSubmission';
import PaperList from '../components/PaperList';
import ReviewPanel from '../components/ReviewPanel';
import ScheduleView from '../components/ScheduleView';
import PaymentPanel from '../components/PaymentPanel';
import ChatbotPanel from '../components/ChatbotPanel';
import AnalyticsPanel from '../components/AnalyticsPanel';
import AdminPanel from '../components/AdminPanel';

const sectionComponents = {
  dashboard: DashboardHome,
  submit: PaperSubmission,
  papers: PaperList,
  review: ReviewPanel,
  schedule: ScheduleView,
  payment: PaymentPanel,
  chatbot: ChatbotPanel,
  analytics: AnalyticsPanel,
  admin: AdminPanel,
};

export default function Dashboard() {
  const { isAuthenticated } = useSelector((s) => s.auth);
  const { activeSection, sidebarOpen } = useSelector((s) => s.ui);
  const dispatch = useDispatch();
  const [showLogin, setShowLogin] = useState(!isAuthenticated);

  if (!isAuthenticated) {
    return (
      <div style={styles.landingPage}>
        <div style={styles.circle1} />
        <div style={styles.circle2} />
        <div style={styles.circle3} />
        <div style={styles.circle4} />
        <div style={styles.gridOverlay} />

        <div style={styles.landingContent}>
          <div style={styles.logoArea}>
            <div style={styles.logoRing}>
              <span style={styles.logoIcon}>🎓</span>
            </div>
            <h1 style={styles.mainTitle}>AI Conference Organizer</h1>
            <div style={styles.titleUnderline} />
            <p style={styles.mainSubtitle}>
              Next-Generation Academic Conference Management
            </p>
            <p style={styles.description}>
              Powered by Artificial Intelligence · Automated Workflows · Real-time Analytics
            </p>
          </div>

          <div style={styles.statsBar}>
            {[
              { num: '500+', label: 'Papers Managed' },
              { num: '50+', label: 'Conferences' },
              { num: '99%', label: 'Uptime' },
              { num: '24/7', label: 'AI Support' },
            ].map((s) => (
              <div key={s.label} style={styles.statItem}>
                <div style={styles.statNum}>{s.num}</div>
                <div style={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={styles.featureGrid}>
            {[
              { icon: '📄', title: 'Paper Submission', desc: 'Smart submission with AI analysis', color: '#4FC3F7' },
              { icon: '🤖', title: 'AI Review', desc: 'Intelligent peer review assignment', color: '#81C784' },
              { icon: '📅', title: 'Auto Schedule', desc: 'AI-generated conference schedule', color: '#FFB74D' },
              { icon: '💬', title: 'AI Chatbot', desc: '24/7 conference assistant', color: '#CE93D8' },
              { icon: '💳', title: 'Payments', desc: 'Secure payment gateway', color: '#F48FB1' },
              { icon: '📊', title: 'Analytics', desc: 'Real-time insights dashboard', color: '#80DEEA' },
            ].map((f) => (
              <div key={f.title} style={styles.featureCard}>
                <div style={{
                  ...styles.featureIconBox,
                  background: f.color + '22',
                  border: `1px solid ${f.color}44`
                }}>
                  <span style={styles.featureIconText}>{f.icon}</span>
                </div>
                <h3 style={{ ...styles.featureTitle, color: f.color }}>
                  {f.title}
                </h3>
                <p style={styles.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>

          <div style={styles.loginArea}>
            <button
              style={styles.loginBtn}
              onClick={() => setShowLogin(true)}
            >
              <span>🔐</span>
              <span>Login / Register</span>
              <span style={styles.btnArrow}>→</span>
            </button>
            <p style={styles.loginHint}>
              Join thousands of researchers worldwide
            </p>
          </div>
        </div>

        {showLogin && (
          <LoginModal onClose={() => setShowLogin(false)} />
        )}
      </div>
    );
  }

  const ActiveComponent = sectionComponents[activeSection] || DashboardHome;

  return (
    <div style={styles.appContainer}>
      <Sidebar
        activeSection={activeSection}
        onNavigate={(s) => dispatch(setActiveSection(s))}
        isOpen={sidebarOpen}
      />
      <div style={{
        ...styles.mainArea,
        marginLeft: sidebarOpen ? 220 : 0,
      }}>
        <Header
          onToggleSidebar={() => dispatch(toggleSidebar())}
        />
        <main style={styles.contentArea}>
          <ActiveComponent
            onNavigate={(s) => dispatch(setActiveSection(s))}
          />
        </main>
      </div>
    </div>
  );
}

const styles = {
  landingPage: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0A0A0F 0%, #0D1117 40%, #0A0E1A 70%, #060912 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: "'Segoe UI', Arial, sans-serif",
  },
  circle1: {
    position: 'absolute', width: 500, height: 500,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(79,195,247,0.08) 0%, transparent 70%)',
    top: -100, left: -100,
  },
  circle2: {
    position: 'absolute', width: 400, height: 400,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(129,199,132,0.08) 0%, transparent 70%)',
    bottom: -50, right: -50,
  },
  circle3: {
    position: 'absolute', width: 300, height: 300,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(206,147,216,0.06) 0%, transparent 70%)',
    top: '40%', right: '20%',
  },
  circle4: {
    position: 'absolute', width: 200, height: 200,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(255,183,77,0.06) 0%, transparent 70%)',
    bottom: '30%', left: '10%',
  },
  gridOverlay: {
    position: 'absolute', inset: 0,
    backgroundImage: `
      linear-gradient(rgba(79,195,247,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(79,195,247,0.03) 1px, transparent 1px)
    `,
    backgroundSize: '50px 50px',
  },
  landingContent: {
    position: 'relative', zIndex: 1,
    textAlign: 'center',
    padding: '40px 20px',
    maxWidth: 1000,
    width: '100%',
  },
  logoArea: { marginBottom: 32 },
  logoRing: {
    width: 100, height: 100, borderRadius: '50%',
    border: '2px solid rgba(79,195,247,0.4)',
    display: 'flex', alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 20px',
    background: 'rgba(79,195,247,0.05)',
    boxShadow: '0 0 30px rgba(79,195,247,0.15)',
  },
  logoIcon: { fontSize: 50 },
  mainTitle: {
    fontSize: 48, fontWeight: '800',
    color: '#FFFFFF', margin: '0 0 12px',
    letterSpacing: '-1px',
    textShadow: '0 0 40px rgba(79,195,247,0.3)',
  },
  titleUnderline: {
    width: 80, height: 3,
    background: 'linear-gradient(90deg, #4FC3F7, #81C784)',
    margin: '0 auto 16px', borderRadius: 2,
  },
  mainSubtitle: {
    fontSize: 18, color: 'rgba(255,255,255,0.7)',
    margin: '0 0 8px', letterSpacing: '0.5px',
  },
  description: {
    fontSize: 13, color: 'rgba(255,255,255,0.4)',
    margin: 0, letterSpacing: '1px',
  },
  statsBar: {
    display: 'flex', justifyContent: 'center',
    gap: 40, marginBottom: 36, padding: '20px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: 16,
    border: '1px solid rgba(255,255,255,0.06)',
    backdropFilter: 'blur(10px)',
  },
  statItem: { textAlign: 'center' },
  statNum: {
    fontSize: 28, fontWeight: '800',
    color: '#4FC3F7', lineHeight: 1, marginBottom: 4,
  },
  statLabel: {
    fontSize: 11, color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase', letterSpacing: '1px',
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 16, marginBottom: 36,
  },
  featureCard: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 16, padding: '20px 16px',
    backdropFilter: 'blur(10px)',
  },
  featureIconBox: {
    width: 48, height: 48, borderRadius: 12,
    display: 'flex', alignItems: 'center',
    justifyContent: 'center', margin: '0 auto 12px',
  },
  featureIconText: { fontSize: 22 },
  featureTitle: {
    fontSize: 14, fontWeight: '700',
    margin: '0 0 6px', letterSpacing: '0.3px',
  },
  featureDesc: {
    fontSize: 12, color: 'rgba(255,255,255,0.45)',
    margin: 0, lineHeight: 1.5,
  },
  loginArea: { textAlign: 'center' },
  loginBtn: {
    display: 'inline-flex', alignItems: 'center',
    gap: 12,
    background: 'linear-gradient(135deg, #4FC3F7, #1565C0)',
    color: '#fff', border: 'none',
    padding: '16px 48px', borderRadius: 50,
    fontSize: 18, fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 8px 32px rgba(79,195,247,0.3)',
  },
  btnArrow: { fontSize: 20 },
  loginHint: {
    fontSize: 12, color: 'rgba(255,255,255,0.3)',
    marginTop: 12, letterSpacing: '0.5px',
  },
  appContainer: {
    display: 'flex',
    minHeight: '100vh',
    background: '#0F1117',
    fontFamily: "'Segoe UI', Arial, sans-serif",
  },
  mainArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    transition: 'margin-left 0.3s',
    background: '#0F1117',
    minWidth: 0,
  },
  contentArea: {
    flex: 1,
    padding: '24px',
    overflowY: 'auto',
  },
};
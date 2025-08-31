// app/layout.tsx
import './globals.css';

export const metadata = { 
  title: "AI RCM Platform - Revenue Cycle Management",
  description: "AI-native Revenue Cycle Management platform for GCC healthcare providers"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="main-nav">
          <div className="nav-container">
            <div className="nav-brand">
              <span className="brand-icon">🏥</span>
              <span className="brand-text">AI RCM Platform</span>
            </div>
            <div className="nav-links">
              <a href="/" className="nav-link">Dashboard</a>
              <a href="/eligibility" className="nav-link">Eligibility</a>
              <a href="/prior-auth" className="nav-link">Prior Auth</a>
              <a href="/clinical-docs" className="nav-link">Clinical Docs</a>
              <a href="/coding" className="nav-link">Medical Coding</a>
              <a href="/claims" className="nav-link">Claims</a>
              <a href="/work" className="nav-link">Work Queue</a>
              <a href="/eob" className="nav-link">EOB Explorer</a>
              <a href="/denials" className="nav-link">Denials</a>
              <a href="/reconciliation" className="nav-link">Reconciliation</a>
              <a href="/kpi" className="nav-link">KPIs</a>
              <a href="/analytics" className="nav-link">Analytics</a>
            </div>
          </div>
        </nav>
        <main className="main-content">
          {children}
        </main>
      </body>
    </html>
  );
}


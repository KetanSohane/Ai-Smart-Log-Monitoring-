
import { useCallback, useEffect, useState } from 'react';
import DocumentAnalyzer from "./components/DocumentAnalyzer";
import MonitoringMetrics from "./components/MonitoringMetrics";
import HealthStatus from "./components/HealthStatus";
import IncidentManagement from "./components/IncidentManagement";
import {
  getDashboardData,
  getLogs,
  uploadLogFile,
  analyzeWithAI,
  logoutUser,
} from './services/api';

import Login from './Login';
import Register from './Register';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);

  const [dashboard, setDashboard] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [backendOnline, setBackendOnline] = useState(false);

  const [analysis, setAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [logUploadLoading, setLogUploadLoading] = useState(false);
  const [logUploadMessage, setLogUploadMessage] = useState('');

  // Fetch Dashboard and Logs
  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setApiError('');

      const [dashboardData, logsData] = await Promise.all([
        getDashboardData(),
        getLogs(),
      ]);

      setDashboard(dashboardData);
      setLogs(Array.isArray(logsData) ? logsData : []);
      setBackendOnline(true);
    } catch (error) {
      console.error('Backend connection error:', error);
      setBackendOnline(false);
      setApiError(
        error.message || 'Backend connection failed. Please start Spring Boot.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load dashboard data only when Dashboard is opened
  useEffect(() => {
    if (currentPage === 'dashboard') {
      const timeoutId = window.setTimeout(() => {
        void fetchDashboardData();
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }
  }, [currentPage, fetchDashboardData]);

  // Login successful
  const handleLogin = (user) => {
    setCurrentUser(user);
    setCurrentPage('dashboard');
  };

  // Logout
  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error('Logout error:', error);
    }

    setCurrentUser(null);
    setDashboard(null);
    setLogs([]);
    setAnalysis(null);
    setCurrentPage('login');
  };

  const handleLogUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setLogUploadLoading(true);
      setLogUploadMessage('');
      const result = await uploadLogFile(file);
      setLogUploadMessage(
        `${result.importedLogs} log entries imported from ${result.fileName}.`
      );
      await fetchDashboardData();
    } catch (error) {
      setLogUploadMessage(error.message || 'Unable to upload log file.');
    } finally {
      setLogUploadLoading(false);
      event.target.value = '';
    }
  };

  // AI Analysis
  const analyzeSystem = async () => {
    try {
      setAnalysisLoading(true);
      setAnalysisError('');
      setAnalysis(null);

      const logMessages = logs
        .map((log) => `${log.level}: ${log.message}`)
        .join('. ');

      const message =
        logMessages ||
        'Application monitoring system is running normally.';

      const result = await analyzeWithAI({ message });
      setAnalysis(result);
    } catch (error) {
      console.error('AI analysis error:', error);
      setAnalysisError(
        error.message || 'Unable to analyze system. Please check backend connection.'
      );
    } finally {
      setAnalysisLoading(false);
    }
  };

  // Dashboard Statistics
  const stats = [
    {
      title: 'Total Logs',
      value: dashboard?.totalLogs ?? '--',
      change: 'Total recorded logs',
      icon: '▣',
    },
    {
      title: 'Total Info',
      value: dashboard?.totalInfo ?? '--',
      change: 'Information logs',
      icon: '✓',
    },
    {
      title: 'Active Incidents',
      value: dashboard?.openIncidents ?? '--',
      change: 'Requires attention',
      icon: '⚠',
    },
    {
      title: 'Total Errors Today',
      value: dashboard?.todayErrors ?? '--',
      change: 'Errors recorded today',
      icon: '⌁',
    },
  ];

  // Format Time
  const formatTime = (dateString) => {
    if (!dateString) return '--';

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return '--';

    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  // Show Login Page
  if (currentPage === 'login') {
    return (
      <Login
        onLogin={handleLogin}
        onRegisterClick={() => setCurrentPage('register')}
      />
    );
  }

  // Show Register Page
  if (currentPage === 'register') {
    return (
      <Register
        onRegisterSuccess={() => setCurrentPage('login')}
        onBackToLogin={() => setCurrentPage('login')}
      />
    );
  }

  // Main Application Layout
  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">✦</span>
          <span>AI Monitor</span>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          <button
            type="button"
            className={`nav-link ${currentPage === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentPage('dashboard')}
          >
            ▦ Dashboard
          </button>

          <button
            type="button"
            className={`nav-link ${currentPage === 'dashboard' ? '' : ''}`}
            onClick={() => {
              setCurrentPage('dashboard');
              setTimeout(() => {
                document.getElementById('applications')?.scrollIntoView({
                  behavior: 'smooth',
                });
              }, 100);
            }}
          >
            ▣ Applications
          </button>

          <button
            type="button"
            className="nav-link"
            onClick={() => {
              setCurrentPage('dashboard');
              setTimeout(() => {
                document.getElementById('logs')?.scrollIntoView({
                  behavior: 'smooth',
                });
              }, 100);
            }}
          >
            ≡ Log Management
          </button>

          <button
            type="button"
            className="nav-link"
            onClick={() => {
              setCurrentPage('dashboard');
              setTimeout(() => {
                document.getElementById('incidents')?.scrollIntoView({
                  behavior: 'smooth',
                });
              }, 100);
            }}
          >
            ⚠ Incidents
          </button>

          <button
            type="button"
            className={`nav-link ${currentPage === 'documents' ? 'active' : ''}`}
            onClick={() => setCurrentPage('documents')}
          >
            📄 Document Analyzer
          </button>

          <button
            type="button"
            className="nav-link"
            onClick={() => {
              setCurrentPage('dashboard');
              setTimeout(() => {
                document.getElementById('ai-analysis')?.scrollIntoView({
                  behavior: 'smooth',
                });
              }, 100);
            }}
          >
            ✧ AI Analysis
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">
              {currentUser?.username?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <strong>{currentUser?.username || 'User'}</strong>
              <small>{currentUser?.role || 'User'}</small>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>
              {currentPage === 'documents'
                ? 'Document Analyzer'
                : 'Dashboard Overview'}
            </h2>

            <p>
              {currentPage === 'documents'
                ? 'Upload and extract text from your documents.'
                : `Welcome back, ${currentUser?.username || 'User'}! Here is your system monitoring overview.`}
            </p>
          </div>

          <div className="top-actions">
            {currentPage === 'dashboard' && (
              <span className="live-status">
                ●{' '}
                {loading
                  ? 'Connecting...'
                  : backendOnline
                  ? 'Backend Online'
                  : 'Backend Offline'}
              </span>
            )}

            <div className="avatar">
              {currentUser?.username?.charAt(0)?.toUpperCase() || 'U'}
            </div>

            <button onClick={handleLogout}>Logout</button>
          </div>
        </header>

        {/* Document Analyzer Page */}
        {currentPage === 'documents' && (
          <section className="document-page">
            <button
              type="button"
              onClick={() => setCurrentPage('dashboard')}
              style={{
                marginBottom: '20px',
                padding: '10px 16px',
                borderRadius: '8px',
                border: '1px solid #30415e',
                background: '#151f32',
                color: '#e2e8f0',
                cursor: 'pointer',
              }}
            >
              ← Back to Dashboard
            </button>

            <DocumentAnalyzer />
          </section>
        )}

        {/* Dashboard Page */}
        {currentPage === 'dashboard' && (
          <>
            {/* Backend Connection Error */}
            {apiError && (
              <div className="insight">
                <strong>Backend Connection Error</strong>
                <p>{apiError}</p>
                <button onClick={fetchDashboardData} disabled={loading}>
                  {loading ? 'Connecting...' : 'Retry Connection'}
                </button>
              </div>
            )}

            {/* Dashboard Stats */}
            <section className="stats-grid">
              {stats.map((stat) => (
                <div className="stat-card" key={stat.title}>
                  <div className="stat-top">
                    <span>{stat.title}</span>
                    <span className="stat-icon">{stat.icon}</span>
                  </div>

                  <h1>{loading ? '...' : stat.value}</h1>
                  <small>{stat.change}</small>
                </div>
              ))}
            </section>

           {/* Live CPU and RAM Monitoring */}
           <section className="section">
           <MonitoringMetrics />
           </section>
           
           {/* Actual Backend and Database Health */}
            <HealthStatus />
            
          {/* Incident Management */}
          <IncidentManagement />
              
           

            {/* Logs and AI */}
            <section className="bottom-grid">
              {/* Recent Logs */}
              <div className="panel" id="logs">
                <div className="section-heading">
                  <div>
                    <h3>Recent Application Logs</h3>
                    <p>Latest logs from database</p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <label
                      style={{
                        border: '1px solid #30415e',
                        borderRadius: '8px',
                        padding: '8px 12px',
                        cursor: logUploadLoading ? 'wait' : 'pointer',
                        background: '#151f32',
                        color: '#e2e8f0',
                      }}
                    >
                      {logUploadLoading ? 'Uploading...' : 'Upload Log File'}
                      <input
                        type="file"
                        accept=".txt,.log,.csv"
                        onChange={handleLogUpload}
                        disabled={logUploadLoading}
                        style={{ display: 'none' }}
                      />
                    </label>
                    <button onClick={fetchDashboardData} disabled={loading}>
                      {loading ? 'Loading...' : 'Refresh'}
                    </button>
                  </div>
                </div>

                {logUploadMessage && (
                  <p style={{ margin: '10px 0', color: '#94a3b8' }}>
                    {logUploadMessage}
                  </p>
                )}

                {loading && <p>Loading application logs...</p>}

                {!loading && logs.length === 0 && (
                  <p>No application logs found.</p>
                )}

                {logs.map((log, index) => {
                  const level = log.level?.toUpperCase() || 'INFO';
                  const displayLevel = level === 'WARNING' ? 'WARN' : level;

                  return (
                    <div className="log-item" key={log.id ?? index}>
                      <span className={`log-level ${displayLevel.toLowerCase()}`}>
                        {displayLevel}
                      </span>

                      <span className="log-message">
                        {log.applicationName}: {log.message}
                      </span>

                      <small>{formatTime(log.createdAt)}</small>
                    </div>
                  );
                })}
              </div>

              {/* AI Insights */}
              <div className="panel ai-panel" id="ai-analysis">
                <div className="ai-heading">
                  <span className="ai-icon">✧</span>
                  <div>
                    <h3>AI Insights</h3>
                    <p>Backend-powered log analysis</p>
                  </div>
                </div>

                {!analysis && !analysisLoading && !analysisError && (
                  <>
                    <div className="insight">
                      <strong>System Monitoring</strong>
                      <p>
                        Click Analyze System to analyze the latest application logs.
                      </p>
                    </div>

                    <div className="insight">
                      <strong>Log Statistics</strong>
                      <p>
                        Errors: {dashboard?.totalErrors ?? '--'} | Warnings:{' '}
                        {dashboard?.totalWarnings ?? '--'}
                      </p>
                    </div>
                  </>
                )}

                {analysisLoading && (
                  <div className="insight">
                    <strong>Analyzing System...</strong>
                    <p>Please wait while the backend analyzes your logs.</p>
                  </div>
                )}

                {analysisError && (
                  <div className="insight">
                    <strong>Analysis Failed</strong>
                    <p>{analysisError}</p>
                  </div>
                )}

                {analysis && (
                  <>
                    <div className="insight">
                      <strong>Severity: {analysis.severity}</strong>
                      <p>{analysis.analysis}</p>
                    </div>

                    <div className="insight">
                      <strong>✧ AI Recommendation</strong>
                      <p>{analysis.recommendation}</p>
                    </div>
                  </>
                )}

                <button
                  className="ai-button"
                  onClick={analyzeSystem}
                  disabled={analysisLoading || loading || !!apiError}
                >
                  {analysisLoading ? 'Analyzing...' : 'Analyze System →'}
                </button>
              </div>
            </section>

            {/* Footer */}
            <footer>
              AI Application Monitoring System © 2026
              <span>
                {backendOnline
                  ? 'Backend Connected · Live Logs'
                  : 'Backend Disconnected'}
              </span>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}

export default App;


import { useEffect, useState } from "react";

function HistoryChart({ title, values, color }) {
    const points = values
        .map((value, index) => {
            const x = values.length <= 1
                ? 10
                : 10 + (index / (values.length - 1)) * 580;

            const y = 110 - (Math.min(100, Math.max(0, value)) * 1);

            return `${x},${y}`;
        })
        .join(" ");

    return (
        <div className="monitoring-card history-card">
            <h3>{title}</h3>

            <div className="history-chart">
                <svg viewBox="0 0 600 120" preserveAspectRatio="none">
                    {[25, 50, 75].map((level) => (
                        <line
                            key={level}
                            x1="10"
                            y1={110 - level}
                            x2="590"
                            y2={110 - level}
                            stroke="#354158"
                            strokeDasharray="5 5"
                        />
                    ))}

                    {values.length > 0 && (
                        <polyline
                            points={points}
                            fill="none"
                            stroke={color}
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    )}
                </svg>
            </div>

            <p className="history-caption">
                Last {values.length} readings · 3-second interval
            </p>
        </div>
    );
}

function MonitoringMetrics() {
    const [metrics, setMetrics] = useState(null);
    const [cpuHistory, setCpuHistory] = useState([]);
    const [ramHistory, setRamHistory] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const fetchMetrics = async () => {
            try {
                const response = await fetch(
                    "http://localhost:8080/api/monitoring/metrics"
                );

                if (!response.ok) {
                    throw new Error(`Server error: ${response.status}`);
                }

                const data = await response.json();

                if (!active) return;

                setMetrics(data);
                setError("");

                setCpuHistory((previous) =>
                    [...previous, Number(data.cpuUsage)].slice(-20)
                );

                setRamHistory((previous) =>
                    [...previous, Number(data.ramUsage)].slice(-20)
                );

            } catch {
                if (active) {
                    setError("Unable to connect to monitoring server.");
                }
            }
        };

        fetchMetrics();

        const interval = setInterval(fetchMetrics, 3000);

        return () => {
            active = false;
            clearInterval(interval);
        };
    }, []);

    if (error && !metrics) {
        return <p>{error}</p>;
    }

    if (!metrics) {
        return <p>Loading system metrics...</p>;
    }

    const cpuHigh = metrics.cpuUsage >= 80;
    const ramHigh = metrics.ramUsage >= 80;

    return (
        <section className="monitoring-section">
            <div className="monitoring-heading">
                <div>
                    <h2>Live System Monitoring</h2>
                    <p>Real-time system resource utilization</p>
                </div>

                <span className="monitoring-live">
                    ● LIVE
                </span>
            </div>

            {error && <p className="monitoring-error">{error}</p>}

            {(cpuHigh || ramHigh) && (
                <div className="monitoring-alert">
                    ⚠ High resource usage detected:
                    {cpuHigh && " CPU"}
                    {cpuHigh && ramHigh && " and"}
                    {ramHigh && " RAM"}
                </div>
            )}

            <div className="monitoring-grid">
                <div className="monitoring-card">
                    <h3>CPU Usage</h3>
                    <p className="monitoring-value">
                        {metrics.cpuUsage}%
                    </p>

                    <div className="monitoring-track">
                        <div
                            className="monitoring-fill"
                            style={{
                                width: `${Math.min(100, Math.max(0, metrics.cpuUsage))}%`
                            }}
                        />
                    </div>

                    <p className="monitoring-status">
                        {cpuHigh ? "High usage" : "Normal usage"}
                    </p>
                </div>

                <div className="monitoring-card">
                    <h3>RAM Usage</h3>
                    <p className="monitoring-value">
                        {metrics.ramUsage}%
                    </p>

                    <div className="monitoring-track">
                        <div
                            className="monitoring-fill"
                            style={{
                                width: `${Math.min(100, Math.max(0, metrics.ramUsage))}%`
                            }}
                        />
                    </div>

                    <p className="monitoring-status">
                        {metrics.usedRamGB} GB / {metrics.totalRamGB} GB
                        {" · "}
                        {ramHigh ? "High usage" : "Normal usage"}
                    </p>
                </div>
            </div>

            <div className="monitoring-history-grid">
                <HistoryChart
                    title="CPU Usage History"
                    values={cpuHistory}
                    color="#38bdf8"
                />

                <HistoryChart
                    title="RAM Usage History"
                    values={ramHistory}
                    color="#a78bfa"
                />
            </div>

            <p className="monitoring-updated">
                Automatically refreshing every 3 seconds
            </p>
        </section>
    );
}

export default MonitoringMetrics;

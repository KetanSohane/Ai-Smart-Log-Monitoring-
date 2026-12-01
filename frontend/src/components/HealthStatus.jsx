
import { useEffect, useState } from "react";

function StatusCard({ title, status, description }) {
    return (
        <div className="health-card">
            <div>
                <h3>{title}</h3>
                <p>{description}</p>
            </div>

            <span
                className={`health-badge ${
                    status === "UP" ? "health-up" : "health-down"
                }`}
            >
                ● {status}
            </span>
        </div>
    );
}

function HealthStatus() {
    const [health, setHealth] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const fetchHealth = async () => {
            try {
                const response = await fetch(
                    "http://localhost:8080/actuator/health"
                );

                if (!response.ok) {
                    throw new Error("Health API unavailable");
                }

                const data = await response.json();

                if (active) {
                    setHealth(data);
                    setError("");
                }
            } catch {
                if (active) {
                    setError("Unable to connect to backend");
                }
            }
        };

        fetchHealth();

        const interval = setInterval(fetchHealth, 10000);

        return () => {
            active = false;
            clearInterval(interval);
        };
    }, []);

    const getStatus = (status) => {
        if (error) return "DOWN";
        return status || "UNKNOWN";
    };

    const backendStatus = getStatus(health?.status);
    const databaseStatus = getStatus(
        health?.components?.db?.status
    );

    return (
        <section className="section">
            <div className="section-heading">
                <div>
                    <h3>Infrastructure Health</h3>
                    <p>Actual Spring Boot and MySQL health checks</p>
                </div>
                <span className="live-status">● AUTO CHECK</span>
            </div>

            {error && (
                <p className="health-error">{error}</p>
            )}

            <div className="health-grid">
                <StatusCard
                    title="Spring Boot Backend"
                    status={backendStatus}
                    description="Application availability"
                />

                <StatusCard
                    title="MySQL Database"
                    status={databaseStatus}
                    description="Database connection health"
                />
            </div>

<div className="health-components">
    <h3>System Component Details</h3>

    {health?.components &&
        Object.entries(health.components).map(([name, component]) => (
            <div className="health-component-row" key={name}>
                <strong>
                    {name.charAt(0).toUpperCase() + name.slice(1)}
                </strong>

                <span
                    className={`health-badge ${
                        component.status === "UP"
                            ? "health-up"
                            : "health-down"
                    }`}
                >
                    ● {component.status}
                </span>
            </div>
        ))}
</div>


            <p className="monitoring-updated">
                Health status refreshes every 10 seconds
            </p>
        </section>
    );
}

export default HealthStatus;

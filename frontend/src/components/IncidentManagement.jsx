
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
    getRecentIncidents,
    getIncidentSummary,
    updateIncident,
    deleteIncident
} from "../services/api";

function IncidentManagement() {

    const [incidents, setIncidents] = useState([]);

    const [summary, setSummary] = useState({
        totalIncidents: 0,
        openIncidents: 0,
        resolvedIncidents: 0,
        highSeverityIncidents: 0
    });

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [severityFilter, setSeverityFilter] = useState("ALL");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [alertsEnabled, setAlertsEnabled] = useState(false);
    const notifiedIncidentIds = useRef(new Set());

    const enableAutomaticAlerts = async () => {
        if (!("Notification" in window)) {
            setError("Browser notifications are not supported.");
            return;
        }

        const permission = await Notification.requestPermission();
        setAlertsEnabled(permission === "granted");

        if (permission !== "granted") {
            setError("Notification permission was not granted.");
        }
    };

    const fetchIncidents = useCallback(async () => {
        try {
            setLoading(true);

            const [incidentData, summaryData] = await Promise.all([
                getRecentIncidents(),
                getIncidentSummary()
            ]);

            setIncidents(Array.isArray(incidentData) ? incidentData : []);

            setSummary({
                totalIncidents: summaryData.totalIncidents ?? 0,
                openIncidents: summaryData.openIncidents ?? 0,
                resolvedIncidents: summaryData.resolvedIncidents ?? 0,
                highSeverityIncidents: summaryData.highSeverityIncidents ?? 0
            });

            if (alertsEnabled) {
                const openHighIncidents = (Array.isArray(incidentData)
                    ? incidentData
                    : []).filter((incident) =>
                        incident.status?.toUpperCase() === "OPEN"
                        && incident.severity?.toUpperCase() === "HIGH");

                openHighIncidents.forEach((incident) => {
                    if (!notifiedIncidentIds.current.has(incident.id)) {
                        new Notification("AI Monitor: High Severity Alert", {
                            body: `${incident.title} - ${incident.description || "Requires attention"}`
                        });
                        notifiedIncidentIds.current.add(incident.id);
                    }
                });
            }

            setError("");
        } catch (err) {
            setError(err.message || "Unable to load incidents");
        } finally {
            setLoading(false);
        }
    }, [alertsEnabled]);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            void fetchIncidents();
        }, 0);
        const interval = setInterval(fetchIncidents, 15000);
        return () => {
            window.clearTimeout(timeoutId);
            clearInterval(interval);
        };
    }, [alertsEnabled, fetchIncidents]);

    const resolveIncident = async (incident) => {
        try {
            await updateIncident(incident.id, {
                ...incident,
                status: "RESOLVED"
            });

            await fetchIncidents();
        } catch (err) {
            setError(err.message || "Unable to resolve incident");
        }
    };

    const removeIncident = async (id) => {
        if (!window.confirm("Delete this incident?")) return;

        try {
            await deleteIncident(id);
            await fetchIncidents();
        } catch (err) {
            setError(err.message || "Unable to delete incident");
        }
    };

    // Search and filter incidents
    const filteredIncidents = useMemo(() => {
        return incidents.filter((incident) => {

            const matchesSearch =
                incident.title?.toLowerCase().includes(search.toLowerCase()) ||
                incident.description?.toLowerCase().includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "ALL" ||
                incident.status?.toUpperCase() === statusFilter;

            const matchesSeverity =
                severityFilter === "ALL" ||
                incident.severity?.toUpperCase() === severityFilter;

            return matchesSearch && matchesStatus && matchesSeverity;
        });
    }, [incidents, search, statusFilter, severityFilter]);

    const resetFilters = () => {
        setSearch("");
        setStatusFilter("ALL");
        setSeverityFilter("ALL");
    };

    return (
        <section className="section incident-management">

            <div className="section-heading">
                <div>
                    <h3>Incident Management</h3>
                    <p>Automatically detected system incidents</p>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                    <button
                        type="button"
                        onClick={enableAutomaticAlerts}
                        disabled={alertsEnabled}
                    >
                        {alertsEnabled ? "Alerts Enabled" : "Enable Alerts"}
                    </button>
                    <button onClick={fetchIncidents} disabled={loading}>
                        {loading ? "Loading..." : "Refresh"}
                    </button>
                </div>
            </div>

            {error && <p className="incident-error">{error}</p>}

            {/* Incident Summary Cards */}
            <div className="incident-summary-grid">

                <div className="incident-summary-card">
                    <h4>Total Incidents</h4>
                    <h2>{summary.totalIncidents}</h2>
                    <p>All recorded incidents</p>
                </div>

                <div className="incident-summary-card">
                    <h4>Open Incidents</h4>
                    <h2>{summary.openIncidents}</h2>
                    <p>Currently unresolved</p>
                </div>

                <div className="incident-summary-card">
                    <h4>Resolved Incidents</h4>
                    <h2>{summary.resolvedIncidents}</h2>
                    <p>Successfully resolved</p>
                </div>

                <div className="incident-summary-card">
                    <h4>High Severity</h4>
                    <h2>{summary.highSeverityIncidents}</h2>
                    <p>High severity incidents</p>
                </div>

            </div>

            {/* Search and Filters */}
            <div className="incident-filters">

                <input
                    type="text"
                    placeholder="Search by title or description..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="ALL">All Status</option>
                    <option value="OPEN">Open</option>
                    <option value="RESOLVED">Resolved</option>
                </select>

                <select
                    value={severityFilter}
                    onChange={(e) => setSeverityFilter(e.target.value)}
                >
                    <option value="ALL">All Severity</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                </select>

                <button type="button" onClick={resetFilters}>
                    Reset Filters
                </button>

            </div>

            {loading && <p>Loading incidents...</p>}

            {!loading && filteredIncidents.length === 0 && (
                <p>No matching incidents found.</p>
            )}

            {!loading && filteredIncidents.length > 0 && (
                <>
                    <p className="incident-result-count">
                        Showing {filteredIncidents.length} incidents
                    </p>

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>TITLE</th>
                                    <th>SEVERITY</th>
                                    <th>STATUS</th>
                                    <th>DESCRIPTION</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredIncidents.map((incident) => (
                                    <tr key={incident.id}>
                                        <td>{incident.title}</td>
                                        <td>{incident.severity}</td>
                                        <td>{incident.status}</td>
                                        <td>{incident.description}</td>
                                        <td>
                                            {incident.status?.toUpperCase() === "OPEN" && (
                                                <button
                                                    onClick={() => resolveIncident(incident)}
                                                >
                                                    Resolve
                                                </button>
                                            )}

                                            <button
                                                onClick={() => removeIncident(incident.id)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

        </section>
    );
}

export default IncidentManagement;

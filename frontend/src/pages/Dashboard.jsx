import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Feedback from "../components/Feedback.jsx";
import ItemCard from "../components/ItemCard.jsx";
import { getDashboard } from "../services/dashboard.service.js";
import { getItems } from "../services/item.service.js";

const metrics = [
  { key: "total", label: "Total reports", icon: "↗" },
  { key: "lost", label: "Lost items", icon: "⌕" },
  { key: "found", label: "Found items", icon: "✳" },
  { key: "open", label: "Open reports", icon: "◷" },
  { key: "returned", label: "Returned", icon: "✓" },
];

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [recentItems, setRecentItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [dashboard, reports] = await Promise.all([
        getDashboard(),
        getItems({ limit: 3 }),
      ]);
      setSummary(dashboard);
      setRecentItems(reports.items);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <div className="dashboard-page">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Your campus, a little more connected</span>
          <h1>Lost something?<br /><em>Let’s find it.</em></h1>
          <p>Report a missing item, browse what others have found, and help belongings make their way home.</p>
          <div className="hero-actions">
            <Link className="button button-light" to="/report">Report an item <span aria-hidden="true">↗</span></Link>
            <Link className="button button-outline-light" to="/items">Browse reports</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-card">
            <span className="hero-card-icon">⌕</span>
            <span className="hero-card-caption">A community that finds</span>
            <strong>what matters.</strong>
            <span className="hero-card-spark">✳</span>
          </div>
          <span className="hero-spark spark-one">✳</span>
          <span className="hero-spark spark-two">✦</span>
        </div>
      </section>

      <section className="metrics-section" aria-labelledby="overview-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">At a glance</span>
            <h2 id="overview-title">The community board</h2>
          </div>
          <Link className="text-link" to="/items">See all reports <span aria-hidden="true">→</span></Link>
        </div>
        <Feedback loading={loading} error={error} onRetry={loadDashboard} />
        {!loading && !error && summary && (
          <div className="metrics-grid">
            {metrics.map((metric, index) => (
              <article className={`metric-card panel metric-${index + 1}`} key={metric.key}>
                <span className="metric-icon" aria-hidden="true">{metric.icon}</span>
                <span className="metric-label">{metric.label}</span>
                <strong>{summary[metric.key]}</strong>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="recent-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Fresh on the board</span>
            <h2>Recent reports</h2>
          </div>
          <Link className="text-link" to="/items">Browse all items <span aria-hidden="true">→</span></Link>
        </div>
        {!loading && !error && recentItems.length === 0 && (
          <div className="empty-state panel">
            <span className="empty-icon" aria-hidden="true">✳</span>
            <h3>It starts with one report.</h3>
            <p>Share a lost or found item to help your campus community.</p>
            <Link className="button button-primary" to="/report">Create the first report</Link>
          </div>
        )}
        {!loading && !error && recentItems.length > 0 && (
          <div className="items-grid">
            {recentItems.map((item) => <ItemCard key={item._id} item={item} />)}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;

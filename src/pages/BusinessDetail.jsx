import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import TopBar from "../components/TopBar.jsx";
import {
  businessApi,
  analyticsApi,
  apiBase,
} from "../api.js";

export default function BusinessDetail() {
  const { id } = useParams();
  const nav = useNavigate();

  const [business, setBusiness] = useState(null);
  const [summary, setSummary] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [editing, setEditing] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const [b, s, f] = await Promise.all([
        businessApi.get(id),
        analyticsApi.summary(id),
        businessApi.feedback(id),
      ]);
      setBusiness(b.business);
      setSummary(s);
      setFeedback(f.feedback);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // Refresh every 10s to see live scan/click counts
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
    // eslint-disable-next-line
  }, [id]);

  const handleDelete = async () => {
    if (!confirm("Delete this business and all its analytics? This cannot be undone.")) return;
    try {
      await businessApi.remove(id);
      nav("/dashboard");
    } catch (e) {
      alert(e.message);
    }
  };

  if (loading && !business) {
    return (
      <>
        <TopBar />
        <main className="container">
          <p className="muted">Loading…</p>
        </main>
      </>
    );
  }

  if (err && !business) {
    return (
      <>
        <TopBar />
        <main className="container">
          <div className="error-box">{err}</div>
          <Link to="/dashboard">← Back to dashboard</Link>
        </main>
      </>
    );
  }

  if (!business) return null;

  const landingUrl = `${window.location.origin}/b/${business.slug}`;

  return (
    <>
      <TopBar />
      <main className="container">
        <div className="breadcrumb">
          <Link to="/dashboard">← Dashboard</Link>
        </div>

        <div className="page-head">
          <div>
            <h1>{business.name}</h1>
            <p className="muted">
              {business.category || "—"} · slug <code>{business.slug}</code>
            </p>
          </div>
          <div className="row gap">
            <button className="btn-ghost" onClick={() => setEditing((x) => !x)}>
              {editing ? "× Close" : "✎ Edit"}
            </button>
            <button className="btn-danger" onClick={handleDelete}>
              Delete
            </button>
          </div>
        </div>

        {editing && (
          <EditForm
            business={business}
            onSaved={() => {
              setEditing(false);
              load();
            }}
          />
        )}

        {summary && (
          <section className="stats-grid">
            <StatCard icon="📲" label="Scans" value={summary.scans} />
            <StatCard
              icon="⭐"
              label="Reviews generated"
              value={summary.reviewsGenerated}
              sub="Google button taps"
            />
            <StatCard
              icon="📷"
              label="Instagram taps"
              value={summary.clicks.instagram}
            />
            <StatCard
              icon="🎯"
              label="Conversion"
              value={`${summary.conversionRate}%`}
              sub="scans → review"
            />
          </section>
        )}

        <div className="two-col">
          <section className="section">
            <h2>QR code & landing page</h2>
            <div className="qr-panel">
              <img
                src={`${apiBase()}/api/qr/${business.slug}.png?size=512`}
                alt="QR"
                className="qr-img"
              />
              <div className="qr-info">
                <div className="kv">
                  <span className="muted">Customer URL:</span>
                  <a href={landingUrl} target="_blank" rel="noreferrer">
                    {landingUrl}
                  </a>
                </div>
                <div className="kv">
                  <span className="muted">Google review link:</span>
                  <span>{business.googleReviewLink || <em>not set</em>}</span>
                </div>
                <div className="kv">
                  <span className="muted">Instagram link:</span>
                  <span>{business.instagramLink || <em>not set</em>}</span>
                </div>
                <div className="row gap wrap">
                  <a
                    className="btn-primary"
                    href={`${apiBase()}/api/qr/${business.slug}.png?size=1024`}
                    download={`qr-${business.slug}.png`}
                  >
                    ⬇ Download QR (PNG)
                  </a>
                  <a
                    className="btn-ghost"
                    href={landingUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    👀 Preview landing page
                  </a>
                </div>
              </div>
            </div>
          </section>

          <section className="section">
            <h2>Private feedback ({feedback.length})</h2>
            {feedback.length === 0 ? (
              <p className="muted">
                No private feedback yet. Unhappy customers will appear here instead of posting
                a negative public review.
              </p>
            ) : (
              <ul className="feedback-list">
                {feedback.map((f) => (
                  <li key={f._id} className="feedback-item">
                    <div className="row between">
                      <strong>{f.customerName || "Anonymous"}</strong>
                      <span className="muted small">
                        {new Date(f.createdAt).toLocaleString()}
                      </span>
                    </div>
                    {f.rating ? (
                      <div className="stars">{"★".repeat(f.rating)}{"☆".repeat(5 - f.rating)}</div>
                    ) : null}
                    <p>{f.message}</p>
                    {f.customerEmail && (
                      <small className="muted">✉ {f.customerEmail}</small>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

function StatCard({ icon, label, value, sub }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
    </div>
  );
}

function EditForm({ business, onSaved }) {
  const [form, setForm] = useState({
    name: business.name || "",
    category: business.category || "",
    googleReviewLink: business.googleReviewLink || "",
    instagramLink: business.instagramLink || "",
    primaryColor: business.primaryColor || "#2563eb",
    active: business.active,
  });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      await businessApi.update(business._id, form);
      onSaved();
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="create-form">
      <h3>Edit business</h3>
      <div className="grid-2">
        <div>
          <label>Name</label>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} required />
        </div>
        <div>
          <label>Category</label>
          <input value={form.category} onChange={(e) => set("category", e.target.value)} />
        </div>
      </div>

      <label>Google review link</label>
      <input
        value={form.googleReviewLink}
        onChange={(e) => set("googleReviewLink", e.target.value)}
      />

      <label>Instagram link</label>
      <input value={form.instagramLink} onChange={(e) => set("instagramLink", e.target.value)} />

      <div className="grid-2">
        <div>
          <label>Primary color</label>
          <input
            type="color"
            value={form.primaryColor}
            onChange={(e) => set("primaryColor", e.target.value)}
          />
        </div>
        <div>
          <label>
            <input
              type="checkbox"
              checked={!!form.active}
              onChange={(e) => set("active", e.target.checked)}
            />{" "}
            Active (landing page live)
          </label>
        </div>
      </div>

      {err && <div className="error-box">{err}</div>}

      <button className="btn-primary" disabled={loading}>
        {loading ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}

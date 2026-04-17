import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../components/TopBar.jsx";
import { businessApi, analyticsApi, apiBase } from "../api.js";

function slugify(s) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      const [o, b] = await Promise.all([analyticsApi.overview(), businessApi.list()]);
      setOverview(o);
      setBusinesses(b.businesses);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <TopBar />
      <main className="container">
        <div className="page-head">
          <div>
            <h1>Dashboard</h1>
            <p className="muted">All your businesses and review growth in one place.</p>
          </div>
          <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
            {showForm ? "× Close" : "+ Create business"}
          </button>
        </div>

        {err && <div className="error-box">{err}</div>}

        {showForm && (
          <CreateBusinessForm
            onCreated={() => {
              setShowForm(false);
              load();
            }}
          />
        )}

        {overview && (
          <section className="stats-grid">
            <StatCard label="Businesses" value={overview.businessCount} icon="🏪" />
            <StatCard label="Total scans" value={overview.scans} icon="📲" />
            <StatCard label="Reviews generated" value={overview.reviewsGenerated} icon="⭐" />
            <StatCard label="Private feedback" value={overview.feedbackCount} icon="💬" />
          </section>
        )}

        <section className="section">
          <h2>Your businesses</h2>
          {loading ? (
            <p className="muted">Loading…</p>
          ) : businesses.length === 0 ? (
            <div className="empty">
              <p>
                You haven't added any businesses yet. Click <strong>+ Create business</strong>{" "}
                above to add your first one.
              </p>
            </div>
          ) : (
            <div className="biz-grid">
              {businesses.map((b) => (
                <BusinessCard key={b._id} business={b} />
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

function BusinessCard({ business }) {
  return (
    <Link to={`/business/${business._id}`} className="biz-card">
      <div className="biz-card-head">
        <div>
          <div className="biz-name">{business.name}</div>
          <div className="biz-meta">{business.category || "—"}</div>
        </div>
        <img
          src={`${apiBase()}/api/qr/${business.slug}.png?size=200`}
          alt="QR"
          className="biz-qr-thumb"
        />
      </div>
      <div className="biz-foot">
        <code>/b/{business.slug}</code>
        <span className="arrow">→</span>
      </div>
    </Link>
  );
}

function CreateBusinessForm({ onCreated }) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("");
  const [googleReviewLink, setGoogleReviewLink] = useState("");
  const [instagramLink, setInstagramLink] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      await businessApi.create({
        name,
        slug: slug || slugify(name),
        category,
        googleReviewLink,
        instagramLink,
      });
      onCreated();
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="create-form">
      <h3>Create a new business</h3>

      <div className="grid-2">
        <div>
          <label>Business name *</label>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slug) setSlug(slugify(e.target.value));
            }}
            required
            placeholder="FastFix Plumbing"
          />
        </div>
        <div>
          <label>URL slug * (lowercase, dashes)</label>
          <input
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            required
            placeholder="fastfix-plumbing"
          />
          <small className="muted">Your QR will point to /b/{slug || "…"}</small>
        </div>
      </div>

      <label>Category</label>
      <input
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        placeholder="Plumber / Dentist / Café / Salon…"
      />

      <label>Google review link *</label>
      <input
        value={googleReviewLink}
        onChange={(e) => setGoogleReviewLink(e.target.value)}
        placeholder="https://g.page/r/XXXXXX/review"
      />
      <small className="muted">
        Get this from your Google Business Profile → Get more reviews → Copy link.
      </small>

      <label>Instagram link</label>
      <input
        value={instagramLink}
        onChange={(e) => setInstagramLink(e.target.value)}
        placeholder="https://instagram.com/fastfix"
      />

      {err && <div className="error-box">{err}</div>}

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? "Creating…" : "Create business"}
      </button>
    </form>
  );
}

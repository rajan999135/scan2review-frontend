import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { publicApi } from "../api.js";

/**
 * Mobile-first customer-facing page that opens when they scan the QR code.
 * Records a scan on mount, tracks each button click, and redirects out.
 */
export default function PublicLanding() {
  const { slug } = useParams();
  const [business, setBusiness] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ok | notfound | error
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { business } = await publicApi.getBusiness(slug);
        if (cancelled) return;
        setBusiness(business);
        setStatus("ok");
        // Fire-and-forget scan tracking (don't block UI on it)
        publicApi.trackScan(slug).catch(() => {});
      } catch (e) {
        if (cancelled) return;
        setStatus(e.status === 404 ? "notfound" : "error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (status === "loading") {
    return (
      <div className="landing-shell loading-shell">
        <div className="spinner" />
      </div>
    );
  }

  if (status === "notfound") {
    return (
      <div className="landing-shell">
        <div className="landing-card">
          <h1>Business not found</h1>
          <p className="muted">This QR code is not active yet.</p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="landing-shell">
        <div className="landing-card">
          <h1>Something went wrong</h1>
          <p className="muted">Please try again in a moment.</p>
        </div>
      </div>
    );
  }

  const accent = business.primaryColor || "#2563eb";
  const style = { "--accent": accent };

  const go = async (type, url) => {
    try {
      await publicApi.trackClick(slug, type);
    } catch {
      /* ignore tracking failures — UX first */
    }
    if (url) window.location.href = url;
  };

  return (
    <div className="landing-shell" style={style}>
      <div className="landing-card">
        {business.logoUrl ? (
          <img src={business.logoUrl} alt="" className="landing-logo" />
        ) : (
          <div className="landing-avatar">{initials(business.name)}</div>
        )}
        <h1>{business.name}</h1>
        {business.category && <p className="muted">{business.category}</p>}
        <p className="lead">Thanks for visiting! How was your experience?</p>

        {!feedbackOpen ? (
          <div className="landing-buttons">
            <button
              className="btn-big btn-accent"
              onClick={() => go("google_review", business.googleReviewLink)}
              disabled={!business.googleReviewLink}
            >
              ⭐ Leave a Google Review
            </button>
            {business.instagramLink && (
              <button
                className="btn-big btn-outline"
                onClick={() => go("instagram", business.instagramLink)}
              >
                📷 Visit our Instagram
              </button>
            )}
            <button
              className="btn-big btn-subtle"
              onClick={() => {
                publicApi.trackClick(slug, "private_feedback").catch(() => {});
                setFeedbackOpen(true);
              }}
            >
              💬 Private feedback
            </button>
          </div>
        ) : (
          <FeedbackForm slug={slug} onClose={() => setFeedbackOpen(false)} />
        )}

        <p className="landing-foot muted small">
          Powered by <strong>Scan2Review</strong>
        </p>
      </div>
    </div>
  );
}

function initials(name) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();
}

function FeedbackForm({ slug, onClose }) {
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setSubmitting(true);
    try {
      await publicApi.submitFeedback(slug, {
        rating: rating || undefined,
        message,
        customerName,
        customerEmail,
      });
      setDone(true);
    } catch (e) {
      setErr(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="thanks-box">
        <div style={{ fontSize: 48 }}>🙏</div>
        <h2>Thank you!</h2>
        <p className="muted">
          Your feedback went straight to the owner. They really appreciate it.
        </p>
        <button className="btn-big btn-subtle" onClick={onClose}>
          Back
        </button>
      </div>
    );
  }

  return (
    <form className="form feedback-form" onSubmit={submit}>
      <label>How was your visit?</label>
      <div className="rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            className={`star ${rating >= n ? "on" : ""}`}
            onClick={() => setRating(n)}
            aria-label={`${n} stars`}
          >
            ★
          </button>
        ))}
      </div>

      <label>Tell us more *</label>
      <textarea
        rows={4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        required
        placeholder="What could we do better?"
      />

      <div className="grid-2">
        <div>
          <label>Your name (optional)</label>
          <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
        </div>
        <div>
          <label>Email (optional)</label>
          <input
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />
        </div>
      </div>

      {err && <div className="error-box">{err}</div>}

      <div className="row gap">
        <button type="button" className="btn-ghost" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Sending…" : "Send feedback"}
        </button>
      </div>
    </form>
  );
}

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchInternship } from "../api.js";
import { DEMAND_LABELS, WORK_MODE_LABELS } from "../constants.js";
import styles from "./InternshipDetailPage.module.css";

export default function InternshipDetailPage() {
  const { id } = useParams();
  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetchInternship(id)
      .then((data) => {
        if (!ignore) {
          setInternship(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Loading opportunity...
      </p>
    );
  }

  if (error) {
    return (
      <section className={`panel ${styles.detail}`}>
        <p className="error" data-testid="error">
          Could not load the opportunity: {error}
        </p>
        <Link to="/" className={styles.back}>
          &larr; Back to opportunities
        </Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        &larr; Back to opportunities
      </Link>

      <div className={styles.header}>
        <h2 className={internship.applied ? styles.done : undefined} data-testid="detail-title">
          {internship.title}
        </h2>
        <span className={`badge badge-${internship.demand}`}>
          {DEMAND_LABELS[internship.demand]} demand
        </span>
      </div>

      <div className={styles.matchMeter}>
        <div className={styles.matchLabelRow}>
          <span>🎯 CV Match Score</span>
          <span className={styles.matchScore}>{internship.cvMatch}%</span>
        </div>
        <div className={styles.matchBarTrack}>
          <div
            className={styles.matchBarFill}
            style={{ width: `${Math.min(100, Math.max(0, internship.cvMatch))}%` }}
          />
        </div>
      </div>

      <dl className={styles.fields}>
        <dt>Company</dt>
        <dd>{internship.company || "Not specified"}</dd>

        <dt>Work mode</dt>
        <dd>{WORK_MODE_LABELS[internship.workMode]}</dd>

        <dt>Demand</dt>
        <dd>{DEMAND_LABELS[internship.demand]}</dd>

        <dt>CV match</dt>
        <dd>{internship.cvMatch}%</dd>

        <dt>Deadline</dt>
        <dd>{internship.deadline || "No deadline"}</dd>

        <dt>Status</dt>
        <dd>{internship.applied ? "Applied / Closed" : "Active"}</dd>

        <dt>ID</dt>
        <dd>{internship.id}</dd>
      </dl>
    </section>
  );
}


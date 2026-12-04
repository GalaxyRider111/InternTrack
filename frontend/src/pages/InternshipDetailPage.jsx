import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import InternshipForm from "../components/InternshipForm.jsx";
import {
  deleteInternship,
  fetchCategories,
  fetchInternship,
  updateInternship,
} from "../api.js";
import { DEMAND_LABELS, WORK_MODE_LABELS } from "../constants.js";
import styles from "./InternshipDetailPage.module.css";

export default function InternshipDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [internship, setInternship] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchInternship(id), fetchCategories()])
      .then(([internshipData, categoriesData]) => {
        if (!ignore) {
          setInternship(internshipData);
          setCategories(categoriesData);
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

  async function handleSave(changes) {
    const updated = await updateInternship(internship.id, changes);
    setInternship(updated);
    setEditing(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${internship.title}"?`)) return;
    try {
      await deleteInternship(internship.id);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Loading opportunity...
      </p>
    );
  }

  if (error && !internship) {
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

      {editing ? (
        <>
          <div className={styles.header}>
            <h2>Edit opportunity</h2>
          </div>
          <InternshipForm
            categories={categories}
            initial={internship}
            onSubmit={handleSave}
            submitLabel="Save"
            resetAfterSave={false}
            showStatus
          />
          <button className={styles.cancel} onClick={() => setEditing(false)}>
            Cancel
          </button>
        </>
      ) : (
        <>
          <div className={styles.header}>
            <h2
              className={internship.applied ? styles.done : undefined}
              data-testid="detail-title"
            >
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

            <dt>Category</dt>
            <dd>{internship.category_name ?? "No category"}</dd>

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

            <dt>Created at</dt>
            <dd>
              {internship.created_at
                ? new Date(internship.created_at).toLocaleString("ro-RO")
                : "—"}
            </dd>

            <dt>ID</dt>
            <dd>{internship.id}</dd>
          </dl>

          {error && (
            <p className={`error ${styles.inlineError}`} data-testid="error">
              {error}
            </p>
          )}

          <div className={styles.actions}>
            <button
              className="btn"
              onClick={() => setEditing(true)}
              data-testid="detail-edit"
            >
              Edit
            </button>
            <button
              className="btn-danger"
              onClick={handleDelete}
              data-testid="detail-delete"
            >
              Delete
            </button>
          </div>
        </>
      )}
    </section>
  );
}

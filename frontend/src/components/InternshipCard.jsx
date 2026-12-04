import { Link } from "react-router-dom";
import { DEMAND_LABELS, WORK_MODE_LABELS } from "../constants.js";
import styles from "./InternshipCard.module.css";

export default function InternshipCard({ internship, onToggle, onDelete }) {
  return (
    <li
      className={internship.applied ? `${styles.card} ${styles.done}` : styles.card}
      data-testid="item"
      data-id={internship.id}
    >
      <div className={styles.top}>
        <div className={styles.brand}>
          <span className={styles.avatar}>{(internship.company || "?").charAt(0)}</span>
          <span className={styles.company}>{internship.company || "Unknown company"}</span>
        </div>
        <div className={styles.badges}>
          <span className={`badge badge-mode badge-mode-${internship.workMode}`}>
            {WORK_MODE_LABELS[internship.workMode]}
          </span>
          <span className={`badge badge-${internship.demand}`}>
            {DEMAND_LABELS[internship.demand]} demand
          </span>
          {internship.category_name && (
            <span className={styles.category}>{internship.category_name}</span>
          )}
        </div>
      </div>

      <div className={styles.main}>
        <input
          type="checkbox"
          checked={internship.applied}
          onChange={() => onToggle(internship.id)}
          aria-label={`Mark ${internship.title}`}
          data-testid="item-toggle"
        />
        <div className={styles.content}>
          <Link
            to={`/internships/${internship.id}`}
            className={styles.title}
            data-testid="item-link"
          >
            {internship.title}
          </Link>

          <div className={styles.matchMeter}>
            <div className={styles.matchLabelRow}>
              <span className={styles.matchTitle}>🎯 CV Match Score</span>
              <span className={styles.matchScore}>{internship.cvMatch}%</span>
            </div>
            <div className={styles.matchBarTrack}>
              <div
                className={styles.matchBarFill}
                style={{ width: `${Math.min(100, Math.max(0, internship.cvMatch))}%` }}
              />
            </div>
          </div>

          <p className={styles.meta}>
            {internship.company || "—"} &middot; {WORK_MODE_LABELS[internship.workMode]} &middot;{" "}
            CV match: {internship.cvMatch}% &middot; {internship.deadline || "No deadline"}
          </p>
        </div>
      </div>

      <div className={styles.actions}>
        <span className={`${styles.statusTag} ${internship.applied ? styles.statusApplied : styles.statusOpen}`}>
          {internship.applied ? "✓ Applied" : `⏳ ${internship.deadline || "Open"}`}
        </span>
        <button
          className="btn-danger"
          onClick={() => onDelete(internship.id)}
          aria-label={`Delete ${internship.title}`}
          data-testid="item-delete"
        >
          Delete
        </button>
      </div>
    </li>
  );
}

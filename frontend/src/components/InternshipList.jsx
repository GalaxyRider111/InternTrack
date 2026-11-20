import InternshipCard from "./InternshipCard.jsx";
import styles from "./InternshipList.module.css";

export default function InternshipList({ internships, onToggle, onDelete }) {
  if (internships.length === 0) {
    return (
      <div className={styles.emptyBox}>
        <div className={styles.emptyIcon}>📭</div>
        <p className="empty" data-testid="empty">No opportunities yet.</p>
        <span className={styles.emptyHint}>Add or restore opportunities to track them here.</span>
      </div>
    );
  }

  return (
    <ul className={styles.list}>
      {internships.map((internship) => (
        <InternshipCard
          key={internship.id}
          internship={internship}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

import { useEffect, useState } from "react";
import InternshipList from "../components/InternshipList.jsx";
import InternshipForm from "../components/InternshipForm.jsx";
import {
  createInternship,
  deleteInternship,
  fetchCategories,
  fetchInternships,
  updateInternship,
} from "../api.js";
import styles from "./InternshipsPage.module.css";

export default function InternshipsPage() {
  const [internships, setInternships] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const [internshipsData, categoriesData] = await Promise.all([
          fetchInternships(),
          fetchCategories(),
        ]);
        if (!ignore) {
          setInternships(internshipsData);
          setCategories(categoriesData);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  async function handleAdd(internship) {
    const created = await createInternship(internship);
    setInternships((prev) => [created, ...prev]);
  }

  async function handleToggle(id) {
    const internship = internships.find((t) => t.id === id);
    try {
      const updated = await updateInternship(id, { applied: !internship.applied });
      setInternships((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteInternship(id);
      setInternships((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const active = internships.filter((t) => !t.applied).length;
  const appliedCount = internships.length - active;

  return (
    <div className={styles.page}>
      <section className={styles.statsGrid}>
        <div className={`${styles.statCard} ${styles.statTotal}`}>
          <span className={styles.statLabel}>TOTAL POSITIONS</span>
          <span className={styles.statValue}>{internships.length}</span>
          <span className={styles.statPill}>📋 Tracked</span>
        </div>

        <div className={`${styles.statCard} ${styles.statActive}`}>
          <span className={styles.statLabel}>ACTIVE ROLES</span>
          <span className={styles.statValue}>{active}</span>
          <span className={styles.statPill}>🔥 Open</span>
        </div>

        <div className={`${styles.statCard} ${styles.statApplied}`}>
          <span className={styles.statLabel}>APPLIED / CLOSED</span>
          <span className={styles.statValue}>{appliedCount}</span>
          <span className={styles.statPill}>✅ Finished</span>
        </div>
      </section>

      <div className={styles.grid}>
        <section className="panel">
          <div className={styles.panelHeader}>
            <div>
              <h2>Add opportunity</h2>
              <span className={styles.panelSubtitle}>Saved on the server before it shows up</span>
            </div>
          </div>
          <InternshipForm categories={categories} onSubmit={handleAdd} />
        </section>

        <section className="panel">
          <div className={styles.panelHeader}>
            <div>
              <h2>My opportunities</h2>
              <p className={styles.summary}>
                {internships.length} opportunities, of which {active} active
              </p>
            </div>
            <div className={styles.badgeCounter}>
              {active} active &middot; {internships.length} total
            </div>
          </div>

          {loading && (
            <p className="info" data-testid="loading">
              Loading opportunities...
            </p>
          )}
          {error && (
            <p className="error" data-testid="error">
              Something went wrong: {error}. Is the backend running?
            </p>
          )}
          {!loading && (
            <InternshipList
              internships={internships}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          )}
        </section>
      </div>
    </div>
  );
}

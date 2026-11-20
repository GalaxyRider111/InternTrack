import { useState } from "react";
import { DEMANDS, WORK_MODES } from "../constants.js";
import styles from "./InternshipForm.module.css";

const TITLE_MAX = 100;

export default function InternshipForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [demand, setDemand] = useState("medium");
  const [workMode, setWorkMode] = useState("hybrid");
  const [cvMatch, setCvMatch] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState("");
  const [sending, setSending] = useState(false);

  function validate() {
    const t = title.trim();
    if (t === "") return ["title", "The title is required."];
    if (t.length > TITLE_MAX) return ["title", `The title has at most ${TITLE_MAX} characters.`];
    if (cvMatch !== "") {
      const n = Number(cvMatch);
      if (!Number.isInteger(n) || n < 0 || n > 100) {
        return ["cvMatch", "The CV match must be a whole number between 0 and 100."];
      }
    }
    return ["", ""];
  }

  function resetFields() {
    setTitle("");
    setCompany("");
    setDemand("medium");
    setWorkMode("hybrid");
    setCvMatch("");
    setDeadline("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const [field, message] = validate();
    if (message) {
      setError(message);
      setErrorField(field);
      return;
    }
    setError("");
    setErrorField("");
    setSending(true);
    try {
      await onAdd({
        title: title.trim(),
        applied: false,
        demand,
        company: company.trim(),
        workMode,
        cvMatch: cvMatch === "" ? 0 : Number(cvMatch),
        deadline: deadline.trim(),
      });
      resetFields();
    } catch (err) {
      setError(err.message);
      setErrorField("");
    } finally {
      setSending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <label>
        Title
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Junior Frontend Intern at Google"
          maxLength={TITLE_MAX}
          aria-invalid={errorField === "title"}
          data-testid="form-title"
        />
      </label>
      <label>
        Company
        <input
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Ex: Bitdefender"
          data-testid="form-company"
        />
      </label>
      <label>
        Demand
        <select
          value={demand}
          onChange={(e) => setDemand(e.target.value)}
          data-testid="form-demand"
        >
          {DEMANDS.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Work mode
        <select
          value={workMode}
          onChange={(e) => setWorkMode(e.target.value)}
          data-testid="form-workMode"
        >
          {WORK_MODES.map((w) => (
            <option key={w.value} value={w.value}>
              {w.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        CV match (%)
        <input
          type="number"
          value={cvMatch}
          onChange={(e) => setCvMatch(e.target.value)}
          placeholder="Ex: 85"
          min="0"
          max="100"
          aria-invalid={errorField === "cvMatch"}
          data-testid="form-cvMatch"
        />
      </label>
      <label>
        Deadline
        <input
          type="text"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          placeholder="Ex: 3 days left"
          data-testid="form-deadline"
        />
      </label>
      {error && (
        <p className={`error ${styles.formError}`} data-testid="form-error">
          {error}
        </p>
      )}
      <button type="submit" className="btn" disabled={sending} data-testid="form-submit">
        {sending ? "Saving..." : "Add opportunity"}
      </button>
    </form>
  );
}

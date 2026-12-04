import { Router } from "express";
import { pool } from "../db.js";
import { parseId, validateInternship } from "../validation.js";

const router = Router();

const DEMO_USER_ID = 1;

const SELECT_INTERNSHIP = `
  SELECT i.id, i.title, i.applied, i.demand, i.company, i.workMode, i.cvMatch, i.deadline,
         i.category_id, c.name AS category_name, i.created_at
  FROM internships i
  LEFT JOIN categories c ON c.id = i.category_id
`;

function mapInternship(row) {
  return { ...row, applied: Boolean(row.applied) };
}

async function getInternship(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_INTERNSHIP} WHERE i.id = ? AND i.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapInternship(rows[0]) : null;
}

async function loadInternship(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid id" });
    return null;
  }
  const internship = await getInternship(id, DEMO_USER_ID);
  if (!internship) {
    res.status(404).json({ error: "Internship not found" });
    return null;
  }
  return internship;
}

router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_INTERNSHIP} WHERE i.user_id = ? ORDER BY i.applied ASC, i.created_at DESC, i.id DESC`,
    [DEMO_USER_ID]
  );
  res.json(rows.map(mapInternship));
});

router.get("/:id", async (req, res) => {
  const internship = await loadInternship(req, res);
  if (internship) res.json(internship);
});

router.post("/", async (req, res) => {
  const { errors, data } = validateInternship(req.body ?? {});
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  const [result] = await pool.query(
    `INSERT INTO internships (user_id, category_id, title, applied, demand, company, workMode, cvMatch, deadline)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      DEMO_USER_ID,
      data.category_id,
      data.title,
      data.applied,
      data.demand,
      data.company,
      data.workMode,
      data.cvMatch,
      data.deadline,
    ]
  );
  res.status(201).json(await getInternship(result.insertId, DEMO_USER_ID));
});

router.patch("/:id", async (req, res) => {
  const internship = await loadInternship(req, res);
  if (!internship) return;

  const { errors, data } = validateInternship(req.body ?? {}, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }

  const columns = Object.keys(data);
  if (columns.length === 0) {
    return res.status(400).json({ error: "Nothing to update" });
  }

  const set = columns.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE internships SET ${set} WHERE id = ? AND user_id = ?`,
    [...columns.map((col) => data[col]), internship.id, DEMO_USER_ID]
  );
  res.json(await getInternship(internship.id, DEMO_USER_ID));
});

router.delete("/:id", async (req, res) => {
  const internship = await loadInternship(req, res);
  if (!internship) return;

  await pool.query("DELETE FROM internships WHERE id = ? AND user_id = ?", [
    internship.id,
    DEMO_USER_ID,
  ]);
  res.status(204).end();
});

export default router;

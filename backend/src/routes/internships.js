import { Router } from "express";
import { parseId, validateInternship } from "../validation.js";

const router = Router();

let internships = [
  { id: 1, title: "Junior Frontend Developer", applied: false, demand: "high", company: "Bitdefender", workMode: "hybrid", cvMatch: 88, deadline: "5 days left" },
  { id: 2, title: "CNC Machine Operator Intern", applied: true, demand: "medium", company: "Bosch", workMode: "on-site", cvMatch: 62, deadline: "Expired" },
  { id: 3, title: "Legal Assistant Intern", applied: false, demand: "low", company: "CMS Law", workMode: "on-site", cvMatch: 74, deadline: "12 days left" },
];
let nextId = 4;

function findIndex(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid id" });
    return -1;
  }
  const index = internships.findIndex((item) => item.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Internship not found" });
  }
  return index;
}

router.get("/", (req, res) => {
  res.json(internships);
});

router.get("/:id", (req, res) => {
  const index = findIndex(req, res);
  if (index === -1) return;
  res.json(internships[index]);
});

router.post("/", (req, res) => {
  const { errors, data } = validateInternship(req.body ?? {});
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  const internship = { id: nextId++, ...data };
  internships.push(internship);
  res.status(201).json(internship);
});

router.patch("/:id", (req, res) => {
  const index = findIndex(req, res);
  if (index === -1) return;
  const { errors, data } = validateInternship(req.body ?? {}, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  internships[index] = { ...internships[index], ...data };
  res.json(internships[index]);
});

router.delete("/:id", (req, res) => {
  const index = findIndex(req, res);
  if (index === -1) return;
  internships.splice(index, 1);
  res.status(204).end();
});

export default router;

export const DEMANDS = ["low", "medium", "high"];
export const WORK_MODES = ["remote", "hybrid", "on-site"];
const TITLE_MAX = 100;

export function validateInternship(body, { partial = false } = {}) {
  const input =
    body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const errors = [];
  const data = {};

  if (!partial || input.title !== undefined) {
    if (typeof input.title !== "string" || input.title.trim() === "") {
      errors.push("title is required");
    } else if (input.title.trim().length > TITLE_MAX) {
      errors.push(`title has at most ${TITLE_MAX} characters`);
    } else {
      data.title = input.title.trim();
    }
  }

  if (!partial || input.demand !== undefined) {
    const demand = input.demand ?? "medium";
    if (!DEMANDS.includes(demand)) {
      errors.push(`demand must be one of: ${DEMANDS.join(", ")}`);
    } else {
      data.demand = demand;
    }
  }

  if (input.applied !== undefined) {
    if (typeof input.applied !== "boolean") {
      errors.push("applied must be true or false");
    } else {
      data.applied = input.applied;
    }
  } else if (!partial) {
    data.applied = false;
  }

  if (input.company !== undefined) {
    if (typeof input.company !== "string") {
      errors.push("company must be a string");
    } else {
      data.company = input.company.trim();
    }
  } else if (!partial) {
    data.company = "";
  }

  if (!partial || input.workMode !== undefined) {
    const workMode = input.workMode ?? "hybrid";
    if (!WORK_MODES.includes(workMode)) {
      errors.push(`workMode must be one of: ${WORK_MODES.join(", ")}`);
    } else {
      data.workMode = workMode;
    }
  }

  if (input.cvMatch !== undefined) {
    if (
      typeof input.cvMatch !== "number" ||
      !Number.isInteger(input.cvMatch) ||
      input.cvMatch < 0 ||
      input.cvMatch > 100
    ) {
      errors.push("cvMatch must be a whole number between 0 and 100");
    } else {
      data.cvMatch = input.cvMatch;
    }
  } else if (!partial) {
    data.cvMatch = 0;
  }

  if (input.deadline !== undefined) {
    if (typeof input.deadline !== "string") {
      errors.push("deadline must be a string");
    } else {
      data.deadline = input.deadline.trim();
    }
  } else if (!partial) {
    data.deadline = "";
  }

  if (!partial || input.category_id !== undefined) {
    const categoryId = input.category_id ?? null;
    if (categoryId !== null && (!Number.isInteger(categoryId) || categoryId <= 0)) {
      errors.push("category_id must be a valid id or null");
    } else {
      data.category_id = categoryId;
    }
  }

  return { errors, data };
}

export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

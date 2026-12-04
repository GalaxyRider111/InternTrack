export default function AboutPage() {
  return (
    <section className="panel">
      <h2>About InternTrack</h2>
      <p>
        InternTrack is a personal internship and entry-level job tracker built step by step
        throughout the semester as part of the Web Technologies course project.
      </p>
      <p>
        It helps university students organize job opportunities by category, track deadlines,
        evaluate CV match percentages, and manage full CRUD workflows (create, list, edit,
        toggle status, and delete) across different industries.
      </p>
      <p>
        The frontend communicates with a Node.js and Express 5 REST API backed by a relational
        MariaDB database running in Docker Compose, using parameterized SQL queries, foreign
        keys with LEFT JOINs, server-side validation, and CORS protection.
      </p>
      <p>
        Stack: React, Vite, React Router, CSS Modules, Node.js, Express 5, CORS, MariaDB 11.4,
        mysql2, dotenv, Docker &amp; Docker Compose.
      </p>
    </section>
  );
}

export default function AboutPage() {
  return (
    <section className="panel">
      <h2>About InternTrack</h2>
      <p>
        InternTrack is a personal internship and entry-level job tracker built step by step
        throughout the semester as part of the Web Technologies course project.
      </p>
      <p>
        It helps university students organize job opportunities, track deadlines, evaluate
        CV match percentages, and monitor application statuses across different industries.
      </p>
      <p>
        The frontend communicates with a custom Node.js and Express 5 REST API featuring
        server-side validation, centralized error handling, and CORS protection.
      </p>
      <p>
        Stack: React, Vite, React Router, CSS Modules, Node.js, Express 5, CORS.
      </p>
    </section>
  );
}


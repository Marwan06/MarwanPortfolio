# Requirements

## Product and technology
The product is Marwan's personal portfolio as a junior full-stack web developer. The agreed stack is React with Vite, React Router, and Tailwind CSS for the client; Node.js and Express for the REST API; MongoDB Atlas with Mongoose; and JWT plus bcrypt for one admin account. The current implementation includes the public portfolio, projects API, contact messages, protected admin dashboard, login rate limiting, optional SMTP notifications, SEO metadata, and a React error boundary.

## Stepwise delivery
The delivery sequence is (1) server and database foundation, (2) API, (3) React UI, (4) admin dashboard, (5) production hardening, and (6) deployment. The foundation, API, UI, and dashboard stages are implemented. Production deployment still requires real MongoDB, environment variables, an API origin, and final domain configuration.

## Current scaffold scope
Maintain the client/server folder structure, startable Vite + React client, Express server, Mongoose Atlas connection helper, safe environment examples, project/message CRUD APIs, JWT login, admin dashboard, contact handling, optional email notifications, and seed scripts. Runtime credentials remain unconfigured and must never be committed.

## User identity and future visual direction
Name: Marwan. Contact email: aboualymarwan@gmail.com. GitHub: https://github.com/Marwan06. LinkedIn and CV are not ready. Future site style: responsive dark developer theme with #0b1120 background, #111a2e cards, #243250 borders, #e2e8f0 text, #a5b4c8 muted text, #5eead4 accent, #fcd34d highlight; Space Grotesk, Inter, and JetBrains Mono.

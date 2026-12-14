# Architecture — Portfolio foundation

## Product design
Marwan's personal junior full-stack developer portfolio. The site follows the requested dark developer theme: midnight navy (#0b1120), layered slate cards (#111a2e), subtle blue borders (#243250), pale text (#e2e8f0), muted text (#a5b4c8), teal accent (#5eead4), and warm highlight (#fcd34d). Typography: Space Grotesk for headings, Inter for body, and JetBrains Mono for code. The current interface includes the public portfolio, responsive navigation, contact form, SEO metadata, and an error recovery screen.

## Application architecture
The project is divided into `/client` and `/server`. The client uses React, Vite, React Router, and Tailwind CSS. The server uses Node.js and Express, with Mongoose connecting to the user's external MongoDB Atlas instance using a protected `MONGODB_URI`. The platform-managed SQL database remains disabled because the selected database is MongoDB Atlas.

The Vite client is the primary preview on port 3000; its development proxy forwards `/api` to the Express process on port 5000. The Express API exposes health, public project listing, contact messages, JWT-protected project management, JWT-protected message management, admin login, optional SMTP notifications, and seed/reset scripts. Keep runtime credentials out of source and version control. For production deployments where the client and API use different origins, configure `VITE_API_URL` in the client and `CLIENT_ORIGIN` in the server.

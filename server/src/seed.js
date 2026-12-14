import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { closeDatabase, connectDatabase } from './db.js';
import Admin from './models/Admin.js';
import Project from './models/Project.js';

const samples = [
  { title: 'E-commerce', projectType: 'Full-stack application', description: 'A full-stack e-commerce web application built with React.js and Laravel. It includes product management, user authentication, shopping cart functionality, order management, and customer reviews, with a responsive interface and maintainable frontend-backend integration.', imageUrl: '', techStack: ['React.js', 'CSS', 'HTML', 'Bootstrap', 'Laravel', 'PHP', 'MySQL'], liveUrl: 'https://ecommec-demo.pages.dev', dashboardUrl: 'https://ecommec-demo.pages.dev/admin', githubUrl: 'https://github.com/Marwan06/Ecommec-Modern', order: 1 },
  { title: 'Medica Healthcare', projectType: 'Frontend demo', description: 'A modern responsive healthcare management platform built with React.js. It includes simulated modules for doctors, patients, appointments, specialties, and reviews, with CRUD operations, image uploads, search and filtering, bilingual Arabic/English support, RTL layout, and LocalStorage persistence. This is a frontend-only educational demo with fictional data and no real patient records.', imageUrl: '', techStack: ['React.js', 'CSS', 'HTML', 'Bootstrap', 'LocalStorage'], liveUrl: 'https://medica-healthcare-demo.pages.dev', dashboardUrl: 'https://medica-healthcare-demo.pages.dev/dashboard', githubUrl: 'https://github.com/Marwan06/Medica', order: 2 },
  { title: 'PharmaFlow', projectType: 'Dashboard demo', description: 'A pharmaceutical distribution management dashboard built with React.js. It simulates employees, departments, pharmacies, suppliers, warehouses, inventory, purchases, sales orders, deliveries, finance, and reports with responsive dashboards, data visualization, CRUD operations, search, status tracking, and Arabic/English support. All data is fictional and stored locally for demonstration.', imageUrl: '', techStack: ['React.js', 'CSS', 'HTML', 'Bootstrap', 'Node.js', 'Express.js', 'MongoDB'], liveUrl: '', dashboardUrl: 'https://pharmaflow-demo.pages.dev/dashboard', githubUrl: 'https://github.com/Marwan06/PharmaFlow', order: 3 },
  { title: 'NOIRÉ Restaurant', projectType: 'Frontend demo', description: 'A modern restaurant website and management dashboard built with React.js. The project demonstrates menu management, order tracking, and customer management using responsive interfaces, mock data, and LocalStorage without a live backend or database.', imageUrl: '', techStack: ['React.js', 'CSS', 'HTML', 'Bootstrap', 'Laravel', 'PHP', 'MySQL'], liveUrl: 'https://noire-restaurant-demo.pages.dev', dashboardUrl: 'https://noire-restaurant-demo.pages.dev/admin', githubUrl: 'https://github.com/Marwan06/Restaurant-Project.git', order: 4 }
];

try {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before seeding.');
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI before seeding.');
  if (process.env.ADMIN_PASSWORD.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters.');
  await connectDatabase();
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  if (!await Admin.exists({})) {
    await Admin.create({ email, passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12) });
    console.info(`Created initial admin: ${email}`);
  } else {
    console.info('An admin already exists; no admin account was changed.');
  }
  let added = 0;
  for (const sample of samples) {
    const existing = await Project.findOne({ title: sample.title });
    if (!existing) {
      await Project.create(sample);
      added += 1;
    } else if (existing.dashboardUrl !== sample.dashboardUrl || existing.projectType !== sample.projectType) {
      existing.dashboardUrl = sample.dashboardUrl;
      existing.projectType = sample.projectType;
      await existing.save();
      added += 1;
    }
  }
  console.info(added ? `Added ${added} missing sample project(s).` : 'All sample projects already exist; no project was changed.');
} catch (error) {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await closeDatabase();
}

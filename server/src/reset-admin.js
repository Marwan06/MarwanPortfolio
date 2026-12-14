import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { closeDatabase, connectDatabase } from './db.js';
import Admin from './models/Admin.js';

async function setupAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first.');
  }
  if (password.length < 12) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters.');
  }

  await connectDatabase();
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await Admin.findOne().select('+passwordHash');

  if (existing) {
    existing.email = email;
    existing.passwordHash = passwordHash;
    await existing.save();
    console.info(`Admin account updated for ${email}.`);
  } else {
    await Admin.create({ email, passwordHash });
    console.info(`Admin account created for ${email}.`);
  }
}

try {
  await setupAdmin();
} catch (error) {
  console.error(`Admin setup failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await closeDatabase();
}

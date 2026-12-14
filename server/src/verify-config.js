import 'dotenv/config';

const required = ['MONGODB_URI', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD'];
const missing = required.filter((key) => !process.env[key]?.trim());
const weak = [];

if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) weak.push('JWT_SECRET (use at least 32 characters)');
if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length < 12) weak.push('ADMIN_PASSWORD (use at least 12 characters)');

for (const key of required) console.info(`${key}: ${process.env[key]?.trim() ? 'configured' : 'missing'}`);
if (weak.length) console.error(`Weak configuration: ${weak.join(', ')}.`);
if (missing.length || weak.length) {
  console.error('Fix server/.env, then run npm run reset-admin before signing in.');
  process.exitCode = 1;
} else {
  console.info('Configuration looks ready. Run npm run reset-admin to sync the admin account with ADMIN_EMAIL and ADMIN_PASSWORD.');
}

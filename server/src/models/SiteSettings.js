import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'main' },
  name: { type: String, trim: true, maxlength: 120, default: 'Marwan' },
  role: { type: String, trim: true, maxlength: 160, default: 'Junior Full Stack Web Developer' },
  intro: { type: String, trim: true, maxlength: 1200, default: '' },
  about: { type: String, trim: true, maxlength: 3000, default: '' },
  location: { type: String, trim: true, maxlength: 120, default: '' },
  email: { type: String, trim: true, maxlength: 254, default: '' },
  github: { type: String, trim: true, maxlength: 2048, default: '' },
  linkedin: { type: String, trim: true, maxlength: 2048, default: '' },
  cvUrl: { type: String, trim: true, maxlength: 2048, default: '' },
  availability: { type: String, trim: true, maxlength: 180, default: '' },
  heroEyebrow: { type: String, trim: true, maxlength: 180, default: '' },
  heroTitleBefore: { type: String, trim: true, maxlength: 160, default: '' },
  heroTitleAfter: { type: String, trim: true, maxlength: 160, default: '' },
  heroIntroAr: { type: String, trim: true, maxlength: 1200, default: '' },
  seoTitle: { type: String, trim: true, maxlength: 180, default: '' },
  seoDescription: { type: String, trim: true, maxlength: 320, default: '' },
  ogImage: { type: String, trim: true, maxlength: 2048, default: '' }
}, { timestamps: true, versionKey: false });

export default mongoose.model('SiteSettings', siteSettingsSchema);

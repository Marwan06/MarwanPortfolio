import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  projectType: { type: String, trim: true, default: '', maxlength: 80 },
  imageUrl: { type: String, trim: true, default: '', maxlength: 2048 },
  images: { type: [String], default: [], validate: [(items) => items.length <= 20, 'images has too many items'] },
  headline: { type: String, trim: true, default: '', maxlength: 300 },
  overview: { type: String, trim: true, default: '', maxlength: 3000 },
  challenge: { type: String, trim: true, default: '', maxlength: 3000 },
  outcome: { type: String, trim: true, default: '', maxlength: 3000 },
  role: { type: String, trim: true, default: '', maxlength: 180 },
  highlights: { type: [String], default: [], validate: [(items) => items.length <= 20, 'highlights has too many items'] },
  dataNote: { type: String, trim: true, default: '', maxlength: 500 },
  techStack: { type: [String], required: true, default: [], validate: [(items) => items.length <= 30, 'techStack has too many items'] },
  liveUrl: { type: String, trim: true, default: '' },
  dashboardUrl: { type: String, trim: true, default: '' },
  githubUrl: { type: String, trim: true, default: '' },
  order: { type: Number, default: 0, min: 0 }
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false });

export default mongoose.model('Project', projectSchema);

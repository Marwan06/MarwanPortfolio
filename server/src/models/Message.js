import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  type: { type: String, required: true, enum: ['Job offer', 'Freelance', 'Other'] },
  message: { type: String, required: true, trim: true, maxlength: 5000 },
  isRead: { type: Boolean, default: false }
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false });

export default mongoose.model('Message', messageSchema);

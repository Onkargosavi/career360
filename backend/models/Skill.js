const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['technical', 'soft', 'tool'],
      default: 'technical',
    },
    description: {
      type: String,
      required: [true, 'Skill description is required'],
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    prerequisites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

skillSchema.index({ category: 1, difficulty: 1 });

module.exports = mongoose.model('Skill', skillSchema);

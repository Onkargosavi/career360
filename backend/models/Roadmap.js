const mongoose = require('mongoose');

const roadmapSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    career: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', required: true },
    title: { type: String, required: true },
    summary: { type: String, default: '' },
    aiRecommendations: { type: String, default: '' },
    totalTasks: { type: Number, default: 0 },
    completedTasks: { type: Number, default: 0 },
    progressPercentage: { type: Number, default: 0, min: 0, max: 100 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

roadmapSchema.index({ user: 1, career: 1 }, { unique: true });

module.exports = mongoose.model('Roadmap', roadmapSchema);

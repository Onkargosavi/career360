const mongoose = require('mongoose');

const roadmapTaskSchema = new mongoose.Schema(
  {
    roadmap: { type: mongoose.Schema.Types.ObjectId, ref: 'Roadmap', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', default: null },
    stageNumber: { type: Number, required: true },
    stageTitle: { type: String, required: true },
    topic: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
    estimatedHours: { type: Number, default: 4, min: 1 },
    prerequisites: [{ type: String }],
    resources: [
      {
        title: { type: String },
        url: { type: String },
        type: { type: String },
      },
    ],
    practicalTask: { type: String, default: '' },
    projectEvidenceUrl: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending',
    },
    completedAt: { type: Date, default: null },
    orderIndex: { type: Number, default: 0 },
  },
  { timestamps: true }
);

roadmapTaskSchema.index({ roadmap: 1, stageNumber: 1, orderIndex: 1 });
roadmapTaskSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('RoadmapTask', roadmapTaskSchema);

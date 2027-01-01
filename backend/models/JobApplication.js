const mongoose = require('mongoose');

const jobApplicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    status: {
      type: String,
      enum: ['Interested', 'Applied', 'Assessment', 'Interview', 'Selected', 'Rejected'],
      default: 'Applied',
    },
    appliedAt: { type: Date, default: Date.now },
    notes: { type: String, default: '' },
    statusHistory: [
      {
        status: { type: String },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

jobApplicationSchema.index({ user: 1, job: 1 }, { unique: true });
jobApplicationSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('JobApplication', jobApplicationSchema);

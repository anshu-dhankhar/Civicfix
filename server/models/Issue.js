const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['pending', 'assigned', 'in_progress', 'resolved', 'rejected'],
    required: true,
  },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  note: { type: String, default: '' },
  photo: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now },
});

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: [
        'pothole',
        'streetlight',
        'garbage',
        'water_leakage',
        'sewage',
        'encroachment',
        'other',
      ],
      required: true,
    },
    photo: { type: String, required: true },           // Cloudinary URL
    resolutionPhoto: { type: String, default: '' },    // After-fix photo
    location: {
      type: { type: String, enum: ['Point'], required: true },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    address: { type: String, default: '' },
    ward: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'assigned', 'in_progress', 'resolved', 'rejected'],
      default: 'pending',
    },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    statusHistory: [statusHistorySchema],
    resolvedAt: { type: Date, default: null },
    priority: { type: Number, default: 0 }, // computed from upvotes + age
  },
  { timestamps: true }
);

// Geospatial index — CRITICAL for $near queries
issueSchema.index({ location: '2dsphere' });
issueSchema.index({ ward: 1, status: 1 });
issueSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Issue', issueSchema);

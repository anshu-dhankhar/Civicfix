const express = require('express');
const router = express.Router();
const Issue = require('../models/Issue');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const { upload } = require('../utils/cloudinary');

// @GET /api/issues — Get all issues with filters
router.get('/', async (req, res) => {
  try {
    const { status, category, ward, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (ward) filter.ward = ward;

    const issues = await Issue.find(filter)
      .populate('reporter', 'name badge')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Issue.countDocuments(filter);

    res.json({ issues, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/issues/map — All issues for map (minimal data)
router.get('/map', async (req, res) => {
  try {
    const { ward } = req.query;
    const filter = ward ? { ward } : {};

    const issues = await Issue.find(filter)
      .select('title category status location address upvotes createdAt ward photo')
      .lean();

    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/issues/nearby — Issues within radius
router.get('/nearby', async (req, res) => {
  try {
    const { lng, lat, radius = 2000 } = req.query; // radius in meters

    if (!lng || !lat) return res.status(400).json({ message: 'lng and lat required' });

    const issues = await Issue.find({
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: Number(radius),
        },
      },
    })
      .select('title category status location address upvotes createdAt photo')
      .limit(50);

    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/issues/stats — Leaderboard/analytics
router.get('/stats', async (req, res) => {
  try {
    const wardStats = await Issue.aggregate([
      {
        $group: {
          _id: '$ward',
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          avgUpvotes: { $avg: { $size: '$upvotes' } },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const categoryStats = await Issue.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const totalIssues = await Issue.countDocuments();
    const resolvedIssues = await Issue.countDocuments({ status: 'resolved' });

    res.json({ wardStats, categoryStats, totalIssues, resolvedIssues });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/issues/my — My reported issues (protected)
router.get('/my', protect, async (req, res) => {
  try {
    const issues = await Issue.find({ reporter: req.user._id })
      .sort({ createdAt: -1 })
      .populate('assignedTo', 'name');

    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/issues/:id — Single issue
router.get('/:id', async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('reporter', 'name badge ward')
      .populate('assignedTo', 'name ward')
      .populate('statusHistory.updatedBy', 'name role');

    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    res.json(issue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @POST /api/issues — Create issue with photo upload
router.post('/', protect, upload.single('photo'), async (req, res) => {
  try {
    const { title, description, category, ward, address, lat, lng } = req.body;

    if (!req.file) return res.status(400).json({ message: 'Photo is required' });
    if (!lat || !lng) return res.status(400).json({ message: 'Location coordinates required' });

    const issue = await Issue.create({
      title,
      description,
      category,
      ward,
      address,
      photo: req.file.path,
      location: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
      reporter: req.user._id,
      statusHistory: [{ status: 'pending', updatedBy: req.user._id, note: 'Issue reported' }],
    });

    // Update reporter stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { reportsCount: 1 },
    });

    // Real-time notification to ward authority
    const io = req.app.get('io');
    io.to(`ward_${ward}`).emit('new_issue', {
      id: issue._id,
      title: issue.title,
      category: issue.category,
      ward: issue.ward,
    });

    const populated = await issue.populate('reporter', 'name badge');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @POST /api/issues/:id/upvote — Toggle upvote
router.post('/:id/upvote', protect, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const idx = issue.upvotes.indexOf(req.user._id);
    if (idx > -1) {
      issue.upvotes.splice(idx, 1); // remove upvote
    } else {
      issue.upvotes.push(req.user._id); // add upvote
    }

    await issue.save();
    res.json({ upvotes: issue.upvotes.length, upvoted: idx === -1 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

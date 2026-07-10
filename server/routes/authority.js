const express = require('express');
const router = express.Router();
const Issue = require('../models/Issue');
const Notification = require('../models/Notification');
const { protect, authorityOnly } = require('../middleware/auth');
const { upload } = require('../utils/cloudinary');

// @GET /api/authority/issues — Issues in authority's ward
router.get('/issues', protect, authorityOnly, async (req, res) => {
  try {
    const { status, category, page = 1, limit = 20 } = req.query;
    const filter = { ward: req.user.ward };
    if (status) filter.status = status;
    if (category) filter.category = category;

    const issues = await Issue.find(filter)
      .populate('reporter', 'name phone')
      .sort({ upvotes: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Issue.countDocuments(filter);
    const pendingCount = await Issue.countDocuments({ ward: req.user.ward, status: 'pending' });
    const resolvedCount = await Issue.countDocuments({ ward: req.user.ward, status: 'resolved' });

    res.json({ issues, total, pendingCount, resolvedCount, page: Number(page) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @PATCH /api/authority/issues/:id/status — Update issue status
router.patch(
  '/issues/:id/status',
  protect,
  authorityOnly,
  upload.single('resolutionPhoto'),
  async (req, res) => {
    try {
      const { status, note } = req.body;
      const issue = await Issue.findById(req.params.id);

      if (!issue) return res.status(404).json({ message: 'Issue not found' });
      if (issue.ward !== req.user.ward) {
        return res.status(403).json({ message: 'Not your ward jurisdiction' });
      }

      const validTransitions = {
        pending: ['assigned', 'rejected'],
        assigned: ['in_progress', 'rejected'],
        in_progress: ['resolved', 'rejected'],
        resolved: [],
        rejected: [],
      };

      if (!validTransitions[issue.status]?.includes(status)) {
        return res.status(400).json({
          message: `Cannot transition from ${issue.status} to ${status}`,
        });
      }

      issue.status = status;
      issue.assignedTo = req.user._id;
      if (status === 'resolved') {
        issue.resolvedAt = new Date();
        if (req.file) issue.resolutionPhoto = req.file.path;
      }

      issue.statusHistory.push({
        status,
        updatedBy: req.user._id,
        note: note || '',
        photo: req.file?.path || '',
      });

      await issue.save();

      // Create notification for reporter
      const notification = await Notification.create({
        user: issue.reporter,
        message: `Your issue "${issue.title}" is now ${status.replace('_', ' ')}`,
        issue: issue._id,
        type: 'status_update',
      });

      // Emit real-time update
      const io = req.app.get('io');
      io.emit(`issue_update_${issue._id}`, { status, note, issueId: issue._id });
      io.to(`user_${issue.reporter}`).emit('notification', notification);

      const populated = await issue.populate([
        { path: 'reporter', select: 'name' },
        { path: 'statusHistory.updatedBy', select: 'name role' },
      ]);

      res.json(populated);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// @GET /api/authority/notifications — Get notifications
router.get('/notifications', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .populate('issue', 'title category')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @PATCH /api/authority/notifications/:id/read
router.patch('/notifications/:id/read', protect, async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { read: true });
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

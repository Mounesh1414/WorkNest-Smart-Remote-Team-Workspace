const express = require('express');
const Announcement = require('../models/Announcement');
const Workspace = require('../models/Workspace');
const auth = require('../middleware/auth');

const router = express.Router();

// Get announcements for a workspace
router.get('/', auth, async (req, res) => {
  try {
    const { workspace } = req.query;

    if (!workspace) {
      return res.status(400).json({ message: 'Workspace ID required' });
    }

    // Check if user is member of workspace
    const workspaceDoc = await Workspace.findById(workspace);
    const isMember = workspaceDoc.members.includes(req.user.id) || 
                     workspaceDoc.owner.toString() === req.user.id;

    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const announcements = await Announcement.find({ workspace })
      .populate('author')
      .sort({ createdAt: -1 });

    res.json(announcements);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create announcement
router.post('/', auth, async (req, res) => {
  try {
    const { workspace, title, content } = req.body;

    // Check if user is member of workspace
    const workspaceDoc = await Workspace.findById(workspace);
    const isMember = workspaceDoc.members.includes(req.user.id) || 
                     workspaceDoc.owner.toString() === req.user.id;

    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const announcement = new Announcement({
      workspace,
      author: req.user.id,
      title,
      content
    });

    await announcement.save();
    await announcement.populate('author');
    res.status(201).json(announcement);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

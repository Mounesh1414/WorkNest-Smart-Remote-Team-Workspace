const express = require('express');
const Workspace = require('../models/Workspace');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all workspaces for current user
router.get('/', auth, async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      $or: [{ owner: req.user.id }, { members: req.user.id }]
    }).populate('owner members');
    res.json(workspaces);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get single workspace
router.get('/:id', auth, async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id)
      .populate('owner members');
    
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }

    // Check if user is member or owner
    const isMember = workspace.members.some(m => m._id.toString() === req.user.id) || 
                     workspace.owner._id.toString() === req.user.id;
    
    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(workspace);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create workspace
router.post('/', auth, async (req, res) => {
  try {
    const { name, description } = req.body;

    const workspace = new Workspace({
      name,
      description,
      owner: req.user.id,
      members: [req.user.id]
    });

    await workspace.save();
    await workspace.populate('owner members');

    res.status(201).json(workspace);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Add member to workspace
router.post('/:id/members', auth, async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }

    // Only owner can add members
    if (workspace.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already member
    if (workspace.members.includes(user._id)) {
      return res.status(400).json({ message: 'User already a member' });
    }

    workspace.members.push(user._id);
    await workspace.save();
    await workspace.populate('owner members');

    res.json(workspace);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update workspace
router.patch('/:id', auth, async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }

    // Only owner can update
    if (workspace.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { name, description } = req.body;
    if (name) workspace.name = name;
    if (description) workspace.description = description;
    workspace.updatedAt = new Date();

    await workspace.save();
    await workspace.populate('owner members');

    res.json(workspace);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

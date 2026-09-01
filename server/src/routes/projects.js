const express = require('express');
const Project = require('../models/Project');
const Workspace = require('../models/Workspace');
const auth = require('../middleware/auth');

const router = express.Router();

// Get projects for a workspace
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

    const projects = await Project.find({ workspace });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create project
router.post('/', auth, async (req, res) => {
  try {
    const { workspace, name, description, status, color, deadline } = req.body;

    // Check if user is member of workspace
    const workspaceDoc = await Workspace.findById(workspace);
    const isMember = workspaceDoc.members.includes(req.user.id) || 
                     workspaceDoc.owner.toString() === req.user.id;

    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const project = new Project({
      workspace,
      name,
      description,
      status: status || 'Active',
      color: color || '#6366f1',
      deadline
    });

    await project.save();
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update project
router.patch('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is member of workspace
    const workspace = await Workspace.findById(project.workspace);
    const isMember = workspace.members.includes(req.user.id) || 
                     workspace.owner.toString() === req.user.id;

    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { name, description, status, color, deadline } = req.body;

    if (name) project.name = name;
    if (description) project.description = description;
    if (status) project.status = status;
    if (color) project.color = color;
    if (deadline !== undefined) project.deadline = deadline;
    project.updatedAt = new Date();

    await project.save();
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete project
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is owner of workspace
    const workspace = await Workspace.findById(project.workspace);
    if (workspace.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Project.deleteOne({ _id: req.params.id });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

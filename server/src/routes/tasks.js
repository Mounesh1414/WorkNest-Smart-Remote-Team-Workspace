const express = require('express');
const Task = require('../models/Task');
const Workspace = require('../models/Workspace');
const auth = require('../middleware/auth');

const router = express.Router();

// Get tasks for a workspace
router.get('/', auth, async (req, res) => {
  try {
    const { workspace, project, status } = req.query;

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

    const query = { workspace };
    if (project) query.project = project;
    if (status) query.status = status;

    const tasks = await Task.find(query)
      .populate('project assignee')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create task
router.post('/', auth, async (req, res) => {
  try {
    const { workspace, project, title, description, priority, status, assignee, dueDate, tags } = req.body;

    // Check if user is member of workspace
    const workspaceDoc = await Workspace.findById(workspace);
    const isMember = workspaceDoc.members.includes(req.user.id) || 
                     workspaceDoc.owner.toString() === req.user.id;

    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const task = new Task({
      workspace,
      project,
      title,
      description,
      priority: priority || 'Medium',
      status: status || 'To Do',
      assignee: assignee || null,
      dueDate,
      tags: tags || []
    });

    await task.save();
    await task.populate('project assignee');
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update task
router.patch('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user is member of workspace
    const workspace = await Workspace.findById(task.workspace);
    const isMember = workspace.members.includes(req.user.id) || 
                     workspace.owner.toString() === req.user.id;

    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { title, description, status, priority, assignee, dueDate, tags } = req.body;

    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (assignee !== undefined) task.assignee = assignee;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (tags) task.tags = tags;
    task.updatedAt = new Date();

    await task.save();
    await task.populate('project assignee');
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user is member of workspace
    const workspace = await Workspace.findById(task.workspace);
    const isMember = workspace.members.includes(req.user.id) || 
                     workspace.owner.toString() === req.user.id;

    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Task.deleteOne({ _id: req.params.id });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

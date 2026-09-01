import React, { useState, useEffect } from 'react';
import { taskAPI, projectAPI } from '../api';
import { Plus, Trash2 } from 'lucide-react';

const statusColors = {
  'To Do': '#ef4444',
  'In Progress': '#f59e0b',
  'Review': '#3b82f6',
  'Done': '#10b981'
};

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workspaceId, setWorkspaceId] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'To Do'
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const id = localStorage.getItem('currentWorkspaceId');
    if (id) {
      setWorkspaceId(id);
    }
  }, []);

  useEffect(() => {
    if (workspaceId) {
      loadData();
    }
  }, [workspaceId, selectedProject]);

  const loadData = async () => {
    try {
      const [tasksRes, projectsRes] = await Promise.all([
        taskAPI.getAll(workspaceId, selectedProject),
        projectAPI.getAll(workspaceId)
      ]);
      setTasks(tasksRes.data);
      setProjects(projectsRes.data);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!selectedProject) {
      setError('Please select a project first');
      return;
    }

    try {
      await taskAPI.create({
        workspace: workspaceId,
        project: selectedProject,
        ...formData
      });
      setFormData({ title: '', description: '', priority: 'Medium', status: 'To Do' });
      setShowCreateForm(false);
      loadData();
    } catch (err) {
      setError('Failed to create task');
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      await taskAPI.update(taskId, { status: newStatus });
      loadData();
    } catch (err) {
      setError('Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskAPI.delete(taskId);
        loadData();
      } catch (err) {
        setError('Failed to delete task');
      }
    }
  };

  const kanbanColumns = ['To Do', 'In Progress', 'Review', 'Done'];
  const tasksByStatus = kanbanColumns.reduce((acc, status) => {
    acc[status] = tasks.filter(t => t.status === status);
    return acc;
  }, {});

  if (loading) {
    return <div style={{ padding: '2rem' }}><div className="spinner"></div></div>;
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>Tasks</h1>

      {error && (
        <div style={{
          padding: '1rem',
          backgroundColor: '#fee2e2',
          color: '#991b1b',
          borderRadius: '0.5rem',
          marginBottom: '1rem'
        }}>
          {error}
        </div>
      )}

      {/* Project Filter */}
      <div style={{ marginBottom: '2rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Filter by Project</label>
        <select
          value={selectedProject || ''}
          onChange={(e) => setSelectedProject(e.target.value || null)}
          style={{
            padding: '0.75rem',
            borderRadius: '0.5rem',
            border: '1px solid #d1d5db',
            width: '100%',
            maxWidth: '300px'
          }}
        >
          <option value="">All Projects</option>
          {projects.map(project => (
            <option key={project._id} value={project._id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {/* Create Task Button */}
      <button
        onClick={() => setShowCreateForm(!showCreateForm)}
        className="btn-primary"
        style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
      >
        <Plus size={20} /> New Task
      </button>

      {/* Create Task Form */}
      {showCreateForm && (
        <form onSubmit={handleCreateTask} style={{
          backgroundColor: 'white',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          marginBottom: '2rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ marginBottom: '1rem' }}>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Task title"
              required
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Description"
              rows={3}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Urgent</option>
            </select>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option>To Do</option>
              <option>In Progress</option>
              <option>Review</option>
              <option>Done</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn-primary">Create Task</button>
            <button
              type="button"
              onClick={() => {
                setShowCreateForm(false);
                setFormData({ title: '', description: '', priority: 'Medium', status: 'To Do' });
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Kanban Board */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem'
      }}>
        {kanbanColumns.map(status => (
          <div key={status} style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            overflow: 'hidden'
          }}>
            <div style={{
              backgroundColor: statusColors[status],
              color: 'white',
              padding: '1rem',
              fontWeight: 'bold',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>{status}</span>
              <span style={{
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
                padding: '0.25rem 0.75rem',
                borderRadius: '9999px',
                fontSize: '0.875rem'
              }}>
                {tasksByStatus[status].length}
              </span>
            </div>
            <div style={{ padding: '1rem', minHeight: '200px' }}>
              {tasksByStatus[status].length === 0 ? (
                <p style={{ color: '#9ca3af', textAlign: 'center' }}>No tasks</p>
              ) : (
                tasksByStatus[status].map(task => (
                  <div
                    key={task._id}
                    style={{
                      backgroundColor: '#f9fafb',
                      padding: '1rem',
                      borderRadius: '0.5rem',
                      marginBottom: '0.75rem',
                      border: '1px solid #e5e7eb',
                      cursor: 'grab',
                      transition: 'all 0.3s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                      <h4 style={{ fontWeight: '600', fontSize: '0.95rem', flex: 1 }}>{task.title}</h4>
                      <button
                        onClick={() => handleDeleteTask(task._id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#ef4444',
                          padding: 0,
                          marginLeft: '0.5rem'
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                      {task.description}
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{
                        display: 'inline-block',
                        backgroundColor: '#dbeafe',
                        color: '#1e40af',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '0.25rem',
                        fontSize: '0.75rem',
                        fontWeight: '500'
                      }}>
                        {task.priority}
                      </span>
                      {task.project?.name && (
                        <span style={{
                          display: 'inline-block',
                          backgroundColor: '#f3e8ff',
                          color: '#6b21a8',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '0.25rem',
                          fontSize: '0.75rem'
                        }}>
                          {task.project.name}
                        </span>
                      )}
                    </div>
                    {status !== 'Done' && (
                      <select
                        value={status}
                        onChange={(e) => handleUpdateTaskStatus(task._id, e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.5rem',
                          borderRadius: '0.25rem',
                          border: '1px solid #d1d5db',
                          fontSize: '0.85rem'
                        }}
                      >
                        <option>To Do</option>
                        <option>In Progress</option>
                        <option>Review</option>
                        <option>Done</option>
                      </select>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

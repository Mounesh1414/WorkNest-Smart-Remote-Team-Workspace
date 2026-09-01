import React, { useState, useEffect } from 'react';
import { workspaceAPI, taskAPI, projectAPI } from '../api';
import { Plus } from 'lucide-react';

export default function DashboardPage() {
  const [workspaces, setWorkspaces] = useState([]);
  const [currentWorkspace, setCurrentWorkspace] = useState(null);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    activeProjects: 0,
    teamMembers: 0
  });
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [newWorkspaceDesc, setNewWorkspaceDesc] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadWorkspaces();
  }, []);

  useEffect(() => {
    if (currentWorkspace) {
      loadStats();
      localStorage.setItem('currentWorkspaceId', currentWorkspace._id);
    }
  }, [currentWorkspace]);

  const loadWorkspaces = async () => {
    try {
      const response = await workspaceAPI.getAll();
      setWorkspaces(response.data);
      
      const savedWorkspaceId = localStorage.getItem('currentWorkspaceId');
      const workspace = response.data.find(w => w._id === savedWorkspaceId) || response.data[0];
      
      if (workspace) {
        setCurrentWorkspace(workspace);
      }
    } catch (err) {
      setError('Failed to load workspaces');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      if (!currentWorkspace) return;

      const tasksResponse = await taskAPI.getAll(currentWorkspace._id);
      const projectsResponse = await projectAPI.getAll(currentWorkspace._id);

      const totalTasks = tasksResponse.data.length;
      const completedTasks = tasksResponse.data.filter(t => t.status === 'Done').length;
      const activeProjects = projectsResponse.data.filter(p => p.status === 'Active').length;

      setStats({
        totalTasks,
        completedTasks,
        activeProjects,
        teamMembers: currentWorkspace.members.length + 1
      });
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    try {
      await workspaceAPI.create(newWorkspaceName, newWorkspaceDesc);
      setNewWorkspaceName('');
      setNewWorkspaceDesc('');
      setShowCreateForm(false);
      loadWorkspaces();
    } catch (err) {
      setError('Failed to create workspace');
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', display: 'flex', justifyContent: 'center' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>Dashboard</h1>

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

        {/* Workspace Selector */}
        <div style={{ marginBottom: '2rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Select Workspace</label>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {workspaces.map(ws => (
              <button
                key={ws._id}
                onClick={() => setCurrentWorkspace(ws)}
                style={{
                  padding: '0.75rem 1.5rem',
                  borderRadius: '0.5rem',
                  border: 'none',
                  backgroundColor: currentWorkspace?._id === ws._id ? '#6366f1' : '#e5e7eb',
                  color: currentWorkspace?._id === ws._id ? 'white' : '#1f2937',
                  cursor: 'pointer',
                  fontWeight: currentWorkspace?._id === ws._id ? 'bold' : 'normal',
                  transition: 'all 0.3s'
                }}
              >
                {ws.name}
              </button>
            ))}
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              style={{
                padding: '0.75rem 1.5rem',
                borderRadius: '0.5rem',
                border: '2px dashed #6366f1',
                backgroundColor: 'transparent',
                color: '#6366f1',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.3s',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#f0f4ff';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
              }}
            >
              <Plus size={20} /> New Workspace
            </button>
          </div>

          {showCreateForm && (
            <form onSubmit={handleCreateWorkspace} style={{
              backgroundColor: 'white',
              padding: '1.5rem',
              borderRadius: '0.5rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ marginBottom: '1rem' }}>
                <input
                  type="text"
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  placeholder="Workspace name"
                  required
                />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <textarea
                  value={newWorkspaceDesc}
                  onChange={(e) => setNewWorkspaceDesc(e.target.value)}
                  placeholder="Description"
                  rows={3}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn-primary">Create</button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false);
                    setNewWorkspaceName('');
                    setNewWorkspaceDesc('');
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {currentWorkspace && (
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
              {currentWorkspace.name}
            </h2>

            {/* Statistics */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.5rem',
              marginBottom: '2rem'
            }}>
              <div style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '0.75rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                borderLeft: '4px solid #6366f1'
              }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                  Total Tasks
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>
                  {stats.totalTasks}
                </div>
              </div>

              <div style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '0.75rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                borderLeft: '4px solid #10b981'
              }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                  Completed Tasks
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>
                  {stats.completedTasks}
                </div>
              </div>

              <div style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '0.75rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                borderLeft: '4px solid #f59e0b'
              }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                  Active Projects
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>
                  {stats.activeProjects}
                </div>
              </div>

              <div style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '0.75rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                borderLeft: '4px solid #ec4899'
              }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                  Team Members
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#1f2937' }}>
                  {stats.teamMembers}
                </div>
              </div>
            </div>

            {/* Workspace Info */}
            <div style={{
              backgroundColor: 'white',
              padding: '1.5rem',
              borderRadius: '0.75rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                Workspace Overview
              </h3>
              <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                {currentWorkspace.description || 'No description'}
              </p>
              <div style={{ marginBottom: '1rem' }}>
                <strong>Owner:</strong> {currentWorkspace.owner?.name}
              </div>
              <div>
                <strong>Members:</strong> {stats.teamMembers}
              </div>
            </div>
          </div>
        )}

        {workspaces.length === 0 && (
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '0.75rem',
            textAlign: 'center',
            color: '#6b7280'
          }}>
            <p style={{ marginBottom: '1rem' }}>No workspaces yet. Create one to get started!</p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-primary"
            >
              Create Your First Workspace
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

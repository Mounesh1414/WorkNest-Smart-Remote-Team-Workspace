import React, { useState, useEffect } from 'react';
import { workspaceAPI } from '../api';
import { Plus } from 'lucide-react';

export default function TeamPage() {
  const [workspace, setWorkspace] = useState(null);
  const [workspaceId, setWorkspaceId] = useState(null);
  const [showAddMemberForm, setShowAddMemberForm] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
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
      loadWorkspace();
    }
  }, [workspaceId]);

  const loadWorkspace = async () => {
    try {
      const response = await workspaceAPI.getById(workspaceId);
      setWorkspace(response.data);
    } catch (err) {
      setError('Failed to load workspace');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await workspaceAPI.addMember(workspaceId, memberEmail);
      setMemberEmail('');
      setShowAddMemberForm(false);
      loadWorkspace();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add member');
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem' }}><div className="spinner"></div></div>;
  }

  if (!workspace) {
    return (
      <div style={{ padding: '2rem' }}>
        <p style={{ color: '#6b7280' }}>Workspace not found</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>Team Members</h1>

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

      <button
        onClick={() => setShowAddMemberForm(!showAddMemberForm)}
        className="btn-primary"
        style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
      >
        <Plus size={20} /> Add Member
      </button>

      {showAddMemberForm && (
        <form onSubmit={handleAddMember} style={{
          backgroundColor: 'white',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          marginBottom: '2rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          maxWidth: '400px'
        }}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Member Email
            </label>
            <input
              type="email"
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              placeholder="Enter member email"
              required
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn-primary">Add Member</button>
            <button
              type="button"
              onClick={() => {
                setShowAddMemberForm(false);
                setMemberEmail('');
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div style={{
        backgroundColor: 'white',
        borderRadius: '0.75rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid #e5e7eb',
          backgroundColor: '#f9fafb'
        }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
            {workspace.name}
          </h2>
          <p style={{ color: '#6b7280', marginTop: '0.25rem' }}>
            {workspace.members.length + 1} members
          </p>
        </div>

        <div>
          {/* Owner */}
          <div style={{
            padding: '1.5rem',
            borderBottom: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                {workspace.owner.name}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                {workspace.owner.email}
              </div>
            </div>
            <span style={{
              backgroundColor: '#dbeafe',
              color: '#1e40af',
              padding: '0.5rem 1rem',
              borderRadius: '9999px',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}>
              Owner
            </span>
          </div>

          {/* Members */}
          {workspace.members.length === 0 ? (
            <div style={{
              padding: '2rem',
              textAlign: 'center',
              color: '#6b7280'
            }}>
              No other members yet
            </div>
          ) : (
            workspace.members.map(member => (
              <div key={member._id} style={{
                padding: '1.5rem',
                borderBottom: '1px solid #e5e7eb',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f9fafb';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}>
                <div>
                  <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                    {member.name}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    {member.email}
                  </div>
                </div>
                <span style={{
                  backgroundColor: '#f3e8ff',
                  color: '#6b21a8',
                  padding: '0.5rem 1rem',
                  borderRadius: '9999px',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}>
                  Member
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

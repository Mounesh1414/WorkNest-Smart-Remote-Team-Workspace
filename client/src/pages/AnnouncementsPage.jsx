import React, { useState, useEffect } from 'react';
import { announcementAPI } from '../api';
import { Plus } from 'lucide-react';

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [workspaceId, setWorkspaceId] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: ''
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
      loadAnnouncements();
    }
  }, [workspaceId]);

  const loadAnnouncements = async () => {
    try {
      const response = await announcementAPI.getAll(workspaceId);
      setAnnouncements(response.data);
    } catch (err) {
      setError('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await announcementAPI.create({
        workspace: workspaceId,
        ...formData
      });
      setFormData({ title: '', content: '' });
      setShowCreateForm(false);
      loadAnnouncements();
    } catch (err) {
      setError('Failed to create announcement');
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem' }}><div className="spinner"></div></div>;
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>Announcements</h1>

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
        onClick={() => setShowCreateForm(!showCreateForm)}
        className="btn-primary"
        style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
      >
        <Plus size={20} /> New Announcement
      </button>

      {showCreateForm && (
        <form onSubmit={handleCreateAnnouncement} style={{
          backgroundColor: 'white',
          padding: '1.5rem',
          borderRadius: '0.5rem',
          marginBottom: '2rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          maxWidth: '600px'
        }}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Announcement title"
              required
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Content</label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Announcement content"
              rows={5}
              required
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn-primary">Post Announcement</button>
            <button
              type="button"
              onClick={() => {
                setShowCreateForm(false);
                setFormData({ title: '', content: '' });
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {announcements.length === 0 ? (
        <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '0.75rem',
          textAlign: 'center',
          color: '#6b7280'
        }}>
          No announcements yet
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {announcements.map(announcement => (
            <div key={announcement._id} style={{
              backgroundColor: 'white',
              borderRadius: '0.75rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              padding: '1.5rem',
              borderLeft: '4px solid #ec4899',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
            }}>
              <div style={{ marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {announcement.title}
                </h3>
                <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  By <strong>{announcement.author?.name}</strong> on{' '}
                  {new Date(announcement.createdAt).toLocaleDateString()}{' '}
                  at {new Date(announcement.createdAt).toLocaleTimeString()}
                </p>
              </div>
              <p style={{ color: '#374151', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                {announcement.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

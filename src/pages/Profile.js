import React from 'react';
import { User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { panelRoleLabel } from '../utils/roles';
import './Profile.css';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="profile-page">
      <div className="page-header">
        <div>
          <h1>Profile</h1>
          <p>Your account details for this panel.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">
          <User size={32} />
        </div>
        <dl className="profile-details">
          <div>
            <dt>Name</dt>
            <dd>{user?.userName || '—'}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{panelRoleLabel(user)}</dd>
          </div>
          {user?.email != null && user.email !== '' && (
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
          )}
          {user?.userTypeId != null && (
            <div>
              <dt>User type</dt>
              <dd>{user.userTypeId}</dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
};

export default Profile;

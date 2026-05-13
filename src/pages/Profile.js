import React from 'react';
import { KeyRound, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import ChangePasswordModal from '../components/ChangePasswordModal';
import { Button } from '../components/ui';
import { panelRoleLabel } from '../utils/roles';
import './Profile.css';

const Profile = () => {
  const { user } = useAuth();
  const [showChangePassword, setShowChangePassword] = React.useState(false);

  return (
    <div className="profile-page">
      <div className="page-header">
        <div>
          <h1>Profile</h1>
          <p>Your account details for this panel.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-card-header">
          <div className="profile-avatar">
            <User size={32} />
          </div>
          <Button
            variant="secondary"
            icon={<KeyRound size={16} />}
            onClick={() => setShowChangePassword(true)}
          >
            Change password
          </Button>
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

      <ChangePasswordModal
        open={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        initialUserName={user?.userName || ''}
        accountLabel="your account"
        userNameReadOnly
      />
    </div>
  );
};

export default Profile;

import React from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import ChangePasswordPage from '../pages/ChangePasswordPage';

const ProtectedChangePassword: React.FC = () => {
  return (
    <ProtectedRoute>
      <ChangePasswordPage />
    </ProtectedRoute>
  );
};

export default ProtectedChangePassword;

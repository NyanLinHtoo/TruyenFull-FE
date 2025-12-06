import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../hooks/useAuth';
import Swal from 'sweetalert2';
import { authApi } from '../api/endpoints/auth';
import { type UserResponse } from '../types/api/auth';

const ProfilePage: React.FC = () => {
  useDocumentTitle('Hồ Sơ');
  const navigate = useNavigate();
  const { user, isAuthenticated, logout: authLogout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'reading'>('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [userProfile, setUserProfile] = useState<UserResponse | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [editForm, setEditForm] = useState({
    username: '',
    fullName: '',
    email: '',
    avatar: ''
  });

  // state for avatar preview and confirm modal
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [showAvatarConfirm, setShowAvatarConfirm] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  useEffect(() => {
    // Check if user is logged in
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Use user data from AuthContext or load from API
    if (user && user?.avatar) {
      setUserProfile(user);
      setEditForm({
        username: user.username || '',
        fullName: user.full_name || '',
        email: user.email || '',
        avatar: user.avatar || ''
      });
    } else {
      // Load user profile data if not available in context
      loadUserProfile();
    }
  }, [navigate, isAuthenticated, user]);

  const loadUserProfile = async () => {
    setIsLoading(true);
    try {
      const response = await authApi.getme();
      if (response.success && response.data) {
        console.log('User profile loaded:', response.data);
        setUserProfile(response.data);
        setEditForm({
          username: response.data.username || '',
          fullName: response.data.full_name || '',
          email: response.data.email || '',
          avatar: response.data.avatar || ''
        });
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
      Swal.fire({
        icon: 'error',
        title: 'Không thể tải hồ sơ',
        text: 'Vui lòng thử lại sau.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // This commented section was removed to eliminate duplicate handleAvatarUpload function

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    setUploadingAvatar(true);

    try {
      const response = await authApi.uploadAvatar(file);

      if (response?.path) {
        // Update local state with the new avatar URL
        setUserProfile(prev => prev ? { ...prev, avatar: URL.createObjectURL(file) || '' } : null);
        setEditForm(prev => ({ ...prev, avatar: response.path || '' }));
        setAvatarPreview(URL.createObjectURL(file));

        Swal.fire({
          icon: 'success',
          title: 'Đã Cập Nhật Ảnh Đại Diện',
          text: 'Ảnh đại diện của bạn đã được cập nhật thành công!',
          timer: 2000,
          showConfirmButton: false
        });
      } else {
        throw new Error(response.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Avatar upload error:', error);
      Swal.fire({
        icon: 'error',
        title: 'Tải Lên Thất Bại',
        text: error instanceof Error ? error.message : 'Không thể tải lên ảnh đại diện. Vui lòng thử lại.',
      });
    } finally {
      setUploadingAvatar(false);
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    try {
      // Call the API to update profile
      const response = await authApi.updateProfile({
        username: editForm.username,
        email: editForm.email,
        full_name: editForm.fullName,
        avatar: editForm.avatar
      });

      if (response.success && response.data) {
        // Update local state with the response data
        setUserProfile(response.data);
        setEditForm({
          username: response.data.username || '',
          fullName: response.data.full_name || '',
          email: response.data.email || '',
          avatar: response.data.avatar || ''
        });

        setIsEditing(false);

        Swal.fire({
          icon: 'success',
          title: 'Đã Cập Nhật Hồ Sơ',
          text: response.message || 'Hồ sơ của bạn đã được cập nhật thành công!',
          timer: 2000,
          showConfirmButton: false
        });
      } else {
        throw new Error(response.message || 'Update failed');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      Swal.fire({
        icon: 'error',
        title: 'Cập Nhật Thất Bại',
        text: error instanceof Error ? error.message : 'Không thể cập nhật hồ sơ. Vui lòng thử lại.',
      });
    } finally {
      setIsLoading(false);
      loadUserProfile();
    }
  };

  // Modified handleAvatarChange to show confirm modal with preview
  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setShowAvatarConfirm(true);
  };

  // Confirm and upload avatar
  const handleConfirmAvatar = async () => {
    if (!avatarFile) return;

    setIsLoading(true);
    try {
      const response = await authApi.uploadAvatar(avatarFile); // Implement this API
      console.log('Avatar upload response:', response);
      if (response?.path) {
        setEditForm(prev => ({ ...prev, avatar: response?.path || '' }));
        setUserProfile(prev => prev ? { ...prev, avatar: response?.path } : null);

        // Call the API to update profile
        const updateProfileRes = await authApi.updateProfile({
          avatar: response.path
        });

        if (updateProfileRes.success && updateProfileRes.data) {
          // Update local state with the response data
          setUserProfile(updateProfileRes.data);
          setEditForm({
            username: updateProfileRes.data.username || '',
            fullName: updateProfileRes.data.full_name || '',
            email: updateProfileRes.data.email || '',
            avatar: updateProfileRes.data.avatar || ''
          });

          setIsEditing(false);

          Swal.fire({
            icon: 'success',
            title: 'Đã Cập Nhật Ảnh Đại Diện',
            text: 'Ảnh đại diện của bạn đã được cập nhật thành công!',
            timer: 2000,
            showConfirmButton: false
          });
        } else {
          throw new Error(response.message || 'Update failed');
        }

        Swal.fire({
          icon: 'success',
          title: 'Avatar đã cập nhật',
          text: 'Ảnh đại diện của bạn đã được cập nhật!',
          timer: 2000,
          showConfirmButton: false
        });
        loadUserProfile();
      } else {
        throw new Error(response.message || 'Cập nhật Avatar không thành công');
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Cập Nhật Thất Bại',
        text: error instanceof Error ? error.message : 'Không thể cập nhật hình đại diện',
      });
    } finally {
      setIsLoading(false);
      setShowAvatarConfirm(false);
      setAvatarPreview(null);
      setAvatarFile(null);
    }
  };

  // Cancel avatar change
  const handleCancelAvatar = () => {
    setShowAvatarConfirm(false);
    setAvatarPreview(null);
    setAvatarFile(null);
  };

  const handleLogout = () => {
    Swal.fire({
      title: 'Xác Nhận Đăng Xuất',
      text: 'Bạn có chắc chắn muốn đăng xuất không?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Có, đăng xuất!',
      cancelButtonText: 'Hủy'
    }).then((result) => {
      if (result.isConfirmed) {
        authLogout();
        navigate('/login');
      }
    });
  };

  const handleAvatarUpload = () => {
    // Trigger file input click
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Icon icon="mdi:account-off" className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-gray-600 dark:text-gray-400">Không tìm thấy hồ sơ</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 mb-8">
          <div className="px-6 py-8">
            <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
              {/* Avatar */}
              <div className="relative">
                <img
                  src={userProfile.avatar || 'https://picsum.photos/200'}
                  alt="Profile"
                  className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-4 border-white dark:border-gray-700 shadow-lg"
                />

                {/* Hidden file input */}
                <input
                  type="file"
                  accept="image/*"
                  id="avatarInput"
                  className="hidden"
                  onChange={handleAvatarChange}
                />

                {/* Camera button */}
                <button
                  className="absolute bottom-0 right-0 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-2 shadow-lg transition-colors"
                  onClick={() => document.getElementById('avatarInput')?.click()}
                >
                  <Icon icon="mdi:camera" className="h-4 w-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              {/* User Info */}
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                  {userProfile.full_name || 'Vô danh'}
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mb-2">@{userProfile.username}</p>
                <p className="text-gray-700 dark:text-gray-300 mb-4 max-w-2xl">
                  {userProfile.user_type || 'Người dùng'}
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start space-y-2 sm:space-y-0 sm:space-x-4 text-sm text-gray-500 dark:text-gray-400">
                  <span className="flex items-center">
                    <Icon icon="mdi:calendar" className="h-4 w-4 mr-1" />
                    Tham gia {userProfile.created_at ? new Date(userProfile.created_at).toLocaleDateString() : 'Không rõ'}
                  </span>
                  <span className="flex items-center">
                    <Icon icon="mdi:email" className="h-4 w-4 mr-1" />
                    {userProfile.email}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col space-y-3">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <Icon icon="mdi:pencil" className="h-4 w-4" />
                  <span>Chỉnh Sửa Hồ Sơ</span>
                </button>
                <Link
                  to="/change-password"
                  className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 justify-center"
                >
                  <Icon icon="mdi:lock-reset" className="h-4 w-4" />
                  <span>Thay đổi mật khẩu</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <Icon icon="mdi:logout" className="h-4 w-4" />
                  <span>Đăng Xuất</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Avatar Confirm Modal */}
        {showAvatarConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-xs w-full p-6 flex flex-col items-center">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Xác nhận Avatar mới</h2>
              <img
                src={avatarPreview || ''}
                alt="New Avatar Preview"
                className="w-32 h-32 rounded-full object-cover border-4 border-blue-500 mb-4"
              />
              <div className="flex space-x-3 mt-2 w-full">
                <button
                  onClick={handleConfirmAvatar}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg font-medium transition-colors"
                  disabled={isLoading}
                >
                  {isLoading ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
                <button
                  onClick={handleCancelAvatar}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 rounded-lg font-medium transition-colors"
                  disabled={isLoading}
                >
                  Hủy bỏ
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Form Modal */}
        {isEditing && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Edit Profile</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Ảnh Đại Diện
                  </label>
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <img
                        src={avatarPreview || editForm.avatar || 'https://picsum.photos/200'}
                        alt="Avatar Preview"
                        className="w-16 h-16 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700"
                      />
                      {uploadingAvatar && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full">
                          <div className="animate-spin h-6 w-6 border-2 border-white border-t-transparent rounded-full"></div>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleAvatarUpload}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                    >
                      <Icon icon="mdi:cloud-upload" className="h-5 w-5" />
                      <span>Tải Lên Ảnh Mới</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                  {/* {editForm.avatar && (
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 truncate">
                      URL hiện tại: {editForm.avatar}
                    </p>
                  )} */}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tên người dùng
                  </label>
                  <input
                    type="text"
                    value={editForm.username}
                    onChange={(e) => setEditForm(prev => ({ ...prev, username: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Nhập tên người dùng"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    value={editForm.fullName}
                    onChange={(e) => setEditForm(prev => ({ ...prev, fullName: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Nhập họ và tên"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Nhập địa chỉ email"
                  />
                </div>

                {/* Additional file input removed to avoid conflicts with the hidden one */}
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={handleSaveProfile}
                  disabled={isLoading}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white py-2 rounded-lg font-medium transition-colors"
                >
                  {isLoading ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 mb-8">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'profile', label: 'Overview', icon: 'mdi:account' },
                { id: 'reading', label: 'Reading Stats', icon: 'mdi:book-open' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as 'profile' | 'reading')}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                    }`}
                >
                  <Icon icon={tab.icon} className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Overview Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">User Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Username</p>
                        <p className="text-xl font-bold text-gray-900 dark:text-white">{userProfile.username}</p>
                      </div>
                      <Icon icon="mdi:account" className="h-8 w-8 text-blue-500" />
                    </div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Account Status</p>
                        <p className="text-xl font-bold text-gray-900 dark:text-white">{userProfile.account_status || 'Active'}</p>
                      </div>
                      <Icon icon="mdi:check-circle" className="h-8 w-8 text-green-500" />
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Account Details</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">User ID:</span>
                      <span className="text-gray-900 dark:text-white">{userProfile.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Email:</span>
                      <span className="text-gray-900 dark:text-white">{userProfile.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">User Type:</span>
                      <span className="text-gray-900 dark:text-white">{userProfile.user_type || 'Standard'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Member Since:</span>
                      <span className="text-gray-900 dark:text-white">
                        {userProfile.created_at ? new Date(userProfile.created_at).toLocaleDateString() : 'Unknown'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Reading Stats Tab */}
            {activeTab === 'reading' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Detailed Reading Analytics</h2>

                {/* Reading Progress Chart Placeholder */}
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-8 text-center">
                  <Icon icon="mdi:chart-line" className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-600 dark:text-gray-300 mb-2">Reading Progress Chart</h3>
                  <p className="text-gray-500 dark:text-gray-400">Chart visualization would go here</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
                    <div className="space-y-3">
                      {[
                        { action: 'Finished reading', book: 'The Great Adventure', time: '2 hours ago' },
                        { action: 'Added to favorites', book: 'Mystery Novel', time: '1 day ago' },
                        { action: 'Started reading', book: 'Sci-Fi Chronicles', time: '2 days ago' }
                      ].map((activity, index) => (
                        <div key={index} className="flex items-center space-x-3 text-sm">
                          <Icon icon="mdi:book-open" className="h-4 w-4 text-blue-500" />
                          <div className="flex-1">
                            <span className="text-gray-900 dark:text-white">{activity.action}</span>
                            <span className="text-blue-600 dark:text-blue-400 ml-1">"{activity.book}"</span>
                          </div>
                          <span className="text-gray-500 dark:text-gray-400">{activity.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Reading Goals</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600 dark:text-gray-400">Books this year</span>
                          <span className="text-gray-900 dark:text-white">127/150</span>
                        </div>
                        <div className="bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                          <div className="bg-blue-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600 dark:text-gray-400">Reading streak</span>
                          <span className="text-gray-900 dark:text-white">23 days</span>
                        </div>
                        <div className="bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                          <div className="bg-green-500 h-2 rounded-full" style={{ width: '77%' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}


          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

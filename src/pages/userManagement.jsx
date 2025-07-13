import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, UserCheck, UserX, Search, Save, X, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

export default function UserManagement() {
  const { isAuthenticated, isAdmin, token } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newUser, setNewUser] = useState({ 
    name: '', 
    lastName: '',
    email: '', 
    password: '',
    password_confirmation: '',
    role: 'user' 
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [notification, setNotification] = useState(null);
  const [confirmingDelete, setConfirmingDelete] = useState(null);
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');

  // Create axios instance with auth headers
  const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/v1',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    }
  });

  useEffect(() => {
    if (isAuthenticated && isAdmin()) {
      fetchUsers();
    }
  }, [isAuthenticated, isAdmin]);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
      setError(error.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!newUser.name.trim() || !newUser.lastName.trim() || !newUser.email.trim()) {
      showNotification('Name, last name and email are required', 'error');
      return;
    }

    if (newUser.password !== newUser.password_confirmation) {
      showNotification('Passwords do not match', 'error');
      return;
    }

    try {
      const response = await api.post('/users', newUser);
      showNotification('User created successfully');
      setNewUser({ 
        name: '', 
        lastName: '',
        email: '', 
        password: '',
        password_confirmation: '',
        role: 'user' 
      });
      fetchUsers();
    } catch (error) {
      console.error("Error creating user:", error);
      showNotification(
        error.response?.data?.message || 
        error.response?.data?.errors?.join(', ') || 
        'Error creating user', 
        'error'
      );
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      showNotification('User role updated successfully');
      fetchUsers();
    } catch (error) {
      console.error("Error updating role:", error);
      showNotification(error.response?.data?.message || 'Error updating role', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/users/${id}`);
      showNotification('User deleted successfully');
      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
      showNotification(error.response?.data?.message || 'Error deleting user', 'error');
    } finally {
      setConfirmingDelete(null);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredUsers = users.filter(user => {
    const searchLower = searchTerm.toLowerCase();
    return (
      user.name.toLowerCase().includes(searchLower) ||
      user.email.toLowerCase().includes(searchLower) ||
      (user.lastName && user.lastName.toLowerCase().includes(searchLower)) ||
      user.role.toLowerCase().includes(searchLower)
    );
  });

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (a[sortField] < b[sortField]) return sortDirection === 'asc' ? -1 : 1;
    if (a[sortField] > b[sortField]) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const getSortIcon = (field) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  // Redirect if not admin
  if (!isAuthenticated || !isAdmin()) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800">
        <main className="max-w-6xl w-full mx-auto px-4 py-8 flex-grow">
          <div className="bg-red-100 text-red-700 p-4 rounded-md text-center">
            You must be logged in as an admin to access this page.
          </div>
        </main>
        
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800">
      
      <div className="flex-1 flex">
        
        <main className="flex-1 p-6 overflow-auto">
          {notification && (
            <div className={`mb-4 p-3 rounded-md flex justify-between items-center ${
              notification.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
            }`}>
              <div className="flex items-center gap-2">
                {notification.type === 'error' ? 
                  <AlertTriangle size={18} /> : 
                  <UserCheck size={18} />
                }
                <span>{notification.message}</span>
              </div>
              <button onClick={() => setNotification(null)} className="text-gray-500 hover:text-gray-700">
                <X size={18} />
              </button>
            </div>
          )}

          <div className="mb-8 flex justify-between items-center">
            <h2 className="text-2xl font-bold">User Management</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 p-2 border rounded-md w-64 focus:outline-none focus:ring-2 focus:ring-purple-300"
              />
            </div>
          </div>

          {/* Create user form */}
          <div className="bg-white shadow-md rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold mb-4">Create New User</h3>
            <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                <input 
                  type="text" 
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  className="p-2 border rounded-md w-full focus:outline-none focus:ring-2 focus:ring-purple-300" 
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                <input 
                  type="text" 
                  value={newUser.lastName}
                  onChange={(e) => setNewUser({...newUser, lastName: e.target.value})}
                  className="p-2 border rounded-md w-full focus:outline-none focus:ring-2 focus:ring-purple-300" 
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input 
                  type="email" 
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  className="p-2 border rounded-md w-full focus:outline-none focus:ring-2 focus:ring-purple-300" 
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                <input 
                  type="password" 
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  className="p-2 border rounded-md w-full focus:outline-none focus:ring-2 focus:ring-purple-300" 
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password *</label>
                <input 
                  type="password" 
                  value={newUser.password_confirmation}
                  onChange={(e) => setNewUser({...newUser, password_confirmation: e.target.value})}
                  className="p-2 border rounded-md w-full focus:outline-none focus:ring-2 focus:ring-purple-300" 
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
                <select 
                  value={newUser.role} 
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                  className="p-2 border rounded-md w-full focus:outline-none focus:ring-2 focus:ring-purple-300"
                >
                  <option value="user">User</option>
                  <option value="moderator">Moderator</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button 
                  type="submit" 
                  className="bg-purple-400 hover:bg-purple-500 text-white px-4 py-2 rounded-md flex items-center gap-1"
                >
                  <Plus size={18} /> Create User
                </button>
              </div>
            </form>
          </div>

          {/* Users table */}
          <div className="bg-white shadow-md rounded-lg overflow-hidden">
            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading users...</p>
              </div>
            ) : error ? (
              <div className="p-8 text-center">
                <div className="bg-red-100 text-red-700 p-4 rounded-lg inline-block">
                  <AlertTriangle size={24} className="mx-auto mb-2" />
                  <p>{error}</p>
                </div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-gray-100 text-gray-600 text-sm uppercase">
                        <th className="p-4 cursor-pointer hover:bg-gray-200" onClick={() => handleSort('name')}>
                          Name {getSortIcon('name')}
                        </th>
                        <th className="p-4 cursor-pointer hover:bg-gray-200" onClick={() => handleSort('email')}>
                          Email {getSortIcon('email')}
                        </th>
                        <th className="p-4">Role</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedUsers.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="p-4 text-center text-gray-500">
                            {searchTerm ? 'No users match your search' : 'No users found'}
                          </td>
                        </tr>
                      ) : (
                        sortedUsers.map(user => (
                          <tr key={user.id} className="border-t hover:bg-gray-50">
                            <td className="p-4">
                              {user.name} {user.lastName}
                            </td>
                            <td className="p-4">{user.email}</td>
                            <td className="p-4">
                              <select
                                value={user.role}
                                onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                                className="border p-1 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                              >
                                <option value="user">User</option>
                                <option value="moderator">Moderator</option>
                                <option value="admin">Admin</option>
                              </select>
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={() => setConfirmingDelete(user.id)}
                                  className="text-red-600 hover:text-red-800 p-1"
                                  title="Delete"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                
                <div className="bg-gray-50 px-4 py-3 border-t flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    Showing {filteredUsers.length} of {users.length} users
                  </div>
                  <button 
                    onClick={fetchUsers} 
                    className="px-4 py-2 border rounded-md hover:bg-gray-100 text-sm flex items-center gap-1"
                  >
                    Refresh
                  </button>
                </div>
              </>
            )}
          </div>
        </main>

        {/* Delete confirmation modal */}
        {confirmingDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-bold mb-4">Confirm Deletion</h3>
              <p className="mb-6">Are you sure you want to delete this user? This action cannot be undone.</p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setConfirmingDelete(null)}
                  className="px-4 py-2 border rounded-md hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(confirmingDelete)}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        
      </div>
      </div>
    );
  
}
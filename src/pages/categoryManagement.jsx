import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  Search,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import axios from "axios";


export default function CategoryManagement() {
  const { isAuthenticated, isAdmin, token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Show notification helper
  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Create axios instance with auth headers
  const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/v1',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    }
  });

  // Fetch categories from API
  const fetchCategories = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get('/categories');
      setCategories(response.data.categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setError(error.response?.data?.message || "Failed to load categories");
      showNotification("Failed to load categories", "error");
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories on component mount
  useEffect(() => {
    if (isAuthenticated && isAdmin()) {
      fetchCategories();
    }
  }, [isAuthenticated, isAdmin]);

  // Handle form submission for create/update
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    if (!formData.name.trim()) {
      showNotification("Category name is required", "error");
      return;
    }

    try {
      if (editingCategoryId) {
        // Update existing category
        const response = await api.put(`/categories/${editingCategoryId}`, formData);
        showNotification("Category updated successfully");
      } else {
        // Create new category
        const response = await api.post('/categories', formData);
        showNotification("Category created successfully");
      }

      // Reset form and refresh categories
      setFormData({ name: "", description: "" });
      setEditingCategoryId(null);
      fetchCategories();
    } catch (error) {
      console.error("Error saving category:", error);
      showNotification(error.response?.data?.message || "Error saving category", "error");
    }
  };

  // Edit category
  const handleEdit = (category) => {
    setFormData({
      name: category.name,
      description: category.description || "",
    });
    setEditingCategoryId(category.id);
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setFormData({ name: "", description: "" });
    setEditingCategoryId(null);
  };

  // Delete category
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }

    try {
      await api.delete(`/categories/${id}`);
      showNotification("Category deleted successfully");
      fetchCategories();
    } catch (error) {
      console.error("Error deleting category:", error);
      showNotification(error.response?.data?.message || "Error deleting category", "error");
    }
  };

  // Filter categories based on search term
  const filteredCategories = categories.filter((category) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      category.name.toLowerCase().includes(searchLower) ||
      (category.description &&
        category.description.toLowerCase().includes(searchLower))
    );
  });

  // Redirect if not admin
  if (!isAuthenticated || !isAdmin()) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800">
       
        <main className="max-w-4xl mx-auto w-full p-4 flex-grow">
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
          {/* Notification */}
          {notification && (
            <div
              className={`mb-4 p-3 rounded-md flex justify-between items-center ${
                notification.type === "error"
                  ? "bg-red-100 text-red-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              <span>{notification.message}</span>
              <button
                onClick={() => setNotification(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Category Management</h1>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search categories..."
                  className="pl-10 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
              </div>

              <button
                onClick={fetchCategories}
                className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md"
                title="Refresh categories"
              >
                <RefreshCw size={20} />
              </button>
            </div>
          </div>

          {/* Create/Edit Form */}
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h2 className="text-lg font-semibold mb-4">
              {editingCategoryId ? "Edit Category" : "Create New Category"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Category name"
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-300"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Description
                  </label>
                  <input
                    id="description"
                    type="text"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Category description"
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                {editingCategoryId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100 flex items-center gap-1"
                  >
                    <X size={18} /> Cancel
                  </button>
                )}

                <button
                  type="submit"
                  className={`px-4 py-2 rounded-md flex items-center gap-1 text-white ${
                    editingCategoryId
                      ? "bg-purple-400 hover:bg-purple-500"
                      : "bg-purple-400 hover:bg-purple-500"
                  }`}
                >
                  {editingCategoryId ? (
                    <>
                      <Save size={18} /> Update
                    </>
                  ) : (
                    <>
                      <Plus size={18} /> Create
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Categories List */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {loading ? (
              <div className="flex justify-center items-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                <span className="ml-2">Loading categories...</span>
              </div>
            ) : error ? (
              <div className="p-4 text-center">
                <AlertTriangle size={24} className="mx-auto mb-2 text-red-500" />
                <p className="text-red-500">{error}</p>
              </div>
            ) : filteredCategories.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                {searchTerm
                  ? "No categories match your search"
                  : "No categories found. Create your first category above!"}
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCategories.map((category) => (
                    <tr key={category.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-500">
                        {category.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {category.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {category.description || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEdit(category)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(category.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                Showing {filteredCategories.length} of {categories.length}{" "}
                categories
              </p>
            </div>
          </div>
        </main>

        
      </div>
    </div>
  );
}
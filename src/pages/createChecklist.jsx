import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './navbar';


export default function ChecklistCreationForm() {
  const navigate = useNavigate();
  const { isAuthenticated, user, token } = useAuth();
  const { checklistId } = useParams();
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [items, setItems] = useState([]);
  const [newItemText, setNewItemText] = useState('');
  
  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE_URL = 'http://127.0.0.1:8000/api/v1';

  // Check authentication on mount
  useEffect(() => {
    if (!isAuthenticated) {
      if (window.confirm("Vous devez être connecté pour créer ou éditer une checklist. Voulez-vous vous inscrire maintenant ?")) {
        navigate("/signup");
      } else {
        navigate("/dashboard");
      }
      return;
    }
  }, [isAuthenticated, navigate]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);
        const response = await fetch(`${API_BASE_URL}/categories`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch categories');
        }
        
        const data = await response.json();
        setCategories(data.categories || data || []);
      } catch (error) {
        console.error("Error fetching categories:", error);
        setError("Failed to load categories");
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // Fetch checklist data if editing
  useEffect(() => {
    if (!isAuthenticated || !checklistId || !token) return;

    const fetchChecklist = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch checklist details
        const checklistResponse = await fetch(`${API_BASE_URL}/checklists/${checklistId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!checklistResponse.ok) {
          throw new Error("Failed to fetch checklist");
        }

        const checklistData = await checklistResponse.json();
        const checklist = checklistData.checklist;

        // Update form state - Fix: use is_public from Laravel backend
        setTitle(checklist.title || '');
        setDescription(checklist.description || '');
        setIsPublic(checklist.is_public || false);
        setSelectedCategoryId(checklist.categorie_id || '');

        // Fetch checklist items
        const itemsResponse = await fetch(`${API_BASE_URL}/checklists/${checklistId}/items`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (itemsResponse.ok) {
          const itemsData = await itemsResponse.json();
          // Map items to match frontend format
          const mappedItems = (itemsData.items || []).map(item => ({
            id: item.id,
            text: item.label || item.text,
            isChecked: item.isChecked || false
          }));
          setItems(mappedItems);
        }

      } catch (error) {
        console.error("Error fetching checklist:", error);
        setError("Could not load the requested checklist");
        setTimeout(() => navigate("/dashboard"), 2000);
      } finally {
        setIsLoading(false);
      }
    };

    fetchChecklist();
  }, [isAuthenticated, checklistId, navigate, token]);

  const handleAddItem = () => {
    if (newItemText.trim()) {
      setItems([...items, { 
        text: newItemText.trim(), 
        isChecked: false,
        tempId: Date.now() // Temporary ID for new items
      }]);
      setNewItemText('');
    }
  };

  const handleRemoveItem = (index) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };

  const handleToggleItem = (index) => {
    const newItems = [...items];
    newItems[index].isChecked = !newItems[index].isChecked;
    setItems(newItems);
  };

  const validateForm = () => {
    if (!title.trim()) {
      setError("Le titre est obligatoire.");
      return false;
    }

    if (items.length === 0) {
      setError("Ajoutez au moins un élément à votre checklist.");
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);
      setError(null);

      // Prepare checklist data - Fix: Use 'is_public' to match Laravel backend
      const checklistData = {
        title: title.trim(),
        description: description.trim() || null,
        categorie_id: selectedCategoryId || null,
        is_public: isPublic // Fixed: Use 'is_public' to match Laravel model
      };

      let savedChecklistId = checklistId;

      if (checklistId) {
        // Update existing checklist
        const response = await fetch(`${API_BASE_URL}/checklists/${checklistId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(checklistData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to update checklist');
        }
      } else {
        // Create new checklist
        const response = await fetch(`${API_BASE_URL}/checklists`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(checklistData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to create checklist');
        }

        const data = await response.json();
        savedChecklistId = data.checklist.id;
      }

      // Handle items
      if (savedChecklistId && items.length > 0) {
        // For new checklists, add all items
        // For editing, this is simplified - in production you'd want to handle updates/deletes
        const itemsToCreate = checklistId ? items.filter(item => item.tempId) : items;
        
        for (const item of itemsToCreate) {
          try {
            await fetch(`${API_BASE_URL}/checklists/${savedChecklistId}/items`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                label: item.text,
                isChecked: item.isChecked || false,
              }),
            });
          } catch (itemError) {
            console.error('Error creating item:', itemError);
          }
        }
      }

      alert(`Checklist ${checklistId ? 'updated' : 'created'} successfully!`);
      navigate("/dashboard");

    } catch (error) {
      console.error("Error saving checklist:", error);
      setError(error.message || `Failed to ${checklistId ? 'update' : 'create'} checklist. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (title || description || items.length > 0) {
      if (window.confirm("Voulez-vous annuler ? Les données saisies seront perdues.")) {
        navigate("/dashboard");
      }
    } else {
      navigate("/dashboard");
    }
  };

  if (isLoading && checklistId) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-black">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400 mx-auto mb-4"></div>
            <p className="text-gray-600 text-xl">Loading checklist data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <Navbar />
      
      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 bg-white rounded-lg flex-grow">
        <div className="flex flex-col sm:flex-row items-start sm:items-center mb-6">
          <button 
            className="flex items-center text-gray-700 mb-4 sm:mb-0 sm:mr-4 hover:text-purple-600 transition-colors"
            onClick={handleCancel}
          >
            <ArrowLeft size={20} />
            <span className="ml-2">Back</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
            {checklistId ? 'Edit Checklist' : 'Create New Checklist'}
          </h1>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6">
          <label className="block text-gray-800 font-medium mb-2">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter checklist title"
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300"
            maxLength="255"
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-800 font-medium mb-2">Description (Optional)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter checklist description"
            className="w-full p-3 border border-gray-300 rounded-lg h-32 focus:outline-none focus:ring-2 focus:ring-purple-300 resize-vertical"
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-800 font-medium mb-2">Category (Optional)</label>
          {loadingCategories ? (
            <div className="p-3 text-gray-500">Loading categories...</div>
          ) : (
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300"
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="mb-6">
          <label className="block text-gray-800 font-medium mb-2">Visibility</label>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setIsPublic(false)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                !isPublic ? 'bg-purple-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Private
            </button>
            <button
              type="button"
              onClick={() => setIsPublic(true)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                isPublic ? 'bg-purple-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Public
            </button>
          </div>
          <p className="text-gray-500 text-sm mt-2">
            {isPublic
              ? "Anyone can view this checklist."
              : "Only you can view this checklist."}
          </p>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-800 font-medium">Checklist Items *</h3>
            <span className="text-gray-500">{items.length} items</span>
          </div>
          
          <div className="border border-gray-300 rounded-lg p-4">
            {items.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                No items yet. Add your first item below.
              </div>
            ) : (
              <ul className="mb-4 space-y-2">
                {items.map((item, index) => (
                  <li key={item.id || item.tempId || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center flex-grow">
                      <input
                        type="checkbox"
                        checked={item.isChecked || false}
                        onChange={() => handleToggleItem(index)}
                        className="mr-3 text-purple-500"
                      />
                      <span className={`break-words flex-grow ${item.isChecked ? 'line-through text-gray-500' : ''}`}>
                        {item.text}
                      </span>
                    </div>
                    <button 
                      onClick={() => handleRemoveItem(index)}
                      className="text-red-400 hover:text-red-600 ml-2 p-1 rounded transition-colors"
                      title="Remove item"
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex mt-4">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                placeholder="Add new item..."
                className="flex-grow p-3 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-purple-300"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddItem();
                  }
                }}
                maxLength="255"
              />
              <button
                onClick={handleAddItem}
                disabled={!newItemText.trim()}
                className="bg-purple-400 hover:bg-purple-500 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-r-lg p-3 text-white flex items-center justify-center transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button 
            onClick={handleCancel}
            disabled={isLoading}
            className="px-6 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            disabled={isLoading || !title.trim() || items.length === 0}
            className={`bg-purple-400 hover:bg-purple-500 text-white px-6 py-2 rounded-lg flex items-center justify-center transition-colors ${
              (isLoading || !title.trim() || items.length === 0) ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                <span>{checklistId ? 'Saving...' : 'Creating...'}</span>
              </>
            ) : (
              <span>{checklistId ? 'Save Changes' : 'Create Checklist'}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
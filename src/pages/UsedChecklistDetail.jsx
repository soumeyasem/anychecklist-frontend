import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Heart,
  Share2,
  Flag,
  ArrowLeft,
  Star,
  Trash2,
  Check,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Navbar from "./navbar";

export default function UsedChecklistDetail() {
  const { isAuthenticated, user, token } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const [checklist, setChecklist] = useState(null);
  const [checklistItems, setChecklistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [completedItems, setCompletedItems] = useState([]);

  const [creator, setCreator] = useState(null);
  const [category, setCategory] = useState(null);
  const [loadingCreator, setLoadingCreator] = useState(false);
  const [loadingCategory, setLoadingCategory] = useState(false);
  const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  // Fetch checklist details and progress
  const fetchChecklistDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch checklist details
      const checklistResponse = await fetch(
        `${API_BASE_URL}/checklists/${id}`,
        {
          headers: getAuthHeaders(),
        }
      );

      if (!checklistResponse.ok) {
        throw new Error("Failed to fetch checklist");
      }

      const checklistData = await checklistResponse.json();
      setChecklist(checklistData.checklist);

      // Fetch creator details if user_id exists
      if (checklistData.checklist.user_id) {
        fetchCreatorDetails(checklistData.checklist.user_id);
      }

      // Fetch category details if categorie_id exists
      if (checklistData.checklist.categorie_id) {
        fetchCategoryDetails(checklistData.checklist.categorie_id);
      }

      // Fetch items
      setItemsLoading(true);
      const itemsResponse = await fetch(
        `${API_BASE_URL}/checklists/${id}/items`,
        {
          headers: getAuthHeaders(),
        }
      );

      if (!itemsResponse.ok) {
        throw new Error("Failed to fetch checklist items");
      }

      const itemsData = await itemsResponse.json();
      setChecklistItems(itemsData.items || []);

      // Fetch user's progress
      const progressResponse = await fetch(
        `${API_BASE_URL}/checklists/${id}/progress`,
        { headers: getAuthHeaders() }
      );

      if (progressResponse.ok) {
        const progressData = await progressResponse.json();
        setCompletedItems(progressData.completed_item_ids || []);
      }
    } catch (error) {
      console.error("Error fetching checklist:", error);
      setError(error.message);
    } finally {
      setLoading(false);
      setItemsLoading(false);
    }
  };
  const fetchCreatorDetails = async (userId) => {
  try {
    setLoadingCreator(true);
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      headers: getAuthHeaders(),
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch creator: ${response.status}`);
    }
    
    const data = await response.json();
    if (data.user) {
      setCreator({
        name: data.user.name,
        lastName: data.user.lastName,
        // Combine name and lastName for display
        displayName: `${data.user.name} ${data.user.lastName}`.trim()
      });
    } else {
      console.error("Unexpected response format", data);
      setCreator({ displayName: 'Unknown creator' });
    }
  } catch (error) {
    console.error("Error fetching creator:", error);
    setCreator({ displayName: 'Unknown creator' });
  } finally {
    setLoadingCreator(false);
  }
};
  const fetchCategoryDetails = async (categoryId) => {
    try {
      setLoadingCategory(true);
      const response = await fetch(`${API_BASE_URL}/categories/${categoryId}`, {
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        const data = await response.json();
        setCategory(data.category);
      }
    } catch (error) {
      console.error("Error fetching category details:", error);
    } finally {
      setLoadingCategory(false);
    }
  };
  // Handle item toggle
  const handleItemToggle = async (itemId) => {
    try {
      const isCompleted = completedItems.includes(itemId);
      const newCompletedItems = isCompleted
        ? completedItems.filter((id) => id !== itemId)
        : [...completedItems, itemId];

      // Optimistic UI update
      setCompletedItems(newCompletedItems);

      // Update on server
      const response = await fetch(
        `${API_BASE_URL}/checklists/${id}/items/${itemId}/status`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            is_completed: !isCompleted,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update item status");
      }
    } catch (error) {
      console.error("Error updating item:", error);
      // Revert optimistic update
      setCompletedItems((prev) => [...prev]);
      alert("Failed to update item. Please try again.");
    }
  };

  // Remove checklist from user's used list
  const handleRemoveChecklist = async () => {
    if (
      !window.confirm(
        "Are you sure you want to remove this checklist from your collection?"
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/checklists/${id}/remove`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error("Failed to remove checklist");
      }

      alert("Checklist removed from your collection");
      navigate("/my-used-checklists");
    } catch (error) {
      console.error("Error removing checklist:", error);
      alert("Failed to remove checklist. Please try again.");
    }
  };

  // Handle report action
  const handleReport = () => {
    setShowReportModal(true);
  };

  // Handle report submission
  const handleSubmitReport = async () => {
    if (!reportReason) {
      alert("Please select a reason for reporting.");
      return;
    }

    setIsSubmittingReport(true);

    try {
      const response = await fetch(`${API_BASE_URL}/checklists/${id}/report`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          reason: reportReason,
          description: reportDescription,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit report");
      }

      setShowReportModal(false);
      alert("Report submitted successfully. Thank you for your feedback.");
      setReportReason("");
      setReportDescription("");
    } catch (error) {
      console.error("Error submitting report:", error);
      alert("Failed to submit your report. Please try again.");
    } finally {
      setIsSubmittingReport(false);
    }
  };

  // Calculate completion percentage
  const getCompletionPercentage = () => {
    if (!checklistItems.length) return 0;
    const completedCount = completedItems.length;
    return Math.round((completedCount / checklistItems.length) * 100);
  };

  useEffect(() => {
    if (id && isAuthenticated) {
      fetchChecklistDetails();
    }
  }, [id, isAuthenticated, token]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-black">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <p className="text-gray-600 text-xl">Loading checklist...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-black">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 text-xl mb-4">Error: {error}</p>
            <button
              onClick={() => navigate(-1)}
              className="bg-purple-400 hover:bg-purple-500 text-white px-4 py-2 rounded-lg"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!checklist) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-black">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <p className="text-gray-600 text-xl">Checklist not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
      <Navbar />

      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow">
        {/* Header with back button and title */}
        <div className="flex items-center mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-purple-600 hover:text-purple-800 transition-colors mr-4"
          >
            <ArrowLeft size={20} className="mr-2" />
            <span className="font-medium">Back</span>
          </button>
          <h1 className="text-2xl font-bold text-gray-800">
            Checklist Details
          </h1>
        </div>

        {/* Main checklist card */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
          {/* Checklist header */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 break-words">
                {checklist.title}
              </h2>
            </div>

            {checklist.description && (
              <p className="text-gray-600 mb-4">{checklist.description}</p>
            )}

            {/* Metadata */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Created</p>
                <p className="font-medium">
                  {new Date(checklist.date_creation).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Rating</p>
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={16}
                      className={`mr-1 ${
                        star <= Math.floor(checklist.average_rating || 0)
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                  <span className="font-medium ml-1">
                    ({checklist.ratings_count || 0})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Checklist items section */}
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                Checklist Items
              </h3>
              {!itemsLoading && checklistItems.length > 0 && (
                <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  {checklistItems.length}{" "}
                  {checklistItems.length === 1 ? "item" : "items"}
                </span>
              )}
            </div>

            {itemsLoading ? (
              <div className="flex items-center justify-center py-8">
                <p className="text-gray-500">Loading items...</p>
              </div>
            ) : checklistItems.length === 0 ? (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p className="text-gray-500">
                  No items available for this checklist.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {checklistItems.map((item) => {
                    const isCompleted = completedItems.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`flex items-start p-3 rounded-lg transition-colors ${
                          isCompleted ? "bg-gray-50" : "hover:bg-gray-50"
                        }`}
                      >
                        <button
                          onClick={() => handleItemToggle(item.id)}
                          className={`flex-shrink-0 w-5 h-5 rounded-md border flex items-center justify-center mr-3 mt-0.5 transition-colors ${
                            isCompleted
                              ? "bg-purple-600 border-purple-600"
                              : "border-gray-300 hover:border-purple-400"
                          }`}
                        >
                          {isCompleted && (
                            <Check size={14} className="text-white" />
                          )}
                        </button>
                        <span
                          className={`flex-grow ${
                            isCompleted
                              ? "text-gray-500 line-through"
                              : "text-gray-800"
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Progress bar */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      Your Progress
                    </span>
                    <span className="text-sm font-bold text-purple-600">
                      {getCompletionPercentage()}% Complete
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className="bg-gradient-to-r from-purple-400 to-purple-600 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${getCompletionPercentage()}%` }}
                    ></div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleRemoveChecklist}
              className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors shadow-sm"
            >
              <Trash2 size={18} className="mr-2" />
              Remove from My Checklists
            </button>

            <button
              onClick={handleReport}
              className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 shadow-sm"
            >
              <Flag size={18} className="mr-2 text-red-500" />
              Report
            </button>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">
                  Report Checklist
                </h3>
                <button
                  onClick={() => setShowReportModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">
                  Reason for reporting *
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-transparent"
                >
                  <option value="">Select a reason</option>
                  <option value="inappropriate">Inappropriate content</option>
                  <option value="spam">Spam</option>
                  <option value="duplicate">Duplicate content</option>
                  <option value="offensive">Offensive content</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 font-medium mb-2">
                  Additional details (optional)
                </label>
                <textarea
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="Please provide more details about the issue..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-transparent"
                  rows={4}
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitReport}
                  disabled={isSubmittingReport || !reportReason}
                  className={`px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors ${
                    isSubmittingReport || !reportReason ? "opacity-70" : ""
                  }`}
                >
                  {isSubmittingReport ? "Submitting..." : "Submit Report"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

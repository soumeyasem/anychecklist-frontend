import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Heart,
  Share2,
  Flag,
  ArrowLeft,
  Star,
  Edit,
  Trash2,
  Check,
  ChevronRight,
  Copy,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import Navbar from "./navbar";


export default function ChecklistDetail() {
  const { isAuthenticated, user, token } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const [checklist, setChecklist] = useState(null);
  const [checklistItems, setChecklistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [itemsError, setItemsError] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [showRatingFeedback, setShowRatingFeedback] = useState(false);
  const [ratingFeedback, setRatingFeedback] = useState("");
  const [isOwner, setIsOwner] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [showShareModal, setShowShareModal] = useState(false);
  const [isGeneratingShareLink, setIsGeneratingShareLink] = useState(false);
  const [copied, setCopied] = useState(false);
  const isModerator = isAuthenticated && (user?.role === "admin" || user?.role === "moderator");
  // API base URL - adjust this to match your backend
  const API_BASE_URL = "http://localhost:8000/api/v1";

  // Function to handle authentication actions
  const handleAuthAction = (action) => {
    if (!isAuthenticated) {
      if (
        window.confirm(
          "Vous devez être connecté pour effectuer cette action. Voulez-vous vous inscrire maintenant ?"
        )
      ) {
        navigate("/signup");
      }
      return false;
    }
    return true;
  };

  // Get auth headers
  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  // Fetch checklist items with improved logic and error handling
  const fetchChecklistItems = async (checklistId, isOwner, isPublic) => {
    setItemsLoading(true);
    setItemsError(null);
    let items = [];

    try {
      if (isOwner) {
        // Owner can always fetch items with authentication
        console.log('Fetching items as owner with auth');
        const itemsResponse = await fetch(
          `${API_BASE_URL}/checklists/${checklistId}/items`,
          { headers: getAuthHeaders() }
        );

        if (itemsResponse.ok) {
          const itemsData = await itemsResponse.json();
          items = itemsData.items || [];
        } else {
          console.error('Failed to fetch items as owner:', itemsResponse.status);
          throw new Error('Failed to load checklist items');
        }
      } else if (isPublic) {
        // Public checklist - fetch items without auth
        console.log('Fetching items for public checklist');
        const itemsResponse = await fetch(
          `${API_BASE_URL}/checklists/${checklistId}/items`
        );

        if (itemsResponse.ok) {
          const itemsData = await itemsResponse.json();
          items = itemsData.items || [];
        } else {
          console.error('Failed to fetch public items:', itemsResponse.status);
          throw new Error('Failed to load public checklist items');
        }
      } else {
        console.log('Not owner and checklist is private - no items to fetch');
        setItemsError('This checklist is private and you do not have permission to view its items.');
      }
    } catch (error) {
      console.error('Error fetching checklist items:', error);
      setItemsError(error.message || 'Failed to load checklist items');
    } finally {
      setItemsLoading(false);
    }

    return items;
  };

  // Fetch checklist details
  const fetchChecklistDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      // First, fetch the checklist details
      let checklistResponse;
      let checklistData;

      try {
        // Try authenticated request first if user is logged in
        if (isAuthenticated) {
          checklistResponse = await fetch(`${API_BASE_URL}/checklists/${id}`, {
            headers: getAuthHeaders(),
          });
        } else {
          checklistResponse = await fetch(`${API_BASE_URL}/checklists/${id}`);
        }

        if (!checklistResponse.ok) {
          // Fallback to public checklists if direct fetch fails
          const publicResponse = await fetch(
            `${API_BASE_URL}/checklists/public`
          );
          if (!publicResponse.ok) {
            throw new Error("Failed to fetch checklist");
          }
          checklistData = await publicResponse.json();

          // Find the specific checklist from public list
          const specificChecklist = checklistData.checklists?.find(
            (c) => c.id === id
          );
          if (!specificChecklist) {
            throw new Error("Checklist not found");
          }
          checklistData = { checklist: specificChecklist };
        } else {
          checklistData = await checklistResponse.json();
        }
      } catch (error) {
        console.error("Error fetching checklist:", error);
        throw new Error("Checklist not found or inaccessible");
      }

      const specificChecklist = checklistData.checklist || checklistData;
      if (!specificChecklist) {
        throw new Error("Checklist not found");
      }

      // Fetch category details if categorie_id exists
      if (specificChecklist.categorie_id) {
        try {
          const categoryResponse = await fetch(
            `${API_BASE_URL}/categories/${specificChecklist.categorie_id}`,
            isAuthenticated ? { headers: getAuthHeaders() } : {}
          );

          if (categoryResponse.ok) {
            const categoryData = await categoryResponse.json();
            specificChecklist.category = categoryData.categorie || categoryData;
          }
        } catch (error) {
          console.error("Error fetching category details:", error);
        }
      }

      setChecklist(specificChecklist);
      const ownerStatus = isAuthenticated && user?.id === specificChecklist.user_id;
      setIsOwner(ownerStatus);

      // Fetch items using improved logic
      const items = await fetchChecklistItems(id, ownerStatus, specificChecklist.is_public);
      setChecklistItems(items);

    } catch (error) {
      console.error("Error in fetchChecklistDetails:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchChecklistDetails();
    }
  }, [id, isAuthenticated, user, token]);

  // Handle checkbox toggle
  const handleItemToggle = async (itemId, currentStatus) => {
    try {
      // Optimistically update the UI
      setChecklistItems((prevItems) =>
        prevItems.map((item) =>
          item.id === itemId ? { ...item, isChecked: !currentStatus } : item
        )
      );

      // Make API call to update the item
      const response = await fetch(
        `${API_BASE_URL}/checklists/${id}/items/${itemId}`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            isChecked: !currentStatus,
          }),
        }
      );

      if (!response.ok) {
        // Revert the optimistic update if API call fails
        setChecklistItems((prevItems) =>
          prevItems.map((item) =>
            item.id === itemId ? { ...item, isChecked: currentStatus } : item
          )
        );
        throw new Error("Failed to update item status");
      }

      // Update completion status after item update
      const updatedItems = checklistItems.map((item) =>
        item.id === itemId ? { ...item, isChecked: !currentStatus } : item
      );
      const allCompleted = updatedItems.every((item) => item.isChecked);

      if (allCompleted && !checklist.is_completed) {
        await fetch(`${API_BASE_URL}/checklists/${id}/update-completion`, {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({ is_completed: true }),
        });
        setChecklist((prev) => ({ ...prev, is_completed: true }));
      } else if (!allCompleted && checklist.is_completed) {
        await fetch(`${API_BASE_URL}/checklists/${id}/update-completion`, {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({ is_completed: false }),
        });
        setChecklist((prev) => ({ ...prev, is_completed: false }));
      }
    } catch (error) {
      console.error("Error updating item:", error);
      alert("Failed to update item. Please try again.");
    }
  };

  // Handle star rating click
  const handleRating = async (rating) => {
    if (!handleAuthAction("rate")) return;
    setUserRating(rating);
    setShowRatingFeedback(true);
  };

  // Handle rating submission
  const handleRatingSubmit = async () => {
    if (!userRating) {
      alert("Please select a rating before submitting.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/checklists/${id}/rate`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          checklist_id: id,
          rating: userRating,
          comment: ratingFeedback,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit rating");
      }

      const result = await response.json();
      alert("Thank you for your rating!");
      setShowRatingFeedback(false);
      setRatingFeedback("");
      fetchChecklistDetails(); // Refresh the data
    } catch (error) {
      console.error("Error submitting rating:", error);
      alert("Failed to submit rating. Please try again.");
    }
  };

  useEffect(() => {
    const fetchUserRating = async () => {
      if (isAuthenticated && checklist?.is_public) {
        try {
          const response = await fetch(
            `${API_BASE_URL}/checklists/${id}/user-rating`,
            { headers: getAuthHeaders() }
          );
          if (response.ok) {
            const data = await response.json();
            if (data.evaluation) {
              setUserRating(data.evaluation.rating);
            }
          }
        } catch (error) {
          console.error("Error fetching user rating:", error);
        }
      }
    };

    if (id && isAuthenticated) {
      fetchUserRating();
    }
  }, [id, isAuthenticated, token]);

  // Handle share action
  const handleShare = async () => {
    if (!handleAuthAction("share")) return;

    try {
      setIsGeneratingShareLink(true);
      const response = await fetch(`${API_BASE_URL}/checklists/${id}/share`, {
        method: "POST",
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error("Failed to generate share link");
      }

      const result = await response.json();
      setShareUrl(result.url);
      setShowShareModal(true);
    } catch (error) {
      console.error("Error generating share link:", error);
      alert("Failed to generate share link. Please try again.");
    } finally {
      setIsGeneratingShareLink(false);
    }
  };

  // Handle report action
  const handleReport = () => {
    if (handleAuthAction("report")) {
      setShowReportModal(true);
    }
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

      // Close modal and show success message
      setShowReportModal(false);
      alert("Report submitted successfully. Thank you for your feedback.");

      // Reset form
      setReportReason("");
      setReportDescription("");
    } catch (error) {
      console.error("Error submitting report:", error);
      alert("Failed to submit your report. Please try again.");
    } finally {
      setIsSubmittingReport(false);
    }
  };

  // Handle delete checklist
  const handleDelete = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete this checklist? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/checklists/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error("Failed to delete checklist");
      }

      alert("Checklist deleted successfully");
      navigate("/my-checklists");
    } catch (error) {
      console.error("Error deleting checklist:", error);
      alert("Failed to delete checklist. Please try again.");
    }
  };

  // Copy share link to clipboard
  const copyShareLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Calculate completion percentage
  const getCompletionPercentage = () => {
    if (!checklistItems.length) return 0;
    const completedItems = checklistItems.filter((item) => item.isChecked).length;
    return Math.round((completedItems / checklistItems.length) * 100);
  };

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
          {/* Checklist header with title and status */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 break-words">
                {checklist.title}
              </h2>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  checklist.is_completed
                    ? "bg-green-100 text-green-800"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                {checklist.is_completed ? "Completed" : "In Progress"}
              </span>
            </div>

            {checklist.description && (
              <p className="text-gray-600 mb-4">{checklist.description}</p>
            )}

            {/* Metadata grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Visibility</p>
                <p className="font-medium">
                  {checklist.is_public ? (
                    <span className="text-green-600">Public</span>
                  ) : (
                    <span className="text-gray-600">Private</span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Category</p>
                <p className="font-medium text-purple-600">
                  {checklist.category?.name || "no category"}
                </p>
              </div>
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
            ) : itemsError ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-600">{itemsError}</p>
              </div>
            ) : checklistItems.length === 0 ? (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p className="text-gray-500">No items available for this checklist.</p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {checklistItems.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-start p-3 rounded-lg transition-colors ${
                        item.isChecked ? "bg-gray-50" : "hover:bg-gray-50"
                      }`}
                    >
                      {isOwner ? (
                        <button
                          onClick={() =>
                            handleItemToggle(item.id, item.isChecked)
                          }
                          className={`flex-shrink-0 w-5 h-5 rounded-md border flex items-center justify-center mr-3 mt-0.5 transition-colors ${
                            item.isChecked
                              ? "bg-purple-600 border-purple-600"
                              : "border-gray-300 hover:border-purple-400"
                          }`}
                        >
                          {item.isChecked && (
                            <Check size={14} className="text-white" />
                          )}
                        </button>
                      ) : (
                        <div className="flex-shrink-0 w-5 h-5 rounded-full bg-gray-200 mr-3 mt-0.5 flex items-center justify-center">
                          <ChevronRight size={12} className="text-gray-500" />
                        </div>
                      )}
                      <span
                        className={`flex-grow ${
                          item.isChecked
                            ? "text-gray-500 line-through"
                            : "text-gray-800"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Progress bar */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      Progress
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

        {/* Rating section */}
        {!isOwner && checklist.is_public && (
          <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Rate this checklist
              </h3>
              <p className="text-gray-600 mb-4 text-sm">
                Your feedback helps others find quality checklists
              </p>

              <div className="flex mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => handleRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="p-1 focus:outline-none"
                  >
                    <Star
                      size={32}
                      className={`transition-colors ${
                        star <= (hoveredRating || userRating)
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-300 hover:text-yellow-300"
                      }`}
                    />
                  </button>
                ))}
              </div>

              {showRatingFeedback && (
                <div className="mt-4">
                  <textarea
                    value={ratingFeedback}
                    onChange={(e) => setRatingFeedback(e.target.value)}
                    placeholder="What did you like or dislike about this checklist? (optional)"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-transparent"
                    rows={4}
                  />
                  <div className="flex justify-end space-x-3 mt-3">
                    <button
                      onClick={() => {
                        setShowRatingFeedback(false);
                        setUserRating(0);
                      }}
                      className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleRatingSubmit}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50"
                      disabled={!userRating}
                    >
                      Submit Rating
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      
        {/* Action buttons */}
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="flex flex-wrap gap-3">
            {(checklist.is_public || isOwner) && (
              <button
                onClick={handleShare}
                disabled={isGeneratingShareLink}
                className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 shadow-sm"
              >
                <Share2 size={18} className="mr-2 text-purple-600" />
                {isGeneratingShareLink ? "Generating..." : "Share"}
              </button>
            )}

            {!isOwner && (
              <button
                onClick={handleReport}
                className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 shadow-sm"
              >
                <Flag size={18} className="mr-2 text-red-500" />
                Report
              </button>
            )}
          </div>

          {isAuthenticated && isOwner && (
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate(`/edit-checklist/${id}`)}
                className="flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors shadow-sm"
              >
                <Edit size={18} className="mr-2" />
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors shadow-sm"
              >
                <Trash2 size={18} className="mr-2" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">
                  Share Checklist
                </h3>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="mb-6">
                <p className="text-gray-600 mb-3">Copy this link to share:</p>
                <div className="flex">
                  <input
                    type="text"
                    value={shareUrl}
                    readOnly
                    className="flex-1 p-3 border border-gray-300 rounded-l-lg bg-gray-50 text-gray-700 truncate"
                  />
                  <button
                    onClick={copyShareLink}
                    className={`px-4 py-2 rounded-r-lg text-white transition-all duration-200 ${
                      copied
                        ? "bg-purple-500 hover:bg-purple-900"
                        : "bg-purple-400 hover:bg-purple-500"
                    } active:scale-95`}
                  >
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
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

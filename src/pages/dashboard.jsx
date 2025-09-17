/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import {
  Heart,
  Search,
  Plus,
  Share2,
  User,
  X,
  Star,
  MessageSquare,
} from "lucide-react";
import Navbar from "./navbar";
import Footer from "./footer";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useParams } from "react-router-dom";
// Add this import at the top
import api from "../axios";

export default function ChecklistDashboard() {
  const { isAuthenticated, user, token } = useAuth();
  const navigate = useNavigate();
  const [checklists, setChecklists] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [favorites, setFavorites] = useState(new Set());
  const [copied, setCopied] = useState(false);

  // Share modal states
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [isGeneratingShareLink, setIsGeneratingShareLink] = useState(false);
  const [currentSharingChecklist, setCurrentSharingChecklist] = useState(null);
  const [usedChecklists, setUsedChecklists] = useState(new Set());
  // category
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  // Add these states near your other state declarations
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [currentChecklistComments, setCurrentChecklistComments] = useState([]);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;
  
  // Add responsive state
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Add this debug check
  useEffect(() => {
    console.log("=== Component Debug Info ===");
    console.log("Window.fetch exists:", typeof window.fetch === "function");
    console.log("Current URL:", window.location.href);
    console.log("User agent:", navigator.userAgent);
    console.log("Authentication state:", { isAuthenticated, user: user?.name });
    console.log("Token length:", token ? token.length : "No token");

    // Check if fetch is being overridden
    if (window.fetch.toString().includes("native")) {
      console.log("Using native fetch");
    } else {
      console.log("Fetch has been overridden:", window.fetch.toString());
    }

    // Check for common development tools
    if (window.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
      console.log("React DevTools detected");
    }

    console.log("=== End Component Debug Info ===");
  }, []);

  // Add resize listener for responsive design
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const fetchUsedChecklists = async () => {
      if (!isAuthenticated) return;

      try {
        const response = await api.get("/my-used-checklists");
        setUsedChecklists(
          new Set(response.data.used_checklists.map((c) => c.id))
        );
      } catch (error) {
        console.error("Error fetching used checklists:", error);
      }
    };

    fetchUsedChecklists();
  }, [isAuthenticated, token]);
  
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoadingCategories(true);
        const response = await api.get("/categories");
        setCategories(response.data.categories || []);
      } catch (error) {
        console.error("Error fetching categories:", error);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  const fetchChecklistsByCategory = async (categoryId) => {
    try {
      setLoading(true);
      setError(null);
      setSearchTerm(""); // Clear search term when selecting a category

      const response = await api.get(`/categories/${categoryId}/checklists`);
      setChecklists(response.data.checklists || []);
      setSelectedCategory(categoryId);
    } catch (error) {
      console.error("Error fetching checklists by category:", error);
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  const clearCategoryFilter = () => {
    setSelectedCategory(null);
    fetchPublicChecklists();
  };
  
  const fetchChecklistComments = async (checklistId) => {
    try {
      setIsLoadingComments(true);
      const response = await api.get(`/checklists/${checklistId}/ratings`);
      setCurrentChecklistComments(response.data.comments || []);
      setShowCommentsModal(true);
    } catch (error) {
      console.error("Error fetching comments:", error);
      alert(error.response?.data?.error || "Failed to load comments");
    } finally {
      setIsLoadingComments(false);
    }
  };
  
  const handleUseChecklist = async (checklist) => {
    if (!handleAuthAction("use")) return;

    try {
      console.log("Using checklist:", checklist.id);
      const response = await api.post(`/checklists/${checklist.id}/use`);

      // Add this checklist to the used set
      setUsedChecklists((prev) => new Set(prev).add(checklist.id));

      console.log("Checklist added to collection:", response.data);
      alert(response.data.message || "Checklist added to your collection!");
    } catch (error) {
      console.error("Error using checklist:", error);
      alert(
        error.response?.data?.message || "Network error. Please try again."
      );
    }
  };
  
  // Alternative handleFavorite using XMLHttpRequest as fallback
  const handleFavoriteXHR = async (checklist) => {
    console.log("Using XMLHttpRequest fallback");

    if (!handleAuthAction("favorite")) return;

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open(
        "POST",
        `http://172.20.10.9:8000/api/v1/favorites/${checklist.id}`
      );
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
      xhr.setRequestHeader("Content-Type", "application/json");

      xhr.onload = function () {
        console.log("XHR Response:", {
          status: xhr.status,
          statusText: xhr.statusText,
          responseText: xhr.responseText,
        });

        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText);
            console.log("XHR Success:", data);
            setFavorites((prev) => new Set([...prev, checklist.id]));
            resolve(data);
          } catch (parseError) {
            console.error("XHR Parse error:", parseError);
            reject(parseError);
          }
        } else {
          console.error("XHR Error:", xhr.responseText);
          reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`));
        }
      };

      xhr.onerror = function () {
        console.error("XHR Network error");
        reject(new Error("Network error"));
      };

      xhr.send();
    });
  };

  // Fetch public checklists on component mount
  useEffect(() => {
    fetchPublicChecklists();
  }, []);

  // Handle search when searchTerm changes
  useEffect(() => {
    if (searchTerm.trim()) {
      handleSearch();
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  }, [searchTerm]);

  const fetchPublicChecklists = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/checklists/public");
      setChecklists(response.data.checklists || []);
    } catch (error) {
      console.error("Error fetching checklists:", error);
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    try {
      setIsSearching(true);
      const response = await api.get(
        `/checklists/search?search=${encodeURIComponent(searchTerm)}`
      );
      setSearchResults(response.data.checklists || []);
    } catch (error) {
      console.error("Error searching checklists:", error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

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

  // Add this function to fetch initial favorite states
  const fetchFavoriteStates = async () => {
    if (!isAuthenticated) return;

    try {
      const response = await api.get("/favorites");
      const favoriteIds = new Set(
        response.data.favorites.map((fav) => fav.checklist_id)
      );
      setFavorites(favoriteIds);
    } catch (error) {
      console.error("Error fetching favorites:", error);
    }
  };
  
  useEffect(() => {
    setCurrentPage(1); // Reset to first page when data set changes
  }, [searchTerm, selectedCategory]);

  // Add this to your useEffect
  useEffect(() => {
    if (isAuthenticated) {
      fetchFavoriteStates();
    }
  }, [isAuthenticated]);

  const handleFavorite = async (checklist) => {
    if (!handleAuthAction("favorite")) return;

    // Check if already favorited
    if (favorites.has(checklist.id)) {
      console.log("Already favorited, attempting to remove...");
      return handleRemoveFavorite(checklist);
    }

    try {
      console.log("Adding to favorites:", checklist.id);
      const response = await api.post(`/favorites/${checklist.id}`);

      console.log("Added to favorites successfully:", response.data);
      setFavorites((prev) => new Set([...prev, checklist.id]));

      if (response.data.message) {
        console.log(response.data.message);
      }
    } catch (error) {
      console.error("Failed to add to favorites:", error);

      if (error.response?.status === 403) {
        const errorData = error.response.data;
        if (errorData.error === "Invalid checklist") {
          alert(
            "This checklist cannot be added to favorites. It may be private or no longer available."
          );
        } else if (errorData.error === "Already favorited") {
          setFavorites((prev) => new Set([...prev, checklist.id]));
          console.log("Checklist was already favorited, updating local state");
        } else {
          alert(
            "You don't have permission to add this checklist to favorites."
          );
        }
      } else if (error.response?.status === 401) {
        alert("Please log in again to add favorites.");
      } else if (error.response?.status === 404) {
        alert("This checklist is no longer available.");
      } else {
        alert(
          `Failed to add to favorites: ${
            error.response?.data?.error || "Unknown error"
          }`
        );
      }
    }
  };

  // Add function to remove from favorites
  const handleRemoveFavorite = async (checklist) => {
    try {
      console.log("Removing from favorites:", checklist.id);
      await api.delete(`/favorites/${checklist.id}`);

      console.log("Removed from favorites successfully");
      setFavorites((prev) => {
        const newFavorites = new Set(prev);
        newFavorites.delete(checklist.id);
        return newFavorites;
      });
    } catch (error) {
      console.error("Failed to remove from favorites:", error);
      alert("Failed to remove from favorites. Please try again.");
    }
  };

  // Alternative approach - try different API endpoint structure
  const handleFavoriteAlternative = async (checklist) => {
    if (!handleAuthAction("favorite")) return;

    try {
      console.log("Trying alternative API endpoint...");

      // Try POST to /favorites with checklist_id in body
      const response = await fetch(`http://172.20.10.9:8000/api/v1/favorites`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          checklist_id: checklist.id,
        }),
      });

      const responseText = await response.text();
      console.log("Alternative API response:", {
        status: response.status,
        text: responseText,
      });

      if (response.ok) {
        const data = JSON.parse(responseText);
        console.log("Added to favorites successfully:", data);
        setFavorites((prev) => new Set([...prev, checklist.id]));
      } else {
        const errorData = JSON.parse(responseText);
        console.error("Alternative API failed:", errorData);

        // If this also fails, show specific error
        alert(`Cannot add to favorites: ${errorData.error || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Alternative API error:", error);
      alert("Network error. Please try again.");
    }
  };

  // Updated handleShare function with modal
  const handleShare = async (checklist) => {
    if (!handleAuthAction("share")) return;

    try {
      console.log("Generating share link for checklist:", checklist.id);
      setIsGeneratingShareLink(true);
      setCurrentSharingChecklist(checklist);

      const response = await api.post(`/checklists/${checklist.id}/share`);

      console.log("Share response:", response.data);
      setShareUrl(response.data.url);
      setShowShareModal(true);
    } catch (error) {
      console.error("Failed to generate share link:", error);

      if (error.response?.status === 403) {
        alert("You can only share your own checklists.");
      } else if (error.response?.status === 404) {
        alert("Checklist not found.");
      } else {
        alert(
          `Failed to generate share link: ${
            error.response?.data?.error || "Unknown error"
          }`
        );
      }
    } finally {
      setIsGeneratingShareLink(false);
    }
  };

  // Copy share link to clipboard
  const copyShareLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    // alert('Share link copied to clipboard!');
  };

  const handleNewChecklist = () => {
    if (handleAuthAction("create")) {
      navigate("/create-checklist");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString();
  };

  const fullList = searchTerm.trim() ? searchResults : checklists;
  const totalPages = Math.ceil(fullList.length / itemsPerPage);
  const displayedChecklists = fullList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-black">
        <Navbar />
        <div className="container mx-auto px-4 py-8 flex justify-center items-center flex-grow">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading checklists...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <h1 className="text-xl font-medium">
            {searchTerm.trim()
              ? `Search Results for "${searchTerm}"`
              : selectedCategory
              ? `Checklists in ${
                  categories.find((c) => c.id === selectedCategory)?.name ||
                  "Category"
                }`
              : "Public Checklists"}
          </h1>
          <button
            onClick={handleNewChecklist}
            className="flex items-center gap-2 bg-purple-400 hover:bg-purple-500 text-white px-4 py-2 rounded-full transition-colors w-full md:w-auto justify-center"
          >
            <Plus size={16} />
            <span>New Checklist</span>
          </button>
        </div>

        {/* Responsive search and filter section */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          {/* Search Bar */}
          <div className="flex-1 relative">
            <div className="flex items-center bg-gray-50 rounded-lg px-4 py-2 border border-gray-200">
              <Search size={20} className="text-gray-400 mr-3" />
              <input
                type="text"
                placeholder="Search checklists..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 bg-transparent outline-none text-gray-700"
              />
            </div>
            {isSearching && (
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-400"></div>
              </div>
            )}
          </div>

          {/* Category Filter */}
          <div className="relative w-full sm:w-auto">
            <select
              value={selectedCategory || ""}
              onChange={(e) => {
                const categoryId = e.target.value;
                if (categoryId) {
                  fetchChecklistsByCategory(categoryId);
                } else {
                  clearCategoryFilter();
                }
              }}
              className="appearance-none bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 pr-8 text-gray-700 focus:outline-none focus:ring-1 focus:ring-purple-400 w-full"
              disabled={isLoadingCategories}
            >
              <option value="">All Categories</option>
              {isLoadingCategories ? (
                <option>Loading categories...</option>
              ) : (
                categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))
              )}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <svg
                className="fill-current h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
              >
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
        </div>
        
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            Error: {error}
          </div>
        )}

        {/* Responsive grid for checklists */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedChecklists.length > 0 ? (
            displayedChecklists.map((checklist) => (
              <div key={checklist.id} className="h-auto min-h-[210px]">
                <Link
                  to={`/checklist/${checklist.id}`}
                  className="block h-full"
                >
                  <div className="h-full w-full rounded-xl p-4 bg-white shadow-sm border border-gray-200 flex flex-col hover:shadow-md transition-shadow">
                    {/* Top section - Avatar and Status */}
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-2 max-w-[70%]">
                        <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                          <User size={16} className="text-purple-600" />
                        </div>
                        <span className="font-medium text-gray-800 text-sm truncate">
                          {checklist.user?.name} {checklist.user?.lastName}
                        </span>
                      </div>
                      {checklist.user_id !== user?.id && (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleUseChecklist(checklist);
                          }}
                          className={`px-2 py-1 rounded-full text-xs font-medium flex-shrink-0 ${
                            usedChecklists.has(checklist.id)
                              ? "bg-green-100 text-green-700 hover:bg-green-200"
                              : "bg-purple-100 text-purple-700 hover:bg-purple-200"
                          } transition-colors`}
                        >
                          {usedChecklists.has(checklist.id) ? "Used" : "Use"}
                        </button>
                      )}
                    </div>

                    {/* Main content - Title and Description */}
                    <div className="flex-grow mb-3">
                      <h3 className="font-semibold text-gray-900 text-base mb-2 line-clamp-2">
                        {checklist.title}
                      </h3>
                      {checklist.description && (
                        <p className="text-gray-600 text-sm line-clamp-3">
                          {checklist.description}
                        </p>
                      )}
                    </div>

                    {/* Category */}
                    {checklist.category && (
                      <div className="mb-3">
                        <span className="inline-block px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded-full">
                          {checklist.category.name}
                        </span>
                      </div>
                    )}

                    {/* Bottom section - Date and Actions */}
                    <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                      <span className="text-xs text-gray-500">
                        {formatDate(checklist.date_creation)}
                      </span>
                      {checklist.comments_count > 0 && (
                        <span className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-full hidden sm:inline">
                          {checklist.comments_count} comment
                          {checklist.comments_count !== 1 ? "s" : ""}
                        </span>
                      )}
                      <div className="flex gap-3 items-center">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleShare(checklist);
                          }}
                          className="text-gray-400 hover:text-purple-600 transition-colors"
                          title="Share checklist"
                          disabled={isGeneratingShareLink}
                        >
                          <Share2 size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleFavorite(checklist);
                          }}
                          className={`transition-colors ${
                            favorites.has(checklist.id)
                              ? "text-purple-500"
                              : "text-gray-400 hover:text-purple-600"
                          }`}
                          title={
                            favorites.has(checklist.id)
                              ? "Remove from favorites"
                              : "Add to favorites"
                          }
                        >
                          <Heart
                            size={16}
                            fill={
                              favorites.has(checklist.id)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            fetchChecklistComments(checklist.id);
                          }}
                          className="text-gray-400 hover:text-purple-600 transition-colors"
                          title="View comments"
                          disabled={isLoadingComments}
                        >
                          <MessageSquare size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-10 text-gray-400">
              {searchTerm.trim() ? (
                <div>
                  <p className="mb-2">No checklists found for "{searchTerm}"</p>
                  <p className="text-sm">
                    Try different keywords or browse all checklists
                  </p>
                </div>
              ) : (
                <div>
                  <p className="mb-2">No public checklists available.</p>
                  <button
                    className="bg-purple-400 hover:bg-purple-500 text-white px-4 py-2 rounded-md flex items-center gap-2 mx-auto transition-colors"
                    onClick={handleNewChecklist}
                  >
                    <Plus size={20} />
                    <span>Create First Checklist</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        
        {totalPages > 1 && (
          <div className="flex justify-center mt-8 space-x-2 flex-wrap gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Prev
            </button>

            {[...Array(totalPages).keys()].map((num) => (
              <button
                key={num}
                onClick={() => setCurrentPage(num + 1)}
                className={`px-3 py-1 border rounded ${
                  currentPage === num + 1 ? "bg-purple-500 text-white" : ""
                }`}
              >
                {num + 1}
              </button>
            ))}

            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}

        {/* Search Info */}
        {searchTerm.trim() && (
          <div className="mt-4 text-center text-sm text-gray-500">
            {isSearching
              ? "Searching..."
              : `Found ${searchResults.length} checklist${
                  searchResults.length !== 1 ? "s" : ""
                }`}
          </div>
        )}
      </div>

      {/* Share Modal - Responsive */}
      {showShareModal && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4">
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
                <div className="flex flex-col sm:flex-row">
                  <input
                    type="text"
                    value={shareUrl}
                    readOnly
                    className="flex-1 p-3 border border-gray-300 rounded-t-lg sm:rounded-l-lg sm:rounded-t-none bg-gray-50 text-gray-700 truncate"
                  />
                  <button
                    onClick={copyShareLink}
                    className={`px-4 py-2 rounded-b-lg sm:rounded-r-lg sm:rounded-b-none text-white transition-all duration-200 ${
                      copied
                        ? "bg-purple-500 hover:bg-purple-900 "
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
      
      {/* Comments Modal - Responsive */}
      {showCommentsModal && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[80vh] overflow-y-auto mx-4">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">
                  Ratings & Comments
                </h3>
                <button
                  onClick={() => setShowCommentsModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>

              {isLoadingComments ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div>
                </div>
              ) : currentChecklistComments.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  No comments yet
                </p>
              ) : (
                <div className="space-y-4">
                  {currentChecklistComments.map((comment) => (
                    <div
                      key={comment.id}
                      className="border-b border-gray-100 pb-4 last:border-0"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                          <User size={16} className="text-purple-600" />
                        </div>
                        <span className="font-medium text-gray-800 truncate">
                          {comment.user?.name} {comment.user?.lastName}
                        </span>
                        <div className="flex ml-auto flex-shrink-0">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={16}
                              className={`${
                                i < comment.rating
                                  ? "text-yellow-400 fill-yellow-400"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      {comment.comment && (
                        <p className="text-gray-600 pl-10 break-words">{comment.comment}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-1 pl-10">
                        {new Date(comment.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Add responsive CSS */}
      <style jsx>{`
        @media (max-width: 640px) {
          .container {
            padding-left: 1rem;
            padding-right: 1rem;
          }
          
          .grid {
            gap: 0.75rem;
          }
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}
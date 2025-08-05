import { useState, useEffect } from "react";
import { Heart, Search, Plus, Share2, Edit, Trash2, User , Loader2 } from "lucide-react";
import Navbar from "./navbar";
import Footer from "./footer";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../axios";

export default function MyChecklists() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [checklists, setChecklists] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [favorites, setFavorites] = useState(new Set());

  // Share modal states
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [isGeneratingShareLink, setIsGeneratingShareLink] = useState(false);
  const [currentSharingChecklist, setCurrentSharingChecklist] = useState(null);
  const [isLoadingFavorite, setIsLoadingFavorite] = useState(null);
  useEffect(() => {
    if (!isAuthenticated) {
      if (
        window.confirm(
          "Vous devez être connecté pour accéder à vos checklists. Voulez-vous vous inscrire maintenant ?"
        )
      ) {
        navigate("/signup");
      } else {
        navigate("/Home");
      }
      return;
    }

    fetchUserChecklists();
    fetchFavoriteStates();
  }, [isAuthenticated, navigate]);

  const fetchUserChecklists = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/checklists");
      setChecklists(response.data.checklists || []);
    } catch (error) {
      console.error("Error fetching user checklists:", error);
    } finally {
      setIsLoading(false);
    }
  };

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

  const handleNewChecklist = () => {
    navigate("/create-checklist");
  };

 const handleFavorite = async (e, checklist) => {
  e.stopPropagation();
  e.preventDefault();

  if (!isAuthenticated) {
    if (window.confirm("You need to login to favorite checklists. Login now?")) {
      navigate("/login");
    }
    return;
  }

  if (favorites.has(checklist.id)) {
    return handleRemoveFavorite(e, checklist);
  }

  try {
    setIsLoadingFavorite(checklist.id);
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
  } finally {
    setIsLoadingFavorite(null);
  }
};

  const handleRemoveFavorite = async (e, checklist) => {
  e.stopPropagation();
  e.preventDefault();

  try {
    setIsLoadingFavorite(checklist.id);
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
  } finally {
    setIsLoadingFavorite(null);
  }
};

  const handleShare = async (e, checklist) => {
    e.stopPropagation();
    e.preventDefault(); // Add this to prevent Link navigation

    try {
      setIsGeneratingShareLink(true);
      setCurrentSharingChecklist(checklist);

      console.log("Generating share link for checklist:", checklist.id); // Debug log

      const response = await api.post(`/checklists/${checklist.id}/share`);

      console.log("Share response:", response.data); // Debug log

      if (response.data?.url) {
        setShareUrl(response.data.url);
        setShowShareModal(true);
      } else {
        throw new Error("No share URL returned from API");
      }
    } catch (error) {
      console.error("Error generating share link:", error);
      alert(
        error.response?.data?.message ||
          error.message ||
          "Failed to generate share link"
      );
    } finally {
      setIsGeneratingShareLink(false);
    }
  };
  const copyShareLink = () => {
    navigator.clipboard.writeText(shareUrl);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString();
  };

  const filteredChecklists = checklists.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );
  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-xl font-medium">My Checklists</h1>
          <button
            onClick={handleNewChecklist}
            className="flex items-center gap-2 bg-purple-400 hover:bg-purple-500 text-white px-4 py-2 rounded-full transition-colors"
          >
            <Plus size={16} />
            <span>New Checklist</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="mb-6 relative">
          <div className="flex items-center bg-gray-50 rounded-lg px-4 py-2 border border-gray-200">
            <Search size={20} className="text-gray-400 mr-3" />
            <input
              type="text"
              placeholder="Search my checklists..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent outline-none text-gray-700"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="container mx-auto px-4 py-8 flex justify-center items-center flex-grow">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading your checklists...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChecklists.length > 0 ? (
              filteredChecklists.map((checklist) => (
                <div key={checklist.id} className="h-full">
                  <Link
                    to={`/checklist/${checklist.id}`}
                    className="block h-full"
                  >
                    <div className="h-full w-full rounded-xl p-4 bg-white shadow-sm border border-gray-200 flex flex-col justify-between hover:shadow-md transition-shadow">
                      {/* Top: Avatar, Username, Actions */}
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                            <User size={16} className="text-purple-600" />
                          </div>
                          <span className="font-medium text-gray-800 text-sm">
                            {user?.name} {user?.lastName}
                          </span>
                        </div>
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

                      {/* Content */}
                      <div className="flex-grow mb-4">
                        <h3 className="font-medium mb-2 text-gray-900 line-clamp-2">
                          {checklist.title}
                        </h3>
                        {checklist.description && (
                          <p className="text-gray-600 text-sm line-clamp-3">
                            {checklist.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          {checklist.category && (
                            <span className="inline-block px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                              {checklist.category.name}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Bottom: Date, Share, Favorite */}
                      <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                        <span className="text-xs text-gray-500">
                          {formatDate(checklist.date_creation)}
                        </span>
                        <div className="flex gap-4 items-center">
                          <button
                            onClick={(e) => handleShare(e, checklist)}
                            className="text-gray-400 hover:text-purple-400 transition-colors"
                            title="Share checklist"
                            disabled={isGeneratingShareLink}
                          >
                            <Share2 size={16} />
                          </button>
                          <button
  onClick={(e) => handleFavorite(e, checklist)}
  className={`transition-colors ${
    favorites.has(checklist.id)
      ? "text-purple-500"
      : "text-gray-400 hover:text-purple-500"
  }`}
  title={
    favorites.has(checklist.id)
      ? "Remove from favorites"
      : "Add to favorites"
  }
  disabled={isLoadingFavorite === checklist.id}
>
  {isLoadingFavorite === checklist.id ? (
    <div className="animate-spin">
      <Loader2 size={16} /> {/* Import Loader2 from lucide-react */}
    </div>
  ) : (
    <Heart
      size={16}
      fill={favorites.has(checklist.id) ? "currentColor" : "none"}
    />
  )}
</button>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-10 text-gray-400">
                <div>
                  <p className="mb-2">No checklists found</p>
                  <p className="text-sm mb-4">
                    {searchTerm.trim()
                      ? "Try different keywords or browse all checklists"
                      : "You haven't created any checklists yet"}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Share Modal - Same design as dashboard */}
      {showShareModal && (
        <div className="fixed inset-0  backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-semibold mb-4">Share Checklist</h3>

            {currentSharingChecklist && (
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  Sharing:{" "}
                  <span className="font-medium">
                    {currentSharingChecklist.title}
                  </span>
                </p>
              </div>
            )}

            <div className="mb-4">
              <label className="block text-gray-800 font-medium mb-2">
                Share Link
              </label>
              <div className="flex">
                <input
                  type="text"
                  value={shareUrl}
                  readOnly
                  className="flex-1 p-2 border border-gray-300 rounded-l-lg bg-gray-50"
                />
                <button
                  onClick={copyShareLink}
                  className="bg-purple-400 hover:bg-purple-500 text-white px-4 py-2 rounded-r-lg"
                >
                  Copy
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => {
                  setShowShareModal(false);
                  setShareUrl("");
                  setCurrentSharingChecklist(null);
                }}
                className="px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

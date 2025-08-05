import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./navbar";
import Footer from "./footer";
import { Heart, Share2, Search, User, MessageSquare } from "lucide-react";
import api from "../axios";

const Favorites = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [favoriteChecklists, setFavoriteChecklists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [usedChecklists, setUsedChecklists] = useState(new Set());

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    fetchFavorites();
    fetchUsedChecklists();
  }, [isAuthenticated, navigate]);

  const fetchUsedChecklists = async () => {
    try {
      const response = await api.get("/my-used-checklists");
      setUsedChecklists(
        new Set(response.data.used_checklists.map((c) => c.id))
      );
    } catch (error) {
      console.error("Error fetching used checklists:", error);
    }
  };

  const fetchFavorites = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/favorites");

      let checklists = [];

      if (Array.isArray(response.data)) {
        checklists = response.data.map((fav) => fav.checklist ?? fav);
      } else if (response.data && typeof response.data === "object") {
        if (Array.isArray(response.data.data)) {
          checklists = response.data.data.map((fav) => fav.checklist ?? fav);
        } else if (Array.isArray(response.data.favorites)) {
          checklists = response.data.favorites.map(
            (fav) => fav.checklist ?? fav
          );
        } else if (Array.isArray(response.data.results)) {
          checklists = response.data.results.map((fav) => fav.checklist ?? fav);
        } else {
          checklists = [response.data.checklist ?? response.data];
        }
      } else {
        checklists = [];
      }

      setFavoriteChecklists(checklists);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      setFavoriteChecklists([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseChecklist = async (checklist, e) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const response = await api.post(`/checklists/${checklist.id}/use`);
      setUsedChecklists((prev) => new Set(prev).add(checklist.id));
      alert(response.data.message || "Checklist added to your collection!");
    } catch (error) {
      console.error("Error using checklist:", error);
      alert(
        error.response?.data?.message || "Network error. Please try again."
      );
    }
  };

  const handleUnfavorite = async (checklist, e) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      await api.delete(`/favorites/${checklist.id}`);
      setFavoriteChecklists((prev) =>
        prev.filter((item) => item.id !== checklist.id)
      );
    } catch (error) {
      console.error("Error removing favorite:", error);
    }
  };

  const filteredChecklists = favoriteChecklists.filter((item) =>
    item.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleShare = (checklist, e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log("Sharing:", checklist);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString();
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold mb-2">
              My Favorite Checklists
            </h1>
            <p className="text-gray-600 text-sm sm:text-base">
              {favoriteChecklists.length > 0
                ? "Your saved checklists for quick access"
                : "Save checklists to access them quickly"}
            </p>
          </div>
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-3 text-gray-500" size={20} />
            <input
              type="text"
              placeholder="Search favorites"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-56 pl-10 pr-4 py-2 border rounded-md bg-gray-100 focus:ring-purple-400 focus:border-purple-400"
            />
          </div>
        </div>

        <div className="mb-8">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-[210px]">
                  <div className="h-full w-full rounded-xl p-4 bg-white shadow-sm border border-gray-200 flex flex-col">
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse"></div>
                        <div className="w-20 h-4 bg-gray-200 rounded animate-pulse"></div>
                      </div>
                      <div className="w-10 h-6 bg-gray-200 rounded-full animate-pulse"></div>
                    </div>
                    <div className="flex-grow mb-3 space-y-2">
                      <div className="w-3/4 h-5 bg-gray-200 rounded animate-pulse"></div>
                      <div className="w-full h-3 bg-gray-200 rounded animate-pulse"></div>
                      <div className="w-2/3 h-3 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                      <div className="w-16 h-3 bg-gray-200 rounded animate-pulse"></div>
                      <div className="flex gap-3">
                        <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
                        <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
                        <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredChecklists.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredChecklists.map((checklist) => (
                <div key={checklist.id} className="h-[210px]">
                  <Link
                    to={`/checklist/${checklist.id}`}
                    className="block h-full"
                  >
                    <div className="h-full w-full rounded-xl p-4 bg-white shadow-sm border border-gray-200 flex flex-col hover:shadow-md transition-shadow">
                      {/* Top section - Avatar and Status */}
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                            <User size={16} className="text-purple-600" />
                          </div>
                          <span className="font-medium text-gray-800 text-sm truncate">
                            {checklist.user?.name} {checklist.user?.lastName}
                          </span>
                        </div>
                        {checklist.user_id !== user?.id && (
                          <button
                            onClick={(e) => handleUseChecklist(checklist, e)}
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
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
                          <span className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-full">
                            {checklist.comments_count} comment
                            {checklist.comments_count !== 1 ? "s" : ""}
                          </span>
                        )}
                        <div className="flex gap-3 items-center">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              handleShare(checklist, e);
                            }}
                            className="text-gray-400 hover:text-purple-600 transition-colors"
                            title="Share checklist"
                          >
                            <Share2 size={16} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              handleUnfavorite(checklist, e);
                            }}
                            className="text-purple-500 hover:text-purple-600 transition-colors"
                            title="Remove from favorites"
                          >
                            <Heart size={16} fill="currentColor" />
                          </button>
                          {checklist.comments_count > 0 && (
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                // Handle comments view
                              }}
                              className="text-gray-400 hover:text-purple-600 transition-colors"
                              title="View comments"
                            >
                              <MessageSquare size={16} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="col-span-full text-center py-10 text-gray-400">
              <Heart size={48} className="mx-auto text-purple-400 mb-4" />
              <p className="text-xl font-medium text-gray-900 mb-2">
                No favorites found
              </p>
              <p className="text-gray-500 max-w-md mx-auto mb-6">
                {searchTerm
                  ? "No matching favorites found. Try a different search."
                  : "Checklists you mark as favorite will appear here."}
              </p>
              <Link
                to="/Home"
                className="bg-purple-400 hover:bg-purple-500 text-white px-4 py-2 rounded-md inline-flex items-center gap-2 mx-auto"
              >
                Browse Checklists
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Favorites;


import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./navbar";
import Footer from "./footer";
import { Heart, Share2, Search } from "lucide-react";

const Favorites = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [favoriteChecklists, setFavoriteChecklists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    fetchFavorites();
  }, [isAuthenticated, navigate]);
const fetchFavorites = async () => {
  setIsLoading(true);
  try {
    const token = localStorage.getItem("token");

    const response = await fetch("http://127.0.0.1:8000/api/v1/favorites", {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch favorites");
    }

    const data = await response.json();
    
    // Add debugging to see what the API returns
    console.log("API Response:", data);
    console.log("Data type:", typeof data);
    console.log("Is array:", Array.isArray(data));

    // Handle different response structures
    let checklists = [];
    
    if (Array.isArray(data)) {
      // If data is already an array
      checklists = data.map((fav) => fav.checklist ?? fav);
    } else if (data && typeof data === 'object') {
      // If data is an object, check for common array properties
      if (Array.isArray(data.data)) {
        checklists = data.data.map((fav) => fav.checklist ?? fav);
      } else if (Array.isArray(data.favorites)) {
        checklists = data.favorites.map((fav) => fav.checklist ?? fav);
      } else if (Array.isArray(data.results)) {
        checklists = data.results.map((fav) => fav.checklist ?? fav);
      } else {
        // If it's a single object, wrap it in an array
        checklists = [data.checklist ?? data];
      }
    } else {
      // Fallback to empty array
      checklists = [];
    }
    
    setFavoriteChecklists(checklists);
  } catch (error) {
    console.error("Error fetching favorites:", error);
    // Set empty array on error to prevent further issues
    setFavoriteChecklists([]);
  } finally {
    setIsLoading(false);
  }
};

  const handleUnfavorite = async (checklist, e) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`http://127.0.0.1:8000/api/v1/favorites/${checklist.id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to unfavorite");
      }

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

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <Navbar />

      <div className="flex flex-col gap-6 sm:flex-row sm:justify-between items-start sm:items-center mt-12 mb-8 px-4 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-semibold mb-2">
            My Favorite Checklists
          </h1>
          <p className="text-gray-600 text-base sm:text-lg">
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

      <div className="px-4 sm:px-6 lg:px-8 mb-8">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-lg shadow-sm p-6 h-full animate-pulse"
              >
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
                <div className="h-8 bg-gray-200 rounded w-full"></div>
              </div>
            ))}
          </div>
        ) : filteredChecklists.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredChecklists.map((checklist) => (
              <div key={checklist.id} className="h-full">
                <Link to={`/checklist/${checklist.id}`} className="block h-full">
                  <div className="h-full rounded-lg p-6 bg-white shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col">
                    <div className="flex justify-between mb-4">
                      <h3 className="text-lg font-semibold line-clamp-2">
                        {checklist.title}
                      </h3>
                      <button
                        onClick={(e) => handleUnfavorite(checklist, e)}
                        className="text-purple-400 hover:text-purple-500 ml-2"
                      >
                        <Heart fill="#c084fc" size={20} />
                      </button>
                    </div>

                    <div className="mt-auto">
                      <div className="mb-4">
                        <span
                          className={`px-3 py-1 rounded-md text-sm ${
                            checklist.completed
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {checklist.completed ? "Completed" : "Pending"}
                        </span>
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                        <span className="text-gray-500 text-sm truncate max-w-[120px]">
                          By {checklist.author ?? "Unknown"}
                        </span>
                        <button
                          onClick={(e) => handleShare(checklist, e)}
                          className="flex items-center gap-1 text-gray-500 hover:text-purple-400"
                        >
                          <Share2 size={16} />
                          <span className="text-sm">Share</span>
                        </button>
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
              to="/dashboard"
              className="bg-purple-400 hover:bg-purple-500 text-white px-4 py-2 rounded-md inline-flex items-center gap-2 mx-auto"
            >
              Browse Checklists
            </Link>
          </div>
        )}
      </div>

       
    </div>
  );
};

export default Favorites;

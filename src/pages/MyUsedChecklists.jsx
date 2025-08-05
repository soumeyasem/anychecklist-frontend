import { useState, useEffect } from "react";
import {
  Heart,
  Search,
  Share2,
  User,
  CheckCircle,
  X,
  Trash2,
} from "lucide-react";
import Navbar from "./navbar";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../axios";

export default function MyUsedChecklists() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [checklists, setChecklists] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [progressData, setProgressData] = useState({});
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    fetchUsedChecklists();
  }, [isAuthenticated, navigate]);

  const fetchUsedChecklists = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/my-used-checklists");
      setChecklists(response.data.used_checklists || []);
      fetchProgressForChecklists(response.data.used_checklists);
    } catch (error) {
      console.error("Error fetching used checklists:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProgressForChecklists = async (checklists) => {
    const progress = {};
    for (const checklist of checklists) {
      try {
        const response = await api.get(`/checklists/${checklist.id}/progress`);
        progress[checklist.id] = response.data;
      } catch (error) {
        console.error(
          `Error fetching progress for checklist ${checklist.id}:`,
          error
        );
      }
    }
    setProgressData(progress);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString();
  };

  const filteredChecklists = checklists.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateProgress = (checklistId) => {
    const progress = progressData[checklistId];
    if (!progress) return 0;
    return progress.progress_percentage || 0;
  };

  const handleDeleteUsedChecklist = async (checklistId, e) => {
    e.preventDefault();
    e.stopPropagation();

    if (
      !window.confirm(
        "Are you sure you want to remove this checklist from your used collection?"
      )
    ) {
      return;
    }

    setIsDeleting(true);
    try {
      // Updated to use the correct endpoint from your API routes
      await api.delete(`/checklists/${checklistId}/remove`);
      setChecklists((prev) => prev.filter((item) => item.id !== checklistId));
      // Remove from progress data as well
      setProgressData((prev) => {
        const newProgress = { ...prev };
        delete newProgress[checklistId];
        return newProgress;
      });
    } catch (error) {
      console.error("Error deleting used checklist:", error);
      alert("Failed to remove checklist. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">Checklists I'm Using</h1>
        </div>

        {/* Search Bar */}
        <div className="mb-6 relative">
          <div className="flex items-center bg-gray-50 rounded-lg px-4 py-2 border border-gray-200">
            <Search size={20} className="text-gray-400 mr-3" />

            <input
              type="text"
              placeholder="Search my used checklists..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent outline-none text-gray-700"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChecklists.length > 0 ? (
              filteredChecklists.map((checklist) => (
                <div key={checklist.id} className="h-full">
                  <Link
                    to={`/used-checklist/${checklist.id}`}
                    className="block h-full"
                  >
                    <div className="h-full w-full rounded-xl p-4 bg-white shadow-sm border border-gray-200 flex flex-col justify-between hover:shadow-md transition-shadow">
                      {/* Top: Creator Info */}
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                            <User size={16} className="text-purple-600" />
                          </div>

                          <span className="font-medium text-gray-800 text-sm">
                            {checklist.user?.name} {checklist.user?.lastName}
                          </span>
                        </div>

                        <span className="text-xs text-gray-500">
                          {formatDate(checklist.date_creation)}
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

                      {/* Progress Bar */}
                      <div className="mb-2">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-purple-500 h-2 rounded-full"
                            style={{
                              width: `${calculateProgress(checklist.id)}%`,
                            }}
                          ></div>
                        </div>

                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>Progress</span>
                          <span>
                            {Math.round(calculateProgress(checklist.id))}%
                          </span>
                        </div>
                      </div>

                      {/* Bottom: Status and Actions */}
                      <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                        <div className="flex items-center gap-1">
                          <CheckCircle size={16} className="text-green-500" />
                          <span className="text-xs text-gray-600">
                            {progressData[checklist.id]?.completed_items || 0}/
                            {progressData[checklist.id]?.total_items || 0} items
                          </span>
                        </div>

                        <button
                          onClick={(e) =>
                            handleDeleteUsedChecklist(checklist.id, e)
                          }
                          className="text-gray-400 hover:text-red-500 transition-colors"
                          title="Remove from my used checklists"
                          disabled={isDeleting}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </Link>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-10 text-gray-400">
                <div>
                  <p className="mb-2">No used checklists found</p>
                  <p className="text-sm mb-4">
                    {searchTerm.trim()
                      ? "Try different search terms"
                      : "You haven't started using any checklists yet"}
                  </p>
                  <Link
                    to="/Home"
                    className="text-purple-500 hover:text-purple-600 text-sm font-medium"
                  >
                    Browse public checklists
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

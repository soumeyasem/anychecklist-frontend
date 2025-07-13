import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "./navbar";
import Footer from "./footer";
import {
  Search,
  Flag,
  CheckSquare,
  X,
  AlertTriangle,
  Check,
} from "lucide-react";

export default function ModeratorPublicChecklists() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [checklists, setChecklists] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Redirect if not authenticated or not a moderator
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (
      user?.email !== "moderator@gmail.com" &&
      user?.email !== "admin@gmail.com"
    ) {
      navigate("/dashboard");
      return;
    }

    async function fetchData() {
      try {
        // In a real app, you would fetch from your API
        const response = await fetch(
          "https://jsonplaceholder.typicode.com/todos"
        );
        const data = await response.json();
        // Simulate public checklists with some sample data
        const publicData = data.slice(0, 15).map((item) => ({
          ...item,
          isPublic: true,
          author: "User" + Math.floor(Math.random() * 1000),
          publishDate: randomDate(new Date(2023, 0, 1), new Date()),
          viewCount: Math.floor(Math.random() * 1000),
        }));
        setChecklists(publicData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching checklists:", error);
        setLoading(false);
      }
    }

    fetchData();
  }, [isAuthenticated, user, navigate]);

  // Helper function to generate random dates
  function randomDate(start, end) {
    return new Date(
      start.getTime() + Math.random() * (end.getTime() - start.getTime())
    );
  }

  const filteredChecklists = checklists.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleReview = (checklist) => {
    // In a real app, this would navigate to a detailed review page
    console.log("Reviewing:", checklist);
    navigate(`/moderator/review-checklist/${checklist.id}`);
  };

  const handleRemove = (checklist) => {
    // In a real app, this would show a confirmation dialog and then remove from public
    if (
      window.confirm(
        "Êtes-vous sûr de vouloir supprimer cette checklist publique?"
      )
    ) {
      console.log("Removing from public:", checklist);
      // Update local state to simulate removal
      setChecklists(checklists.filter((item) => item.id !== checklist.id));
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <Navbar />

      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-semibold mb-2">
            Modération - Checklists Publiques
          </h1>
          <p className="text-gray-600">
            Consultez et gérez les checklists publiques (BF-24)
          </p>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-3 text-gray-500" size={20} />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-md bg-gray-100 focus:ring-purple-400 focus:border-purple-400"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-10 text-gray-400">
            <p>Chargement des checklists...</p>
          </div>
        ) : filteredChecklists.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-lg overflow-hidden">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                    Titre
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                    Auteur
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                    Date de publication
                  </th>

                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredChecklists.map((checklist) => (
                  <tr key={checklist.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{checklist.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {checklist.author}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDate(checklist.publishDate)}
                    </td>
                    <td className="px-4 py-3 text-sm space-x-2">
                      <button
                        onClick={() => handleReview(checklist)}
                        className="text-blue-500 hover:text-blue-700"
                        title="Examiner"
                      >
                        <CheckSquare size={18} />
                      </button>
                      <button
                        onClick={() => handleRemove(checklist)}
                        className="text-red-500 hover:text-red-700"
                        title="Supprimer de la liste publique"
                      >
                        <X size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 text-gray-400">
            <p>Aucune checklist publique trouvée.</p>
          </div>
        )}
      </div>

       
    </div>
  );
}

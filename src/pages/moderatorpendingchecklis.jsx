import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Navbar from "./navbar";
import Footer from "./footer";
import api from "../axios";
import { Search, Check, X, Clock, Eye } from "lucide-react";

export default function ModeratorPendingChecklists() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [checklists, setChecklists] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (
      user?.email !== "moderator@gmail.com" &&
      user?.email !== "admin@gmail.com"
    ) {
      navigate("/Home");
      return;
    }

    async function fetchData() {
      try {
        const response = await api.get("/moderator/pending-checklists");
        setChecklists(response.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching checklists:", error);
        setLoading(false);
      }
    }

    fetchData();
  }, [isAuthenticated, user, navigate]);

  const filteredChecklists = checklists.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleApprove = async (checklist) => {
    try {
      await api.put(`/moderator/pending-checklists/${checklist.id}/approve`);
      setChecklists(checklists.filter((item) => item.id !== checklist.id));
    } catch (error) {
      console.error("Error approving checklist:", error);
    }
  };

  const handleReject = async (checklist) => {
    if (window.confirm("Êtes-vous sûr de vouloir rejeter cette checklist?")) {
      try {
        await api.put(`/moderator/pending-checklists/${checklist.id}/reject`);
        setChecklists(checklists.filter((item) => item.id !== checklist.id));
      } catch (error) {
        console.error("Error rejecting checklist:", error);
      }
    }
  };

  const handleView = (checklist) => {
    navigate(`/moderator/review-checklist/${checklist.id}`);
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
            Modération - Checklists en Attente
          </h1>
          <p className="text-gray-600">
            Traitez les checklists en attente de validation (BF-25)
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
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-purple-400" />
            <span className="text-gray-600 text-sm">
              {filteredChecklists.length} checklist
              {filteredChecklists.length !== 1 ? "s" : ""} en attente
            </span>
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
                    Catégorie
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                    Auteur
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                    Date de soumission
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
                    <td className="px-4 py-3 text-sm">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                        {checklist.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {checklist.author}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDate(checklist.submissionDate)}
                    </td>
                    <td className="px-4 py-3 text-sm space-x-2 flex">
                      <button
                        onClick={() => handleView(checklist)}
                        className="text-gray-500 hover:text-gray-700"
                        title="Consulter"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => handleApprove(checklist)}
                        className="text-green-500 hover:text-green-700"
                        title="Approuver"
                      >
                        <Check size={18} />
                      </button>
                      <button
                        onClick={() => handleReject(checklist)}
                        className="text-red-500 hover:text-red-700"
                        title="Rejeter"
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
            <p>Aucune checklist en attente trouvée.</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
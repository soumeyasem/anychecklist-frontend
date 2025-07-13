import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Flag,
  CheckSquare,
  X,
  AlertTriangle,
  Check,
  Eye,
} from "lucide-react";
import axios from "axios";

export default function ModeratorChecklists() {
  const { isAuthenticated, user, token } = useAuth();
  const navigate = useNavigate();
  const [reportedChecklists, setReportedChecklists] = useState([]);
  const [approvedChecklists, setApprovedChecklists] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("reported");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (user?.role !== "admin" && user?.role !== "moderator") {
      navigate("/dashboard");
      return;
    }

    fetchData();
  }, [isAuthenticated, user, navigate, token, currentPage]);

  async function fetchData() {
    setLoading(true);
    try {
      const [reportedResponse, approvedResponse] = await Promise.all([
        axios.get(`http://127.0.0.1:8000/api/v1/moderation/reported?page=${currentPage}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`http://127.0.0.1:8000/api/v1/moderation/approved?page=${currentPage}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      // Handle reported checklists response
      if (reportedResponse.data.status === 'success') {
        const reportedData = reportedResponse.data.data?.data || reportedResponse.data.data;
        if (Array.isArray(reportedData)) {
          setReportedChecklists(reportedData.map(item => ({
            ...item,
            author: item.user?.name || 'Unknown',
            pendingReportsCount: item.reports_count,
            totalReportsCount: item.total_reports_count,
            reportReason: item.report_reason,
            reportDate: item.report_date
          })));
          setTotalPages(reportedResponse.data.data?.last_page || 1);
        } else {
          console.error("Reported data is not an array:", reportedData);
          setReportedChecklists([]);
        }
      }

      // Handle approved checklists response
      if (approvedResponse.data.status === 'success') {
        const approvedData = approvedResponse.data.data?.data || approvedResponse.data.data;
        if (Array.isArray(approvedData)) {
          setApprovedChecklists(approvedData.map(item => ({
            ...item,
            author: item.user?.name || 'Unknown',
            totalReportsCount: item.total_reports_count,
            createdDate: item.created_at,
            updatedDate: item.updated_at
          })));
        } else {
          console.error("Approved data is not an array:", approvedData);
          setApprovedChecklists([]);
        }
      }

    } catch (error) {
      setError(error.response?.data?.message || error.message || 'Failed to fetch checklists');
      console.error("API Error:", error);
    } finally {
      setLoading(false);
    }
  }



  // ... rest of your component code remains the same ...

  const filteredReported = reportedChecklists.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredApproved = approvedChecklists.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleKeep = async (checklist) => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/v1/moderation/checklists/${checklist.id}/approve`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReportedChecklists(prev => prev.filter(item => item.id !== checklist.id));
      // Add to approved list
      setApprovedChecklists(prev => [{
        ...checklist,
        createdDate: new Date().toISOString(),
        updatedDate: new Date().toISOString()
      }, ...prev]);
    } catch (error) {
      console.error("Failed to approve:", error);
      alert("Failed to approve checklist. Please try again.");
    }
  };

  const handleRemove = async (checklist) => {
    if (window.confirm("Are you sure you want to reject and remove this checklist?")) {
      try {
        await axios.delete(
          `http://127.0.0.1:8000/api/v1/moderation/checklists/${checklist.id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setReportedChecklists(prev => prev.filter(item => item.id !== checklist.id));
      } catch (error) {
        console.error("Failed to reject:", error);
        alert("Failed to reject checklist. Please try again.");
      }
    }
  };

  const handleView = (checklist) => {
    navigate(`/checklist/${checklist.id}`);
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-black">
        <div className="px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-10 text-red-500">
            <p>Error: {error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col text-black">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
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
            {activeTab === "reported" ? (
              <>
                <Flag size={18} className="text-red-500" />
                <span className="text-gray-600 text-sm">
                  {filteredReported.length} checklist
                  {filteredReported.length !== 1 ? "s" : ""} signalée
                  {filteredReported.length !== 1 ? "s" : ""}
                </span>
              </>
            ) : (
              <>
                <CheckSquare size={18} className="text-green-500" />
                <span className="text-gray-600 text-sm">
                  {filteredApproved.length} checklist
                  {filteredApproved.length !== 1 ? "s" : ""} approuvée
                  {filteredApproved.length !== 1 ? "s" : ""}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b mb-6">
          <button
            className={`px-4 py-2 font-medium ${activeTab === "reported" ? "text-purple-600 border-b-2 border-purple-600" : "text-gray-500"}`}
            onClick={() => setActiveTab("reported")}
          >
            Signalées
          </button>
          <button
            className={`px-4 py-2 font-medium ${activeTab === "approved" ? "text-purple-600 border-b-2 border-purple-600" : "text-gray-500"}`}
            onClick={() => setActiveTab("approved")}
          >
            Approuvées
          </button>
        </div>

        {loading ? (
          <div className="text-center py-10 text-gray-400">
            <p>Chargement des checklists...</p>
          </div>
        ) : activeTab === "reported" ? (
          <ReportedChecklistsTable 
            checklists={filteredReported} 
            formatDate={formatDate}
            handleView={handleView}
            handleKeep={handleKeep}
            handleRemove={handleRemove}
          />
        ) : (
          <ApprovedChecklistsTable 
            checklists={filteredApproved} 
            formatDate={formatDate}
            handleView={handleView}
          />
        )}
      </div>
    </div>
  );
}

function ApprovedChecklistsTable({ checklists, formatDate, handleView }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white rounded-lg overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Titre</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Auteur</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Signalements totaux</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Date de création</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Dernière mise à jour</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {checklists.length > 0 ? (
            checklists.map((checklist) => (
              <tr key={checklist.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm">{checklist.title}</td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {checklist.author || 'Auteur inconnu'}
                </td>
                <td className="px-4 py-3 text-sm">
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                    {checklist.totalReportsCount || 0}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {formatDate(checklist.createdDate)}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {formatDate(checklist.updatedDate)}
                </td>
                <td className="px-4 py-3 text-sm">
                  <button
                    onClick={() => handleView(checklist)}
                    className="text-gray-500 hover:text-gray-700"
                    title="Consulter"
                  >
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="px-4 py-6 text-center text-gray-400">
                Aucune checklist approuvée trouvée.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
function ReportedChecklistsTable({ checklists, formatDate, handleView, handleKeep, handleRemove }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white rounded-lg overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Titre</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Auteur</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Signalements</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Motif principal</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Date du signalement</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {checklists.length > 0 ? (
            checklists.map((checklist) => (
              <tr key={checklist.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm">
                  <Link 
                    to={`/checklist/${checklist.id}`}
                    className="text-purple-600 hover:text-purple-800 hover:underline"
                  >
                    {checklist.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {checklist.author || 'Auteur inconnu'}
                </td>
                <td className="px-4 py-3 text-sm">
                  <div className="flex flex-col gap-1">
                   
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs w-fit">
                      {checklist.totalReportsCount || 0} 
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {checklist.reportReason || 'Non spécifié'}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {formatDate(checklist.reportDate || checklist.created_at)}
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
                    onClick={() => handleKeep(checklist)}
                    className="text-green-500 hover:text-green-700"
                    title="Conserver et rejeter les signalements"
                  >
                    <Check size={18} />
                  </button>
                  <button
                    onClick={() => handleRemove(checklist)}
                    className="text-red-500 hover:text-red-700"
                    title="Supprimer la checklist"
                  >
                    <X size={18} />
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="px-4 py-6 text-center text-gray-400">
                Aucune checklist signalée trouvée.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../axios";

export default function EditChecklist() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { checklistId } = useParams();
  const [checklist, setChecklist] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
    }
    fetchChecklist(checklistId);
  }, [checklistId, isAuthenticated, navigate]);

  const fetchChecklist = async (id) => {
    try {
      const response = await api.get(`/checklists/${id}`);
      setChecklist(response.data);
      setTitle(response.data.title);
      setDescription(response.data.description || "");
    } catch (error) {
      console.error("Error fetching checklist:", error);
    }
  };

  const handleSave = async () => {
    try {
      await api.put(`/checklists/${checklistId}`, { title, description });
      navigate("/my-checklists");
    } catch (error) {
      console.error("Error saving checklist:", error);
    }
  };

  if (!checklist) return <div>Loading...</div>;

  return (
    <div className="p-6">
      <h1>Edit Checklist</h1>
      <form onSubmit={handleSave}>
        <label>
          Title:
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border p-2 rounded mb-4"
          />
        </label>
        <br />
        <label>
          Description:
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="border p-2 rounded mb-4"
          />
        </label>
        <br />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
          Save
        </button>
      </form>
    </div>
  );
}
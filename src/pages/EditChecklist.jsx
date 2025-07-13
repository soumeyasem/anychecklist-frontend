import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function EditChecklist() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { checklistId } = useParams(); // Getting the checklist ID from the URL
  const [checklist, setChecklist] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login"); // Redirect to login if not authenticated
    }
    fetchChecklist(checklistId);
  }, [checklistId, isAuthenticated, navigate]);

  const fetchChecklist = async (id) => {
    // Here you'd fetch the checklist data from your API using the id
    const response = await fetch(`https://jsonplaceholder.typicode.com/todos/${id}`);
    const data = await response.json();
    setChecklist(data);
    setTitle(data.title);
    setDescription(data.description || "");
  };

  const handleSave = () => {
    // Send updated data to the backend and then navigate back
    console.log("Saving checklist", { title, description });
    navigate("/my-checklists");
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

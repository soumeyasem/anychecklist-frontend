import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, Edit, Save, ArrowLeft, Eye, EyeOff, Trash2, AlertTriangle } from "lucide-react";
import axios from "axios";

const Profile = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, updateUser, logout } = useAuth();

  const [form, setForm] = useState({
    name: "",
    lastName: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!isAuthenticated) {
        navigate("/login");
        return;
      }

      try {
        setIsLoading(true);
        const token = localStorage.getItem("token");

        const response = await axios.get("http://127.0.0.1:8000/api/v1/auth/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const userData = response.data.user; // FIX: properly extract user

        const newFormData = {
          name: String(userData.name || ""),
          lastName: String(userData.lastName || ""),
          email: String(userData.email || ""),
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        };

        setForm(newFormData);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        setError("Failed to load profile data");
        if (err.response?.status === 401) {
          navigate("/login");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setForm(prevForm => ({ ...prevForm, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Validation for password change
    if (form.newPassword || form.confirmPassword || form.currentPassword) {
      if (form.newPassword !== form.confirmPassword) {
        setError("New passwords don't match");
        return;
      }
      if (form.newPassword && !form.currentPassword) {
        setError("Current password is required to change password");
        return;
      }
      if (form.newPassword && form.newPassword.length < 6) {
        setError("New password must be at least 6 characters long");
        return;
      }
    }

    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      
      // Build payload - only include password fields if they're being changed
      const payload = {
        name: form.name.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
      };

      // Only add password fields if user is actually changing password
      if (form.currentPassword && form.newPassword) {
        payload.current_password = form.currentPassword;
        payload.new_password = form.newPassword;
        payload.new_password_confirmation = form.confirmPassword; // Common Laravel validation field
      }

      console.log("Sending payload:", { ...payload, current_password: payload.current_password ? '[HIDDEN]' : undefined, new_password: payload.new_password ? '[HIDDEN]' : undefined });

      const response = await axios.put(
        "http://127.0.0.1:8000/api/v1/auth/profile",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const updatedUser = response.data.user || response.data; // Handle different response formats
      if (updateUser) updateUser(updatedUser);

      setSuccess("Profile updated successfully!");
      setIsEditing(false);
      setForm(prevForm => ({
        ...prevForm,
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      }));
    } catch (err) {
      console.error("Failed to update profile:", err);
      console.error("Error response:", err.response?.data);
      
      // More detailed error handling
      if (err.response?.status === 400) {
        const errorData = err.response.data;
        if (errorData.errors) {
          // Handle Laravel validation errors
          const validationErrors = Object.values(errorData.errors).flat();
          setError(validationErrors.join(', '));
        } else if (errorData.message) {
          setError(errorData.message);
        } else {
          setError("Invalid request. Please check your input and try again.");
        }
      } else if (err.response?.status === 401) {
        setError("Current password is incorrect");
      } else if (err.response?.status === 422) {
        // Handle validation errors
        const errorData = err.response.data;
        if (errorData.errors) {
          const validationErrors = Object.values(errorData.errors).flat();
          setError(validationErrors.join(', '));
        } else {
          setError("Validation failed. Please check your input.");
        }
      } else {
        setError(err.response?.data?.message || "Failed to update profile. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE") {
      setError("Please type 'DELETE' to confirm account deletion");
      return;
    }

    try {
      setIsDeleting(true);
      const token = localStorage.getItem("token");

      await axios.delete("http://127.0.0.1:8000/api/v1/auth/deleteAccount", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Clear local storage and logout
      localStorage.removeItem("token");
      if (logout) logout();
      
      // Redirect to login with success message
      navigate("/login", { 
        state: { message: "Account deleted successfully" } 
      });
    } catch (err) {
      console.error("Failed to delete account:", err);
      setError(err.response?.data?.message || "Failed to delete account. Please try again.");
      setIsDeleting(false);
    }
  };

  if (!isAuthenticated) return null;

  if (isLoading && !isEditing) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white shadow-md rounded-lg overflow-hidden">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <button 
              onClick={() => navigate("/dashboard")}
              className="text-gray-600 hover:text-purple-400 transition-colors"
            >
              <ArrowLeft size={24} />
            </button>
            <h2 className="text-2xl font-semibold text-gray-900 text-center flex-grow">
              Mon Profil
            </h2>
            {!isEditing && (
              <button 
                onClick={() => setIsEditing(true)}
                className="text-purple-500 hover:text-purple-600 transition-colors"
                disabled={isLoading}
              >
                <Edit size={24} />
              </button>
            )}
          </div>

          {/* Success message */}
          {success && (
            <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
              {success}
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="mb-4 p-3 bg-purple-100 text-red-700 rounded-md">
              {error}
            </div>
          )}

          {/* Profile Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center">
              <User className="text-purple-500" size={48} />
            </div>
          </div>

          {/* Profile Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Prénom
              </label>
              <input
                type="text"
                id="name"
                value={form.name}
                onChange={handleChange}
                disabled={!isEditing || isLoading}
                className={`mt-1 block w-full border rounded-md shadow-sm p-2 ${
                  isEditing 
                    ? "border-gray-300 focus:ring-purple-500 focus:border-purple-500" 
                    : "border-transparent bg-gray-100 text-gray-600"
                }`}
                required
              />
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                Nom
              </label>
              <input
                type="text"
                id="lastName"
                value={form.lastName}
                onChange={handleChange}
                disabled={!isEditing || isLoading}
                className={`mt-1 block w-full border rounded-md shadow-sm p-2 ${
                  isEditing 
                    ? "border-gray-300 focus:ring-purple-500 focus:border-purple-500" 
                    : "border-transparent bg-gray-100 text-gray-600"
                }`}
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Adresse e-mail
              </label>
              <input
                type="email"
                id="email"
                value={form.email}
                onChange={handleChange}
                disabled={!isEditing || isLoading}
                className={`mt-1 block w-full border rounded-md shadow-sm p-2 ${
                  isEditing 
                    ? "border-gray-300 focus:ring-purple-500 focus:border-purple-500" 
                    : "border-transparent bg-gray-100 text-gray-600"
                }`}
                required
              />
            </div>

            {isEditing && (
              <>
                <div className="pt-4 border-t border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Changer le mot de passe</h3>
                  <p className="text-sm text-gray-600 mb-4">Laissez vide si vous ne voulez pas changer votre mot de passe</p>
                  
                  <div className="mb-4">
                    <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
                      Mot de passe actuel
                    </label>
                    <div className="relative mt-1">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        id="currentPassword"
                        value={form.currentPassword}
                        onChange={handleChange}
                        disabled={isLoading}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="Entrez le mot de passe actuel"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      >
                        {showCurrentPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                      Nouveau mot de passe
                    </label>
                    <div className="relative mt-1">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        id="newPassword"
                        value={form.newPassword}
                        onChange={handleChange}
                        disabled={isLoading}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="Entrez le nouveau mot de passe"
                        minLength="6"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                      >
                        {showNewPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                      Confirmer le nouveau mot de passe
                    </label>
                    <div className="relative mt-1">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        id="confirmPassword"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        disabled={isLoading}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-purple-500 focus:border-purple-500"
                        placeholder="Confirmez le nouveau mot de passe"
                        minLength="6"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {isEditing && (
              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setError(null);
                    setSuccess(null);
                    // Reset password fields
                    setForm(prevForm => ({
                      ...prevForm,
                      currentPassword: "",
                      newPassword: "",
                      confirmPassword: ""
                    }));
                  }}
                  disabled={isLoading}
                  className="w-full border border-gray-300 hover:bg-gray-100 transition duration-200 px-4 py-2 rounded-md text-gray-700 disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-purple-400 hover:bg-purple-500 transition duration-300 px-4 py-2 rounded-md text-white flex items-center justify-center disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </span>
                  ) : (
                    <>
                      <Save size={18} className="mr-2" />
                      Enregistrer
                    </>
                  )}
                </button>
              </div>
            )}
          </form>

          {/* Delete Account Section */}
          {!isEditing && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full bg-purple-500 hover:bg-purple-600 transition duration-300 px-4 py-2 rounded-md text-white flex items-center justify-center"
              >
                <Trash2 size={18} className="mr-2" />
                Supprimer mon compte
              </button>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {showDeleteConfirm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <div className="flex items-center mb-4">
                  <AlertTriangle className="text-red-500 mr-3" size={24} />
                  <h3 className="text-lg font-medium text-gray-900">Confirmer la suppression</h3>
                </div>
                
                <p className="text-gray-600 mb-4">
                  Cette action est irréversible. Toutes vos données seront définitivement supprimées.
                </p>
                
                <p className="text-sm text-gray-500 mb-4">
                  Tapez <strong>DELETE</strong> pour confirmer la suppression de votre compte :
                </p>
                
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="Tapez DELETE"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4 focus:ring-red-500 focus:border-red-500"
                  disabled={isDeleting}
                />
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteConfirmText("");
                      setError(null);
                    }}
                    disabled={isDeleting}
                    className="flex-1 border border-gray-300 hover:bg-gray-100 transition duration-200 px-4 py-2 rounded-md text-gray-700 disabled:opacity-50"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={isDeleting || deleteConfirmText !== "DELETE"}
                    className="flex-1 bg-purple-500 hover:bg-purple-600 transition duration-300 px-4 py-2 rounded-md text-white flex items-center justify-center disabled:opacity-50"
                  >
                    {isDeleting ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Suppression...
                      </span>
                    ) : (
                      <>
                        <Trash2 size={16} className="mr-2" />
                        Supprimer
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
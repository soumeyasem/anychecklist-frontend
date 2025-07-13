import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NotFound = () => {
  const { isAuthenticated } = useAuth();
  
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <button 
              onClick={() => Navigate(isAuthenticated ? "/dashboard" : "/")}
              className="absolute left-4 top-4 p-2 rounded-full hover:bg-gray-100"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
      <h1 className="text-5xl font-bold text-purple-500 mb-4">404</h1>
      <p className="text-lg text-gray-600 mb-6">
        Oups! Cette page n'existe pas.
      </p>
      <Link
        to={isAuthenticated ? "/dashboard" : "/"}
        className="bg-purple-400 hover:bg-purple-500 text-white px-4 py-2 rounded-full transition duration-300"
      >
        {isAuthenticated ? "Retour au tableau de bord" : "Retour à l'accueil"}
      </Link>
    </div>
  );
};

export default NotFound;
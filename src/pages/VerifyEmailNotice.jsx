import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../axios"; // Changed from axios to our custom api
import { useState, useEffect } from "react";

const VerifyEmailNotice = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showLoginButton, setShowLoginButton] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    // Show login button after 3 seconds
    const timer = setTimeout(() => {
      setShowLoginButton(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const handleResendVerification = async () => {
    setResending(true);
    try {
      const response = await api.post(
        "/email/verify/resend",
        {},
        {
          headers: {
            Accept: "application/json",
          },
        }
      );
      setMessage(
        response.data.message || "Verification email has been resent!"
      );
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to resend verification email"
      );
      setMessage("");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-50 to-gray-100 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 text-center">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-8 h-8 text-purple-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>

          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Check Your Email
          </h2>
          <p className="text-gray-600 mb-2">
            We've sent a verification email to
          </p>
          <p className="font-semibold text-purple-600 mb-6">{user?.email}</p>
          <p className="text-gray-600 mb-8">
            Please check your inbox and click the verification link to activate
            your account.
          </p>

          {message && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 rounded-xl">
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-green-500 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                {message}
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl">
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-red-500 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {error}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={handleResendVerification}
              disabled={resending}
              className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 disabled:from-purple-300 disabled:to-purple-400 text-white font-medium py-3 px-6 rounded-xl transition duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:transform-none disabled:shadow-md"
            >
              {resending ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Sending...
                </div>
              ) : (
                "Resend Verification Email"
              )}
            </button>
            {showLoginButton && (
              <button
                onClick={() => navigate("/login")}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-3 px-6 rounded-xl transition duration-200 transform hover:scale-105 shadow"
              >
                Go to Login
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailNotice;

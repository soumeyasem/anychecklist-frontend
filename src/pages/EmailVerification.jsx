import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
const EmailVerification = () => {
  
const [searchParams] = useSearchParams();

const id = searchParams.get('id');
const hash = searchParams.get('hash');
const expires = searchParams.get('expires');
const signature = searchParams.get('signature');
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const BASE_URL = 'http://127.0.0.1:8000';
  
  console.log("Params from URL:", id, hash);
  
  useEffect(() => {
    
    const verifyEmail = async () => {
      try {
        console.log("Verifying email with ID:", id, "and hash:", hash);
        if (id && hash) {
          
         const response = await axios.get(
  `${BASE_URL}/api/v1/email/verify?id=${id}&hash=${hash}&expires=${expires}&signature=${signature}`,
  {
    headers: {
      Accept: 'application/json',
    }
  }

);
          // console.log("User ID from params:", Id);
          console.log("Verification response:", response.data);
          if (response.data.success) {
  if (response.data.user) {
    localStorage.setItem("user", JSON.stringify(response.data.user));
    // If you use a context, also setUser() or update state here
  }
  setSuccess(true);
  setTimeout(() => {
    navigate("/dashboard");
  }, 2000);
} else {
            setError(response.data.message || "Verification failed");
          }
        }
        setVerifying(false);
      } catch (err) {
        const errorMessage = err.response?.data?.message || "Failed to verify email. Please try again.";
        setError(errorMessage);
        setVerifying(false);
      }
    };

    verifyEmail();
  }, [id, hash, navigate, login, BASE_URL]);

  const handleResendVerification = async () => {
    try {
      const response = await axios.post(
        `${BASE_URL}/api/v1/email/verify/resend`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
            Accept: 'application/json'
          }
        }
      );
      alert(response.data.message || "Verification email has been resent!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend verification email. Please try again.");
    }
  };

  if (verifying) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-50 to-gray-100 px-4">
        <div className="max-w-md w-full space-y-8 text-center">
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-100 border-t-purple-500 mx-auto"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 bg-purple-500 rounded-full animate-pulse"></div>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mt-6">Verifying your email...</h2>
            <p className="text-gray-600 mt-2">Please wait while we confirm your email address</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-50 to-gray-100 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 text-center">
          {error ? (
            <>
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-red-600 mb-2">Verification Failed</h2>
              <p className="text-gray-600 mb-6">{error}</p>
              <button
                onClick={handleResendVerification}
                className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-medium py-3 px-6 rounded-xl transition duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Resend Verification Email
              </button>
            </>
          ) : success ? (
            <>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-green-600 mb-2">Email Verified!</h2>
              <p className="text-gray-600">Your email has been successfully verified. Redirecting to your dashboard...</p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default EmailVerification;
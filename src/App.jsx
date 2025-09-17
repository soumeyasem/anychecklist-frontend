import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Hero from "./pages/hero";
import Signup from "./pages/signup";
import Login from "./pages/login";
import NotFound from "./pages/notfound";
import Dashboard from "./pages/dashboard";
import ChecklistCreationForm from "./pages/createChecklist";
import MyChecklists from "./pages/mychecklists";
import { AuthProvider } from "./context/AuthContext";
import Favorites from "./pages/Favorites";
import ChecklistDetail from "./pages/checklistDetails";
import UserManagement from "./pages/userManagement";
import CategoryManagement from "./pages/categoryManagement";
import AdminStatistics from "./pages/adminStatistics";
import Profile from "./pages/profile";
import ModeratorPublicChecklists from "./pages/moderatorchecklistpublic";
import ModeratorPendingChecklists from "./pages/moderatorpendingchecklis";
import ModeratorReportedChecklists from "./pages/moderatorreportedchecklists";
import EmailVerification from "./pages/EmailVerification";
import VerifyEmailNotice from "./pages/VerifyEmailNotice";
import AdminLayout from "./layouts/AdminLayout";
import AdminSidebar from "./components/AdminSidebar";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import MyUsedChecklists from "./pages/MyUsedChecklists";
import UsedChecklistDetail from "./pages/UsedChecklistDetail";

function App() {
  return (
    <div className="justify-center ml-12 mr-12">
      
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Hero />} />
            <Route path="/Home" element={<Dashboard />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="stats" element={<AdminStatistics />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="category-management" element={<CategoryManagement />}/> 
              <Route
              path="reported-checklists"
              element={<ModeratorReportedChecklists />}
            />
            </Route>

            {/* Auth Routes */}
            <Route path="/signup" element={<Signup />} />
            <Route path="/verify-email" element={<EmailVerification />} />

            <Route
              path="/verify-email-notice"
              element={<VerifyEmailNotice />}
            />
            
            <Route path="/login" element={<Login />} />
             <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
            {/* User Routes */}
            <Route
              path="/create-checklist"
              element={<ChecklistCreationForm />}
            />
            <Route path="/my-checklists" element={<MyChecklists />} />
            <Route
              path="/edit-checklist/:checklistId"
              element={<ChecklistCreationForm />}
            />
            <Route path="/my-used-checklists" element={<MyUsedChecklists />} />
            <Route path="/favoris" element={<Favorites />} />
            <Route path="/checklist/:id" element={<ChecklistDetail />} />
            <Route path="/profile" element={<Profile />} />
    <Route path="/used-checklist/:id" element={<UsedChecklistDetail />} />
            {/* Moderator Routes */}
            <Route
              path="/public-checklists"
              element={<ModeratorPublicChecklists />}
            />
            <Route
              path="/pending-checklists"
              element={<ModeratorPendingChecklists />}
            />
            
            // At the bottom of your Routes (before the *) 
<Route path="/:shortCode" element={<ChecklistDetail />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;

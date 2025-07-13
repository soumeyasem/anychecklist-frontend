// AdminLayout.jsx
import { Outlet } from 'react-router-dom';
import Navbar from '../pages/navbar';
import Footer from '../pages/footer';
import AdminSidebar from '../components/AdminSidebar';

export default function AdminLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800">
      <Navbar />
      
      <div className="flex flex-1"> {/* Add relative here */}
        <div className="sticky top-0 h-[calc(100vh-80px)] z-40"> {/* Wrapper div for sidebar */}
          <AdminSidebar />
        </div>
        <div className="flex-1 overflow-auto max-h-[87vh]">
          <main className="p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
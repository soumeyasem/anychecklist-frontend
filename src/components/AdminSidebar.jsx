import { Link, useLocation } from 'react-router-dom';
import { BarChart2, Users, Tag, Flag, ChevronRight } from 'lucide-react';

export default function AdminSidebar() {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname.startsWith(path) 
      ? 'bg-purple-50 text-purple-600 font-medium border-l-4 border-purple-600' 
      : 'text-gray-600 hover:bg-purple-50 hover:text-purple-500';
  };

  return (
    <div className="w-64 bg-white h-full sticky top-0 border-r border-gray-200 flex flex-col">
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        <Link
          to="/admin/stats"
          className={`flex items-center justify-between p-3 rounded-lg transition-all ${isActive('/admin/stats')}`}
        >
          <div className="flex items-center space-x-3">
            <BarChart2 size={18} className="flex-shrink-0" />
            <span>Statistics</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </Link>

        <Link
          to="/admin/users"
          className={`flex items-center justify-between p-3 rounded-lg transition-all ${isActive('/admin/users')}`}
        >
          <div className="flex items-center space-x-3">
            <Users size={18} className="flex-shrink-0" />
            <span>User Management</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </Link>

        <Link
          to="/admin/category-management"
          className={`flex items-center justify-between p-3 rounded-lg transition-all ${isActive('/admin/category-management')}`}
        >
          <div className="flex items-center space-x-3">
            <Tag size={18} className="flex-shrink-0" />
            <span>Categories</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </Link>

        <Link
          to="/admin/reported-checklists"
          className={`flex items-center justify-between p-3 rounded-lg transition-all ${isActive('/admin/reported-checklists')}`}
        >
          <div className="flex items-center space-x-3">
            <Flag size={18} className="flex-shrink-0" />
            <span>Reported Checklists</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </Link>
      </nav>
    </div>
  );
}
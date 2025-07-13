import { useState, useEffect } from "react";
import {
  TrendingUp,
  Users,
  CheckSquare,
  Clock,
  BarChart2,
  PieChart,
  Activity,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function AdminStatistics() {
  const { isAuthenticated, isAdmin, token } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalChecklists: 0,
    completedChecklists: 0,
    completionPercentage: 0,
    userGrowthLastMonth: 0,
    userGrowthPerMonth: [],
    checklistCategories: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAdmin()) {
      window.location.href = "/";
      return;
    }
    fetchStatistics();
  }, [isAuthenticated, isAdmin]);

  const fetchStatistics = async () => {
    setLoading(true);
    setError(null);

    try {
      const api = axios.create({
        baseURL: "http://127.0.0.1:8000/api/v1",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const [
        userStats,
        checklistStats,
        userGrowthLastMonth,
        userGrowthPerMonth,
        categoryPercentages,
        completionStats,
      ] = await Promise.all([
        api.get("/statistics/users"),
        api.get("/statistics/checklists"),
        api.get("/statistics/users/last-month"),
        api.get("/statistics/users/monthly"),
        api.get("/statistics/checklists/categories"),
        api.get("/statistics/checklists/completion"),
      ]);

      const transformedGrowth = userGrowthPerMonth.data
        .map((item) => {
          const monthParts = item.month.split("-");
          return {
            month: monthParts.length > 1 ? monthParts[1] : item.month,
            users: item.count || 0, 
            fullDate: item.month,
          };
        })
        .sort((a, b) => new Date(a.fullDate) - new Date(b.fullDate));
      setStats({
        totalUsers: userStats.data.total_users,
        activeUsers: userStats.data.active_users,
        totalChecklists: checklistStats.data.total_checklists,
        completedChecklists: checklistStats.data.completed_checklists,
        completionPercentage: completionStats.data.completion_percentage,
        userGrowthLastMonth: userGrowthLastMonth.data.new_users_last_month,
        userGrowthPerMonth: transformedGrowth,
        checklistCategories: categoryPercentages.data,
      });
    } catch (err) {
      console.error("Fetch error:", err);
      setError(
        err.response?.status === 401 || err.response?.status === 403
          ? "Unauthorized access. Please login as admin."
          : "Failed to load statistics. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon, title, value, subtext }) => (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
          {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
        </div>
        <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
          {icon}
        </div>
      </div>
    </div>
  );

  const CategoryDistribution = ({ categories }) => {
    return (
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center">
            <PieChart size={20} className="mr-2 text-purple-600" />
            Checklist Categories
          </h3>
        </div>
        <div className="space-y-3">
          {categories.map((cat) => (
            <div key={cat.label} className="flex items-center">
              <div className="text-sm font-medium text-gray-600 w-32 truncate">
                {cat.label}
              </div>
              <div className="flex-1 mx-2">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-purple-400 to-purple-600 h-2 rounded-full"
                    style={{ width: `${cat.percentage}%` }}
                  />
                </div>
              </div>
              <div className="text-sm font-medium text-gray-700 w-12 text-right">
                {cat.percentage}%
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // User Growth Chart (fixed version from your page)
// User Growth Chart (fixed bar heights)
const UserGrowthChart = ({ growth }) => {
  const maxUsers = Math.max(...growth.map(g => g.users));
  
  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <BarChart2 size={20} className="mr-2 text-gray-600" /> 
        User Growth
      </h3>
      <div className="flex items-end h-44 gap-2">
        {growth.map((point, index) => {
          const heightPercentage = (point.users / maxUsers) * 100;
          return (
            <div 
              key={index} 
              className="flex-1 bg-purple-300 hover:bg-purple-400 transition-all rounded-t-sm"
              style={{ height: `${heightPercentage}%` }}
              title={`${point.month}: ${point.users} users`}
            >
              {/* Optional: Show value on hover or always */}
              <div className="text-xs text-center text-white font-medium pt-1 opacity-0 hover:opacity-100 transition-opacity">
                {point.users}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-2">
        {growth.map(point => <span key={point.month}>{point.month}</span>)}
      </div>
    </div>
  );
};
  if (!isAuthenticated || !isAdmin()) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-md max-w-md w-full text-center">
          <div className="bg-red-100 text-red-700 p-4 rounded-lg">
            You must be logged in as an admin to access this page.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
          <p className="mt-4 text-gray-600">Loading statistics...</p>
        </div>
      ) : error ? (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg text-center">
          {error}
        </div>
      ) : (
        <>
          {/* Key Statistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={<Users size={20} />}
              title="Total Users"
              value={stats.totalUsers}
              subtext={`${stats.activeUsers} active`}
            />
            <StatCard
              icon={<CheckSquare size={20} />}
              title="Total Checklists"
              value={stats.totalChecklists}
              subtext={`${stats.completedChecklists} completed`}
            />
            <StatCard
              icon={<Activity size={20} />}
              title="Completion Rate"
              value={`${stats.completionPercentage}%`}
            />
            <StatCard
              icon={<Clock size={20} />}
              title="New Users"
              value={stats.userGrowthLastMonth}
              subtext="Last 30 days"
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <UserGrowthChart growth={stats.userGrowthPerMonth} />
            <CategoryDistribution categories={stats.checklistCategories} />
          </div>

          {/* Additional Stats Section */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold mb-4">Detailed Statistics</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-2">
                  User Activity
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Active users:</span>
                    <span className="font-medium">{stats.activeUsers}</span>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-2">
                  Checklist Stats
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Avg per user:</span>
                    <span className="font-medium">
                      {stats.totalUsers > 0
                        ? (stats.totalChecklists / stats.totalUsers).toFixed(1)
                        : 0}
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-2">Growth</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Last 30 days:</span>
                    <span className="font-medium">
                      +{stats.userGrowthLastMonth}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      <div className="flex items-center justify-between">
        <button
          onClick={fetchStatistics}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>
    </div>
  );
}

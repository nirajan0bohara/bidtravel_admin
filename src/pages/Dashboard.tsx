import React, { useState, useEffect } from "react";
import { Card, CardBody, CardHeader } from "../components/UI/Card";
import {
  Users,
  Briefcase,
  CreditCard,
  BarChart3,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import { User } from "../types/user";

interface Agency {
  id: number;
  name: string;
  email: string;
  location: string;
  role: string;
  status: string;
}


const Dashboard: React.FC = () => {
  const { getAuthHeaders } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [usersRes, agenciesRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_BACKEND_URL}/users`, {
            method: "GET",
            headers: getAuthHeaders(),
          }),
          fetch("http://localhost:8080/api/users?userType=agency", {
            method: "GET",
            headers: getAuthHeaders(),
          }),
        ]);

        if (!usersRes.ok || !agenciesRes.ok) {
          throw new Error("Failed to fetch dashboard data");
        }

        const usersData = await usersRes.json();
        const agenciesData = await agenciesRes.json();

        if (usersData.success) setUsers(usersData.users);
        if (agenciesData.success) setAgencies(agenciesData.users);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [getAuthHeaders]);

  const totalAgencies = agencies.length;
  const pendingAgencies = agencies.filter((agency) => agency.status === "pending");
  const approvedAgencies = agencies.filter((agency) => agency.status === "approved");
  const rejectedAgencies = agencies.filter((agency) => agency.status === "rejected");

  const stats = [
    {
      title: "Total Users",
      value: users.length.toString(),
      change: "+5.2%",
      isPositive: true,
      icon: <Users size={24} className="text-blue-600" />,
      color: "from-blue-500 to-blue-600",
    },
    {
      title: "Travel Agencies",
      value: totalAgencies.toString(),
      change: "+12.4%",
      isPositive: true,
      icon: <Briefcase size={24} className="text-purple-600" />,
      color: "from-purple-500 to-purple-600",
    },
    {
      title: "Active Requests",
      value: "342", 
      change: "-2.3%",
      isPositive: false,
      icon: <BarChart3 size={24} className="text-amber-600" />,
      color: "from-amber-500 to-amber-600",
    },
    {
      title: "Credits Allocated",
      value: "15K", 
      change: "+7.6%",
      isPositive: true,
      icon: <CreditCard size={24} className="text-emerald-600" />,
      color: "from-emerald-500 to-emerald-600",
    },
  ];

  const activityData = [
    { date: "2025-01-01", requests: 65 },
    { date: "2025-01-02", requests: 78 },
    { date: "2025-01-03", requests: 85 },
    { date: "2025-01-04", requests: 91 },
    { date: "2025-01-05", requests: 72 },
    { date: "2025-01-06", requests: 89 },
    { date: "2025-01-07", requests: 95 },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Error
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <div>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Last updated:{" "}
          </span>
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {new Date().toLocaleString()}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="overflow-hidden">
            <div className="relative">
              <div className="px-6 py-5">
                <div className="flex items-center">
                  <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-700">
                    {stat.icon}
                  </div>
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                      {stat.title}
                    </p>
                    <div className="flex items-baseline">
                      <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {stat.value}
                      </p>
                      <p
                        className={`ml-2 flex items-center text-sm font-semibold ${
                          stat.isPositive
                            ? "text-green-600 dark:text-green-500"
                            : "text-red-600 dark:text-red-500"
                        }`}>
                        {stat.change}
                        {stat.isPositive ? (
                          <TrendingUp className="ml-1 h-4 w-4" />
                        ) : (
                          <TrendingDown className="ml-1 h-4 w-4" />
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div
                className={`absolute bottom-0 w-full h-1 bg-gradient-to-r ${stat.color}`}></div>
            </div>
          </Card>
        ))}
      </div>

      {/* Pending Agencies and Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Agencies */}
        <Card>
          <CardHeader className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Pending Agencies
            </h2>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
              {pendingAgencies.length} Pending
            </span>
          </CardHeader>
          <CardBody className="p-0">
            {pendingAgencies.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">
                  No pending agencies
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Agency
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {pendingAgencies.map((agency) => (
                      <tr key={agency.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                              {agency.name.charAt(0)}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900 dark:text-white">
                                {agency.name}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                {agency.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {agency.location}
                        </td>
                        <td className="px-6 py-4 text-right text-sm font-medium">
                          <Link
                            to={`/agencies/${agency.id}`}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300">
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Chart */}
        <Card>
          <CardHeader className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Travel Request Activity
            </h2>
            <select className="text-sm border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </CardHeader>
          <CardBody>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activityData}>
                  <defs>
                    <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) =>
                      new Date(date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    }
                    stroke="#9CA3AF"
                  />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFF",
                      border: "1px solid #E5E7EB",
                      borderRadius: "0.375rem",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="requests"
                    stroke="#3B82F6"
                    fillOpacity={1}
                    fill="url(#colorRequests)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Status Summary */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Agency Status Summary
          </h2>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {approvedAgencies.length}
              </div>
              <div className="text-sm text-green-600 dark:text-green-400">
                Approved
              </div>
            </div>
            <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                {pendingAgencies.length}
              </div>
              <div className="text-sm text-yellow-600 dark:text-yellow-400">
                Pending
              </div>
            </div>
            <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                {rejectedAgencies.length}
              </div>
              <div className="text-sm text-red-600 dark:text-red-400">
                Rejected
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default Dashboard;

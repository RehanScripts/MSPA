import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, FileText, DollarSign, Users, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Failed to logout');
    }
  };

  const stats = [
    {
      icon: <FileText className="w-8 h-8" />,
      title: "Total Invoices",
      value: "0",
      color: "bg-blue-500"
    },
    {
      icon: <DollarSign className="w-8 h-8" />,
      title: "Total Revenue",
      value: "$0",
      color: "bg-green-500"
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Clients",
      value: "0",
      color: "bg-purple-500"
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "Growth",
      value: "0%",
      color: "bg-orange-500"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navbar */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <FileText className="w-6 h-6 text-primary-600" />
              <span className="text-xl font-bold">Invoice Generator</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">
                {user?.email}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-2">Welcome back!</h1>
          <p className="text-gray-600 mb-8">Here's what's happening with your invoices today.</p>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card card-hover"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                  </div>
                  <div className={`${stat.color} text-white p-3 rounded-lg`}>
                    {stat.icon}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button 
                onClick={() => navigate('/create-invoice')}
                className="btn-primary text-left p-6 flex flex-col items-start hover:scale-105 transition-transform"
              >
                <FileText className="w-8 h-8 mb-2" />
                <span className="font-semibold">Create Invoice</span>
                <span className="text-sm opacity-90 mt-1">Generate a new invoice</span>
              </button>
              <button 
                onClick={() => navigate('/clients')}
                className="btn-secondary text-left p-6 flex flex-col items-start hover:scale-105 transition-transform"
              >
                <Users className="w-8 h-8 mb-2" />
                <span className="font-semibold">Manage Clients</span>
                <span className="text-sm opacity-90 mt-1">View and edit clients</span>
              </button>
              <button 
                onClick={() => navigate('/reports')}
                className="btn-secondary text-left p-6 flex flex-col items-start hover:scale-105 transition-transform"
              >
                <TrendingUp className="w-8 h-8 mb-2" />
                <span className="font-semibold">View Reports</span>
                <span className="text-sm opacity-90 mt-1">Analyze your data</span>
              </button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card mt-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Recent Invoices</h2>
              <button
                onClick={() => navigate('/invoices')}
                className="text-primary-600 hover:text-primary-700 font-semibold flex items-center space-x-2"
              >
                <span>View All</span>
                <FileText className="w-4 h-4" />
              </button>
            </div>
            <div className="text-center py-12 text-gray-500">
              <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No invoices yet</p>
              <p className="text-sm mt-2">Create your first invoice to get started</p>
              <button
                onClick={() => navigate('/invoices')}
                className="btn-primary mt-4 inline-flex items-center space-x-2"
              >
                <FileText className="w-5 h-5" />
                <span>View Invoice History</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  TrendingUp, DollarSign, FileText, Users, Calendar,
  ArrowUp, ArrowDown, Download, Filter
} from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { db } from '../config/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Reports = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30'); // days
  const [analytics, setAnalytics] = useState({
    totalRevenue: 0,
    totalInvoices: 0,
    totalClients: 0,
    avgInvoiceValue: 0,
    revenueGrowth: 0,
    invoiceGrowth: 0,
    monthlyData: [],
    statusData: [],
    topClients: []
  });

  useEffect(() => {
    fetchAnalytics();
  }, [user, timeRange]);

  const fetchAnalytics = async () => {
    try {
      // Fetch invoices
      const invoicesQuery = query(
        collection(db, 'invoices'),
        where('userId', '==', user.uid)
      );
      const invoicesSnapshot = await getDocs(invoicesQuery);
      const invoices = invoicesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Fetch clients
      const clientsQuery = query(
        collection(db, 'clients'),
        where('userId', '==', user.uid)
      );
      const clientsSnapshot = await getDocs(clientsQuery);
      const clients = clientsSnapshot.docs.length;

      // Calculate analytics
      const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.totals?.total || 0), 0);
      const totalInvoices = invoices.length;
      const avgInvoiceValue = totalInvoices > 0 ? totalRevenue / totalInvoices : 0;

      // Monthly data for charts
      const monthlyData = calculateMonthlyData(invoices);
      
      // Status distribution
      const statusData = calculateStatusData(invoices);

      // Top clients
      const topClients = calculateTopClients(invoices);

      // Growth calculations (mock for now - would need historical data)
      const revenueGrowth = 12.5;
      const invoiceGrowth = 8.3;

      setAnalytics({
        totalRevenue,
        totalInvoices,
        totalClients: clients,
        avgInvoiceValue,
        revenueGrowth,
        invoiceGrowth,
        monthlyData,
        statusData,
        topClients
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const calculateMonthlyData = (invoices) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    const data = [];

    for (let i = 5; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12;
      const monthInvoices = invoices.filter(inv => {
        if (!inv.createdAt) return false;
        const invDate = inv.createdAt.toDate ? inv.createdAt.toDate() : new Date(inv.createdAt);
        return invDate.getMonth() === monthIndex;
      });

      data.push({
        month: months[monthIndex],
        revenue: monthInvoices.reduce((sum, inv) => sum + (inv.totals?.total || 0), 0),
        invoices: monthInvoices.length
      });
    }

    return data;
  };

  const calculateStatusData = (invoices) => {
    const statuses = {
      draft: 0,
      sent: 0,
      paid: 0,
      overdue: 0
    };

    invoices.forEach(inv => {
      const status = inv.status || 'draft';
      statuses[status] = (statuses[status] || 0) + 1;
    });

    return [
      { name: 'Draft', value: statuses.draft, color: '#6b7280' },
      { name: 'Sent', value: statuses.sent, color: '#3b82f6' },
      { name: 'Paid', value: statuses.paid, color: '#10b981' },
      { name: 'Overdue', value: statuses.overdue, color: '#ef4444' }
    ].filter(item => item.value > 0);
  };

  const calculateTopClients = (invoices) => {
    const clientTotals = {};
    
    invoices.forEach(inv => {
      const clientName = inv.clientName || 'Unknown';
      if (!clientTotals[clientName]) {
        clientTotals[clientName] = { name: clientName, total: 0, count: 0 };
      }
      clientTotals[clientName].total += inv.totals?.total || 0;
      clientTotals[clientName].count += 1;
    });

    return Object.values(clientTotals)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  };

  const StatCard = ({ icon: Icon, title, value, change, prefix = '', suffix = '' }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card card-hover"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">
            {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
          </p>
          {change !== undefined && (
            <div className={`flex items-center mt-2 text-sm ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? <ArrowUp className="w-4 h-4 mr-1" /> : <ArrowDown className="w-4 h-4 mr-1" />}
              <span className="font-semibold">{Math.abs(change)}%</span>
              <span className="text-gray-600 ml-1">vs last period</span>
            </div>
          )}
        </div>
        <div className="p-3 bg-primary-100 rounded-lg">
          <Icon className="w-6 h-6 text-primary-600" />
        </div>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-8 h-8 text-primary-600" />
              <div>
                <h1 className="text-2xl font-bold">Reports & Analytics</h1>
                <p className="text-sm text-gray-600">Business insights and performance metrics</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="input-field"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="365">Last year</option>
              </select>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-600 hover:text-gray-900"
              >
                ← Back
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={DollarSign}
            title="Total Revenue"
            value={analytics.totalRevenue.toFixed(2)}
            prefix="$"
            change={analytics.revenueGrowth}
          />
          <StatCard
            icon={FileText}
            title="Total Invoices"
            value={analytics.totalInvoices}
            change={analytics.invoiceGrowth}
          />
          <StatCard
            icon={Users}
            title="Total Clients"
            value={analytics.totalClients}
          />
          <StatCard
            icon={TrendingUp}
            title="Avg Invoice Value"
            value={analytics.avgInvoiceValue.toFixed(2)}
            prefix="$"
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Revenue Trend */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card"
          >
            <h2 className="text-xl font-bold mb-4">Revenue Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#1a56db" 
                  strokeWidth={3}
                  dot={{ fill: '#1a56db', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Invoice Status Distribution */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card"
          >
            <h2 className="text-xl font-bold mb-4">Invoice Status</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Monthly Invoices */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card"
          >
            <h2 className="text-xl font-bold mb-4">Monthly Invoices</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Legend />
                <Bar dataKey="invoices" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Top Clients */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <h2 className="text-xl font-bold mb-4">Top Clients</h2>
            <div className="space-y-4">
              {analytics.topClients.length > 0 ? (
                analytics.topClients.map((client, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                        <span className="text-primary-600 font-bold">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-semibold">{client.name}</p>
                        <p className="text-sm text-gray-600">{client.count} invoices</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary-600">${client.total.toFixed(2)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-8">No client data available</p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Export Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold mb-2">Export Reports</h2>
              <p className="text-gray-600">Download your analytics data in various formats</p>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={() => toast.info('PDF export coming soon!')}
                className="btn-secondary flex items-center space-x-2"
              >
                <Download className="w-5 h-5" />
                <span>Export PDF</span>
              </button>
              <button 
                onClick={() => toast.info('CSV export coming soon!')}
                className="btn-secondary flex items-center space-x-2"
              >
                <Download className="w-5 h-5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Reports;

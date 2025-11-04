import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Plus, Trash2, Save, Eye } from 'lucide-react';
import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { generateInvoicePDF } from '../utils/pdfGenerator';

const CreateInvoice = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [invoiceData, setInvoiceData] = useState({
    invoiceNumber: `INV-${Date.now()}`,
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    companyName: '',
    companyEmail: '',
    companyAddress: '',
    clientName: '',
    clientEmail: '',
    clientAddress: '',
    notes: '',
  });

  const [lineItems, setLineItems] = useState([
    { description: '', quantity: 1, rate: 0, tax: 0 }
  ]);

  const addLineItem = () => {
    setLineItems([...lineItems, { description: '', quantity: 1, rate: 0, tax: 0 }]);
  };

  const removeLineItem = (index) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((_, i) => i !== index));
    }
  };

  const updateLineItem = (index, field, value) => {
    const updated = [...lineItems];
    updated[index][field] = value;
    setLineItems(updated);
  };

  const calculateLineTotal = (item) => {
    const subtotal = item.quantity * item.rate;
    const taxAmount = subtotal * (item.tax / 100);
    return subtotal + taxAmount;
  };

  const calculateTotals = () => {
    const subtotal = lineItems.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    const tax = lineItems.reduce((sum, item) => sum + (item.quantity * item.rate * item.tax / 100), 0);
    const total = subtotal + tax;
    return { subtotal, tax, total };
  };

  const handleSave = async (downloadPDF = false) => {
    // Validation
    if (!invoiceData.companyName || !invoiceData.clientName) {
      toast.error('Please fill in company and client names');
      return;
    }

    if (lineItems.some(item => !item.description || item.quantity <= 0 || item.rate <= 0)) {
      toast.error('Please fill in all line items correctly');
      return;
    }

    try {
      const totals = calculateTotals();
      
      const invoice = {
        ...invoiceData,
        lineItems,
        totals,
        userId: user.uid,
        userEmail: user.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: 'draft'
      };

      await addDoc(collection(db, 'invoices'), invoice);
      
      toast.success('Invoice saved successfully!');
      
      // Download PDF if requested
      if (downloadPDF) {
        const invoiceForPDF = {
          ...invoiceData,
          lineItems,
          totals
        };
        await generateInvoicePDF(invoiceForPDF);
        toast.success('PDF downloaded!');
      }
      
      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving invoice:', error);
      toast.error('Failed to save invoice: ' + error.message);
    }
  };

  const handleDownloadPDF = async () => {
    const totals = calculateTotals();
    const invoiceForPDF = {
      ...invoiceData,
      lineItems,
      totals
    };
    try {
      await generateInvoicePDF(invoiceForPDF);
      toast.success('PDF downloaded successfully!');
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF');
    }
  };

  const totals = calculateTotals();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <FileText className="w-8 h-8 text-primary-600" />
              <h1 className="text-2xl font-bold">Create Invoice</h1>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-gray-600 hover:text-gray-900"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Invoice Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card"
            >
              <h2 className="text-xl font-bold mb-4">Invoice Details</h2>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Invoice Number</label>
                  <input
                    type="text"
                    value={invoiceData.invoiceNumber}
                    onChange={(e) => setInvoiceData({ ...invoiceData, invoiceNumber: e.target.value })}
                    className="input-field"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Invoice Date</label>
                  <input
                    type="date"
                    value={invoiceData.invoiceDate}
                    onChange={(e) => setInvoiceData({ ...invoiceData, invoiceDate: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Due Date</label>
                  <input
                    type="date"
                    value={invoiceData.dueDate}
                    onChange={(e) => setInvoiceData({ ...invoiceData, dueDate: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
            </motion.div>

            {/* Company Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card"
            >
              <h2 className="text-xl font-bold mb-4">Your Company Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Company Name *</label>
                  <input
                    type="text"
                    value={invoiceData.companyName}
                    onChange={(e) => setInvoiceData({ ...invoiceData, companyName: e.target.value })}
                    className="input-field"
                    placeholder="Your Company Name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Email</label>
                  <input
                    type="email"
                    value={invoiceData.companyEmail}
                    onChange={(e) => setInvoiceData({ ...invoiceData, companyEmail: e.target.value })}
                    className="input-field"
                    placeholder="company@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Address</label>
                  <textarea
                    value={invoiceData.companyAddress}
                    onChange={(e) => setInvoiceData({ ...invoiceData, companyAddress: e.target.value })}
                    className="input-field"
                    rows="2"
                    placeholder="Company Address"
                  />
                </div>
              </div>
            </motion.div>

            {/* Client Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card"
            >
              <h2 className="text-xl font-bold mb-4">Client Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Client Name *</label>
                  <input
                    type="text"
                    value={invoiceData.clientName}
                    onChange={(e) => setInvoiceData({ ...invoiceData, clientName: e.target.value })}
                    className="input-field"
                    placeholder="Client Name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Email</label>
                  <input
                    type="email"
                    value={invoiceData.clientEmail}
                    onChange={(e) => setInvoiceData({ ...invoiceData, clientEmail: e.target.value })}
                    className="input-field"
                    placeholder="client@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Address</label>
                  <textarea
                    value={invoiceData.clientAddress}
                    onChange={(e) => setInvoiceData({ ...invoiceData, clientAddress: e.target.value })}
                    className="input-field"
                    rows="2"
                    placeholder="Client Address"
                  />
                </div>
              </div>
            </motion.div>

            {/* Line Items */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Line Items</h2>
                <button onClick={addLineItem} className="btn-primary flex items-center space-x-2">
                  <Plus className="w-4 h-4" />
                  <span>Add Item</span>
                </button>
              </div>

              <div className="space-y-4">
                {lineItems.map((item, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-12 gap-3">
                      <div className="col-span-5">
                        <label className="block text-xs font-semibold mb-1">Description</label>
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => updateLineItem(index, 'description', e.target.value)}
                          className="input-field"
                          placeholder="Item description"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold mb-1">Quantity</label>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateLineItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                          className="input-field"
                          min="0"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold mb-1">Rate ($)</label>
                        <input
                          type="number"
                          value={item.rate}
                          onChange={(e) => updateLineItem(index, 'rate', parseFloat(e.target.value) || 0)}
                          className="input-field"
                          min="0"
                          step="0.01"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold mb-1">Tax (%)</label>
                        <input
                          type="number"
                          value={item.tax}
                          onChange={(e) => updateLineItem(index, 'tax', parseFloat(e.target.value) || 0)}
                          className="input-field"
                          min="0"
                          max="100"
                        />
                      </div>
                      <div className="col-span-1 flex items-end">
                        <button
                          onClick={() => removeLineItem(index)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                          disabled={lineItems.length === 1}
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 text-right text-sm font-semibold">
                      Total: ${calculateLineTotal(item).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Notes */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="card"
            >
              <h2 className="text-xl font-bold mb-4">Notes</h2>
              <textarea
                value={invoiceData.notes}
                onChange={(e) => setInvoiceData({ ...invoiceData, notes: e.target.value })}
                className="input-field"
                rows="4"
                placeholder="Additional notes or payment terms..."
              />
            </motion.div>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card sticky top-4"
            >
              <h2 className="text-xl font-bold mb-4">Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal:</span>
                  <span>${totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax:</span>
                  <span>${totals.tax.toFixed(2)}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-primary-600">${totals.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <button onClick={() => handleSave(false)} className="btn-primary w-full flex items-center justify-center space-x-2">
                  <Save className="w-5 h-5" />
                  <span>Save Invoice</span>
                </button>
                <button onClick={() => handleSave(true)} className="btn-primary w-full flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700">
                  <Save className="w-5 h-5" />
                  <span>Save & Download PDF</span>
                </button>
                <button onClick={handleDownloadPDF} className="btn-secondary w-full flex items-center justify-center space-x-2">
                  <Eye className="w-5 h-5" />
                  <span>Download PDF</span>
                </button>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Invoice #{invoiceData.invoiceNumber}</strong>
                  <br />
                  Due: {invoiceData.dueDate}
                  <br />
                  Items: {lineItems.length}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateInvoice;

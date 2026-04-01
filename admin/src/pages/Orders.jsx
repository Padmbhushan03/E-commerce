// eslint-disable-next-line no-unused-vars
import React from "react";
import axios from "axios";
import { backEndURL, currency } from "../App";
import { useState } from "react";
import { useEffect } from "react";
import { toast } from "react-toastify";
import { assets } from "../assets/assets";

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [note, setNote] = useState("");
  const [downloadingReport, setDownloadingReport] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState(null); // 'weekly' or 'monthly'
  const [reportData, setReportData] = useState(null);

  const fetchAllOrders = async () => {
    if (!token) {
      return null;
    }
    try {
      const response = await axios.post(
        backEndURL + "/api/order/list",
        {},
        { headers: { token } }
      );
      if (response.data.success) {
        setOrders(response.data.orders);
      } else {
        console.eroor(response.data.message);
        toast.error(response.data.message);
      }
    } catch (error) {
      console.eroor(error);
      toast.error(error.message);
    }
  };

  const handleReportButtonClick = (reportType) => {
    setSelectedReportType(reportType);
    
    // Calculate date range
    const now = Date.now();
    const daysAgo = reportType === 'weekly' ? 7 : 30;
    const startDate = now - (daysAgo * 24 * 60 * 60 * 1000);
    
    // Filter orders for the period
    const filteredOrders = orders.filter(order => 
      order.date >= startDate && order.date <= now
    );
    
    // Calculate statistics
    const totalOrders = filteredOrders.length;
    const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.amount, 0);
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const paidOrders = filteredOrders.filter(o => o.payment).length;
    const pendingPayments = filteredOrders.filter(o => !o.payment).length;
    const deliveredOrders = filteredOrders.filter(o => o.status === "Delivered").length;
    
    // Set report data
    setReportData({
      reportType: reportType === 'weekly' ? 'WEEKLY' : 'MONTHLY',
      startDate: new Date(startDate),
      endDate: new Date(now),
      totalOrders,
      totalRevenue,
      averageOrderValue,
      paidOrders,
      pendingPayments,
      deliveredOrders,
      orders: filteredOrders
    });
    
    setShowDownloadModal(true);
  };

  const handleConfirmDownload = async () => {
    if (!selectedReportType) return;
    
    try {
      setDownloadingReport(true);
      
      const endpoint = selectedReportType === 'weekly' 
        ? '/api/order/report/weekly' 
        : '/api/order/report/monthly';
      
      const filename = selectedReportType === 'weekly'
        ? `weekly-report-${new Date().toISOString().split('T')[0]}.pdf`
        : `monthly-report-${new Date().toISOString().split('T')[0]}.pdf`;
      
      const response = await axios.get(
        backEndURL + endpoint,
        {
          headers: { token },
          responseType: 'blob'
        }
      );
      
      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success(`${selectedReportType === 'weekly' ? 'Weekly' : 'Monthly'} report downloaded successfully!`);
      
      // Close modal
      handleCancelDownload();
    } catch (error) {
      console.log(error);
      toast.error(`Failed to download ${selectedReportType === 'weekly' ? 'weekly' : 'monthly'} report`);
    } finally {
      setDownloadingReport(false);
    }
  };

  const handleCancelDownload = () => {
    setShowDownloadModal(false);
    setSelectedReportType(null);
    setReportData(null);
  };

  const statusHandler = (e, orderId) => {
    const status = e.target.value;
    setSelectedOrderId(orderId);
    setSelectedStatus(status);
    setNote("");
    setShowNoteModal(true);
  };

  const handleStatusUpdate = async () => {
    try {
      const response = await axios.post(
        backEndURL + "/api/order/status",
        { orderId: selectedOrderId, status: selectedStatus, note },
        { headers: { token } }
      );

      if (response.data.success) {
        await fetchAllOrders();
        toast.success(response.data.message);
        setShowNoteModal(false);
        setNote("");
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, [token]);

  const getStatusColor = (status) => {
    switch (status) {
      case "Order Placed":
        return "bg-blue-100 text-blue-800";
      case "Packing":
        return "bg-yellow-100 text-yellow-800";
      case "Order Shipped":
        return "bg-purple-100 text-purple-800";
      case "Out for Delivery":
        return "bg-orange-100 text-orange-800";
      case "Delivered":
        return "bg-green-100 text-green-800";
      case "Cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentStatusColor = (payment) => {
    return payment ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
  };

  return (
    <div className="space-y-6">
      {/* Status Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Add Status Note
                </h3>
                <button
                  onClick={() => setShowNoteModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  Changing status to: <span className="font-medium text-gray-900">{selectedStatus}</span>
                </p>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Add a note (optional)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Enter a note for this status change..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none resize-none"
                  rows={3}
                />
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowNoteModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStatusUpdate}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  Update Status
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Preview Modal */}
      {showDownloadModal && reportData && (
        <div className="fixed inset-0 bg-blue-50 bg-opacity-90 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full my-8">
            {/* Header */}
            <div className="relative p-6 border-b border-gray-200">
              <h1 className="text-2xl font-bold text-gray-900 text-center">
                {reportData.reportType} SALES REPORT
              </h1>
              <p className="text-sm text-gray-600 text-center mt-2">
                Report Period: {reportData.startDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric' })} - {reportData.endDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric' })}
              </p>
              <button
                onClick={handleCancelDownload}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Report Content */}
            <div className="p-6 space-y-6">
              {/* Summary Statistics */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Summary Statistics</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {/* Total Orders */}
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-600 mb-1">Total Orders</p>
                    <p className="text-2xl font-bold text-gray-900">{reportData.totalOrders}</p>
                  </div>
                  
                  {/* Total Revenue */}
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
                    <p className="text-2xl font-bold text-green-600">{currency}{reportData.totalRevenue.toFixed(2)}</p>
                  </div>
                  
                  {/* Average Order Value */}
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-600 mb-1">Average Order Value</p>
                    <p className="text-2xl font-bold text-blue-600">{currency}{reportData.averageOrderValue.toFixed(2)}</p>
                  </div>
                  
                  {/* Paid Orders */}
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-600 mb-1">Paid Orders</p>
                    <p className="text-2xl font-bold text-green-600">{reportData.paidOrders}</p>
                  </div>
                  
                  {/* Pending Payments */}
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-600 mb-1">Pending Payments</p>
                    <p className="text-2xl font-bold text-orange-600">{reportData.pendingPayments}</p>
                  </div>
                  
                  {/* Delivered Orders */}
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-sm text-gray-600 mb-1">Delivered Orders</p>
                    <p className="text-2xl font-bold text-blue-600">{reportData.deliveredOrders}</p>
                  </div>
                </div>
              </div>

              {/* Order Details */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Details</h2>
                {reportData.orders.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-gray-100 border-b border-gray-300">
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">ORDER ID</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">DATE</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">CUSTOMER</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">STATUS</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">PAYMENT</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">AMOUNT</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.orders.map((order, index) => (
                          <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                            <td className="py-3 px-4 text-sm text-gray-900 font-medium">
                              #{order._id.toString().slice(-8).toUpperCase()}
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-600">
                              {new Date(order.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric' })}
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-900">
                              {order.address.firstName} {order.address.lastName}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                order.status === "Order Placed" ? "bg-blue-100 text-blue-800" :
                                order.status === "Packing" ? "bg-yellow-100 text-yellow-800" :
                                order.status === "Order Shipped" ? "bg-purple-100 text-purple-800" :
                                order.status === "Out for Delivery" ? "bg-orange-100 text-orange-800" :
                                order.status === "Delivered" ? "bg-green-100 text-green-800" :
                                order.status === "Cancelled" ? "bg-red-100 text-red-800" :
                                "bg-gray-100 text-gray-800"
                              }`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                order.payment ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                              }`}>
                                {order.payment ? "Paid" : "Pending"}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-900 font-medium text-right">
                              {currency}{order.amount.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No orders found in this period.
                  </div>
                )}
              </div>
            </div>

            {/* Footer with Download and Cancel buttons */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={handleCancelDownload}
                disabled={downloadingReport}
                className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDownload}
                disabled={downloadingReport}
                className="px-6 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {downloadingReport ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Downloading...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download PDF
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Orders Management</h1>
          <p className="text-gray-600 mt-1">Track and manage customer orders ({orders.length} total)</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white rounded-lg px-4 py-2 border border-gray-200">
            <span className="text-sm text-gray-600">Total Orders:</span>
            <span className="ml-2 font-semibold text-gray-800">{orders.length}</span>
          </div>
        </div>
      </div>

      {/* Reports Download Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl shadow-sm border border-blue-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Sales Reports</h2>
              <p className="text-sm text-gray-600">Download comprehensive order reports</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => handleReportButtonClick('weekly')}
              disabled={downloadingReport}
              className="flex items-center gap-2 bg-white border-2 border-blue-600 text-blue-600 px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-600 hover:text-white transition-all duration-200 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>{downloadingReport ? 'Downloading...' : 'Weekly Report'}</span>
            </button>
            <button
              onClick={() => handleReportButtonClick('monthly')}
              disabled={downloadingReport}
              className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>{downloadingReport ? 'Downloading...' : 'Monthly Report'}</span>
            </button>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
          <p className="text-gray-500">Orders will appear here once customers start placing them.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Order #{order._id.slice(-8).toUpperCase()}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {new Date(order.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">
                      {currency}{order.amount}
                    </p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPaymentStatusColor(order.payment)}`}>
                      {order.payment ? "Paid" : "Pending"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Order Items */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Order Items</h4>
                    <div className="space-y-2">
                      {order.items.map((item, itemIndex) => (
                        <div key={itemIndex} className="flex items-center justify-between text-sm">
                          <div>
                            <p className="font-medium text-gray-900">{item.name}</p>
                            <p className="text-gray-500">Size: {item.size}</p>
                          </div>
                          <span className="text-gray-600">Qty: {item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Customer Information */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Customer Details</h4>
                    <div className="space-y-2 text-sm">
                      <p className="font-medium text-gray-900">
                        {order.address.firstName} {order.address.lastName}
                      </p>
                      <p className="text-gray-600">{order.address.phone}</p>
                      <div className="text-gray-600">
                        <p>{order.address.street}</p>
                        <p>
                          {order.address.city}, {order.address.state}
                        </p>
                        <p>
                          {order.address.country} {order.address.zipCode}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Order Status */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Order Status</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">
                          Current Status
                        </label>
                        <select
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none bg-white text-sm"
                          value={order.status}
                          onChange={(e) => statusHandler(e, order._id)}
                        >
                          <option value="Order Placed">Order Placed</option>
                          <option value="Packing">Packing</option>
                          <option value="Order Shipped">Order Shipped</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">Payment Method:</span>
                        <span className="text-sm font-medium text-gray-700">{order.paymentMethod}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">Items:</span>
                        <span className="text-sm font-medium text-gray-700">{order.items.length}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status Tracking Timeline */}
                {order.statusHistory && order.statusHistory.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <h4 className="text-sm font-semibold text-gray-700 mb-4">Status Tracking Timeline</h4>
                    <div className="space-y-3">
                      {order.statusHistory
                        .sort((a, b) => b.timestamp - a.timestamp)
                        .map((statusItem, index) => (
                          <div key={index} className="flex items-start gap-3">
                            <div className={`w-3 h-3 rounded-full mt-1.5 ${
                              statusItem.status === "Order Placed" ? "bg-blue-500" :
                              statusItem.status === "Packing" ? "bg-yellow-500" :
                              statusItem.status === "Order Shipped" ? "bg-purple-500" :
                              statusItem.status === "Out for Delivery" ? "bg-orange-500" :
                              statusItem.status === "Delivered" ? "bg-green-500" :
                              statusItem.status === "Cancelled" ? "bg-red-500" : "bg-gray-500"
                            }`}></div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-gray-900">{statusItem.status}</p>
                                <p className="text-xs text-gray-500">
                                  {new Date(statusItem.timestamp).toLocaleString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                              {statusItem.note && (
                                <p className="text-xs text-gray-600 mt-1">{statusItem.note}</p>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;

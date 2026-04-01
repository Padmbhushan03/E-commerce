import { useContext, useEffect, useState, useCallback } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import { toast } from "react-toastify";
import axios from "axios";

const Orders = () => {
  const { currency, backendUrl, token } = useContext(ShopContext);
  const [orderData, setOrderData] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showTracking, setShowTracking] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState(null);
  const [downloadingReceipt, setDownloadingReceipt] = useState(false);

  const loadOrderData = useCallback(async () => {
    try {
      if (!token) {
        return null;
      }
      const response = await axios.post(
        backendUrl + "/api/order/userorders",
        {},
        { headers: { token } }
      );
      if (response.data.success) {
        setOrderData(response.data.orders);
      } else {
        console.log(response.data.message);
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  }, [token, backendUrl]);

  const trackOrder = (order) => {
    setSelectedOrder(order);
    setShowTracking(true);
  };

  const showReceiptPreview = (order) => {
    setReceiptOrder(order);
    setShowReceiptModal(true);
  };

  const downloadReceipt = async (orderId) => {
    try {
      setDownloadingReceipt(true);
      const response = await axios.get(
        `${backendUrl}/api/order/receipt/${orderId}`,
        {
          headers: { token },
          responseType: 'blob'
        }
      );
      
      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `receipt-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('Receipt downloaded successfully!');
      setShowReceiptModal(false);
      setReceiptOrder(null);
    } catch (error) {
      console.log(error);
      toast.error('Failed to download receipt');
    } finally {
      setDownloadingReceipt(false);
    }
  };

  const handleCancelReceipt = () => {
    setShowReceiptModal(false);
    setReceiptOrder(null);
  };

  useEffect(() => {
    loadOrderData();
  }, [loadOrderData]);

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

  return (
    <div className="border-t pt-16">
      <div className="text-2xl mb-8">
        <Title text1={"MY"} text2={"ORDERS"} />
      </div>
      
      {orderData.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
          <p className="text-gray-500">You haven&apos;t placed any orders yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orderData.map((order, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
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
                <div className="text-right">
                  <p className="text-xl font-bold text-gray-900">
                    {currency}{order.amount}
                  </p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Order Items */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Order Items</h4>
                  <div className="space-y-3">
                    {order.items.map((item, itemIndex) => (
                      <div key={itemIndex} className="flex items-center gap-3">
                        <img src={item.image[0]} className="w-12 h-12 object-cover rounded-lg" alt={item.name} />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-500">Size: {item.size} | Qty: {item.quantity}</p>
                          <p className="text-sm font-medium text-gray-700">{currency}{item.price}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Details */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Order Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Payment Method:</span>
                      <span className="font-medium">{order.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Payment Status:</span>
                      <span className={`font-medium ${order.payment ? 'text-green-600' : 'text-red-600'}`}>
                        {order.payment ? 'Paid' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Total Items:</span>
                      <span className="font-medium">{order.items.length}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    order.status === "Order Placed" ? "bg-blue-500" :
                    order.status === "Packing" ? "bg-yellow-500" :
                    order.status === "Order Shipped" ? "bg-purple-500" :
                    order.status === "Out for Delivery" ? "bg-orange-500" :
                    order.status === "Delivered" ? "bg-green-500" :
                    order.status === "Cancelled" ? "bg-red-500" : "bg-gray-500"
                  }`}></div>
                  <span className="text-sm text-gray-600">Current Status: {order.status}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-all duration-200 flex items-center gap-2"
                    onClick={() => showReceiptPreview(order)}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    View Receipt
                  </button>
                  <button
                    className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-all duration-200"
                    onClick={() => trackOrder(order)}
                  >
                    Track Order
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Tracking Modal */}
      {showTracking && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  Order Tracking - #{selectedOrder._id.slice(-8).toUpperCase()}
                </h3>
                <button
                  onClick={() => setShowTracking(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Status Timeline */}
              <div className="space-y-4">
                <h4 className="text-lg font-medium text-gray-900">Status Timeline</h4>
                {selectedOrder.statusHistory && selectedOrder.statusHistory.length > 0 ? (
                  <div className="space-y-4">
                    {selectedOrder.statusHistory
                      .sort((a, b) => b.timestamp - a.timestamp)
                      .map((statusItem, index) => (
                        <div key={index} className="flex items-start gap-4">
                          <div className={`w-4 h-4 rounded-full mt-1 ${
                            statusItem.status === "Order Placed" ? "bg-blue-500" :
                            statusItem.status === "Packing" ? "bg-yellow-500" :
                            statusItem.status === "Order Shipped" ? "bg-purple-500" :
                            statusItem.status === "Out for Delivery" ? "bg-orange-500" :
                            statusItem.status === "Delivered" ? "bg-green-500" :
                            statusItem.status === "Cancelled" ? "bg-red-500" : "bg-gray-500"
                          }`}></div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <p className="font-medium text-gray-900">{statusItem.status}</p>
                              <p className="text-sm text-gray-500">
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
                              <p className="text-sm text-gray-600 mt-1">{statusItem.note}</p>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No tracking information available yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Preview Modal */}
      {showReceiptModal && receiptOrder && (
        <div className="fixed inset-0 bg-blue-50 bg-opacity-90 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full my-8">
            {/* Header */}
            <div className="relative p-6 border-b border-gray-200">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    PAYMENT RECEIPT
                  </h1>
                  <p className="text-sm text-gray-600 mt-1">
                    Order #{receiptOrder._id.toString().slice(-8).toUpperCase()} | {new Date(receiptOrder.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <button
                  onClick={handleCancelReceipt}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Receipt Content */}
            <div className="p-6 space-y-6">
              {/* Order Information */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Information</h2>
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <p className="text-xs text-gray-600 mb-1">Order ID</p>
                      <p className="text-sm font-bold text-blue-600">#{receiptOrder._id.toString().slice(-8).toUpperCase()}</p>
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <p className="text-xs text-gray-600 mb-1">Payment Method</p>
                      <p className="text-sm font-semibold text-gray-900">{receiptOrder.paymentMethod}</p>
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <p className="text-xs text-gray-600 mb-1">Payment Status</p>
                      <p className={`text-sm font-semibold ${receiptOrder.payment ? 'text-green-600' : 'text-orange-600'}`}>
                        {receiptOrder.payment ? 'Paid' : 'Pending'}
                      </p>
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <p className="text-xs text-gray-600 mb-1">Order Status</p>
                      <p className="text-sm font-semibold text-gray-900">{receiptOrder.status}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Customer Details */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Customer Details</h2>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Name</p>
                        <p className="text-sm font-medium text-gray-900">
                          {receiptOrder.address.firstName} {receiptOrder.address.lastName}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Phone</p>
                        <p className="text-sm font-medium text-gray-900">{receiptOrder.address.phone}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Email</p>
                        <p className="text-sm font-medium text-gray-900">{receiptOrder.address.email}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Address</p>
                        <p className="text-sm font-medium text-gray-900 whitespace-pre-line">
                          {receiptOrder.address.street}, {receiptOrder.address.city}{'\n'}
                          {receiptOrder.address.state}, {receiptOrder.address.zipCode}{'\n'}
                          {receiptOrder.address.country}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Items</h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-100 border-b border-gray-300">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">ITEM</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">SIZE</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">QUANTITY</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">PRICE</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">TOTAL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {receiptOrder.items.map((item, index) => {
                        const itemTotal = item.price * item.quantity;
                        return (
                          <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                            <td className="py-3 px-4 text-sm text-gray-900 font-medium">{item.name}</td>
                            <td className="py-3 px-4 text-sm text-gray-600">{item.size}</td>
                            <td className="py-3 px-4 text-sm text-gray-600">{item.quantity}</td>
                            <td className="py-3 px-4 text-sm text-gray-900 text-right">{currency}{item.price.toFixed(2)}</td>
                            <td className="py-3 px-4 text-sm text-gray-900 font-medium text-right">{currency}{itemTotal.toFixed(2)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Totals - Right Aligned */}
              <div className="flex justify-end">
                <div className="w-full md:w-80 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-medium text-gray-900">{currency}{(receiptOrder.amount - 40).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery Charge:</span>
                    <span className="font-medium text-gray-900">{currency}40.00</span>
                  </div>
                  <div className="border-t border-gray-300 pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="text-base font-semibold text-gray-900">Total:</span>
                      <span className="text-base font-bold text-green-600">{currency}{receiptOrder.amount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer with Download and Cancel buttons */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={handleCancelReceipt}
                disabled={downloadingReceipt}
                className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={() => downloadReceipt(receiptOrder._id)}
                disabled={downloadingReceipt}
                className="px-6 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {downloadingReceipt ? (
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
    </div>
  );
};

export default Orders;

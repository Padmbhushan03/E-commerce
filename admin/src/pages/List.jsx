import React, { useEffect, useState } from "react";
import axios from "axios";
import { backEndURL, currency } from "../App";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
const List = ({ token }) => {
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showProductReport, setShowProductReport] = useState(false);
  const [productReportData, setProductReportData] = useState(null);
  const [showCustomerReport, setShowCustomerReport] = useState(false);
  const [customerReportData, setCustomerReportData] = useState(null);
  const [loadingCustomers, setLoadingCustomers] = useState(false);

  const fetchList = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(backEndURL + "/api/product/list");
      if (response.data.success) {
        setList(response.data.products);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.message);
      console.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const removeProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        const response = await axios.post(
          backEndURL + "/api/product/remove",
          { id },
          { headers: { token } }
        );
        if (response.data.success) {
          toast.success(response.data.message);
          await fetchList();
        } else {
          toast.error(response.data.message);
        }
      } catch (error) {
        toast.error(error.message);
        console.error(error.message);
      }
    }
  };

  const generateProductReport = () => {
    // Group products by category for statistics
    const productsByCategory = {};
    list.forEach(product => {
      if (!productsByCategory[product.category]) {
        productsByCategory[product.category] = [];
      }
      productsByCategory[product.category].push(product);
    });

    // Calculate statistics
    const totalProducts = list.length;
    const totalCategories = Object.keys(productsByCategory).length;
    const totalValue = list.reduce((sum, product) => sum + (product.price * product.stock), 0);
    const totalStock = list.reduce((sum, product) => sum + product.stock, 0);
    const averagePrice = totalProducts > 0 ? list.reduce((sum, product) => sum + product.price, 0) / totalProducts : 0;
    const bestsellers = list.filter(p => p.bestseller).length;
    
    // Category breakdown for display
    const categoryBreakdown = Object.keys(productsByCategory).map(cat => ({
      name: cat,
      count: productsByCategory[cat].length
    })).sort((a, b) => a.name.localeCompare(b.name));

    setProductReportData({
      totalProducts,
      totalCategories,
      totalValue,
      totalStock,
      averagePrice,
      bestsellers,
      categoryBreakdown,
      products: list.sort((a, b) => {
        // Sort by category first, then by name
        if (a.category !== b.category) {
          return a.category.localeCompare(b.category);
        }
        return a.name.localeCompare(b.name);
      }),
      reportDate: new Date()
    });

    setShowProductReport(true);
  };

  const handleCancelProductReport = () => {
    setShowProductReport(false);
    setProductReportData(null);
  };

  const generateCustomerReport = async () => {
    try {
      setLoadingCustomers(true);
      console.log("Fetching customers from:", backEndURL + "/api/user/all");
      console.log("Token present:", !!token);
      const response = await axios.get(
        backEndURL + "/api/user/all",
        { headers: { token } }
      );
      
      if (response.data.success) {
        const users = response.data.users || [];
        
        // Calculate statistics
        const totalCustomers = users.length;
        const withPhone = users.filter(u => u.phone && u.phone.trim() !== "").length;
        const withoutPhone = totalCustomers - withPhone;
        const withoutAddress = users.filter(u => {
          const addr = u.address;
          return !addr || !addr.street || addr.street.trim() === "";
        }).length;

        setCustomerReportData({
          totalCustomers,
          withPhone,
          withoutPhone,
          withoutAddress,
          customers: users,
          reportDate: new Date()
        });

        setShowCustomerReport(true);
      } else {
        toast.error(response.data.message || "Failed to load customers");
      }
    } catch (error) {
      console.error("Customer report error:", error);
      const errorMessage = error.response?.data?.message || error.message || "Failed to load customer data";
      toast.error(errorMessage);
    } finally {
      setLoadingCustomers(false);
    }
  };

  const handleCancelCustomerReport = () => {
    setShowCustomerReport(false);
    setCustomerReportData(null);
  };

  useEffect(() => {
    fetchList();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Manage Products</h1>
            <p className="text-gray-600 mt-1">View and manage all your products</p>
          </div>
        </div>
        
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-lg p-6 border border-gray-200 animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/6"></div>
                </div>
                <div className="h-8 bg-gray-200 rounded w-20"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Manage Products</h1>
          <p className="text-gray-600 mt-1">View and manage all your products ({list.length} total)</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white rounded-lg px-4 py-2 border border-gray-200">
            <span className="text-sm text-gray-600">Total Products:</span>
            <span className="ml-2 font-semibold text-gray-800">{list.length}</span>
          </div>
          <button
            onClick={generateProductReport}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-200 shadow-md"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Product Report</span>
          </button>
          <button
            onClick={generateCustomerReport}
            disabled={loadingCustomers}
            className="flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-green-700 transition-all duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>{loadingCustomers ? 'Loading...' : 'Customer Report'}</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Desktop Table Header */}
        <div className="hidden lg:grid lg:grid-cols-12 bg-gray-50 border-b border-gray-200 px-6 py-4">
          <div className="col-span-2">
            <span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Image</span>
          </div>
          <div className="col-span-4">
            <span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Product Name</span>
          </div>
          <div className="col-span-2">
            <span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Category</span>
          </div>
          <div className="col-span-2">
            <span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Price</span>
          </div>
          <div className="col-span-2 text-center">
            <span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Actions</span>
          </div>
        </div>

        {/* Product List */}
        <div className="divide-y divide-gray-200">
          {list.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500">Get started by adding your first product.</p>
            </div>
          ) : (
            list.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-1 lg:grid-cols-12 items-center p-6 hover:bg-gray-50 transition-colors duration-200"
              >
                {/* Mobile Layout */}
                <div className="lg:hidden space-y-4">
                  <div className="flex items-start space-x-4">
                    <img 
                      src={item.image[0]} 
                      alt={item.name} 
                      className="w-16 h-16 object-cover rounded-lg border border-gray-200" 
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-medium text-gray-900 truncate">{item.name}</h3>
                      <p className="text-sm text-gray-500">{item.category}</p>
                      <p className="text-xs text-gray-400">
                        {item.subCategory}
                        {item.clothType && ` • ${item.clothType}`}
                        {item.style && ` • ${item.style}`}
                      </p>
                      <p className="text-lg font-semibold text-gray-900 mt-1">
                        {currency}{item.price}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/edit/${item._id}`)}
                        className="p-2 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => removeProduct(item._id)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Desktop Layout */}
                <div className="hidden lg:contents">
                  <div className="col-span-2">
                    <img 
                      src={item.image[0]} 
                      alt={item.name} 
                      className="w-16 h-16 object-cover rounded-lg border border-gray-200" 
                    />
                  </div>
                  <div className="col-span-4">
                    <h3 className="text-lg font-medium text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                  </div>
                  <div className="col-span-2">
                    <div className="space-y-1">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {item.category}
                      </span>
                      <div className="text-xs text-gray-500">
                        {item.subCategory}
                        {item.clothType && ` • ${item.clothType}`}
                        {item.style && ` • ${item.style}`}
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <span className="text-lg font-semibold text-gray-900">
                      {currency}{item.price}
                    </span>
                  </div>
                  <div className="col-span-2 text-center">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => navigate(`/edit/${item._id}`)}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </button>
                      <button
                        onClick={() => removeProduct(item._id)}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Product Report Modal */}
      {showProductReport && productReportData && (
        <div className="fixed inset-0 bg-blue-50 bg-opacity-90 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full my-8">
            {/* Header */}
            <div className="relative p-6 border-b border-gray-200">
              <h1 className="text-2xl font-bold text-gray-900">
                PRODUCT INVENTORY REPORT
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Category: All Categories | {productReportData.reportDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric' })}
              </p>
              <button
                onClick={handleCancelProductReport}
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
                  <div className="bg-white rounded-lg p-4 border border-blue-200">
                    <p className="text-sm text-gray-600 mb-1">Total Products</p>
                    <p className="text-2xl font-bold text-gray-900">{productReportData.totalProducts}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-blue-200">
                    <p className="text-sm text-gray-600 mb-1">Total Stock</p>
                    <p className="text-2xl font-bold text-blue-600">{productReportData.totalStock}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-blue-200">
                    <p className="text-sm text-gray-600 mb-1">Total Inventory Value</p>
                    <p className="text-2xl font-bold text-green-600">{currency}{productReportData.totalValue.toFixed(2)}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-blue-200">
                    <p className="text-sm text-gray-600 mb-1">Average Price</p>
                    <p className="text-2xl font-bold text-purple-600">{currency}{productReportData.averagePrice.toFixed(2)}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-blue-200">
                    <p className="text-sm text-gray-600 mb-1">Bestsellers</p>
                    <p className="text-2xl font-bold text-orange-600">{productReportData.bestsellers}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-blue-200">
                    <p className="text-sm text-gray-600 mb-1">Categories</p>
                    <div className="mt-2 space-y-1">
                      {productReportData.categoryBreakdown.map((cat, index) => (
                        <p key={index} className="text-sm text-gray-900">
                          {cat.name}: {cat.count}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Product Details */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Details</h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-100 border-b border-gray-300">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">PRODUCT ID</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">NAME</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">CATEGORY</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">SUB-CATEGORY</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">PRICE</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">STOCK</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productReportData.products.map((product, index) => (
                        <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="py-3 px-4 text-sm text-gray-900 font-medium">
                            #{product._id.toString().slice(-8).toUpperCase()}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-900 font-medium">{product.name}</td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-600 text-white">
                              {product.category}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">{product.subCategory}</td>
                          <td className="py-3 px-4 text-sm text-gray-900">{currency}{product.price.toFixed(2)}</td>
                          <td className="py-3 px-4 text-sm text-gray-900">{product.stock}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Footer with Cancel and Download PDF buttons */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={handleCancelProductReport}
                className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleCancelProductReport}
                className="px-6 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Report Modal */}
      {showCustomerReport && customerReportData && (
        <div className="fixed inset-0 bg-blue-50 bg-opacity-90 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full my-8">
            {/* Header */}
            <div className="relative p-6 border-b border-gray-200">
              <h1 className="text-2xl font-bold text-gray-900">
                CUSTOMER REPORT
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Generated: {customerReportData.reportDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric' })}
              </p>
              <button
                onClick={handleCancelCustomerReport}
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
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <p className="text-sm text-gray-600 mb-1">Total Customers</p>
                      <p className="text-2xl font-bold text-gray-900">{customerReportData.totalCustomers}</p>
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <p className="text-sm text-gray-600 mb-1">With Phone Number</p>
                      <p className="text-2xl font-bold text-green-600">{customerReportData.withPhone}</p>
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <p className="text-sm text-gray-600 mb-1">Without Phone</p>
                      <p className="text-2xl font-bold text-red-600">{customerReportData.withoutPhone}</p>
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <p className="text-sm text-gray-600 mb-1">Without Address</p>
                      <p className="text-2xl font-bold text-red-600">{customerReportData.withoutAddress}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Customer Details */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Customer Details</h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-100 border-b border-gray-300">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">CUSTOMER ID</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">NAME</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">EMAIL</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">PHONE</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">ADDRESS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customerReportData.customers.map((customer, index) => {
                        const hasAddress = customer.address && customer.address.street && customer.address.street.trim() !== "";
                        const fullAddress = hasAddress 
                          ? `${customer.address.street}, ${customer.address.city || ''}, ${customer.address.state || ''}, ${customer.address.zipCode || ''}, ${customer.address.country || ''}`
                          : "N/A";
                        
                        return (
                          <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                            <td className="py-3 px-4 text-sm text-gray-900 font-medium">
                              #{customer._id.toString().slice(-8).toUpperCase()}
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-900 font-medium">{customer.name}</td>
                            <td className="py-3 px-4 text-sm text-gray-600">{customer.email}</td>
                            <td className="py-3 px-4 text-sm text-gray-600">
                              {customer.phone && customer.phone.trim() !== "" ? customer.phone : "N/A"}
                            </td>
                            <td className="py-3 px-4 text-sm text-gray-600">{fullAddress}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Footer with Cancel and Download PDF buttons */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={handleCancelCustomerReport}
                className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleCancelCustomerReport}
                className="px-6 py-2.5 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default List;

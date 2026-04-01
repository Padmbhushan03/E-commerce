import React from "react";
import { NavLink } from "react-router-dom";
import { assets } from "../assets/assets";

const Sidebar = () => {
  return (
    <div className="w-64 bg-white shadow-xl border-r border-gray-200 min-h-screen">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">A</span>
          </div>
          <h2 className="text-xl font-bold text-gray-800">Admin Panel</h2>
        </div>
        
        <nav className="space-y-2">
          <NavLink
            to={"/add"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`
            }
          >
            <div className={`p-2 rounded-lg transition-colors ${
              window.location.pathname === "/add" 
                ? "bg-white/20" 
                : "bg-gray-100 group-hover:bg-gray-200"
            }`}>
              <img 
                src={assets.add_icon} 
                className="w-4 h-4" 
                alt="Add Icon" 
              />
            </div>
            <span className="font-medium">Add Products</span>
          </NavLink>
          
          <NavLink
            to={"/list"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`
            }
          >
            <div className={`p-2 rounded-lg transition-colors ${
              window.location.pathname === "/list" 
                ? "bg-white/20" 
                : "bg-gray-100 group-hover:bg-gray-200"
            }`}>
              <img 
                src={assets.order_icon} 
                className="w-4 h-4" 
                alt="List Icon" 
              />
            </div>
            <span className="font-medium">Manage Products</span>
          </NavLink>
          
          <NavLink
            to={"/orders"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`
            }
          >
            <div className={`p-2 rounded-lg transition-colors ${
              window.location.pathname === "/orders" 
                ? "bg-white/20" 
                : "bg-gray-100 group-hover:bg-gray-200"
            }`}>
              <img 
                src={assets.order_icon} 
                className="w-4 h-4" 
                alt="Orders Icon" 
              />
            </div>
            <span className="font-medium">Orders</span>
          </NavLink>
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;

import express from "express";
import {
  placeOrder,
  allOrders,
  usersOrders,
  updateStatus,
  generateReceipt,
  generateWeeklyReport,
  generateMonthlyReport,
} from "../controllers/orderController.js";
import adminAuth from "../middleware/adminAuth.js";
import authUser from "../middleware/auth.js";

const orderRouter = express.Router();

// Addmin Features
orderRouter.post("/list", adminAuth, allOrders);
orderRouter.post("/status", adminAuth, updateStatus);
orderRouter.get("/report/weekly", adminAuth, generateWeeklyReport);
orderRouter.get("/report/monthly", adminAuth, generateMonthlyReport);

// Payment Features (Only COD)
orderRouter.post("/place", authUser, placeOrder);

// User Features
orderRouter.post("/userorders", authUser, usersOrders);
orderRouter.get("/receipt/:orderId", authUser, generateReceipt);

// No online payment verification routes

export default orderRouter;

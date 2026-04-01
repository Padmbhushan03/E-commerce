import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";
import PDFDocument from "pdfkit";

// Global variables
const currency = "inr";
const deliveryCharge = 40;

// Placing Order using COD Method
const placeOrder = async (req, res) => {
  try {
    const { userId, items, amount, address } = req.body;
    const currentTime = Date.now();

    // Validate items structure
    if (!Array.isArray(items) || items.length === 0) {
      return res.json({ success: false, message: "No items to place order" });
    }

    // Aggregate required quantities per productId+size
    const qtyMap = new Map(); // key: `${pid}__${size}` value: qty
    for (const it of items) {
      const pid = it._id || it.id;
      const size = it.size;
      const qty = Number(it.quantity || 1);
      if (!pid || !size || qty <= 0) continue;
      const key = `${pid}__${size}`;
      qtyMap.set(key, (qtyMap.get(key) || 0) + qty);
    }

    if (qtyMap.size === 0) {
      return res.json({ success: false, message: "Invalid order items" });
    }

    // Fetch products involved
    const productIds = Array.from(new Set(Array.from(qtyMap.keys()).map(k => k.split("__")[0])));
    const products = await productModel.find({ _id: { $in: productIds } }, { stock: 1, stockBySize: 1, name: 1 });
    const idToProduct = new Map(products.map((p) => [String(p._id), p]));

    // Check availability per size
    for (const [key, reqQty] of qtyMap.entries()) {
      const [pid, size] = key.split("__");
      const p = idToProduct.get(String(pid));
      if (!p) {
        return res.json({ success: false, message: "Product not found or unavailable" });
      }
      const sizeStock = (p.stockBySize && p.stockBySize.get ? p.stockBySize.get(size) : p.stockBySize?.[size]);
      if (typeof sizeStock === "number") {
        if (sizeStock < reqQty) {
          return res.json({ success: false, message: `${p.name} (${size}) has only ${sizeStock} left` });
        }
      } else {
        // Fallback: use total stock if per-size not set
        if (typeof p.stock !== "number" || p.stock < reqQty) {
          return res.json({ success: false, message: `${p.name} is out of stock or insufficient quantity` });
        }
      }
    }

    // Atomic decrements per size
    const bulkOps = [];
    for (const [key, reqQty] of qtyMap.entries()) {
      const [pid, size] = key.split("__");
      // try size-based first
      bulkOps.push({
        updateOne: {
          filter: { _id: pid, [`stockBySize.${size}`]: { $gte: reqQty } },
          update: { $inc: { [`stockBySize.${size}`]: -reqQty, stock: -reqQty } },
        },
      });
    }

    const bulkResult = await productModel.bulkWrite(bulkOps, { ordered: true });

    // Verify all matched and modified
    // If any size doc didn't match (stock changed), return friendly error
    // bulkResult.matchedCount is not provided directly in mongodb v3 driver response here, so approximate:
    // If any op failed to modify, the overall modifiedCount < ops count
    const modifiedCount = bulkResult.modifiedCount ?? 0;
    if (modifiedCount < bulkOps.length) {
      return res.json({ success: false, message: "Stock changed during checkout. Please review cart and try again." });
    }

    const orderData = {
      userId,
      items,
      amount,
      paymentMethod: "COD",
      payment: false,
      date: currentTime,
      address,
      statusHistory: [{
        status: "Order Placed",
        timestamp: currentTime,
        note: "Order has been placed successfully"
      }]
    };
    const newOrder = new orderModel(orderData);
    await newOrder.save();
    await userModel.findByIdAndUpdate(userId, { cartData: {} });
    res.json({ success: true, message: "Order placed successfully" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};


// All Orders Data for Admin Pannel
const allOrders = async (req, res) =>
  {
    try {
      const orders = await orderModel.find({}).sort({ date: -1 });
      res.json({ success: true, orders });
    } catch (error) {
      console.log(error);
      res.json({ success: false, message: error.message });
    }
  };

// User Orders Data for Frontend
const usersOrders = async (req, res) =>
  {
    try {
      const { userId } = req.body;
      const orders = await orderModel.find({ userId });
      res.json({ success: true, orders });
    } catch (error) {
      console.log(error);
      res.json({ success: false, message: error.message });
    }
  };

// Update Order Status from Admin Pannel
const updateStatus = async (req, res) => {
  try {
    const { orderId, status, note } = req.body;
    const currentTime = Date.now();
    
    // Get the current order to add to status history
    const order = await orderModel.findById(orderId);
    if (!order) {
      return res.json({ success: false, message: "Order not found" });
    }

    // Add new status to history
    const statusUpdate = {
      status: status,
      timestamp: currentTime,
      note: note || `Status changed to ${status}`
    };

    // Update order with new status and add to history
    await orderModel.findByIdAndUpdate(orderId, {
      status: status,
      $push: { statusHistory: statusUpdate }
    });

    res.json({ success: true, message: "Order Status updated successfully" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Generate and Download Receipt PDF
const generateReceipt = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    // Fetch order details
    const order = await orderModel.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // Create PDF document
    const doc = new PDFDocument({ margin: 50 });
    
    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=receipt-${orderId}.pdf`);
    
    // Pipe PDF to response
    doc.pipe(res);

    // Header
    doc.fontSize(24).fillColor('#000000').text('PAYMENT RECEIPT', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#666666').text('Forever E-Commerce', { align: 'center' });
    doc.moveDown(2);

    // Order Information Box
    doc.fontSize(14).fillColor('#000000').text('Order Information', { underline: true });
    doc.moveDown(0.5);
    
    doc.fontSize(10).fillColor('#333333');
    doc.text(`Order ID: #${order._id.toString().slice(-8).toUpperCase()}`, { continued: false });
    doc.text(`Order Date: ${new Date(order.date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}`);
    doc.text(`Payment Method: ${order.paymentMethod}`);
    doc.text(`Payment Status: ${order.payment ? 'Paid' : 'Pending'}`);
    doc.text(`Order Status: ${order.status}`);
    doc.moveDown(1.5);

    // Customer Details
    doc.fontSize(14).fillColor('#000000').text('Customer Details', { underline: true });
    doc.moveDown(0.5);
    
    doc.fontSize(10).fillColor('#333333');
    doc.text(`Name: ${order.address.firstName} ${order.address.lastName}`);
    doc.text(`Email: ${order.address.email}`);
    doc.text(`Phone: ${order.address.phone}`);
    doc.text(`Address: ${order.address.street}, ${order.address.city}`);
    doc.text(`${order.address.state}, ${order.address.zipCode}`);
    doc.text(`Country: ${order.address.country}`);
    doc.moveDown(1.5);

    // Order Items
    doc.fontSize(14).fillColor('#000000').text('Order Items', { underline: true });
    doc.moveDown(0.5);

    // Table Header
    const tableTop = doc.y;
    doc.fontSize(10).fillColor('#000000');
    doc.text('Item', 50, tableTop, { width: 200, continued: false });
    doc.text('Size', 250, tableTop, { width: 50, continued: false });
    doc.text('Qty', 310, tableTop, { width: 50, continued: false });
    doc.text('Price', 370, tableTop, { width: 70, align: 'right', continued: false });
    doc.text('Total', 450, tableTop, { width: 90, align: 'right', continued: false });
    
    doc.moveDown(0.3);
    doc.strokeColor('#cccccc').lineWidth(1).moveTo(50, doc.y).lineTo(540, doc.y).stroke();
    doc.moveDown(0.5);

    // Table Rows
    let subtotal = 0;
    order.items.forEach((item, index) => {
      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;
      
      const currentY = doc.y;
      doc.fontSize(9).fillColor('#333333');
      doc.text(item.name, 50, currentY, { width: 190, continued: false });
      doc.text(item.size, 250, currentY, { width: 50, continued: false });
      doc.text(item.quantity.toString(), 310, currentY, { width: 50, continued: false });
      doc.text(`Rs. ${item.price.toFixed(2)}`, 370, currentY, { width: 70, align: 'right', continued: false });
      doc.text(`Rs. ${itemTotal.toFixed(2)}`, 450, currentY, { width: 90, align: 'right', continued: false });
      
      doc.moveDown(0.8);
    });

    doc.moveDown(0.5);
    doc.strokeColor('#cccccc').lineWidth(1).moveTo(50, doc.y).lineTo(540, doc.y).stroke();
    doc.moveDown(0.5);

    // Totals
    const totalsX = 350;
    const amountX = 450;
    
    doc.fontSize(10).fillColor('#333333');
    doc.text('Subtotal:', totalsX, doc.y, { width: 90, align: 'left', continued: false });
    doc.text(`Rs. ${(order.amount - deliveryCharge).toFixed(2)}`, amountX, doc.y - 12, { width: 90, align: 'right', continued: false });
    doc.moveDown(0.5);
    
    doc.text('Delivery Charge:', totalsX, doc.y, { width: 90, align: 'left', continued: false });
    doc.text(`Rs. ${deliveryCharge.toFixed(2)}`, amountX, doc.y - 12, { width: 90, align: 'right', continued: false });
    doc.moveDown(0.5);

    doc.strokeColor('#000000').lineWidth(1).moveTo(totalsX, doc.y).lineTo(540, doc.y).stroke();
    doc.moveDown(0.5);

    doc.fontSize(12).fillColor('#000000').font('Helvetica-Bold');
    doc.text('Total Amount:', totalsX, doc.y, { width: 90, align: 'left', continued: false });
    doc.text(`Rs. ${order.amount.toFixed(2)}`, amountX, doc.y - 14, { width: 90, align: 'right', continued: false });
    doc.font('Helvetica');
    doc.moveDown(2);

    // Footer
    doc.fontSize(9).fillColor('#666666');
    doc.text('Thank you for your purchase!', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(8).text('For any queries, please contact our customer support.', { align: 'center' });
    doc.text('Email: support@forever.com | Phone: +1-234-567-8900', { align: 'center' });

    // Finalize PDF
    doc.end();

  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Generate Weekly Report PDF
const generateWeeklyReport = async (req, res) => {
  try {
    const now = Date.now();
    const weekAgo = now - (7 * 24 * 60 * 60 * 1000);
    
    // Fetch orders from last 7 days
    const orders = await orderModel.find({
      date: { $gte: weekAgo, $lte: now }
    }).sort({ date: -1 });

    // Calculate statistics
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
    const paidOrders = orders.filter(o => o.payment).length;
    const pendingOrders = orders.filter(o => !o.payment).length;
    const deliveredOrders = orders.filter(o => o.status === "Delivered").length;
    
    // Create PDF document
    const doc = new PDFDocument({ margin: 50 });
    
    // Set response headers
    const filename = `weekly-report-${new Date().toISOString().split('T')[0]}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    
    // Pipe PDF to response
    doc.pipe(res);

    // Header
    doc.fontSize(26).fillColor('#000000').text('WEEKLY SALES REPORT', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(11).fillColor('#666666').text('Forever E-Commerce', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(10).fillColor('#666666').text(
      `Report Period: ${new Date(weekAgo).toLocaleDateString()} - ${new Date(now).toLocaleDateString()}`,
      { align: 'center' }
    );
    doc.moveDown(2);

    // Summary Box
    doc.fontSize(16).fillColor('#000000').text('Summary Statistics', { underline: true });
    doc.moveDown(0.5);
    
    const summaryBoxY = doc.y;
    doc.rect(50, summaryBoxY, 495, 120).fillAndStroke('#f8f9fa', '#e0e0e0');
    
    doc.fillColor('#333333').fontSize(11);
    const col1X = 70;
    const col2X = 300;
    let currentY = summaryBoxY + 20;
    
    doc.text('Total Orders:', col1X, currentY);
    doc.text(totalOrders.toString(), col1X + 150, currentY);
    currentY += 25;
    
    doc.text('Total Revenue:', col1X, currentY);
    doc.text(`Rs. ${totalRevenue.toFixed(2)}`, col1X + 150, currentY);
    currentY += 25;
    
    doc.text('Paid Orders:', col1X, currentY);
    doc.text(paidOrders.toString(), col1X + 150, currentY);
    
    currentY = summaryBoxY + 20;
    doc.text('Pending Payments:', col2X, currentY);
    doc.text(pendingOrders.toString(), col2X + 150, currentY);
    currentY += 25;
    
    doc.text('Delivered Orders:', col2X, currentY);
    doc.text(deliveredOrders.toString(), col2X + 150, currentY);
    currentY += 25;
    
    doc.text('Average Order Value:', col2X, currentY);
    doc.text(`Rs. ${totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : '0.00'}`, col2X + 150, currentY);
    
    doc.moveDown(5);

    // Orders Table
    if (orders.length > 0) {
      doc.fontSize(14).fillColor('#000000').text('Order Details', { underline: true });
      doc.moveDown(0.5);

      // Table Header
      const tableTop = doc.y;
      doc.fontSize(9).fillColor('#000000').font('Helvetica-Bold');
      doc.text('Order ID', 50, tableTop, { width: 80 });
      doc.text('Date', 135, tableTop, { width: 85 });
      doc.text('Customer', 225, tableTop, { width: 120 });
      doc.text('Status', 350, tableTop, { width: 80 });
      doc.text('Amount', 435, tableTop, { width: 110, align: 'right' });
      
      doc.font('Helvetica');
      doc.moveDown(0.3);
      doc.strokeColor('#cccccc').lineWidth(1).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
      doc.moveDown(0.3);

      // Table Rows
      orders.forEach((order) => {
        if (doc.y > 700) {
          doc.addPage();
          doc.moveDown(1);
        }
        
        const rowY = doc.y;
        doc.fontSize(8).fillColor('#333333');
        doc.text(`#${order._id.toString().slice(-8).toUpperCase()}`, 50, rowY, { width: 80 });
        doc.text(new Date(order.date).toLocaleDateString(), 135, rowY, { width: 85 });
        doc.text(`${order.address.firstName} ${order.address.lastName}`, 225, rowY, { width: 120 });
        doc.text(order.status, 350, rowY, { width: 80 });
        doc.text(`Rs. ${order.amount.toFixed(2)}`, 435, rowY, { width: 110, align: 'right' });
        
        doc.moveDown(0.6);
      });
    } else {
      doc.fontSize(11).fillColor('#666666').text('No orders found in this period.', { align: 'center' });
    }

    doc.moveDown(2);
    
    // Footer
    doc.fontSize(8).fillColor('#666666');
    doc.text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });

    doc.end();

  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Generate Monthly Report PDF
const generateMonthlyReport = async (req, res) => {
  try {
    const now = Date.now();
    const monthAgo = now - (30 * 24 * 60 * 60 * 1000);
    
    // Fetch orders from last 30 days
    const orders = await orderModel.find({
      date: { $gte: monthAgo, $lte: now }
    }).sort({ date: -1 });

    // Calculate statistics
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
    const paidOrders = orders.filter(o => o.payment).length;
    const pendingOrders = orders.filter(o => !o.payment).length;
    const deliveredOrders = orders.filter(o => o.status === "Delivered").length;
    const cancelledOrders = orders.filter(o => o.status === "Cancelled").length;
    
    // Payment method breakdown
    const codOrders = orders.filter(o => o.paymentMethod === "COD").length;
    
    // Create PDF document
    const doc = new PDFDocument({ margin: 50 });
    
    // Set response headers
    const filename = `monthly-report-${new Date().toISOString().split('T')[0]}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    
    // Pipe PDF to response
    doc.pipe(res);

    // Header
    doc.fontSize(26).fillColor('#000000').text('MONTHLY SALES REPORT', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(11).fillColor('#666666').text('Forever E-Commerce', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(10).fillColor('#666666').text(
      `Report Period: ${new Date(monthAgo).toLocaleDateString()} - ${new Date(now).toLocaleDateString()}`,
      { align: 'center' }
    );
    doc.moveDown(2);

    // Summary Box
    doc.fontSize(16).fillColor('#000000').text('Summary Statistics', { underline: true });
    doc.moveDown(0.5);
    
    const summaryBoxY = doc.y;
    doc.rect(50, summaryBoxY, 495, 145).fillAndStroke('#f8f9fa', '#e0e0e0');
    
    doc.fillColor('#333333').fontSize(11);
    const col1X = 70;
    const col2X = 300;
    let currentY = summaryBoxY + 20;
    
    doc.text('Total Orders:', col1X, currentY);
    doc.text(totalOrders.toString(), col1X + 150, currentY);
    currentY += 25;
    
    doc.text('Total Revenue:', col1X, currentY);
    doc.text(`Rs. ${totalRevenue.toFixed(2)}`, col1X + 150, currentY);
    currentY += 25;
    
    doc.text('Paid Orders:', col1X, currentY);
    doc.text(paidOrders.toString(), col1X + 150, currentY);
    currentY += 25;
    
    doc.text('COD Orders:', col1X, currentY);
    doc.text(codOrders.toString(), col1X + 150, currentY);
    
    currentY = summaryBoxY + 20;
    doc.text('Pending Payments:', col2X, currentY);
    doc.text(pendingOrders.toString(), col2X + 150, currentY);
    currentY += 25;
    
    doc.text('Delivered Orders:', col2X, currentY);
    doc.text(deliveredOrders.toString(), col2X + 150, currentY);
    currentY += 25;
    
    doc.text('Cancelled Orders:', col2X, currentY);
    doc.text(cancelledOrders.toString(), col2X + 150, currentY);
    currentY += 25;
    
    doc.text('Average Order Value:', col2X, currentY);
    doc.text(`Rs. ${totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : '0.00'}`, col2X + 150, currentY);
    
    doc.moveDown(6);

    // Orders Table
    if (orders.length > 0) {
      doc.fontSize(14).fillColor('#000000').text('Order Details', { underline: true });
      doc.moveDown(0.5);

      // Table Header
      const tableTop = doc.y;
      doc.fontSize(9).fillColor('#000000').font('Helvetica-Bold');
      doc.text('Order ID', 50, tableTop, { width: 80 });
      doc.text('Date', 135, tableTop, { width: 85 });
      doc.text('Customer', 225, tableTop, { width: 120 });
      doc.text('Status', 350, tableTop, { width: 80 });
      doc.text('Amount', 435, tableTop, { width: 110, align: 'right' });
      
      doc.font('Helvetica');
      doc.moveDown(0.3);
      doc.strokeColor('#cccccc').lineWidth(1).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
      doc.moveDown(0.3);

      // Table Rows
      orders.forEach((order) => {
        if (doc.y > 700) {
          doc.addPage();
          doc.moveDown(1);
        }
        
        const rowY = doc.y;
        doc.fontSize(8).fillColor('#333333');
        doc.text(`#${order._id.toString().slice(-8).toUpperCase()}`, 50, rowY, { width: 80 });
        doc.text(new Date(order.date).toLocaleDateString(), 135, rowY, { width: 85 });
        doc.text(`${order.address.firstName} ${order.address.lastName}`, 225, rowY, { width: 120 });
        doc.text(order.status, 350, rowY, { width: 80 });
        doc.text(`Rs. ${order.amount.toFixed(2)}`, 435, rowY, { width: 110, align: 'right' });
        
        doc.moveDown(0.6);
      });
    } else {
      doc.fontSize(11).fillColor('#666666').text('No orders found in this period.', { align: 'center' });
    }

    doc.moveDown(2);
    
    // Footer
    doc.fontSize(8).fillColor('#666666');
    doc.text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });

    doc.end();

  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export {
  placeOrder,
  allOrders,
  usersOrders,
  updateStatus,
  generateReceipt,
  generateWeeklyReport,
  generateMonthlyReport,
};

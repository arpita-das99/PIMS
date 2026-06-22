const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

const connectDB = require("./config/db");

dotenv.config();

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/inventory", require("./routes/inventoryRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));
app.use("/api/staff", require("./routes/staffRoutes"));
app.use("/api/orders", require("./routes/purchaseOrderRoutes"));
app.use("/api/bills", require("./routes/billRoutes"));
app.use("/api/distributors", require("./routes/distributorRoutes"));
app.use("/api/stock-history", require("./routes/stockHistoryRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/invoices", require("./routes/invoiceRoutes"))
app.use("/api/ai", require("./routes/aiRoutes"));

// Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PIMS Backend Running",
  });
});

// Test Route
app.post("/test", (req, res) => {
  console.log("TEST HIT");
  console.log(req.body);

  res.status(200).json({
    success: true,
    data: req.body,
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

const PORT = process.env.PORT || 8002;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

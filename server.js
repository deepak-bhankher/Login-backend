const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const itemRoutes = require("./routes/itemRoutes");
const orderRoutes = require("./routes/orderRoutes");
const connectDB = require("./config/db");

const app = express();

app.use(cors({
  origin:"*"
}));
app.use(express.json());

app.use("/uploads", express.static("uploads"));
app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/orders", orderRoutes);

connectDB();

app.get("/", (req, res) => {
  res.send("API RUNNING ");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("SERVER STARTED", PORT);
});

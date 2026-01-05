import express from "express";
import mongoose from "mongoose";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors());

// ✅ MongoDB connect
mongoose.connect("mongodb+srv://makhijaneeraj76:809985@cluster0.otsrnmq.mongodb.net/myshopDB")

  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ Mongo Error:", err));

/* ===========================
   🛍️ PRODUCT MODEL & ROUTES
=========================== */
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  image: String
});
const Product = mongoose.model("Product", productSchema);

// Add Product
app.post("/api/products/add", async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    await newProduct.save();
    res.send("✅ Product added successfully");
  } catch (err) {
    console.error("❌ Error saving product:", err);
    res.status(500).send("❌ Error saving product");
  }
});

// Get all products
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).send("❌ Error fetching products");
  }
});

// Update product
app.put("/api/products/:id", async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).send("❌ Error updating product");
  }
});

// Delete product
app.delete("/api/products/:id", async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.send("✅ Product deleted successfully");
  } catch (err) {
    res.status(500).send("❌ Error deleting product");
  }
});

/* ===========================
   👤 USER MODEL & AUTH
=========================== */
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String
});
const User = mongoose.model("User", userSchema);

// Signup
app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).send("User already exists");
    const newUser = new User({ name, email, password });
    await newUser.save();
    res.send("✅ Signup successful");
  } catch (err) {
    console.error(err);
    res.status(500).send("❌ Signup error");
  }
});

// Login
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (!user) return res.status(401).send("Invalid credentials ❌");
    res.json({ message: "✅ Login successful", name: user.name, email: user.email });
  } catch (err) {
    console.error(err);
    res.status(500).send("❌ Login error");
  }
});

/* ===========================
   🔐 ADMIN LOGIN
=========================== */
const ADMIN_USER = process.env.ADMIN_USER || "neeraj_admin";
const ADMIN_PASS = process.env.ADMIN_PASS || "owner1234";

app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).send("Missing credentials");
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    const token = "admintoken_" + Date.now();
    return res.json({ success: true, token });
  }
  res.status(401).send("Invalid admin credentials ❌");
});

/* ===========================
   📝 ORDER MODEL & ROUTES
=========================== */
const orderSchema = new mongoose.Schema({
  userEmail: String,
  name: String,
  phone: String,
  address: String,
  city: String,
  pincode: String,
  paymentMethod: String,
  items: Array,
  total: Number,
  date: { type: Date, default: Date.now }
});
const Order = mongoose.model("Order", orderSchema);

// Save order
app.post("/api/orders", async (req, res) => {
  try {
    const data = req.body;
    const order = new Order({
      userEmail: data.userEmail || "guest@myshop.com",
      name: data.address?.name || "",
      phone: data.address?.phone || "",
      address: data.address?.address || "",
      city: data.address?.city || "",
      pincode: data.address?.pincode || "",
      paymentMethod: data.paymentMethod || "COD",
      items: data.items || [],
      total: data.total || 0
    });
    await order.save();
    res.json({ success: true, message: "✅ Order saved successfully" });
  } catch (err) {
    console.error("❌ Order save error:", err);
    res.status(500).json({ success: false, message: "Server error while saving order" });
  }
});

// Get all orders (admin)
app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ date: -1 });
    res.json(orders);
  } catch (err) {
    console.error("❌ Error fetching orders:", err);
    res.status(500).json({ success: false, message: "Error fetching orders" });
  }
});

// Get orders by user email
app.get("/api/orders/:email", async (req, res) => {
  try {
    const orders = await Order.find({ userEmail: req.params.email }).sort({ date: -1 });
    res.json(orders);
  } catch (err) {
    console.error("❌ Error fetching user orders:", err);
    res.status(500).json({ success: false, message: "Error fetching user orders" });
  }
});

/* ===========================
   🚀 SERVER RUN
=========================== */
app.listen(5000, () => console.log("🚀 Server running on port 5000"));

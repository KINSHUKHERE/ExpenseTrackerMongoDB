import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/expenseDB";

// MongoDB Connection
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// Schema
const expenseSchema = new mongoose.Schema({
  title: String,
  amount: Number,
  category: String,
  date: String,
  note: String,
  payment: String,
});

// Model
const Expense = mongoose.model("Expense", expenseSchema);

// ➕ Add Expense
app.post("/add", async (req, res) => {
  try {
    const data = new Expense(req.body);
    await data.save();
    res.send("Expense Added");
  } catch (err) {
    res.status(500).send(err);
  }
});

// 📋 Get All Expenses
app.get("/all", async (req, res) => {
  const data = await Expense.find();
  res.json(data);
});

// ❌ Delete Expense
app.delete("/delete/:id", async (req, res) => {
  await Expense.findByIdAndDelete(req.params.id);
  res.send("Deleted");
});

// ❌ Bulk Delete Expenses
app.post("/delete-bulk", async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids)) {
      return res.status(400).send("Expected an array of ids");
    }
    await Expense.deleteMany({ _id: { $in: ids } });
    res.send("Bulk deleted successfully");
  } catch (err) {
    res.status(500).send(err);
  }
});

// 🚀 Start Server
app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});

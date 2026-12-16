// routes/transactionRoutes.js — CRUD + summary report. Every route needs login,
// and every query is limited to the logged-in user's own records.
const express = require("express");
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth); // protects everything below

function errorMessage(err) {
  if (err.name === "ValidationError") return Object.values(err.errors).map((e) => e.message).join(", ");
  if (err.name === "CastError") return "Invalid value or ID";
  return "Something went wrong on the server";
}

// Only these fields may come from the browser (blocks sneaky "user" overrides)
function pickFields(body) {
  const { type, title, amount, category, date, note } = body;
  return { type, title, amount, category, date, note };
}

// ?from=2026-12-01&to=2026-12-31  ->  MongoDB date filter
function dateRange({ from, to }) {
  const range = {};
  if (from) range.$gte = new Date(from);
  if (to) range.$lte = new Date(`${to}T23:59:59.999Z`);
  return Object.keys(range).length ? range : null;
}

// SUMMARY: GET /api/transactions/summary  (must be above "/:id")
router.get("/summary", async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const match = { user: userId };
    const range = dateRange(req.query);
    if (range) match.date = range;

    const [totalsRaw, categoryRaw] = await Promise.all([
      Transaction.aggregate([
        { $match: match },
        { $group: { _id: "$type", total: { $sum: "$amount" }, count: { $sum: 1 } } },
      ]),
      Transaction.aggregate([
        { $match: { ...match, type: "expense" } },
        { $group: { _id: "$category", total: { $sum: "$amount" } } },
        { $sort: { total: -1 } },
      ]),
    ]);

    const pick = (t) => totalsRaw.find((r) => r._id === t) || { total: 0, count: 0 };
    const income = pick("income").total;
    const expense = pick("expense").total;

    // Last 6 months (always, regardless of the selected period)
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      months.push({
        key: d.toISOString().slice(0, 7),
        month: d.toLocaleString("en-IN", { month: "short", timeZone: "UTC" }),
        income: 0,
        expense: 0,
      });
    }
    const monthlyRaw = await Transaction.aggregate([
      { $match: { user: userId, date: { $gte: new Date(`${months[0].key}-01T00:00:00.000Z`) } } },
      {
        $group: {
          _id: { m: { $dateToString: { format: "%Y-%m", date: "$date" } }, type: "$type" },
          total: { $sum: "$amount" },
        },
      },
    ]);
    monthlyRaw.forEach((r) => {
      const slot = months.find((m) => m.key === r._id.m);
      if (slot) slot[r._id.type] = r.total;
    });

    res.json({
      income,
      expense,
      balance: income - expense,
      incomeCount: pick("income").count,
      expenseCount: pick("expense").count,
      byCategory: categoryRaw.map((c) => ({ category: c._id, total: c.total })),
      monthly: months,
    });
  } catch (err) {
    res.status(500).json({ message: errorMessage(err) });
  }
});

// READ ALL: GET /api/transactions?type=&search=&from=&to=
router.get("/", async (req, res) => {
  try {
    const filter = { user: req.user.id };
    if (["income", "expense"].includes(req.query.type)) filter.type = req.query.type;
    if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };
    const range = dateRange(req.query);
    if (range) filter.date = range;

    const list = await Transaction.find(filter).sort({ date: -1, createdAt: -1 }).limit(500);
    res.json(list);
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

// CREATE: POST /api/transactions
router.post("/", async (req, res) => {
  try {
    const created = await Transaction.create({ ...pickFields(req.body), user: req.user.id });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

// UPDATE: PUT /api/transactions/:id
router.put("/:id", async (req, res) => {
  try {
    const updated = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      pickFields(req.body),
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "Transaction not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

// DELETE: DELETE /api/transactions/:id
router.delete("/:id", async (req, res) => {
  try {
    const removed = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!removed) return res.status(404).json({ message: "Transaction not found" });
    res.json({ message: "Transaction deleted" });
  } catch (err) {
    res.status(400).json({ message: errorMessage(err) });
  }
});

module.exports = router;

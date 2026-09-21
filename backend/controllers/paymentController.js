import Payment from "../models/Payment.js";

export async function listPayments(req, res) {
  const payments = await Payment.find().populate({
    path: "booking",
    populate: [{ path: "customer" }, { path: "space" }],
  }).sort({ createdAt: -1 });
  res.json({ payments });
}

export async function createPayment(req, res) {
  const payment = await Payment.create({
    ...req.body,
    amount: Number(req.body.amount || 0),
    paidAt: req.body.status === "paid" ? (req.body.paidAt || new Date()) : req.body.paidAt,
  });
  res.status(201).json({
    payment: await Payment.findById(payment._id).populate({
      path: "booking", populate: [{ path: "customer" }, { path: "space" }],
    }),
  });
}

export async function updatePayment(req, res) {
  const payload = { ...req.body };
  if (payload.amount !== undefined) payload.amount = Number(payload.amount);
  if (payload.status === "paid" && !payload.paidAt) payload.paidAt = new Date();

  const payment = await Payment.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true })
    .populate({ path: "booking", populate: [{ path: "customer" }, { path: "space" }] });
  if (!payment) return res.status(404).json({ message: "Payment not found." });
  res.json({ payment });
}

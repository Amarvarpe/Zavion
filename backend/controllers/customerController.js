import Customer from "../models/Customer.js";

export async function listCustomers(req, res) {
  const customers = await Customer.find().sort({ createdAt: -1 });
  res.json({ customers });
}

export async function createCustomer(req, res) {
  const customer = await Customer.create(req.body);
  res.status(201).json({ customer });
}

export async function updateCustomer(req, res) {
  const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!customer) return res.status(404).json({ message: "Customer not found." });
  res.json({ customer });
}

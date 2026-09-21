import Booking from "../models/Booking.js";
import Customer from "../models/Customer.js";

const populate = (query) => query.populate("customer").populate("space");

export async function listBookings(req, res) {
  const bookings = await populate(Booking.find()).sort({ startDate: 1 });
  res.json({ bookings });
}

export async function createBooking(req, res) {
  const { customer, customerData, space, startDate, endDate, amount, status, notes } = req.body;
  let customerId = customer;

  if (!customerId && customerData) {
    const created = await Customer.create(customerData);
    customerId = created._id;
  }
  if (!customerId || !space || !startDate || !endDate) {
    return res.status(400).json({ message: "Customer, space, start date and end date are required." });
  }

  const booking = await Booking.create({
    customer: customerId, space, startDate, endDate, amount: Number(amount || 0),
    status: status || "reserved", notes,
  });

  res.status(201).json({ booking: await Booking.findById(booking._id).populate("customer").populate("space") });
}

export async function updateBooking(req, res) {
  const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    .populate("customer").populate("space");
  if (!booking) return res.status(404).json({ message: "Booking not found." });
  res.json({ booking });
}

import Booking from "../models/Booking.js";
import Customer from "../models/Customer.js";
import Enquiry from "../models/Enquiry.js";
import Payment from "../models/Payment.js";
import Space from "../models/Space.js";
import {
  computeCustomerStats, computeSpaceStats, computeMonthlyAnalytics,
  computeEnquiryFunnel, computeBookingsBySpaceType, computeKeyInsights,
} from "../utils/analytics.js";

export async function dashboardSummary(req, res) {
  const now = new Date();
  const [enquiries, activeBookings, customers, paymentTotals, recentEnquiries, recentBookings] = await Promise.all([
    Enquiry.countDocuments({ status: { $in: ["new", "contacted", "follow-up"] } }),
    Booking.countDocuments({ status: { $in: ["reserved", "active"] }, endDate: { $gte: now } }),
    Customer.countDocuments(),
    Payment.aggregate([{ $group: { _id: "$status", amount: { $sum: "$amount" }, count: { $sum: 1 } } }]),
    Enquiry.find().sort({ createdAt: -1 }).limit(5),
    Booking.find({ status: { $in: ["reserved", "active"] } }).populate("customer").populate("space").sort({ startDate: 1 }).limit(5),
  ]);

  const payments = paymentTotals.reduce((acc, item) => {
    acc[item._id] = { amount: item.amount, count: item.count };
    return acc;
  }, {});

  res.json({
    stats: {
      openEnquiries: enquiries,
      activeBookings,
      customers,
      paidAmount: payments.paid?.amount || 0,
      pendingAmount: (payments.pending?.amount || 0) + (payments.partial?.amount || 0) + (payments.overdue?.amount || 0),
    },
    recentEnquiries,
    recentBookings,
    payments,
  });
}

export async function dashboardAnalytics(req, res) {
  const [enquiries, bookings, customers, payments, spaces] = await Promise.all([
    Enquiry.find(),
    Booking.find().populate("customer").populate("space"),
    Customer.find(),
    Payment.find().populate({ path: "booking", populate: [{ path: "customer" }, { path: "space" }] }),
    Space.find(),
  ]);

  const monthly = computeMonthlyAnalytics(enquiries, bookings, payments, customers);
  const spaceStats = computeSpaceStats(spaces, bookings, payments);
  const customerStats = computeCustomerStats(customers, bookings, payments);
  const enquiryFunnel = computeEnquiryFunnel(enquiries);
  const bookingsBySpaceType = computeBookingsBySpaceType(spaces, bookings);
  const keyInsights = computeKeyInsights({ monthly, spaceStats, customerStats, payments });

  res.json({
    monthlyRevenue: monthly.map((m) => ({ label: m.label, revenue: m.revenue, collected: m.collected })),
    bookingsBySpaceType,
    enquiryFunnel,
    keyInsights,
  });
}

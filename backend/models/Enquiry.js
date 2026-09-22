import mongoose from "mongoose";

import {
  isValidPhone,
  PHONE_ERROR_MESSAGE,
} from "../utils/validators.js";

// Who is enquiring — lets the receptionist tell at a glance whether a lead
// is a student, a working professional, a business/office looking for a
// space, or something else, and filter/report on that distinction.

const ENQUIRER_TYPES = [
  "Student",
  "Working Professional",
  "Business / Office",
  "Other",
];

const enquirySchema = new mongoose.Schema(
  {
    // =====================================================
    // CUSTOMER DETAILS
    // =====================================================

    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: isValidPhone,
        message: PHONE_ERROR_MESSAGE,
      },
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
    },


    // =====================================================
    // ENQUIRY REFERENCE
    // =====================================================

    enquiryReference: {
      type: String,
      unique: true,
      index: true,
    },


    // =====================================================
    // ENQUIRY DETAILS
    // =====================================================

    enquirerType: {
      type: String,
      enum: ENQUIRER_TYPES,
      default: "Other",
      index: true,
    },

    purpose: {
      type: String,
      trim: true,
    },

    message: {
      type: String,
      trim: true,
    },


    // =====================================================
    // SOURCE
    // =====================================================

    source: {
      type: String,
      enum: [
        "Website",
        "Referral",
        "Walk-in",
        "Call",
        "Social Media",
        "Chatbot",
        "WhatsApp",
        "Other",
      ],
      default: "Website",
    },


    // =====================================================
    // AI CHAT TRANSCRIPT
    // =====================================================

    // Full back-and-forth from the AI chatbot, saved so the
    // receptionist has the whole conversation for context
    // without needing to ask again.

    chatTranscript: [
      {
        _id: false,

        role: {
          type: String,
          enum: ["user", "bot"],
        },

        text: {
          type: String,
          trim: true,
        },

        at: {
          type: Date,
          default: Date.now,
        },
      },
    ],


    // =====================================================
    // FOLLOW-UP / BOOKING
    // =====================================================

    followUpDate: Date,

    convertedBooking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
    },


    // =====================================================
    // STATUS
    // =====================================================

    status: {
      type: String,
      enum: [
        "new",
        "contacted",
        "follow-up",
        "converted",
        "closed",
      ],
      default: "new",
      index: true,
    },


    // =====================================================
    // INTERNAL NOTES
    // =====================================================

    notes: {
      type: String,
      trim: true,
    },
  },

  {
    timestamps: true,
  }
);

export { ENQUIRER_TYPES };

export default mongoose.model("Enquiry", enquirySchema);
import Enquiry from "../models/Enquiry.js";
import {
  isValidPhone,
  normalizePhone,
  PHONE_ERROR_MESSAGE,
} from "../utils/validators.js";
import { sendEnquiryAcknowledgement } from "../services/emailService.js";


// =====================================================
// GENERATE CUSTOMER-FRIENDLY ENQUIRY REFERENCE
// Example: ZAV-20260922-001
// =====================================================

function generateEnquiryReference(sequence) {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `ZAV-${year}${month}${day}-${String(sequence).padStart(3, "0")}`;
}


// =====================================================
// GET NEXT DAILY ENQUIRY NUMBER
// =====================================================

async function getNextEnquirySequence() {
  const today = new Date();

  const startOfDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const endOfDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + 1
  );

  const count = await Enquiry.countDocuments({
    createdAt: {
      $gte: startOfDay,
      $lt: endOfDay,
    },
  });

  return count + 1;
}


// =====================================================
// CREATE ENQUIRY
// =====================================================

export async function createEnquiry(req, res) {
  try {
    const payload = { ...req.body };

    // ---------------------------------------------------
    // Validate phone
    // ---------------------------------------------------

    if (!payload.phone || !isValidPhone(payload.phone)) {
      return res.status(400).json({
        message: PHONE_ERROR_MESSAGE,
      });
    }

    // ---------------------------------------------------
    // Normalize phone
    // ---------------------------------------------------

    payload.phone = normalizePhone(payload.phone);

    // ---------------------------------------------------
    // Generate enquiry reference
    // ---------------------------------------------------

    const sequence = await getNextEnquirySequence();

    payload.enquiryReference =
      generateEnquiryReference(sequence);

    // ---------------------------------------------------
    // Save enquiry FIRST
    // ---------------------------------------------------

    const enquiry = await Enquiry.create(payload);

    // ---------------------------------------------------
    // Send acknowledgement email in the background
    //
    // IMPORTANT:
    // We intentionally DO NOT await this.
    // The customer should not have to wait for the
    // email server before receiving the website response.
    // ---------------------------------------------------

    sendEnquiryAcknowledgement(enquiry)
      .then((emailResult) => {
        if (emailResult.sent) {
          console.log(
            `Enquiry acknowledgement email sent successfully.` +
              ` Reference: ${enquiry.enquiryReference}`
          );
        } else {
          console.warn(
            `Enquiry acknowledgement email was not sent.` +
              ` Reference: ${enquiry.enquiryReference}` +
              ` Reason: ${emailResult.reason}`
          );
        }
      })
      .catch((error) => {
        console.error(
          `Background enquiry email failed.` +
            ` Reference: ${enquiry.enquiryReference}`,
          error
        );
      });

    // ---------------------------------------------------
    // Return response IMMEDIATELY
    // ---------------------------------------------------

    return res.status(201).json({
      message: "Enquiry received successfully.",
      enquiry,
      emailSent: false,
    });

  } catch (error) {
    console.error(
      "Create enquiry error:",
      error
    );

    return res.status(500).json({
      message: "Unable to submit enquiry right now.",
    });
  }
}


// =====================================================
// LIST ENQUIRIES
// =====================================================

export async function listEnquiries(req, res) {
  const filter = {};


  // Filter by status

  if (
    req.query.status &&
    req.query.status !== "all"
  ) {
    filter.status = req.query.status;
  }


  // Filter by enquirer type

  if (
    req.query.enquirerType &&
    req.query.enquirerType !== "all"
  ) {
    filter.enquirerType =
      req.query.enquirerType;
  }


  const enquiries = await Enquiry.find(filter)
    .sort({
      createdAt: -1,
    });


  res.json({
    enquiries,
  });
}


// =====================================================
// UPDATE ENQUIRY
// =====================================================

export async function updateEnquiry(req, res) {
  const payload = {
    ...req.body,
  };


  // ---------------------------------------------------
  // Validate and normalize phone if it is being updated
  // ---------------------------------------------------

  if (payload.phone) {

    if (!isValidPhone(payload.phone)) {
      return res.status(400).json({
        message: PHONE_ERROR_MESSAGE,
      });
    }

    payload.phone =
      normalizePhone(payload.phone);
  }


  // ---------------------------------------------------
  // Update enquiry
  // ---------------------------------------------------

  const enquiry =
    await Enquiry.findByIdAndUpdate(
      req.params.id,
      payload,
      {
        new: true,
        runValidators: true,
      }
    );


  // ---------------------------------------------------
  // Check whether enquiry exists
  // ---------------------------------------------------

  if (!enquiry) {
    return res.status(404).json({
      message: "Enquiry not found.",
    });
  }


  res.json({
    enquiry,
  });
}
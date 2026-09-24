import { Resend } from "resend";

// =====================================================
// RESEND CONFIGURATION
// =====================================================

const resendApiKey = process.env.RESEND_API_KEY;

const emailFrom =
  process.env.EMAIL_FROM || "Zavion <info@zavion.in>";

const emailReplyTo =
  process.env.EMAIL_REPLY_TO || "info@zavion.in";

// Create Resend client only when API key is configured.
const resend = resendApiKey
  ? new Resend(resendApiKey)
  : null;


// =====================================================
// SEND ENQUIRY ACKNOWLEDGEMENT
// =====================================================

export async function sendEnquiryAcknowledgement(enquiry) {
  // ---------------------------------------------------
  // Check whether Resend is configured
  // ---------------------------------------------------

  if (!resend) {
    console.warn(
      "Email service is not configured. " +
        "Missing RESEND_API_KEY. " +
        "Skipping enquiry acknowledgement email."
    );

    return {
      sent: false,
      reason: "Email service not configured",
    };
  }


  // ---------------------------------------------------
  // Customer email is required for acknowledgement
  // ---------------------------------------------------

  if (!enquiry?.email) {
    console.warn(
      `No customer email found for enquiry ${
        enquiry?.enquiryReference || enquiry?._id
      }.`
    );

    return {
      sent: false,
      reason: "Customer email not provided",
    };
  }


  // ---------------------------------------------------
  // Customer / enquiry information
  // ---------------------------------------------------

  const customerName = enquiry.name || "there";

  const enquiryReference =
    enquiry.enquiryReference || "Pending";

  const subject =
    `Enquiry Received - ${enquiryReference} | Zavion`;


  // ===================================================
  // PLAIN TEXT EMAIL
  // ===================================================

  const text = `
Hello ${customerName},

Thank you for contacting Zavion - Where Ambition Finds Space.

We have successfully received your enquiry.

Enquiry Reference: ${enquiryReference}

Our team will review your enquiry and get back to you shortly.

Please note:
This email confirms receipt of your enquiry only. It is not a booking confirmation.

Zavion
Office Number 17, 5th Floor, A Wing
City Vista, Kharadi, Pune - 411014

Phone: +91 90961 27892
Email: info@zavion.in

Website:
https://zavion.in/

Where Ambition Finds Space

Regards,
Team Zavion
`;


  // ===================================================
  // HTML EMAIL
  // ===================================================

  const html = `
<!DOCTYPE html>

<html lang="en">

<head>

  <meta charset="UTF-8" />

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />

  <title>${subject}</title>

</head>


<body
  style="
    margin: 0;
    padding: 0;
    background-color: #f5f1ea;
    font-family: Arial, Helvetica, sans-serif;
    color: #242126;
  "
>

  <div
    style="
      width: 100%;
      padding: 40px 0;
      background-color: #f5f1ea;
    "
  >

    <div
      style="
        max-width: 620px;
        margin: 0 auto;
        padding: 0 16px;
      "
    >

      <!-- ========================================= -->
      <!-- MAIN CARD -->
      <!-- ========================================= -->

      <div
        style="
          background-color: #ffffff;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
        "
      >

        <!-- ========================================= -->
        <!-- HEADER -->
        <!-- ========================================= -->

        <div
          style="
            background-color: #241536;
            padding: 34px 24px;
            text-align: center;
          "
        >

          <div
            style="
              font-size: 30px;
              line-height: 1.2;
              font-weight: 700;
              letter-spacing: 3px;
              color: #f1d39a;
            "
          >
            ZAVION
          </div>


          <div
            style="
              margin-top: 9px;
              font-size: 12px;
              line-height: 1.5;
              letter-spacing: 1.5px;
              color: #f4ead7;
            "
          >
            WHERE AMBITION FINDS SPACE
          </div>

        </div>


        <!-- ========================================= -->
        <!-- CONTENT -->
        <!-- ========================================= -->

        <div
          style="
            padding: 36px 32px;
          "
        >

          <h1
            style="
              margin: 0 0 18px;
              font-size: 26px;
              line-height: 1.3;
              color: #241536;
            "
          >
            Enquiry Received
          </h1>


          <p
            style="
              margin: 0 0 18px;
              font-size: 16px;
              line-height: 1.7;
              color: #242126;
            "
          >
            Hello ${customerName},
          </p>


          <p
            style="
              margin: 0 0 22px;
              font-size: 15px;
              line-height: 1.7;
              color: #4b4650;
            "
          >
            Thank you for contacting
            <strong>Zavion</strong>.
            We have successfully received your enquiry
            and our team will review it shortly.
          </p>


          <!-- ======================================= -->
          <!-- ENQUIRY REFERENCE -->
          <!-- ======================================= -->

          <div
            style="
              margin: 24px 0;
              padding: 18px 20px;
              background-color: #f8f1e4;
              border-left: 4px solid #c9a45c;
              border-radius: 8px;
            "
          >

            <div
              style="
                margin-bottom: 7px;
                font-size: 11px;
                line-height: 1.4;
                font-weight: 600;
                letter-spacing: 1.2px;
                text-transform: uppercase;
                color: #6b626f;
              "
            >
              Enquiry Reference
            </div>


            <div
              style="
                font-size: 22px;
                line-height: 1.4;
                font-weight: 700;
                letter-spacing: 1px;
                color: #241536;
              "
            >
              ${enquiryReference}
            </div>

          </div>


          <p
            style="
              margin: 0 0 20px;
              font-size: 15px;
              line-height: 1.7;
              color: #4b4650;
            "
          >
            Our team will get back to you shortly
            regarding your enquiry.
          </p>


          <!-- ======================================= -->
          <!-- IMPORTANT NOTICE -->
          <!-- ======================================= -->

          <div
            style="
              margin: 24px 0;
              padding: 16px 18px;
              background-color: #f7f7f7;
              border-radius: 8px;
              font-size: 13px;
              line-height: 1.6;
              color: #5b5560;
            "
          >

            <strong
              style="
                color: #241536;
              "
            >
              Please note:
            </strong>

            This email confirms receipt of your enquiry only.
            It is
            <strong>not a booking confirmation</strong>.

          </div>


          <!-- ======================================= -->
          <!-- CONTACT -->
          <!-- ======================================= -->

          <p
            style="
              margin: 24px 0 0;
              font-size: 14px;
              line-height: 1.7;
              color: #4b4650;
            "
          >

            If you have any questions, contact our team at

            <a
              href="mailto:info@zavion.in"
              style="
                color: #6d3b91;
                text-decoration: none;
                font-weight: 600;
              "
            >
              info@zavion.in
            </a>

            or call

            <a
              href="tel:+919096127892"
              style="
                color: #6d3b91;
                text-decoration: none;
                font-weight: 600;
              "
            >
              +91 90961 27892
            </a>.

          </p>

        </div>


        <!-- ========================================= -->
        <!-- FOOTER -->
        <!-- ========================================= -->

        <div
          style="
            padding: 25px 32px;
            text-align: center;
            background-color: #241536;
          "
        >

          <div
            style="
              font-size: 13px;
              line-height: 1.7;
              color: #f4ead7;
            "
          >
            <strong>Zavion</strong>
            <br />

            Office Number 17, 5th Floor, A Wing
            <br />

            City Vista, Kharadi, Pune - 411014

          </div>


          <div
            style="
              margin-top: 14px;
              font-size: 12px;
              line-height: 1.5;
              color: #d8c8aa;
            "
          >
            Where Ambition Finds Space
          </div>


          <div
            style="
              margin-top: 12px;
              font-size: 11px;
              line-height: 1.5;
              color: #b9a9c4;
            "
          >
            <a
              href="https://zavion.in/"
              style="
                color: #d8c8aa;
                text-decoration: none;
              "
            >
              zavion.in
            </a>
          </div>

        </div>

      </div>

    </div>

  </div>

</body>

</html>
`;


  // ===================================================
  // SEND EMAIL THROUGH RESEND API
  // ===================================================

  try {
    const { data, error } = await resend.emails.send({
      from: emailFrom,
      to: [enquiry.email],
      replyTo: emailReplyTo,
      subject,
      text,
      html,
    });


    // ---------------------------------------------------
    // Resend returned an API error
    // ---------------------------------------------------

    if (error) {
      console.error(
        `Failed to send enquiry acknowledgement email.` +
          ` Reference: ${enquiryReference}`,
        error
      );

      return {
        sent: false,
        reason: error.message || "Email sending failed",
      };
    }


    // ---------------------------------------------------
    // Email successfully accepted by Resend
    // ---------------------------------------------------

    console.log(
      `Enquiry acknowledgement email sent successfully.` +
        ` Reference: ${enquiryReference}` +
        ` Message ID: ${data?.id || "unknown"}`
    );


    return {
      sent: true,
      messageId: data?.id,
    };

  } catch (error) {

    console.error(
      `Failed to send enquiry acknowledgement email.` +
        ` Reference: ${enquiryReference}`,
      error
    );


    return {
      sent: false,
      reason: error?.message || "Email sending failed",
    };
  }
}
import Message from "../models/Message.js";
import nodemailer from "nodemailer";

export const saveContactMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Save to Database
    const newMessage = await Message.create({ name, email, message });

    // Send Email if SMTP credentials are provided
    const { EMAIL_RECEIVER, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

    if (EMAIL_RECEIVER && SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS) {
      try {
        const transporter = nodemailer.createTransport({
          host: SMTP_HOST,
          port: parseInt(SMTP_PORT),
          secure: parseInt(SMTP_PORT) === 465, // true for 465, false for other ports
          auth: {
            user: SMTP_USER,
            pass: SMTP_PASS,
          },
        });

        const mailOptions = {
          from: `"${name}" <${SMTP_USER}>`,
          replyTo: email,
          to: EMAIL_RECEIVER,
          subject: `New Contact Submission from ${name}`,
          text: `You have a new message from your contact form:\n\nName: ${name}\nEmail: ${email}\nMessage: ${message}`,
          html: `<p>You have a new message from your contact form:</p>
<p><strong>Name:</strong> ${name}</p>
<p><strong>Email:</strong> ${email}</p>
<p><strong>Message:</strong></p>
<blockquote style="border-left: 4px solid #00c896; padding-left: 10px; margin-left: 0; color: #555;">
  ${message.replace(/\n/g, "<br/>")}
</blockquote>`,
        };

        await transporter.sendMail(mailOptions);
        console.log(`[Contact System] Notification email sent successfully to ${EMAIL_RECEIVER}.`);
      } catch (emailErr) {
        console.error("[Contact System] Failed to send email alert:", emailErr.message);
        // We do not fail the request if the email dispatch fails, because the message is already saved in the database
      }
    } else {
      console.log("[Contact System] Message saved. (Email notification skipped: SMTP credentials not fully configured in .env)");
    }

    res.status(201).json({
      success: true,
      message: "Message saved successfully",
      data: newMessage
    });

  } catch (err) {
    console.error("Save Contact Message Error:", err);
    res.status(500).json({ error: err.message });
  }
};

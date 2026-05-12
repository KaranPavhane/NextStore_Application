import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';

const app = express();
app.use(cors());
app.use(express.json());

import dotenv from 'dotenv';
dotenv.config();

// We are using a real backend now with Gmail Credentials
app.post('/api/send-email', async (req, res) => {
  try {
    const { email, orderDetails, total, name, items } = req.body;
    
    // Prepare attachments for inline images
    const attachments = items && items.length > 0 ? items.map((item, index) => ({
      filename: `product-${index}.jpg`,
      path: item.image,
      cid: `product-${index}`
    })) : [];

    // Generate items HTML
    const itemsHtml = items && items.length > 0 ? items.map((item, index) => `
      <div style="display: flex; align-items: center; border-bottom: 1px solid #eee; padding: 10px 0;">
        <img src="cid:product-${index}" alt="${item.title}" width="50" height="50" style="display: block; width: 50px; height: 50px; object-fit: cover; border-radius: 4px; margin-right: 15px;" />
        <div style="flex: 1;">
          <p style="margin: 0; font-weight: bold; font-size: 14px;">${item.title}</p>
          <p style="margin: 0; color: #666; font-size: 13px;">Qty: ${item.quantity}</p>
        </div>
        <div style="font-weight: bold;">
          $${(item.price * item.quantity).toFixed(2)}
        </div>
      </div>
    `).join('') : '<p>No items found.</p>';

    const isMock = !process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_email@gmail.com';
    let transporter;

    if (isMock) {
      console.log("Using Mock Email Transporter (No valid credentials provided in .env)");
      transporter = {
        sendMail: async (options) => {
          console.log("--- MOCK EMAIL ---");
          console.log("To:", options.to);
          console.log("Subject:", options.subject);
          console.log("------------------");
          return { messageId: "mock-id-" + Date.now() };
        }
      };
    } else {
      transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
    }

    console.log("Sending email to:", email);

    // Calculate delivery date (7 days from today)
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 7);
    const formattedDeliveryDate = deliveryDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    let info = await transporter.sendMail({
      from: `"NexaStore" <${process.env.EMAIL_USER || 'no-reply@nexastore.com'}>`,
      to: email, 
      subject: "Your NexaStore Order Confirmation & Delivery Update", 
      text: `Hello ${name}!\n\nYour order has been successfully placed.\n\nTotal Paid: $${total}\nShipping to: ${orderDetails}\nEstimated Delivery: ${formattedDeliveryDate}`, 
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #8a2be2; text-align: center; border-bottom: 1px solid #eee; padding-bottom: 15px;">NexaStore</h2>
          <h3 style="color: #333;">Order Confirmed! 🎉</h3>
          <p>Hello <strong>${name}</strong>,</p>
          <p>Your order has been successfully placed. Here are your order details:</p>
          
          <div style="margin: 20px 0;">
            <h4 style="border-bottom: 1px solid #eee; padding-bottom: 10px; color: #555;">Purchased Items:</h4>
            ${itemsHtml}
          </div>

          <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>Total Paid:</strong> $${total}</p>
            <p style="margin: 5px 0;"><strong>Shipping To:</strong> ${orderDetails}</p>
            <p style="margin: 5px 0; color: #8a2be2;"><strong>Estimated Delivery:</strong> ${formattedDeliveryDate}</p>
          </div>
          <p style="color: #666; font-size: 14px; text-align: center; margin-top: 30px;">Thank you for shopping with us!</p>
        </div>
      `,
      attachments: attachments
    });

    console.log("Real Email successfully sent! ID: %s", info.messageId);
    
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Email send failed:", error);
    res.status(500).json({ error: error.message || 'Failed to send email' });
  }
});

app.post('/api/send-sms', async (req, res) => {
  try {
    const { phone, message } = req.body;
    
    const response = await fetch('https://textbelt.com/text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: phone,
        message: message,
        key: 'textbelt',
      })
    });
    
    const data = await response.json();
    res.status(200).json(data);
  } catch (error) {
    console.error("SMS send failed:", error);
    res.status(500).json({ error: 'Failed to send SMS' });
  }
});
const PORT = 3001;
app.listen(PORT, () => console.log(`Backend Server running on port ${PORT}`));

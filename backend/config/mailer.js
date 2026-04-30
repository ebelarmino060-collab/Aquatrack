const nodemailer = require('nodemailer');

let transporter = null;

/**
 * Create or return existing Gmail SMTP transporter
 */
function getTransporter() {
    if (transporter) return transporter;

    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD;

    if (!user || !pass || user === 'your-email@gmail.com' || pass === 'your-app-password-here') {
        return null;
    }

    transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass }
    });

    transporter.verify()
        .then(() => console.log('✅ Gmail SMTP ready —', user))
        .catch(err => {
            console.error('❌ Gmail SMTP auth failed:', err.message);
            transporter = null;
        });

    return transporter;
}

// Initialize on startup
getTransporter();

/**
 * Send "New Order Received" email notification to a seller.
 * Called ONLY after order is successfully saved in database.
 * Uses the seller's Gmail from their registration (stored in users table).
 *
 * @param {Object} params
 * @param {string} params.sellerEmail - Seller's email from DB (users.email)
 * @param {string} params.sellerName - Seller's full name
 * @param {string} params.buyerName - Buyer/customer full name
 * @param {number} params.orderId - Database order ID
 * @param {string} params.orderNumber - Order reference number (ORD-xxx)
 * @param {string} params.orderDate - Order creation timestamp
 * @param {Array} params.items - [{name, quantity, unit, price, subtotal}]
 * @param {number} params.totalPrice - Total price for this seller's items
 * @param {string} params.paymentMethod - Payment method used
 * @param {string} params.shippingAddress - Delivery address
 * @param {string} params.contactNumber - Buyer phone
 * @param {string} params.notes - Order notes
 */
async function sendOrderNotificationToSeller(params) {
    const {
        sellerEmail, sellerName, buyerName, orderId, orderNumber,
        orderDate, items, totalPrice, paymentMethod,
        shippingAddress, contactNumber, notes
    } = params;

    const transport = getTransporter();
    if (!transport) {
        console.warn('⚠️ Gmail not configured — skipping email to', sellerEmail);
        return { success: false, error: 'Gmail not configured' };
    }

    if (!sellerEmail) {
        console.warn('⚠️ No email address for seller — skipping notification');
        return { success: false, error: 'No seller email' };
    }

    // Format date/time
    const dateTime = new Date(orderDate).toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });

    // Build item rows for HTML table
    const itemRows = items.map((item, i) => `
        <tr style="background-color:${i % 2 === 0 ? '#ffffff' : '#f8fafc'};">
            <td style="padding:14px 16px;border-bottom:1px solid #e2e8f0;color:#1e293b;font-size:14px;font-weight:500;">${esc(item.name)}</td>
            <td style="padding:14px 16px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:14px;text-align:center;">${item.quantity} ${esc(item.unit || 'pc')}</td>
            <td style="padding:14px 16px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:14px;text-align:right;">₱${fmt(item.price)}</td>
            <td style="padding:14px 16px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:14px;text-align:right;font-weight:700;">₱${fmt(item.subtotal)}</td>
        </tr>`).join('\n');

    // Build item rows for plain text fallback
    const itemText = items.map((item, i) =>
        `  ${i + 1}. ${item.name} — Qty: ${item.quantity} ${item.unit || 'pc'} × ₱${fmt(item.price)} = ₱${fmt(item.subtotal)}`
    ).join('\n');

    // Plain text version
    const text = `
NEW ORDER RECEIVED
==================

Hello ${sellerName},

A new order has been placed on Aquatrack! Please review the order details below and process it as soon as possible.

ORDER DETAILS
─────────────
Order ID: ${orderId}
Order Number: ${orderNumber}
Date & Time: ${dateTime}
Payment Method: ${paymentMethod || 'Not specified'}

BUYER INFORMATION
─────────────────
Buyer Name: ${buyerName}
Contact Number: ${contactNumber || 'Not provided'}
Shipping Address: ${shippingAddress || 'Not provided'}
${notes ? 'Notes: ' + notes : ''}

ORDERED ITEMS
─────────────
${itemText}

TOTAL PRICE: ₱${fmt(totalPrice)}

Please log in to your Aquatrack seller dashboard to manage and fulfill this order.

— Aquatrack Fish Marketplace
    `.trim();

    // HTML email body
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Order Received</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;-webkit-font-smoothing:antialiased;">

<!-- Wrapper -->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:24px 0;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1),0 2px 4px -2px rgba(0,0,0,0.1);">

    <!-- Header Banner -->
    <tr>
        <td style="background:linear-gradient(135deg,#0d9488 0%,#0891b2 50%,#0284c7 100%);padding:40px 32px;text-align:center;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr><td align="center">
                    <div style="background:rgba(255,255,255,0.2);border-radius:50%;width:64px;height:64px;line-height:64px;text-align:center;margin:0 auto 16px;font-size:32px;">🐟</div>
                    <h1 style="color:#ffffff;margin:0 0 8px;font-size:26px;font-weight:800;letter-spacing:-0.5px;">New Order Received!</h1>
                    <p style="color:rgba(255,255,255,0.9);margin:0;font-size:15px;font-weight:400;">A buyer just placed an order for your products</p>
                </td></tr>
            </table>
        </td>
    </tr>

    <!-- Body -->
    <tr>
        <td style="padding:32px;">

            <!-- Greeting -->
            <p style="font-size:16px;color:#1e293b;margin:0 0 6px;">Hello <strong>${esc(sellerName)}</strong>,</p>
            <p style="font-size:14px;color:#64748b;margin:0 0 28px;line-height:1.7;">
                Great news! A new order has been placed on Aquatrack that includes your products. 
                Please review the complete order details below and prepare the items for fulfillment.
            </p>

            <!-- Order Details Card -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f0fdfa;border:1px solid #ccfbf1;border-radius:12px;margin-bottom:20px;">
                <tr><td style="padding:20px 24px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                        <tr><td colspan="2" style="padding-bottom:14px;">
                            <span style="font-size:18px;vertical-align:middle;">📋</span>
                            <strong style="font-size:16px;color:#0d9488;vertical-align:middle;margin-left:6px;">Order Details</strong>
                        </td></tr>
                        <tr>
                            <td style="padding:5px 0;color:#64748b;font-size:14px;width:140px;">Order ID</td>
                            <td style="padding:5px 0;font-size:14px;font-weight:700;color:#0d9488;">#${orderId}</td>
                        </tr>
                        <tr>
                            <td style="padding:5px 0;color:#64748b;font-size:14px;">Order Number</td>
                            <td style="padding:5px 0;font-size:14px;font-weight:600;color:#334155;">${esc(orderNumber)}</td>
                        </tr>
                        <tr>
                            <td style="padding:5px 0;color:#64748b;font-size:14px;">Date & Time</td>
                            <td style="padding:5px 0;font-size:14px;font-weight:500;color:#334155;">${dateTime}</td>
                        </tr>
                        <tr>
                            <td style="padding:5px 0;color:#64748b;font-size:14px;">Payment Method</td>
                            <td style="padding:5px 0;font-size:14px;font-weight:500;color:#334155;">${esc(paymentMethod || 'Not specified')}</td>
                        </tr>
                    </table>
                </td></tr>
            </table>

            <!-- Buyer Information Card -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eff6ff;border:1px solid #dbeafe;border-radius:12px;margin-bottom:20px;">
                <tr><td style="padding:20px 24px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                        <tr><td colspan="2" style="padding-bottom:14px;">
                            <span style="font-size:18px;vertical-align:middle;">👤</span>
                            <strong style="font-size:16px;color:#2563eb;vertical-align:middle;margin-left:6px;">Buyer Information</strong>
                        </td></tr>
                        <tr>
                            <td style="padding:5px 0;color:#64748b;font-size:14px;width:140px;">Buyer Name</td>
                            <td style="padding:5px 0;font-size:14px;font-weight:700;color:#1e293b;">${esc(buyerName)}</td>
                        </tr>
                        <tr>
                            <td style="padding:5px 0;color:#64748b;font-size:14px;">Contact Number</td>
                            <td style="padding:5px 0;font-size:14px;color:#334155;">${esc(contactNumber || 'Not provided')}</td>
                        </tr>
                        <tr>
                            <td style="padding:5px 0;color:#64748b;font-size:14px;">Shipping Address</td>
                            <td style="padding:5px 0;font-size:14px;color:#334155;">${esc(shippingAddress || 'Not provided')}</td>
                        </tr>
                        ${notes ? `<tr>
                            <td style="padding:5px 0;color:#64748b;font-size:14px;">Order Notes</td>
                            <td style="padding:5px 0;font-size:14px;color:#475569;font-style:italic;">${esc(notes)}</td>
                        </tr>` : ''}
                    </table>
                </td></tr>
            </table>

            <!-- Ordered Items -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
                <tr><td style="padding-bottom:14px;">
                    <span style="font-size:18px;vertical-align:middle;">🛒</span>
                    <strong style="font-size:16px;color:#1e293b;vertical-align:middle;margin-left:6px;">Ordered Items</strong>
                </td></tr>
                <tr><td>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;border-collapse:separate;">
                        <thead>
                            <tr style="background-color:#f8fafc;">
                                <th style="padding:12px 16px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#94a3b8;font-weight:700;border-bottom:2px solid #e2e8f0;">Product Name</th>
                                <th style="padding:12px 16px;text-align:center;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#94a3b8;font-weight:700;border-bottom:2px solid #e2e8f0;">Quantity</th>
                                <th style="padding:12px 16px;text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#94a3b8;font-weight:700;border-bottom:2px solid #e2e8f0;">Unit Price</th>
                                <th style="padding:12px 16px;text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#94a3b8;font-weight:700;border-bottom:2px solid #e2e8f0;">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemRows}
                        </tbody>
                    </table>
                </td></tr>
            </table>

            <!-- Total Price Box -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:2px solid #6ee7b7;border-radius:12px;margin-bottom:28px;">
                <tr><td style="padding:22px 24px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                            <td style="font-size:16px;font-weight:700;color:#065f46;">
                                <span style="font-size:20px;vertical-align:middle;">💰</span>
                                <span style="vertical-align:middle;margin-left:6px;">Total Order Price</span>
                            </td>
                            <td style="text-align:right;font-size:28px;font-weight:800;color:#059669;letter-spacing:-0.5px;">
                                ₱${fmt(totalPrice)}
                            </td>
                        </tr>
                    </table>
                </td></tr>
            </table>

            <!-- Action Message -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:8px;">
                <tr><td align="center">
                    <p style="font-size:14px;color:#64748b;margin:0 0 4px;line-height:1.6;">
                        Please log in to your <strong>Aquatrack Seller Dashboard</strong> to review and process this order.
                    </p>
                </td></tr>
            </table>

        </td>
    </tr>

    <!-- Footer -->
    <tr>
        <td style="background-color:#f8fafc;padding:20px 32px;border-top:1px solid #f1f5f9;text-align:center;">
            <p style="margin:0 0 4px;font-size:12px;color:#94a3b8;">This is an automated email notification from Aquatrack Fish Marketplace</p>
            <p style="margin:0;font-size:11px;color:#cbd5e1;">© ${new Date().getFullYear()} Aquatrack. All rights reserved.</p>
        </td>
    </tr>

</table>
</td></tr>
</table>

</body>
</html>`;

    try {
        const info = await transport.sendMail({
            from: `"Aquatrack Fish Marketplace" <${process.env.GMAIL_USER}>`,
            to: sellerEmail,
            subject: 'New Order Received',
            text: text,
            html: html
        });
        console.log(`📧 Email sent to ${sellerEmail} — Order #${orderId} — MessageId: ${info.messageId}`);
        return { success: true, messageId: info.messageId };
    } catch (err) {
        console.error(`❌ Failed to send email to ${sellerEmail} — Order #${orderId}:`, err.message);
        return { success: false, error: err.message };
    }
}

/** Escape HTML special characters */
function esc(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Format number to 2 decimal places */
function fmt(val) {
    return parseFloat(val).toFixed(2);
}

/**
 * Generic email sender for any email type (verification, password reset, etc.)
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML email body
 * @param {string} options.text - Plain text email body
 * @param {Function} callback - Callback function (err, info)
 */
function sendEmail(options, callback) {
    const transport = getTransporter();
    if (!transport) {
        console.warn('⚠️ Gmail not configured — skipping email to', options.to);
        return callback({ message: 'Gmail not configured' });
    }

    const mailOptions = {
        from: `"Aquatrack Fish Marketplace" <${process.env.GMAIL_USER}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text
    };

    transport.sendMail(mailOptions, (err, info) => {
        if (err) {
            console.error(`❌ Failed to send email to ${options.to}:`, err.message);
            return callback(err);
        }
        console.log(`📧 Email sent to ${options.to} — Subject: ${options.subject} — MessageId: ${info.messageId}`);
        callback(null, info);
    });
}

module.exports = { sendOrderNotificationToSeller, sendEmail };

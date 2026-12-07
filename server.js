require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/payments/initialize", async (req, res) => {
  try {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return res.status(500).json({ error: "Paystack is not configured yet." });

    const { email, name, phone, address, items, subtotal, deliveryFee, total } = req.body;
    if (!email || !name || !phone || !address || !Array.isArray(items) || !items.length) {
      return res.status(400).json({ error: "Please complete all customer and order details." });
    }

    // Prices are validated on the server; never trust totals sent by the browser.
    const menu = {
      "puff-puff": 1500,
      "spring-rolls": 3000,
      "samosas": 3000,
      "mosa": 2000,
      "chicken-pie": 2500,
      "small-chops-platter": 8000
    };
    let calculatedSubtotal = 0;
    for (const item of items) {
      const price = menu[item.id];
      const qty = Number(item.quantity);
      if (!price || !Number.isInteger(qty) || qty < 1 || qty > 50) {
        return res.status(400).json({ error: "An item or quantity in your cart is invalid." });
      }
      calculatedSubtotal += price * qty;
    }
    const fixedDelivery = 1500;
    const amount = calculatedSubtotal + fixedDelivery;

    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        amount: amount * 100,
        currency: "NGN",
        callback_url: `${req.protocol}://${req.get("host")}/payment/callback`,
        metadata: {
          customer_name: name,
          phone,
          address,
          order_items: items.map(i => ({ id: i.id, quantity: Number(i.quantity) })),
          subtotal: calculatedSubtotal,
          delivery_fee: fixedDelivery
        }
      })
    });
    const data = await response.json();
    if (!response.ok || !data.status) {
      return res.status(502).json({ error: data.message || "Could not start Paystack checkout." });
    }
    res.json({ authorization_url: data.data.authorization_url });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Payment could not be started. Please try again." });
  }
});

app.get("/payment/callback", async (req, res) => {
  const reference = req.query.reference;
  if (!reference) return res.redirect("/?payment=failed");
  try {
    const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` }
    });
    const result = await response.json();
    if (response.ok && result.status && result.data.status === "success") {
      const encoded = encodeURIComponent(JSON.stringify({
        reference,
        amount: result.data.amount / 100,
        customer: result.data.metadata?.customer_name || "",
        phone: result.data.metadata?.phone || "",
        address: result.data.metadata?.address || "",
        items: result.data.metadata?.order_items || []
      }));
      return res.redirect(`/?payment=success&order=${encoded}`);
    }
    res.redirect("/?payment=failed");
  } catch (error) {
    console.error(error);
    res.redirect("/?payment=failed");
  }
});

app.get("/api/config", (req, res) => {
  res.json({ whatsappNumber: process.env.BUSINESS_WHATSAPP_NUMBER || "" });
});

app.listen(PORT, () => console.log(`Halima Mahmud Chops is running at http://localhost:${PORT}`));

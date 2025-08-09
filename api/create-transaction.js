// api/create-transaction.js
import midtransClient from 'midtrans-client';

export default async function handler(req, res) {
  // ===== CORS Handling =====
  res.setHeader('Access-Control-Allow-Origin', 'https://eduai-generator.web.app/');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  // =========================

  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const SERVER_KEY = process.env.MIDTRANS_SERVER_KEY;

    if (!SERVER_KEY) {
      return res.status(500).json({ message: 'Server key tidak ditemukan di environment variables' });
    }

    const snap = new midtransClient.Snap({
      isProduction: true,
      serverKey: SERVER_KEY
    });

    const { orderId, grossAmount, customerName, customerEmail } = req.body;

    const parameter = {
      transaction_details: {
        order_id: orderId || `ORDER-${Date.now()}`,
        gross_amount: parseInt(grossAmount) || 10000
      },
      customer_details: {
        first_name: customerName || 'Guest',
        email: customerEmail || 'guest@example.com'
      }
    };

    const transaction = await snap.createTransaction(parameter);

    res.status(200).json({ token: transaction.token });

  } catch (error) {
    console.error('Midtrans Error:', error);
    res.status(500).json({ message: 'Gagal membuat transaksi', error: error.message });
  }
}

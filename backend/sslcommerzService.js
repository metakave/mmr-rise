import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env is loaded
try {
  const rootEnv = path.resolve(__dirname, '..', '.env');
  if (fs.existsSync(rootEnv)) {
    process.loadEnvFile(rootEnv);
  }
} catch (e) {
  // Ignore if already loaded or missing
}

export function getSslCommerzConfig() {
  const isLive = process.env.SSLCZ_IS_LIVE === 'true';
  const storeId = process.env.SSLCZ_STORE_ID || '';
  const storePasswd = process.env.SSLCZ_STORE_PASSWD || '';
  const baseUrl = isLive
    ? 'https://securepay.sslcommerz.com'
    : 'https://sandbox.sslcommerz.com';

  return { isLive, storeId, storePasswd, baseUrl };
}

/**
 * Initiates a payment session with SSLCommerz v4 API (Sandbox by default).
 * Falls back to a built-in Sandbox Simulator page if SSLCZ_STORE_ID/PASSWD are not yet configured.
 */
export async function initSslCommerzPayment(order, baseUrl) {
  const config = getSslCommerzConfig();

  const successUrl = `${baseUrl}/api/payments/sslcommerz/success`;
  const failUrl = `${baseUrl}/api/payments/sslcommerz/fail`;
  const cancelUrl = `${baseUrl}/api/payments/sslcommerz/cancel`;
  const ipnUrl = `${baseUrl}/api/payments/sslcommerz/ipn`;

  if (!config.storeId || !config.storePasswd) {
    return {
      status: 'SIMULATED',
      mode: 'sandbox-simulator',
      gatewayUrl: `${baseUrl}/api/payments/sslcommerz/sandbox-simulator?tran_id=${encodeURIComponent(order.tranId)}`,
      message: 'SSLCZ_STORE_ID / SSLCZ_STORE_PASSWD not configured in .env. Using built-in SSLCommerz Sandbox Simulator.'
    };
  }

  const formBody = new URLSearchParams({
    store_id: config.storeId,
    store_passwd: config.storePasswd,
    total_amount: String(order.totalAmount),
    currency: order.currency || 'BDT',
    tran_id: order.tranId,
    success_url: successUrl,
    fail_url: failUrl,
    cancel_url: cancelUrl,
    ipn_url: ipnUrl,
    shipping_method: 'NO',
    product_name: order.items.map(i => `${i.title} x${i.quantity}`).join(', ').slice(0, 250),
    product_category: 'Coaching Sessions',
    product_profile: 'non-physical-goods',
    cus_name: order.customer.name,
    cus_email: order.customer.email,
    cus_add1: order.customer.address || 'Dhaka, Bangladesh',
    cus_city: order.customer.city || 'Dhaka',
    cus_postcode: order.customer.postcode || '1212',
    cus_country: order.customer.country || 'Bangladesh',
    cus_phone: order.customer.phone,
    value_a: order.orderId,
    value_b: 'MMR Rise Coaching Session'
  });

  const response = await fetch(`${config.baseUrl}/gwprocess/v4/api.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formBody.toString()
  });

  const data = await response.json();

  if (data.status === 'SUCCESS' && data.GatewayPageURL) {
    return {
      status: 'SUCCESS',
      mode: config.isLive ? 'sslcommerz-live' : 'sslcommerz-sandbox',
      gatewayUrl: data.GatewayPageURL,
      sessionkey: data.sessionkey
    };
  }

  throw new Error(data.failedreason || 'SSLCommerz payment initialization failed');
}

/**
 * Validates a completed SSLCommerz transaction using the Validation API.
 */
export async function validateSslCommerzTransaction(valId) {
  const config = getSslCommerzConfig();
  if (!config.storeId || !config.storePasswd || !valId) {
    return { status: 'SIMULATED_VALID', val_id: valId || 'SIM-VAL' };
  }

  const url = `${config.baseUrl}/validator/api/validationserverAPI.php?val_id=${encodeURIComponent(valId)}&store_id=${encodeURIComponent(config.storeId)}&store_passwd=${encodeURIComponent(config.storePasswd)}&format=json`;
  const response = await fetch(url);
  return await response.json();
}

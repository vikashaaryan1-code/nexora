import { Router } from 'express';
import { z } from 'zod';
import { CurrencyCode } from '@agency/types';
import { PRICING_PLANS } from '../data/pricingPlans.js';
import { EXCHANGE_RATES_FROM_USD, db, recordAudit } from '../data/seedStore.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import {
  PaymentOrder,
  generatePaymentQrSvgDataUrl,
  getRegisteredGateways,
  paymentOrders,
} from '../payments/gatewayRegistry.js';
import { buildDocumentRecord } from '../utils/documentGenerator.js';

export const paymentRouter = Router();

// Public: inspect all supported & future-pluggable payment gateways
paymentRouter.get('/payments/gateways', (_req, res) => {
  const gateways = getRegisteredGateways();
  res.json({
    success: true,
    data: gateways,
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1', total: gateways.length },
    error: null,
  });
});

const checkoutSchema = z.object({
  gatewayId: z.enum(['upi_qr', 'razorpay', 'stripe', 'paypal', 'cashfree', 'phonepe', 'bank_wire']),
  invoiceId: z.string().optional(),
  planId: z.string().optional(),
  currency: z.enum(['USD', 'EUR', 'GBP', 'AED', 'INR']).default('INR'),
  discountPercent: z.number().min(0).max(50).optional(),
  couponCode: z.string().optional(),
});

paymentRouter.post('/payments/checkout', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-pay-err', api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message || 'Invalid checkout input.' },
    });
    return;
  }

  const user = req.user!;
  let amountMinor = 0;
  let currency: CurrencyCode = parsed.data.currency;
  let referenceNote = 'Agency OS Order';

  if (parsed.data.invoiceId) {
    const inv = db.invoices.find(
      (i) =>
        i.id === parsed.data.invoiceId &&
        i.tenantId === user.tenantId &&
        (!user.clientId || i.clientId === user.clientId)
    );
    if (!inv) {
      res.status(404).json({
        success: false,
        data: null,
        meta: { request_id: req.requestId || 'req-inv-404', api_version: 'v1' },
        error: { code: 'INVOICE_NOT_FOUND', message: 'Invoice not found for your account.' },
      });
      return;
    }
    amountMinor = inv.totalMinor;
    currency = inv.currency;
    referenceNote = `Invoice ${inv.invoiceNumber}`;
  } else if (parsed.data.planId) {
    const plan = PRICING_PLANS.find((p) => p.id === parsed.data.planId);
    if (!plan) {
      res.status(404).json({
        success: false,
        data: null,
        meta: { request_id: req.requestId || 'req-plan-404', api_version: 'v1' },
        error: { code: 'PLAN_NOT_FOUND', message: 'Pricing plan not found.' },
      });
      return;
    }
    const rate = EXCHANGE_RATES_FROM_USD[currency] ?? 1;
    const rawMinor = Math.round(plan.priceUsdMinor * rate);
    const discountPct = parsed.data.discountPercent ?? 0;
    amountMinor = Math.max(Math.round(rawMinor * (1 - discountPct / 100)), 0);
    referenceNote = parsed.data.couponCode
      ? `${plan.code} ${plan.name} (${parsed.data.couponCode} ${discountPct}% OFF)`
      : `${plan.code} ${plan.name}`;
  } else {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-pay-missing', api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: 'Either invoiceId or planId is required.' },
    });
    return;
  }

  const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const upiVpa = process.env.UPI_VPA || 'globalagencyos@okicici';
  const merchantName = encodeURIComponent(process.env.UPI_MERCHANT_NAME || 'Global Agency OS');
  const majorAmount = (amountMinor / 100).toFixed(2);
  const qrPayload = `upi://pay?pa=${upiVpa}&pn=${merchantName}&am=${majorAmount}&cu=${currency}&tn=${encodeURIComponent(referenceNote)}&tr=${orderId}`;
  const qrSvgDataUrl = generatePaymentQrSvgDataUrl(qrPayload);

  const order: PaymentOrder = {
    orderId,
    tenantId: user.tenantId,
    clientId: user.clientId,
    gatewayId: parsed.data.gatewayId,
    invoiceId: parsed.data.invoiceId,
    planId: parsed.data.planId,
    amountMinor,
    currency,
    status: 'pending',
    qrPayload,
    qrSvgDataUrl,
    checkoutUrl: `https://checkout.agencyos.local/${parsed.data.gatewayId}/${orderId}`,
    createdAt: new Date().toISOString(),
  };

  paymentOrders.set(orderId, order);
  recordAudit(user.tenantId, user.id, user.name, `payment.checkout_created.${parsed.data.gatewayId}`, 'payment_order', orderId);

  res.status(201).json({
    success: true,
    data: order,
    meta: { request_id: req.requestId || 'req-pay-ok', api_version: 'v1' },
    error: null,
  });
});

const verifySchema = z.object({
  orderId: z.string().min(3),
  transactionRef: z.string().optional(),
});

paymentRouter.post('/payments/verify', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = verifySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-ver-err', api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: 'orderId is required.' },
    });
    return;
  }

  const user = req.user!;
  const order = paymentOrders.get(parsed.data.orderId);
  if (!order || order.tenantId !== user.tenantId || (user.clientId && order.clientId !== user.clientId)) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-ord-404', api_version: 'v1' },
      error: { code: 'ORDER_NOT_FOUND', message: 'Payment order not found.' },
    });
    return;
  }

  order.status = 'paid';
  order.transactionRef = parsed.data.transactionRef?.trim() || `TXN-${Date.now()}`;
  order.paidAt = new Date().toISOString();

  if (order.invoiceId) {
    const inv = db.invoices.find((i) => i.id === order.invoiceId);
    if (inv) inv.status = 'paid';
  } else if (order.planId) {
    const plan = PRICING_PLANS.find((p) => p.id === order.planId);
    if (plan) {
      db.invoices.unshift({
        id: `inv-${Date.now()}`,
        tenantId: user.tenantId,
        clientId: user.clientId || 'client-a',
        clientName: user.name,
        invoiceNumber: `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
        currency: order.currency,
        subtotalMinor: order.amountMinor,
        taxMinor: 0,
        totalMinor: order.amountMinor,
        adSpendPassThroughMinor: 0,
        agencyFeeMinor: order.amountMinor,
        status: 'paid',
        dueDate: new Date().toISOString().slice(0, 10),
        issuedAt: new Date().toISOString().slice(0, 10),
      });

      const receiptDoc = buildDocumentRecord({
        tenantId: user.tenantId,
        clientId: user.clientId || 'client-a',
        documentType: 'payment_receipt',
        recipientName: user.name,
        recipientEmail: user.email,
        recipientRoleOrCompany: `${plan.name} (${order.gatewayId.toUpperCase()} Paid)`,
        currency: order.currency,
        amountMinor: order.amountMinor,
        metadata: {
          'Order ID': order.orderId,
          'Gateway': order.gatewayId.toUpperCase(),
          'Transaction Ref': order.transactionRef,
          'GSTIN / Tax ID': '27AABCN2027F1Z5',
        },
      });
      db.documents.unshift(receiptDoc);
    }
  }

  recordAudit(user.tenantId, user.id, user.name, `payment.verified.${order.gatewayId}`, 'payment_order', order.orderId);

  res.json({
    success: true,
    data: order,
    meta: { request_id: req.requestId || 'req-ver-ok', api_version: 'v1' },
    error: null,
  });
});

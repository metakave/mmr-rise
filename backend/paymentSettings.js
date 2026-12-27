import { readJsonCached, writeJsonCached } from './jsonCache.js';

export const PAYMENT_SETTINGS_FILE = 'payment-settings.json';

export const ALLOWED_FIELD_TYPES = ['text', 'number', 'date', 'tel', 'email', 'textarea'];

export const DEFAULT_PAYMENT_SETTINGS = {
  enabled: true,
  adminWhatsapp: '+8801714113030',
  adminWhatsappLabel: 'MMR Rise Admissions Admin',
  autoOpenWhatsapp: true,
  whatsappMessageIntro: 'New Course Enrollment & Manual Payment Submission',
  methods: [
    {
      id: 'bkash',
      name: 'bKash',
      accountNumber: '01714-113030',
      accountType: 'Personal (Send Money)',
      instructions: 'Send the exact course fee via bKash Send Money to the number above, then submit your Transaction ID and payment details below.',
      badgeColor: '#E2136E',
      enabled: true
    },
    {
      id: 'nagad',
      name: 'Nagad',
      accountNumber: '01714-113030',
      accountType: 'Personal (Send Money)',
      instructions: 'Send the exact course fee via Nagad Send Money to the number above, then submit your Transaction ID and payment details below.',
      badgeColor: '#F6921E',
      enabled: true
    },
    {
      id: 'rocket',
      name: 'Rocket',
      accountNumber: '01714-113030',
      accountType: 'Personal (Send Money)',
      instructions: 'Send the exact course fee via Rocket Send Money to the number above, then submit your Transaction ID and payment details below.',
      badgeColor: '#8C3494',
      enabled: true
    }
  ],
  fields: [
    {
      id: 'amount',
      label: 'Paid Amount (BDT)',
      type: 'number',
      placeholder: 'e.g. 25000',
      required: true,
      enabled: true,
      prefillCoursePrice: true
    },
    {
      id: 'transactionId',
      label: 'Transaction ID (TrxID)',
      type: 'text',
      placeholder: 'e.g. BGH7K92LMN',
      required: true,
      enabled: true,
      prefillCoursePrice: false
    },
    {
      id: 'paymentDate',
      label: 'Payment Date',
      type: 'date',
      placeholder: '',
      required: true,
      enabled: true,
      prefillCoursePrice: false
    },
    {
      id: 'senderPhone',
      label: 'Sender Phone Number',
      type: 'tel',
      placeholder: 'e.g. 017XXXXXXXX',
      required: true,
      enabled: true,
      prefillCoursePrice: false
    }
  ]
};

function slugKey(value, fallback) {
  const cleaned = String(value || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || fallback;
}

export function normalizeWhatsappDigits(raw) {
  const digits = String(raw || '').replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 11) {
    return `88${digits}`;
  }
  return digits;
}

export function normalizePaymentSettings(source) {
  const src = source && typeof source === 'object' && !Array.isArray(source) ? source : {};
  const rawMethods = Array.isArray(src.methods) ? src.methods : DEFAULT_PAYMENT_SETTINGS.methods;
  const rawFields = Array.isArray(src.fields) ? src.fields : DEFAULT_PAYMENT_SETTINGS.fields;

  const usedMethods = new Set();
  const methods = rawMethods.map((item, idx) => {
    const m = item && typeof item === 'object' ? item : {};
    let id = slugKey(m.id || m.name, `method_${idx + 1}`).toLowerCase();
    while (usedMethods.has(id)) id = `${id}_${idx + 1}`;
    usedMethods.add(id);
    const color = /^#[0-9a-fA-F]{3,8}$/.test(String(m.badgeColor || '').trim())
      ? String(m.badgeColor).trim()
      : '#026EDF';
    return {
      id,
      name: String(m.name || `Method ${idx + 1}`).trim(),
      accountNumber: String(m.accountNumber || '').trim(),
      accountType: String(m.accountType || 'Personal (Send Money)').trim(),
      instructions: String(m.instructions || '').trim(),
      badgeColor: color,
      enabled: m.enabled !== false
    };
  });

  const usedFields = new Set();
  const fields = rawFields.map((item, idx) => {
    const f = item && typeof item === 'object' ? item : {};
    let id = slugKey(f.id || f.label, `field_${idx + 1}`);
    while (usedFields.has(id)) id = `${id}_${idx + 1}`;
    usedFields.add(id);
    const type = ALLOWED_FIELD_TYPES.includes(String(f.type || '').trim())
      ? String(f.type).trim()
      : 'text';
    return {
      id,
      label: String(f.label || `Field ${idx + 1}`).trim(),
      type,
      placeholder: String(f.placeholder || '').trim(),
      required: f.required !== false,
      enabled: f.enabled !== false,
      prefillCoursePrice: f.prefillCoursePrice === true
    };
  });

  return {
    enabled: src.enabled !== false,
    adminWhatsapp: String(src.adminWhatsapp ?? DEFAULT_PAYMENT_SETTINGS.adminWhatsapp).trim(),
    adminWhatsappLabel: String(src.adminWhatsappLabel ?? DEFAULT_PAYMENT_SETTINGS.adminWhatsappLabel).trim(),
    autoOpenWhatsapp: src.autoOpenWhatsapp !== false,
    whatsappMessageIntro: String(src.whatsappMessageIntro ?? DEFAULT_PAYMENT_SETTINGS.whatsappMessageIntro).trim(),
    methods,
    fields
  };
}

export function getPaymentSettings(dataDir) {
  const existing = readJsonCached(dataDir, PAYMENT_SETTINGS_FILE, null);
  if (!existing) {
    const seeded = normalizePaymentSettings(DEFAULT_PAYMENT_SETTINGS);
    try {
      writeJsonCached(dataDir, PAYMENT_SETTINGS_FILE, seeded);
    } catch {
      // Read-only serverless fallback
    }
    return seeded;
  }
  return normalizePaymentSettings(existing);
}

export function getPublicPaymentSettings(dataDir) {
  const full = getPaymentSettings(dataDir);
  return {
    enabled: full.enabled,
    adminWhatsapp: full.adminWhatsapp,
    adminWhatsappLabel: full.adminWhatsappLabel,
    autoOpenWhatsapp: full.autoOpenWhatsapp,
    whatsappMessageIntro: full.whatsappMessageIntro,
    methods: full.methods.filter((m) => m.enabled !== false),
    fields: full.fields.filter((f) => f.enabled !== false)
  };
}

export function buildAdminWhatsappNotification(settings, enrollment) {
  const digits = normalizeWhatsappDigits(settings?.adminWhatsapp || '');
  if (!digits) {
    return { url: '', message: '', phone: '' };
  }
  const intro = settings?.whatsappMessageIntro || DEFAULT_PAYMENT_SETTINGS.whatsappMessageIntro;
  const lines = [
    `*${intro}*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `*Enrollment ID:* ${enrollment.id}`,
    enrollment.accessCode ? `*Access Code:* ${enrollment.accessCode}` : '',
    `*Course:* ${enrollment.courseTitle}`,
    `*Student:* ${enrollment.studentName}`,
    `*Email:* ${enrollment.email}`,
    `*Phone:* ${enrollment.phone}`,
    enrollment.organization && enrollment.organization !== 'Individual'
      ? `*Organization:* ${enrollment.organization}`
      : '',
    ``,
    `*Payment Details:*`,
    `*Method:* ${enrollment.paymentMethod || 'N/A'}`,
    enrollment.paymentAccountNumber ? `*Paid To:* ${enrollment.paymentAccountNumber}` : '',
    `*Course Fee:* ${enrollment.currency || 'BDT'} ${enrollment.courseFee ?? enrollment.amount ?? 0}`
  ];

  const submittedFields = Array.isArray(enrollment.paymentFields) ? enrollment.paymentFields : [];
  submittedFields.forEach((entry) => {
    if (entry && String(entry.value ?? '').trim() !== '') {
      lines.push(`*${entry.label}:* ${String(entry.value).trim()}`);
    }
  });

  if (enrollment.notes) {
    lines.push(``, `*Notes:* ${enrollment.notes}`);
  }
  lines.push(``, `Please review and approve this enrollment in MMR Rise CMS.`);

  const message = lines.filter((line, idx, arr) => {
    if (line !== '') return true;
    return idx > 0 && arr[idx - 1] !== '';
  }).join('\n');

  const url = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  return { url, message, phone: settings.adminWhatsapp };
}

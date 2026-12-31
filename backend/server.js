import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getSlotsForDate,
  generateGoogleCalendarUrl,
  generateIcsContent,
  isFriday,
  getWeekdayName,
  TIME_SLOTS_20MIN
} from './bookingService.js';
import { sendBookingEmails, sendContactNotification, getSiteOwnerEmail } from './emailService.js';
import { initSslCommerzPayment, validateSslCommerzTransaction } from './sslcommerzService.js';
import { registerCms, cmsRequireAuth } from './cmsApi.js';
import { formatDisplayDate } from './dateFormat.js';
import { trackConnectEvent, getConnectStats } from './connectAnalytics.js';
import { readJsonCached, writeJsonCached, flushJsonCache } from './jsonCache.js';
import {
  getPaymentSettings,
  getPublicPaymentSettings,
  buildAdminWhatsappNotification,
  normalizeWhatsappDigits
} from './paymentSettings.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');

// Automatically load .env if available
try {
  const rootEnv = path.resolve(__dirname, '..', '.env');
  if (fs.existsSync(rootEnv)) {
    process.loadEnvFile(rootEnv);
  } else if (fs.existsSync(path.resolve(__dirname, '.env'))) {
    process.loadEnvFile(path.resolve(__dirname, '.env'));
  }
} catch (e) {
  // Ignore if no .env
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '8mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  const privateGet = (
    req.path === '/api/contacts'
    || req.path === '/api/bookings'
    || req.path === '/api/bookings/emails'
  );
  if (
    req.method === 'GET'
    && req.path.startsWith('/api/')
    && !req.path.startsWith('/api/cms')
    && !req.path.startsWith('/api/analytics')
    && req.path !== '/api/health'
    && !privateGet
  ) {
    res.set('Cache-Control', 'public, max-age=15');
  }
  next();
});

registerCms(app, DATA_DIR);

const readJson = (filename) => readJsonCached(DATA_DIR, filename, null);

const writeJson = (filename, data, options = {}) => {
  try {
    writeJsonCached(DATA_DIR, filename, data, options);
  } catch (err) {
    console.warn(`Write to ${filename} skipped on read-only serverless filesystem:`, err.message);
  }
};

const bumpViews = (filename, predicate) => {
  const rows = readJson(filename) || [];
  const item = rows.find(predicate);
  if (!item) return null;
  item.views = Math.max(0, Math.floor(Number(item.views) || 0)) + 1;
  writeJson(filename, rows, { deferMs: 750 });
  return item;
};

process.on('exit', () => flushJsonCache(DATA_DIR));
process.on('SIGINT', () => {
  flushJsonCache(DATA_DIR);
  process.exit(0);
});
process.on('SIGTERM', () => {
  flushJsonCache(DATA_DIR);
  process.exit(0);
});

// 1. Health check & Root
app.get('/api/health', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ status: 'ok', service: 'MMR Rise API', timestamp: new Date().toISOString() });
});

// 2. Profile & About MMR
app.get('/api/profile', (req, res) => {
  const profile = readJson('profile.json') || {};
  const stats = Array.isArray(profile.stats)
    ? profile.stats
      .filter((item) => item && item.visible !== false && String(item.value || '').trim())
      .map((item) => ({
        label: String(item.label || '').trim(),
        value: String(item.value || '').trim(),
        visible: true
      }))
    : Object.entries(profile.stats || {}).map(([key, value]) => ({
      label: key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase()),
      value: String(value || ''),
      visible: true
    }));
  res.json({
    ...profile,
    image: profile.image || profile.portrait || '',
    youtubeUrl: profile.youtubeUrl || '',
    showYoutube: profile.showYoutube === true,
    youtubeThumbnail: profile.youtubeThumbnail || '',
    useYoutubeThumbnail: profile.useYoutubeThumbnail === true,
    stats
  });
});


// 3. Consulting Services
app.get('/api/services', (req, res) => {
  const services = (readJson('services.json') || []).filter((item) => item && item.published !== false);
  res.json(services);
});

app.get('/api/services/:id', (req, res) => {
  const services = readJson('services.json') || [];
  const service = services.find((s) => s && s.id === req.params.id && s.published !== false);
  if (!service) return res.status(404).json({ error: 'Service not found' });
  res.json(service);
});

app.post('/api/services/:id/view', (req, res) => {
  const id = String(req.params.id || '').trim();
  const service = bumpViews('services.json', (item) => item && item.id === id && item.published !== false);
  if (!service) return res.status(404).json({ error: 'Service not found' });
  res.json({ id: service.id, views: service.views });
});

// 4. Courses (Online & Offline)
const sanitizePublicCourse = (course) => {
  if (!course || typeof course !== 'object') return course;
  const { accessUrl, accessVideoUrl, accessInstructions, ...rest } = course;
  return {
    ...rest,
    hasAccessContent: Boolean(
      String(accessUrl || '').trim()
      || String(accessVideoUrl || '').trim()
      || String(accessInstructions || '').trim()
    )
  };
};

app.get('/api/courses', (req, res) => {
  const courses = (readJson('courses.json') || [])
    .filter((item) => item && item.published !== false)
    .map(sanitizePublicCourse);
  res.json(courses);
});

// 4a. Public Manual Payment Settings (bKash, Nagad, Rocket, custom fields, admin WhatsApp)
app.get('/api/payment-settings', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(getPublicPaymentSettings(DATA_DIR));
});

// 4b. Corporate Training Portfolio (24 Programs)
app.get('/api/training-portfolio', (req, res) => {
  const programs = (readJson('training-portfolio.json') || []).filter((item) => item && item.published !== false);
  res.json(programs);
});

app.post('/api/training-portfolio/:id/view', (req, res) => {
  const id = String(req.params.id || '').trim();
  const item = bumpViews('training-portfolio.json', (entry) => entry && entry.id === id && entry.published !== false);
  if (!item) return res.status(404).json({ error: 'Training program not found' });
  res.json({ id: item.id, views: item.views });
});

app.get('/api/courses/:id', (req, res) => {
  const courses = readJson('courses.json') || [];
  const course = courses.find((c) => c && c.id === req.params.id && c.published !== false);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  res.json(sanitizePublicCourse(course));
});

app.post('/api/courses/:id/view', (req, res) => {
  const id = String(req.params.id || '').trim();
  const course = bumpViews('courses.json', (item) => item && item.id === id && item.published !== false);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  res.json({ id: course.id, views: course.views });
});

app.post('/api/courses/enroll', (req, res) => {
  const {
    courseId,
    studentName,
    email,
    phone,
    organization,
    preferredFormat,
    notes,
    paymentMethodId,
    paymentFields
  } = req.body || {};

  const cleanName = String(studentName || '').trim();
  const cleanEmail = String(email || '').trim();
  const cleanPhone = String(phone || '').trim();
  if (!courseId || !cleanName || !cleanEmail || !cleanPhone) {
    return res.status(400).json({ error: 'Missing required enrollment details (courseId, studentName, email, phone).' });
  }

  const courses = readJson('courses.json') || [];
  const course = courses.find((c) => c && c.id === courseId && c.published !== false);
  if (!course) return res.status(404).json({ error: 'Course not found.' });

  const settings = getPaymentSettings(DATA_DIR);
  const enabledMethods = settings.methods.filter((m) => m.enabled !== false);
  const enabledFields = settings.fields.filter((f) => f.enabled !== false);
  const courseFee = course.showFree
    ? 0
    : ((Number(course.discountPrice) > 0 ? Number(course.discountPrice) : Number(course.price)) || 0);
  const requiresManualPayment = settings.enabled && enabledMethods.length > 0 && courseFee > 0;

  let selectedMethod = null;
  const submittedFieldValues = paymentFields && typeof paymentFields === 'object' ? paymentFields : {};
  const recordedFields = [];

  if (requiresManualPayment) {
    selectedMethod = enabledMethods.find((m) => m.id === String(paymentMethodId || '').trim().toLowerCase());
    if (!selectedMethod) {
      return res.status(400).json({ error: 'Please select a valid payment method (e.g. bKash, Nagad, Rocket).' });
    }
    for (const field of enabledFields) {
      const rawVal = submittedFieldValues[field.id];
      const val = rawVal == null ? '' : String(rawVal).trim();
      if (field.required && !val) {
        return res.status(400).json({ error: `Please enter ${field.label}.` });
      }
      if (val !== '') {
        recordedFields.push({
          id: field.id,
          label: field.label,
          type: field.type,
          value: val
        });
      }
    }
  } else if (paymentMethodId) {
    selectedMethod = enabledMethods.find((m) => m.id === String(paymentMethodId).trim().toLowerCase()) || null;
  }

  const findFieldValue = (ids) => {
    const found = recordedFields.find((f) => ids.includes(f.id.toLowerCase()));
    return found ? found.value : '';
  };

  const paidAmountRaw = findFieldValue(['amount', 'paidamount', 'paid_amount']);
  const paidAmountNum = paidAmountRaw !== '' && !Number.isNaN(Number(paidAmountRaw))
    ? Number(paidAmountRaw)
    : courseFee;
  const transactionId = findFieldValue(['transactionid', 'transaction_id', 'trxid', 'trx_id']);
  const paymentDate = findFieldValue(['paymentdate', 'payment_date', 'date']);
  const senderPhone = findFieldValue(['senderphone', 'sender_phone', 'phonenumber', 'phone_number', 'phone']);

  const now = Date.now();
  const accessCode = `MMR-${String(now).slice(-6)}`;
  const enrollmentsFile = 'enrollments.json';
  const enrollments = readJson(enrollmentsFile) || [];
  const isFree = courseFee === 0;

  const newEnrollment = {
    id: `ENR-${now}`,
    accessCode,
    courseId,
    courseTitle: course.title,
    studentName: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    organization: String(organization || 'Individual').trim() || 'Individual',
    preferredFormat: String(preferredFormat || course.deliveryMode || '').trim(),
    courseFee,
    amount: paidAmountNum,
    paidAmount: paidAmountNum,
    currency: course.currency || 'BDT',
    paymentMethodId: selectedMethod ? selectedMethod.id : (isFree ? 'free' : ''),
    paymentMethod: selectedMethod ? selectedMethod.name : (isFree ? 'Free Enrollment' : 'Manual'),
    paymentAccountNumber: selectedMethod ? selectedMethod.accountNumber : '',
    transactionId,
    paymentDate,
    senderPhone,
    paymentFields: recordedFields,
    paymentStatus: isFree ? 'Free Enrollment' : 'Pending Verification',
    status: isFree ? 'Approved' : 'Pending Approval',
    accessGranted: isFree,
    approvedAt: isFree ? new Date().toISOString() : '',
    notes: String(notes || '').trim(),
    createdAt: new Date().toISOString()
  };

  enrollments.unshift(newEnrollment);
  writeJson(enrollmentsFile, enrollments);

  const wa = buildAdminWhatsappNotification(settings, newEnrollment);

  res.status(201).json({
    message: isFree
      ? 'Enrollment confirmed! Your course access is now active.'
      : 'Payment details submitted! Once our CMS admin verifies and approves your payment, your course access will be unlocked.',
    enrollment: newEnrollment,
    adminWhatsappUrl: wa.url,
    adminWhatsappPhone: wa.phone,
    adminWhatsappLabel: settings.adminWhatsappLabel,
    adminWhatsappMessage: wa.message,
    autoOpenWhatsapp: settings.autoOpenWhatsapp === true
  });
});

// 4c. Verify Course Access Status (Unlocks Course Portal & Materials only after CMS Approval)
app.post('/api/courses/access', (req, res) => {
  res.set('Cache-Control', 'no-store');
  const courseId = String(req.body?.courseId || '').trim();
  const query = String(req.body?.identifier || req.body?.email || req.body?.enrollmentId || req.body?.phone || '').trim();
  if (!courseId || !query) {
    return res.status(400).json({ error: 'Enter your email address, phone number, or Enrollment ID.' });
  }

  const courses = readJson('courses.json') || [];
  const course = courses.find((c) => c && c.id === courseId && c.published !== false);
  if (!course) return res.status(404).json({ error: 'Course not found.' });

  const qLower = query.toLowerCase();
  const qDigits = normalizeWhatsappDigits(query);

  const enrollments = (readJson('enrollments.json') || []).filter((item) => item && item.courseId === courseId);
  const matches = enrollments.filter((item) => {
    const byEmail = String(item.email || '').trim().toLowerCase() === qLower;
    const byId = String(item.id || '').trim().toLowerCase() === qLower;
    const byCode = String(item.accessCode || '').trim().toLowerCase() === qLower;
    const byPhone = qDigits.length >= 9 && (
      normalizeWhatsappDigits(item.phone) === qDigits
      || normalizeWhatsappDigits(item.senderPhone) === qDigits
    );
    return byEmail || byId || byCode || byPhone;
  });

  if (!matches.length) {
    return res.json({
      found: false,
      accessGranted: false,
      message: 'No enrollment found for this course with that email, phone, or Enrollment ID.'
    });
  }

  const isApproved = (item) => item.accessGranted === true || String(item.status || '').toLowerCase() === 'approved';
  const sorted = [...matches].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  const chosen = sorted.find(isApproved) || sorted[0];
  const granted = isApproved(chosen);

  const settings = getPaymentSettings(DATA_DIR);
  const wa = buildAdminWhatsappNotification(settings, chosen);

  if (!granted) {
    return res.json({
      found: true,
      accessGranted: false,
      status: chosen.status || 'Pending Approval',
      paymentStatus: chosen.paymentStatus || 'Pending Verification',
      enrollment: {
        id: chosen.id,
        accessCode: chosen.accessCode || '',
        studentName: chosen.studentName,
        email: chosen.email,
        courseTitle: chosen.courseTitle,
        paymentMethod: chosen.paymentMethod || '',
        amount: chosen.amount,
        currency: chosen.currency || 'BDT',
        transactionId: chosen.transactionId || '',
        paymentDate: chosen.paymentDate || '',
        createdAt: chosen.createdAt
      },
      adminWhatsappUrl: wa.url,
      adminWhatsappPhone: wa.phone,
      message: String(chosen.status || '').toLowerCase() === 'rejected'
        ? 'This payment submission was not approved. Please contact our admissions admin on WhatsApp for assistance.'
        : 'Your payment submission is currently pending admin verification. Once approved in CMS, your course access will unlock here automatically.'
    });
  }

  return res.json({
    found: true,
    accessGranted: true,
    status: chosen.status || 'Approved',
    paymentStatus: chosen.paymentStatus || 'Verified & Approved',
    enrollment: {
      id: chosen.id,
      accessCode: chosen.accessCode || '',
      studentName: chosen.studentName,
      email: chosen.email,
      courseTitle: chosen.courseTitle,
      paymentMethod: chosen.paymentMethod || '',
      amount: chosen.amount,
      currency: chosen.currency || 'BDT',
      transactionId: chosen.transactionId || '',
      approvedAt: chosen.approvedAt || chosen.updatedAt || chosen.createdAt,
      accessNote: chosen.accessNote || ''
    },
    courseAccess: {
      accessUrl: chosen.accessUrl || course.accessUrl || '',
      accessVideoUrl: course.accessVideoUrl || course.youtubeUrl || '',
      accessInstructions: chosen.accessNote || course.accessInstructions || `Welcome to ${course.title}! Your seat is confirmed for ${course.upcomingBatch || 'the upcoming cohort'} (${course.platform || course.deliveryMode}).`,
      platform: course.platform || '',
      upcomingBatch: course.upcomingBatch || '',
      deliveryMode: course.deliveryMode || '',
      features: Array.isArray(course.features) ? course.features : []
    }
  });
});

// 5. Booking Slots & 20-Minute Executive Advisory Scheduling
// GET slots for a specific date (Saturday - Thursday, 9 AM - 9 PM BST)
app.get('/api/bookings/slots', (req, res) => {
  let dateStr = req.query.date;
  if (!dateStr) {
    // Default to today or next Saturday if today is Friday
    const now = new Date();
    // Offset for Bangladesh Standard Time (UTC+6)
    const bstTime = new Date(now.getTime() + (6 * 60 + now.getTimezoneOffset()) * 60000);
    dateStr = bstTime.toISOString().split('T')[0];
  }

  const bookings = readJson('bookings.json') || [];
  const result = getSlotsForDate(dateStr, bookings);
  res.json(result);
});

// Legacy / Convenience endpoint with package list
app.get('/api/bookings/available-slots', (req, res) => {
  const dateStr = req.query.date || new Date().toISOString().split('T')[0];
  const bookings = readJson('bookings.json') || [];
  const slotData = getSlotsForDate(dateStr, bookings);

  const packages = [
    {
      id: 'pkg-20min-advisory',
      name: '20-Minute Strategic Consultation',
      duration: '20 Minutes',
      price: 5000,
      currency: 'BDT',
      badge: '20-Min Slot',
      description: 'Focused, high-impact 1-on-1 strategic session with Mukhlesur Rahman on leadership decisions, PMO bottlenecks, or corporate challenges.'
    },
    {
      id: 'pkg-discovery',
      name: 'Discovery Conversation',
      duration: '45 - 60 Minutes',
      price: 8000,
      currency: 'BDT',
      badge: 'Step 01: Discovery',
      description: 'Comprehensive initial conversation to understand the leader, team dynamics, and business context, then agree on scope, outcomes, and measures of success.'
    },
    {
      id: 'pkg-executive',
      name: '1-on-1 Executive Coaching Session',
      duration: '60 - 90 Minutes',
      price: 15000,
      currency: 'BDT',
      badge: 'ICF Executive Coaching',
      description: 'Confidential 1:1 structured engagement with Mukhlesur Rahman on leadership presence, decision-making, stakeholder influence, and leading the leadership team.'
    }
  ];

  res.json({
    date: slotData.date,
    weekday: slotData.weekday,
    isFriday: slotData.isFriday,
    slots: slotData.slots,
    packages
  });
});

app.post('/api/bookings', async (req, res) => {
  const {
    packageId,
    packageName,
    clientName,
    clientEmail,
    clientPhone,
    organization,
    date,
    timeSlot,
    engagementType,
    mode,
    paymentMethod,
    notes,
    topicOfInterest,
    fee
  } = req.body;

  if (!clientName || !clientEmail || !clientPhone || !date || !timeSlot) {
    return res.status(400).json({ error: 'Missing mandatory booking fields (clientName, clientEmail, clientPhone, date, timeSlot)' });
  }

  // 1. Strict Day Rule: Saturday to Thursday only. Friday is NOT available.
  if (isFriday(date)) {
    return res.status(400).json({
      error: 'Fridays are non-working days. MMR Rise advisory operates Saturday through Thursday from 9:00 AM to 9:00 PM.'
    });
  }

  const bookings = readJson('bookings.json') || [];

  // 2. Prevent Double Booking
  const conflict = bookings.find(b => b.date === date && b.timeSlot === timeSlot && b.status !== 'Cancelled');
  if (conflict) {
    return res.status(409).json({
      error: `The ${timeSlot} slot on ${date} (${getWeekdayName(date)}) has already been booked. Please select another slot.`
    });
  }

  const newBooking = {
    id: `BK-${Date.now()}`,
    packageId: packageId || 'pkg-20min-advisory',
    packageName: packageName || '20-Minute Strategic Consultation',
    clientName: clientName.trim(),
    clientEmail: clientEmail.trim(),
    clientPhone: clientPhone.trim(),
    organization: organization ? organization.trim() : 'Individual / Confidential',
    date,
    weekday: getWeekdayName(date),
    timeSlot,
    duration: '20 Minutes',
    engagementType: String(engagementType || 'Coaching').trim() || 'Coaching',
    mode: mode || 'Virtual (Google Meet / Zoom)',
    fee: fee || 5000,
    currency: 'BDT',
    paymentMethod: paymentMethod || 'bKash Merchant Pay',
    paymentStatus: 'Pending Verification',
    status: 'Confirmed',
    notes: notes || topicOfInterest || '',
    source: String(req.body?.source || 'website').trim() || 'website',
    createdAt: new Date().toISOString()
  };

  newBooking.googleCalendarUrl = generateGoogleCalendarUrl(newBooking);
  newBooking.calendarIcsUrl = `/api/bookings/${newBooking.id}/calendar.ics`;

  bookings.unshift(newBooking);
  writeJson('bookings.json', bookings);
  if (newBooking.source === 'connect') {
    trackConnectEvent('booking_submit', { source: 'connect', label: newBooking.id });
  }

  // 4. Trigger Email Notification to Site Owner (with Google Calendar & Confirm button) and Client
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  sendBookingEmails(newBooking, baseUrl).catch(err => {
    console.error('[Email Notification Error]:', err.message);
  });

  const hostEmail = getSiteOwnerEmail();
  res.status(201).json({
    message: 'Your 20-minute consultation has been scheduled successfully! An email notification has been dispatched with Google Calendar integration.',
    hostEmail,
    booking: { ...newBooking, hostEmail }
  });
});

// Download .ics iCalendar invite file
app.get('/api/bookings/:id/calendar.ics', (req, res) => {
  const bookings = readJson('bookings.json') || [];
  const booking = bookings.find(b => b.id === req.params.id);
  if (!booking) return res.status(404).send('Booking not found');

  const ics = generateIcsContent(booking);
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="MMR-Rise-${booking.id}.ics"`);
  res.send(ics);
});

// Direct redirect to Google Calendar
app.get('/api/bookings/:id/gcal', (req, res) => {
  const bookings = readJson('bookings.json') || [];
  const booking = bookings.find(b => b.id === req.params.id);
  if (!booking) return res.status(404).send('Booking not found');

  const gcalUrl = generateGoogleCalendarUrl(booking);
  res.redirect(gcalUrl);
});

// Site Owner 1-Click Confirmation Landing Page
app.get('/api/bookings/confirm/:id', (req, res) => {
  const bookings = readJson('bookings.json') || [];
  const booking = bookings.find(b => b.id === req.params.id);
  if (!booking) return res.status(404).send('Booking not found');

  booking.status = 'Confirmed';
  booking.hostConfirmedAt = new Date().toISOString();
  writeJson('bookings.json', bookings);

  const gcalUrl = generateGoogleCalendarUrl(booking);

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <title>Booking Confirmed | MMR Rise Executive Advisory</title>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #060e1c; color: #ffffff; margin: 0; padding: 32px 16px; display: flex; align-items: center; justify-content: center; min-height: 90vh; }
        .card { max-width: 580px; width: 100%; background: #0a1931; border: 1px solid #1f74b9; border-radius: 24px; padding: 36px; box-shadow: 0 20px 40px rgba(0,0,0,0.4); text-align: center; }
        .badge { display: inline-block; background: rgba(244, 149, 29, 0.2); color: #f4951d; border: 1px solid rgba(244, 149, 29, 0.4); padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
        h1 { margin: 16px 0 8px; font-size: 24px; color: #ffffff; }
        p.subtitle { color: #94a3b8; font-size: 14px; margin-bottom: 24px; }
        .box { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 20px; text-align: left; font-size: 13px; line-height: 1.8; margin-bottom: 24px; }
        .box strong { color: #f4951d; }
        .actions { display: flex; flex-direction: column; gap: 12px; }
        .btn-gcal { background: #1a73e8; color: #ffffff; text-decoration: none; padding: 14px 24px; border-radius: 12px; font-weight: 700; font-size: 14px; display: block; box-shadow: 0 4px 12px rgba(26,115,232,0.4); }
        .btn-ics { background: rgba(255,255,255,0.08); color: #e2e8f0; text-decoration: none; padding: 12px 24px; border-radius: 12px; font-size: 13px; display: block; border: 1px solid rgba(255,255,255,0.15); }
      </style>
    </head>
    <body>
      <div class="card">
        <span class="badge">Session Confirmed & Approved</span>
        <h1>Executive Consultation Confirmed</h1>
        <p class="subtitle">The 20-minute session has been confirmed in the MMR Rise system.</p>
        
        <div class="box">
          <div>Client: <strong>${booking.clientName}</strong></div>
          <div>Date: <strong>${formatDisplayDate(booking.date) || booking.date} (${booking.weekday || 'Sat-Thu'})</strong></div>
          <div>Time: <strong>${booking.timeSlot}</strong> (20 Minutes)</div>
          <div>Email: <strong>${booking.clientEmail}</strong> &bull; Phone: <strong>${booking.clientPhone}</strong></div>
          <div>Engagement: <strong>${booking.engagementType || 'Coaching'}</strong></div>
          <div>Mode: <strong>${booking.mode}</strong></div>
          <div>Agenda: <em>${booking.notes || 'General Executive Advisory'}</em></div>
          <div>Booking ID: <code>${booking.id}</code></div>
        </div>

        <div class="actions">
          <a href="${gcalUrl}" target="_blank" class="btn-gcal">
            📅 Add to Your Google Calendar
          </a>
          <a href="/api/bookings/${booking.id}/calendar.ics" class="btn-ics">
            📥 Download .ICS Calendar Invite
          </a>
        </div>
      </div>
    </body>
    </html>
  `);
});

app.get('/api/bookings/emails', cmsRequireAuth, (req, res) => {
  res.set('Cache-Control', 'no-store');
  const emailLogs = readJson('email-logs.json') || [];
  res.json(emailLogs);
});

app.get('/api/bookings', cmsRequireAuth, (req, res) => {
  res.set('Cache-Control', 'no-store');
  const bookings = readJson('bookings.json') || [];
  res.json(bookings);
});

// 6. Speaking Engagements
app.get('/api/speaking', (req, res) => {
  const speaking = (readJson('speaking.json') || []).filter((item) => item && item.published !== false);
  res.json(speaking);
});

app.post('/api/speaking/:id/view', (req, res) => {
  const id = String(req.params.id || '').trim();
  const item = bumpViews('speaking.json', (entry) => entry && entry.id === id && entry.published !== false);
  if (!item) return res.status(404).json({ error: 'Speaking topic not found' });
  res.json({ id: item.id, views: item.views });
});

app.post('/api/speaking/request', (req, res) => {
  const { organizerName, email, phone, organization, eventName, eventDate, location, topic, expectedAttendees, notes } = req.body;
  if (!organizerName || !email || !eventName || !eventDate) {
    return res.status(400).json({ error: 'Missing required speaking request information' });
  }

  const requestsFile = 'speaking_requests.json';
  const requests = readJson(requestsFile) || [];
  const newRequest = {
    id: `SPK-${Date.now()}`,
    organizerName,
    email,
    phone,
    organization,
    eventName,
    eventDate,
    location: location || 'Dhaka / Virtual',
    topic: topic || 'Custom Keynote Topic',
    expectedAttendees: expectedAttendees || '100+',
    notes: notes || '',
    status: 'In Review',
    createdAt: new Date().toISOString()
  };

  requests.unshift(newRequest);
  writeJson(requestsFile, requests);

  res.status(201).json({
    message: 'Speaking engagement inquiry submitted! MMR Rise speaker management will reach out within 24 hours.',
    request: newRequest
  });
});

// 7. Media & Press
app.get('/api/media', (req, res) => {
  const media = (readJson('media.json') || []).filter((item) => item && item.published !== false);
  res.json(media);
});

app.post('/api/media/:id/view', (req, res) => {
  const id = String(req.params.id || '').trim();
  const item = bumpViews('media.json', (entry) => entry && entry.id === id && entry.published !== false);
  if (!item) return res.status(404).json({ error: 'Media item not found' });
  res.json({ id: item.id, views: item.views });
});

// 8. FAQs
app.get('/api/faqs', (req, res) => {
  const faqs = (readJson('faqs.json') || []).filter((item) => item && item.published !== false);
  res.json(faqs);
});

app.post('/api/faqs/:id/view', (req, res) => {
  const id = String(req.params.id || '').trim();
  const item = bumpViews('faqs.json', (entry) => entry && entry.id === id && entry.published !== false);
  if (!item) return res.status(404).json({ error: 'FAQ not found' });
  res.json({ id: item.id, views: item.views });
});

// 9. Contact Inquiries
app.get('/api/contacts', cmsRequireAuth, (req, res) => {
  res.set('Cache-Control', 'no-store');
  const contacts = readJson('contacts.json') || [];
  res.json(contacts);
});

app.post('/api/analytics/connect', (req, res) => {
  const result = trackConnectEvent(req.body?.event, {
    source: req.body?.source,
    label: req.body?.label
  });
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

app.get('/api/analytics/connect', (req, res) => {
  res.json(getConnectStats());
});

app.post('/api/contact', (req, res) => {
  const { name, email, phone, subject, serviceInterest, message, organization, role, source } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' });
  }

  const contacts = readJson('contacts.json') || [];
  const origin = String(source || 'website').trim() || 'website';
  const newContact = {
    id: `MSG-${Date.now()}`,
    name,
    email,
    phone: phone || '',
    organization: organization || '',
    role: role || '',
    subject: subject || 'General Consultation Inquiry',
    serviceInterest: serviceInterest || 'General',
    message,
    status: 'Unread',
    source: origin,
    createdAt: new Date().toISOString()
  };

  contacts.unshift(newContact);
  writeJson('contacts.json', contacts);
  if (origin === 'connect') {
    trackConnectEvent('message_submit', { source: 'connect', label: newContact.id });
  }

  // Dispatch email notification to site owner asynchronously
  sendContactNotification(newContact).catch(err => {
    console.error('[Contact Email] Error sending inquiry notification:', err.message);
  });

  res.status(201).json({
    message: 'Thank you for reaching out to MMR Rise. Mukhlesur Rahman’s executive office has received your message and will get back to you shortly.',
    contact: newContact
  });
});

// ==========================================
// 7. Virtual Products & SSLCommerz Checkout
// ==========================================
app.post('/api/products/:id/view', (req, res) => {
  const id = String(req.params.id || '').trim();
  const item = bumpViews('products.json', (entry) => entry && entry.id === id && entry.published !== false);
  if (!item) return res.status(404).json({ error: 'Product not found' });
  res.json({ id: item.id, views: item.views });
});

app.get('/api/products', (req, res) => {
  const products = (readJson('products.json') || []).filter((item) => item && item.published !== false);
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const products = readJson('products.json') || [];
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

app.get('/api/orders/:tranId', (req, res) => {
  const orders = readJson('orders.json') || [];
  const order = orders.find(o => o.tranId === req.params.tranId || o.orderId === req.params.tranId);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

// Initialize SSLCommerz Payment Session (Sandbox Mode)
app.post('/api/payments/sslcommerz/init', async (req, res) => {
  try {
    const { items, customer } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty.' });
    }
    if (!customer || !customer.name || !customer.email || !customer.phone) {
      return res.status(400).json({ error: 'Customer name, email, and phone are required.' });
    }

    const products = readJson('products.json') || [];
    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = products.find(p => p.id === item.productId || p.id === item.id);
      if (!product) {
        return res.status(400).json({ error: `Invalid product in cart: ${item.productId || item.id}` });
      }
      const qty = Math.max(1, Math.min(20, parseInt(item.quantity, 10) || 1));
      const lineTotal = product.price * qty;
      totalAmount += lineTotal;
      verifiedItems.push({
        id: product.id,
        title: product.title,
        type: product.type,
        unitPrice: product.price,
        quantity: qty,
        lineTotal,
        currency: product.currency
      });
    }

    const now = Date.now();
    const order = {
      orderId: `ORD-${now}`,
      tranId: `MMRCZ-${now}`,
      items: verifiedItems,
      totalAmount,
      currency: 'BDT',
      customer: {
        name: customer.name.trim(),
        email: customer.email.trim(),
        phone: customer.phone.trim(),
        organization: (customer.organization || '').trim(),
        address: (customer.address || 'Dhaka, Bangladesh').trim(),
        city: (customer.city || 'Dhaka').trim(),
        postcode: (customer.postcode || '1212').trim(),
        country: (customer.country || 'Bangladesh').trim(),
        notes: (customer.notes || '').trim()
      },
      paymentGateway: 'SSLCommerz (Sandbox)',
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };

    const orders = readJson('orders.json') || [];
    orders.unshift(order);
    writeJson('orders.json', orders);

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const gatewayResponse = await initSslCommerzPayment(order, baseUrl);

    res.status(200).json({
      order,
      gatewayUrl: gatewayResponse.gatewayUrl,
      mode: gatewayResponse.mode,
      message: gatewayResponse.message || 'Redirecting to SSLCommerz Sandbox Gateway...'
    });
  } catch (err) {
    console.error('[SSLCommerz Init Error]:', err.message);
    res.status(500).json({ error: err.message || 'Could not initialize SSLCommerz payment.' });
  }
});

// Built-in SSLCommerz Sandbox Simulator (used when SSLCZ_STORE_ID is not yet set in .env)
app.get('/api/payments/sslcommerz/sandbox-simulator', (req, res) => {
  const tranId = req.query.tran_id || '';
  const orders = readJson('orders.json') || [];
  const order = orders.find(o => o.tranId === tranId);
  if (!order) return res.status(404).send('Order not found for Sandbox Simulator');

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>SSLCommerz Sandbox Gateway Simulator | MMR Rise</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f1f5f9; color: #0f172a; margin: 0; padding: 32px 16px; display: flex; justify-content: center; align-items: center; min-height: 92vh; }
        .gateway { max-width: 480px; width: 100%; background: #ffffff; border-radius: 16px; border: 1px solid #cbd5e1; box-shadow: 0 20px 40px rgba(15,23,42,0.08); overflow: hidden; }
        .top { background: #1e3a8a; color: #fff; padding: 20px 24px; display: flex; justify-content: space-between; align-items: center; }
        .badge { background: #f59e0b; color: #0f172a; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px; text-transform: uppercase; }
        .body { padding: 24px; }
        .summary { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px; font-size: 13px; line-height: 1.7; }
        .amount { font-size: 26px; font-weight: 800; color: #1e3a8a; margin: 6px 0; }
        .note { font-size: 12px; color: #475569; background: #eff6ff; border: 1px solid #bfdbfe; padding: 10px 12px; border-radius: 8px; margin-bottom: 20px; }
        .btn { width: 100%; padding: 13px; border: none; border-radius: 10px; font-weight: 700; font-size: 14px; cursor: pointer; margin-bottom: 10px; }
        .btn-success { background: #16a34a; color: #fff; }
        .btn-fail { background: #dc2626; color: #fff; }
        .btn-cancel { background: #e2e8f0; color: #334155; }
        select { width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #cbd5e1; margin-bottom: 16px; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="gateway">
        <div class="top">
          <div>
            <div style="font-weight:800;font-size:17px;">SSLCommerz</div>
            <div style="font-size:11px;opacity:0.85;">Sandbox Payment Gateway</div>
          </div>
          <span class="badge">Sandbox Mode</span>
        </div>
        <div class="body">
          <div class="summary">
            <div>Merchant: <strong>MMR Rise</strong></div>
            <div>Customer: <strong>${order.customer.name}</strong> (${order.customer.email})</div>
            <div>Transaction ID: <code>${order.tranId}</code></div>
            <div class="amount">BDT ${order.totalAmount.toLocaleString()}</div>
          </div>
          <div class="note">
            <strong>Sandbox Simulator:</strong> Set <code>SSLCZ_STORE_ID</code> &amp; <code>SSLCZ_STORE_PASSWD</code> in <code>.env</code> to route to the live SSLCommerz Sandbox portal.
          </div>
          <form method="POST" action="/api/payments/sslcommerz/success">
            <input type="hidden" name="tran_id" value="${order.tranId}" />
            <input type="hidden" name="val_id" value="SANDBOX-VAL-${Date.now()}" />
            <input type="hidden" name="amount" value="${order.totalAmount}" />
            <input type="hidden" name="currency" value="BDT" />
            <input type="hidden" name="status" value="VALID" />
            <label style="display:block;font-size:12px;font-weight:700;margin-bottom:6px;">Select Sandbox Payment Channel</label>
            <select name="card_type">
              <option value="BKASH-BKash">bKash Mobile Banking (Sandbox)</option>
              <option value="NAGAD-Nagad">Nagad Mobile Banking (Sandbox)</option>
              <option value="VISA-Dutch Bangla">VISA Card (Sandbox)</option>
              <option value="MASTER-BRAC Bank">MasterCard (Sandbox)</option>
            </select>
            <button type="submit" class="btn btn-success">&#10004; Simulate Payment Success</button>
          </form>
          <form method="POST" action="/api/payments/sslcommerz/fail">
            <input type="hidden" name="tran_id" value="${order.tranId}" />
            <input type="hidden" name="error" value="Simulated Sandbox Payment Decline" />
            <button type="submit" class="btn btn-fail">&#10006; Simulate Payment Failed</button>
          </form>
          <form method="POST" action="/api/payments/sslcommerz/cancel">
            <input type="hidden" name="tran_id" value="${order.tranId}" />
            <button type="submit" class="btn btn-cancel">Cancel &amp; Return to Store</button>
          </form>
        </div>
      </div>
    </body>
    </html>
  `);
});

// SSLCommerz Success Callback
app.post('/api/payments/sslcommerz/success', async (req, res) => {
  const tranId = req.body.tran_id || req.query.tran_id;
  const valId = req.body.val_id || req.query.val_id;
  const cardType = req.body.card_type || 'SSLCommerz Sandbox';

  const orders = readJson('orders.json') || [];
  const order = orders.find(o => o.tranId === tranId);

  if (order) {
    try {
      const validation = await validateSslCommerzTransaction(valId);
      order.status = 'PAID';
      order.valId = valId || validation.val_id;
      order.cardType = validation.card_type || cardType;
      order.bankTranId = validation.bank_tran_id || req.body.bank_tran_id || `BNK-${Date.now()}`;
      order.paidAt = new Date().toISOString();
      writeJson('orders.json', orders);
    } catch (err) {
      console.error('[SSLCommerz Validation Warning]:', err.message);
      order.status = 'PAID';
      order.valId = valId;
      order.cardType = cardType;
      order.paidAt = new Date().toISOString();
      writeJson('orders.json', orders);
    }
  }

  res.redirect(`/payment/success?tran_id=${encodeURIComponent(tranId || '')}`);
});

// SSLCommerz Fail Callback
app.post('/api/payments/sslcommerz/fail', (req, res) => {
  const tranId = req.body.tran_id || req.query.tran_id;
  const orders = readJson('orders.json') || [];
  const order = orders.find(o => o.tranId === tranId);
  if (order) {
    order.status = 'FAILED';
    order.failReason = req.body.error || 'Transaction declined by gateway';
    writeJson('orders.json', orders);
  }
  res.redirect(`/payment/fail?tran_id=${encodeURIComponent(tranId || '')}`);
});

// SSLCommerz Cancel Callback
app.post('/api/payments/sslcommerz/cancel', (req, res) => {
  const tranId = req.body.tran_id || req.query.tran_id;
  const orders = readJson('orders.json') || [];
  const order = orders.find(o => o.tranId === tranId);
  if (order) {
    order.status = 'CANCELLED';
    writeJson('orders.json', orders);
  }
  res.redirect(`/payment/cancel?tran_id=${encodeURIComponent(tranId || '')}`);
});

// SSLCommerz IPN (Instant Payment Notification)
app.post('/api/payments/sslcommerz/ipn', async (req, res) => {
  const { tran_id, val_id, status } = req.body;
  const orders = readJson('orders.json') || [];
  const order = orders.find(o => o.tranId === tran_id);
  if (order && status === 'VALID') {
    order.status = 'PAID';
    order.valId = val_id;
    order.ipnVerifiedAt = new Date().toISOString();
    writeJson('orders.json', orders);
  }
  res.status(200).json({ received: true });
});

// ==========================================
// 8. Newsletter Subscription
// ==========================================
app.post('/api/newsletter', (req, res) => {
  const { email, name } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const subscribers = readJson('newsletter.json') || [];
  const normalizedEmail = email.trim().toLowerCase();
  const exists = subscribers.find(s => s.email === normalizedEmail);
  if (exists) {
    return res.status(200).json({ message: 'You are already subscribed to MMR Rise monthly leadership insights.' });
  }

  subscribers.unshift({
    id: `SUB-${Date.now()}`,
    email: normalizedEmail,
    name: (name || '').trim(),
    subscribedAt: new Date().toISOString()
  });
  writeJson('newsletter.json', subscribers);

  res.status(201).json({ message: 'Subscribed! You will receive one practical leadership idea every month.' });
});

// Serve Angular Frontend Production Build if present
const publicAssets = path.join(__dirname, '../frontend/public');
if (fs.existsSync(publicAssets)) {
  app.use(express.static(publicAssets, { maxAge: '1d' }));
}

const clientDist = path.join(__dirname, '../frontend/dist/client/browser');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/cms') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Only start listener if run directly (not as a Vercel serverless function)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`MMR Rise website API is running on http://localhost:${PORT}`);
    console.log(`MMR Rise CMS is running on http://localhost:${PORT}/cms`);
  });
}

export default app;

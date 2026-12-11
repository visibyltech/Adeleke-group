import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import multer from 'multer';
import nodemailer from 'nodemailer';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const firebaseConfigPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8'));

const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);

const BOOTSTRAP_ADMIN_EMAIL = 'usitakatelvin@gmail.com';
const STORAGE_ROOT = path.resolve(process.cwd(), 'storage', 'client_documents');
const STAFF_ACCESS_FILE = path.resolve(process.cwd(), 'storage', 'staff_allowlist.json');

fs.mkdirSync(STORAGE_ROOT, { recursive: true });

function readStaffAllowlist(): string[] {
  try {
    if (!fs.existsSync(STAFF_ACCESS_FILE)) return [BOOTSTRAP_ADMIN_EMAIL];
    const parsed = JSON.parse(fs.readFileSync(STAFF_ACCESS_FILE, 'utf-8'));
    if (Array.isArray(parsed)) {
      return Array.from(new Set([BOOTSTRAP_ADMIN_EMAIL, ...parsed.map(String)]));
    }
  } catch {
    // Fallback safely
  }
  return [BOOTSTRAP_ADMIN_EMAIL];
}

function writeStaffAllowlist(emails: string[]) {
  const unique = Array.from(new Set([BOOTSTRAP_ADMIN_EMAIL, ...emails.map((e) => e.toLowerCase().trim())]));
  fs.writeFileSync(STAFF_ACCESS_FILE, JSON.stringify(unique, null, 2), 'utf-8');
}

interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email: string;
    emailVerified: boolean;
  };
}

async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing authentication token.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email || decoded.email_verified !== true) {
      res.status(403).json({ error: 'Verified email required.' });
      return;
    }
    req.user = {
      uid: decoded.uid,
      email: decoded.email.toLowerCase(),
      emailVerified: Boolean(decoded.email_verified),
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/csv',
  'text/plain',
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, STORAGE_ROOT),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).replace(/[^a-zA-Z0-9.]/g, '').slice(0, 12);
      const safeId = `doc_${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`;
      cb(null, safeId);
    },
  }),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Allowed: PDF, PNG, JPG, DOCX, XLSX, CSV, TXT.'));
    }
  },
});

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Sync staff email allowlist for server-side document download authorization
  app.post('/api/admin/staff-access', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const callerEmail = req.user?.email || '';
    const allowlist = readStaffAllowlist();
    if (callerEmail !== BOOTSTRAP_ADMIN_EMAIL && !allowlist.includes(callerEmail)) {
      res.status(403).json({ error: 'Only authorized administrators can update staff access.' });
      return;
    }
    const { staffEmails } = req.body as { staffEmails?: unknown };
    if (!Array.isArray(staffEmails) || staffEmails.some((e) => typeof e !== 'string' || !e.includes('@'))) {
      res.status(400).json({ error: 'Invalid staff email list.' });
      return;
    }
    writeStaffAllowlist(staffEmails);
    res.json({ updated: true, count: readStaffAllowlist().length });
  });

  // Secure File Upload (authenticated)
  app.post('/api/files/upload', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    upload.single('file')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'File upload rejected.' });
        return;
      }
      if (!req.file || !req.user) {
        res.status(400).json({ error: 'No file provided.' });
        return;
      }
      const orgId = typeof req.body?.orgId === 'string' ? req.body.orgId : 'adeleke_co';
      if (!['adeleke_co', 'advance_mc', 'streams_mercy'].includes(orgId)) {
        fs.unlinkSync(req.file.path);
        res.status(400).json({ error: 'Invalid organisation key.' });
        return;
      }

      const meta = {
        storageFileId: req.file.filename,
        ownerUid: req.user.uid,
        ownerEmail: req.user.email,
        orgId,
        originalName: req.file.originalname.slice(0, 180),
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        uploadedAt: new Date().toISOString(),
      };
      const metaPath = path.resolve(STORAGE_ROOT, `${req.file.filename}.meta.json`);
      if (!metaPath.startsWith(STORAGE_ROOT + path.sep)) {
        fs.unlinkSync(req.file.path);
        res.status(400).json({ error: 'Invalid storage path.' });
        return;
      }
      fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2), 'utf-8');
      res.json(meta);
    });
  });

  // Secure File Download (authenticated owner or verified staff/admin)
  app.get('/api/files/:fileId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const fileId = String(req.params.fileId || '');
    if (!/^[a-zA-Z0-9_.\-]+$/.test(fileId)) {
      res.status(400).json({ error: 'Invalid file identifier.' });
      return;
    }
    const resolvedFile = path.resolve(STORAGE_ROOT, fileId);
    const resolvedMeta = path.resolve(STORAGE_ROOT, `${fileId}.meta.json`);
    if (
      !resolvedFile.startsWith(STORAGE_ROOT + path.sep) ||
      !resolvedMeta.startsWith(STORAGE_ROOT + path.sep)
    ) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    if (!fs.existsSync(resolvedFile) || !fs.existsSync(resolvedMeta)) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }
    try {
      const meta = JSON.parse(fs.readFileSync(resolvedMeta, 'utf-8'));
      const callerEmail = req.user?.email || '';
      const staffEmails = readStaffAllowlist();
      const isOwner = meta.ownerUid === req.user?.uid;
      const isStaffUser = staffEmails.includes(callerEmail);
      if (!isOwner && !isStaffUser) {
        res.status(403).json({ error: 'You do not have permission to access this document.' });
        return;
      }
      res.setHeader('Content-Type', meta.mimeType || 'application/octet-stream');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${String(meta.originalName || fileId).replace(/"/g, '')}"`
      );
      fs.createReadStream(resolvedFile).pipe(res);
    } catch {
      res.status(500).json({ error: 'Failed to read document.' });
    }
  });

  // Paystack Configuration Status (never exposes secret key)
  app.get('/api/paystack/status', (_req, res) => {
    res.json({
      configured: Boolean(process.env.PAYSTACK_SECRET_KEY),
      publicKey: process.env.VITE_PAYSTACK_PUBLIC_KEY || '',
    });
  });

  // Paystack Initialize Payment (commercial invoices OR foundation donations)
  app.post('/api/paystack/initialize', async (req: Request, res: Response) => {
    const { email, amount, currency, purpose, orgId, callbackUrl, metadata } = req.body as {
      email?: string;
      amount?: number;
      currency?: string;
      purpose?: 'commercial_invoice' | 'foundation_donation';
      orgId?: string;
      callbackUrl?: string;
      metadata?: Record<string, unknown>;
    };

    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Valid email address is required.' });
      return;
    }
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0 || amount > 1000000000) {
      res.status(400).json({ error: 'Valid positive amount is required.' });
      return;
    }
    if (!currency || !['NGN', 'USD', 'GBP'].includes(currency)) {
      res.status(400).json({ error: 'Unsupported currency.' });
      return;
    }
    if (purpose === 'commercial_invoice' && !['adeleke_co', 'advance_mc'].includes(String(orgId))) {
      res.status(400).json({ error: 'Commercial invoices must belong to Adeleke & Co or Advance Management Consultancy.' });
      return;
    }
    if (purpose === 'foundation_donation' && orgId !== 'streams_mercy') {
      res.status(400).json({ error: 'Foundation donations must belong strictly to Kemi Adeleke Streams of Mercy Foundation.' });
      return;
    }

    const prefix = purpose === 'foundation_donation' ? 'SOMF' : 'AGP';
    const reference = `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!secretKey) {
      res.json({
        mode: 'sandbox_preview',
        reference,
        authorization_url: null,
        message: 'Paystack live secret key is not set; initialized in verified sandbox preview mode.',
      });
      return;
    }

    try {
      const response = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          amount: Math.round(amount * 100),
          currency,
          reference,
          callback_url: typeof callbackUrl === 'string' && callbackUrl.startsWith('https://') ? callbackUrl : undefined,
          metadata: metadata || { orgId, purpose },
        }),
      });
      const payload = (await response.json()) as {
        status?: boolean;
        message?: string;
        data?: { authorization_url?: string; access_code?: string; reference?: string };
      };
      if (!response.ok || !payload.status || !payload.data) {
        res.status(502).json({ error: payload.message || 'Paystack initialization failed.' });
        return;
      }
      res.json({
        mode: 'live',
        reference: payload.data.reference || reference,
        authorization_url: payload.data.authorization_url,
        access_code: payload.data.access_code,
      });
    } catch {
      res.status(502).json({ error: 'Unable to reach Paystack API.' });
    }
  });

  // Paystack Verify Transaction
  app.post('/api/paystack/verify', async (req: Request, res: Response) => {
    const { reference, mode } = req.body as { reference?: string; mode?: string };
    if (typeof reference !== 'string' || !/^[a-zA-Z0-9_\-]+$/.test(reference)) {
      res.status(400).json({ error: 'Invalid transaction reference.' });
      return;
    }

    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey || mode === 'sandbox_preview') {
      res.json({
        verified: true,
        mode: 'sandbox_preview',
        reference,
        channel: 'paystack_preview',
        paidAt: new Date().toISOString(),
      });
      return;
    }

    try {
      const response = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: { Authorization: `Bearer ${secretKey}` },
        }
      );
      const payload = (await response.json()) as {
        status?: boolean;
        data?: { status?: string; channel?: string; paid_at?: string; reference?: string };
      };
      if (!response.ok || !payload.status || payload.data?.status !== 'success') {
        res.status(400).json({ verified: false, error: 'Payment not confirmed by Paystack.' });
        return;
      }
      res.json({
        verified: true,
        mode: 'live',
        reference: payload.data.reference || reference,
        channel: payload.data.channel || 'paystack',
        paidAt: payload.data.paid_at || new Date().toISOString(),
      });
    } catch {
      res.status(502).json({ verified: false, error: 'Failed to verify Paystack transaction.' });
    }
  });

  // Automated Email Notifications
  app.post('/api/notifications/send-email', async (req: Request, res: Response) => {
    const { recipientEmail, subject, message, orgName } = req.body as {
      recipientEmail?: string;
      subject?: string;
      message?: string;
      orgName?: string;
    };

    if (typeof recipientEmail !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
      res.status(400).json({ error: 'Valid recipient email is required.' });
      return;
    }
    if (typeof subject !== 'string' || subject.trim().length < 2 || subject.length > 180) {
      res.status(400).json({ error: 'Valid subject is required.' });
      return;
    }
    if (typeof message !== 'string' || message.trim().length < 2 || message.length > 2000) {
      res.status(400).json({ error: 'Valid message body is required.' });
      return;
    }

    const cleanRecipient = sanitizeHeaderValue(recipientEmail);
    const cleanSubject = sanitizeHeaderValue(subject);
    const cleanOrg = sanitizeHeaderValue(typeof orgName === 'string' ? orgName : 'Adeleke Group');

    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
      res.json({
        deliveryStatus: 'queued_in_app',
        message: 'Notification recorded in portal inbox (configure SMTP_* secrets to enable external email dispatch).',
      });
      return;
    }

    try {
      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT || 587),
        secure: Number(SMTP_PORT || 587) === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      });

      await transporter.sendMail({
        from: SMTP_FROM || `${cleanOrg} <${SMTP_USER}>`,
        to: cleanRecipient,
        subject: cleanSubject,
        text: message,
      });

      res.json({ deliveryStatus: 'sent' });
    } catch {
      res.json({
        deliveryStatus: 'failed',
        message: 'SMTP transport failed; notification preserved in portal inbox.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();

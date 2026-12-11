import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  dispatchEmailNotification,
  initializePaystackTransaction,
  verifyPaystackTransaction,
} from '../lib/api';
import { useAuth } from '../context/AuthContext';
import {
  CurrencyCode,
  FIELD_LIMITS,
  formatMoney,
  ORGANISATIONS,
  OrgId,
} from '../types/domain';

interface ServiceEnquiryFormProps {
  defaultOrgId?: OrgId;
  lockOrg?: boolean;
  serviceOptions: string[];
  heading?: string;
}

export function ServiceEnquiryForm({
  defaultOrgId = 'adeleke_co',
  lockOrg = false,
  serviceOptions,
  heading = 'Submit a Service Enquiry',
}: ServiceEnquiryFormProps) {
  const { firebaseUser, userProfile } = useAuth();
  const [orgId, setOrgId] = useState<OrgId>(defaultOrgId);
  const [serviceCategory, setServiceCategory] = useState(serviceOptions[0] || '');
  const [fullName, setFullName] = useState(userProfile?.displayName || firebaseUser?.displayName || '');
  const [email, setEmail] = useState(userProfile?.email || firebaseUser?.email || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [company, setCompany] = useState(userProfile?.organizationName || '');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!fullName.trim() || !email.trim() || message.trim().length < 5) {
      setErrorMsg('Please provide your name, a valid email, and enquiry details (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    const clientId = firebaseUser?.uid || 'public_guest';
    const path = 'service_enquiries';
    try {
      const ref = await addDoc(collection(db, path), {
        clientId,
        orgId,
        serviceCategory: serviceCategory.slice(0, 120),
        fullName: fullName.trim().slice(0, FIELD_LIMITS.NAME_MAX),
        email: email.trim().toLowerCase().slice(0, FIELD_LIMITS.EMAIL_MAX),
        phone: phone.trim().slice(0, FIELD_LIMITS.PHONE_MAX),
        company: company.trim().slice(0, FIELD_LIMITS.ORG_NAME_MAX),
        message: message.trim().slice(0, FIELD_LIMITS.MESSAGE_MAX),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const orgName = ORGANISATIONS[orgId].name;
      const mailRes = await dispatchEmailNotification({
        recipientEmail: email.trim(),
        subject: `Enquiry Received — ${orgName}`,
        message: `Dear ${fullName.trim()},\n\nThank you for contacting ${orgName} regarding "${serviceCategory}". Your enquiry reference is ${ref.id}. Our team will review and respond promptly.\n\nWarm regards,\n${orgName}`,
        orgName,
      });

      await addDoc(collection(db, 'notifications'), {
        clientId,
        orgId,
        recipientEmail: email.trim().toLowerCase().slice(0, FIELD_LIMITS.EMAIL_MAX),
        subject: `Enquiry Logged: ${serviceCategory}`.slice(0, 180),
        message: `Reference ${ref.id} submitted to ${orgName}.`,
        channel: 'email_and_app',
        deliveryStatus: mailRes.deliveryStatus,
        read: false,
        createdAt: serverTimestamp(),
      });

      setSubmittedId(ref.id);
      setMessage('');
    } catch (err) {
      if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
        <div className="flex items-center gap-3 text-emerald-700">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <h3 className="font-serif text-xl font-semibold text-navy-900">Enquiry Submitted</h3>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Your enquiry has been logged under reference{' '}
          <span className="font-mono text-navy-900 font-medium">{submittedId}</span> and routed to{' '}
          {ORGANISATIONS[orgId].name}.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedId(null)}
          className="px-4 py-2 text-xs font-semibold text-navy-900 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
      <div>
        <h3 className="font-serif text-2xl font-semibold text-navy-900">{heading}</h3>
        <p className="text-sm text-slate-600 mt-1">
          Direct intake routed to the designated practice lead with confirmation notice.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg">
          {errorMsg}
        </div>
      )}

      {!lockOrg && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Organisation</label>
          <select
            value={orgId}
            onChange={(e) => setOrgId(e.target.value as OrgId)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-navy-900"
          >
            <option value="adeleke_co">Adeleke Oluwakemi E &amp; Co (Audit, Tax &amp; Advisory)</option>
            <option value="advance_mc">Advance Management Consultancy Professional</option>
            <option value="streams_mercy">Kemi Adeleke Streams of Mercy Foundation</option>
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Service Area</label>
          <select
            value={serviceCategory}
            onChange={(e) => setServiceCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-navy-900"
          >
            {serviceOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
          <input
            type="text"
            required
            maxLength={FIELD_LIMITS.NAME_MAX}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
          <input
            type="email"
            required
            maxLength={FIELD_LIMITS.EMAIL_MAX}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number</label>
          <input
            type="tel"
            maxLength={FIELD_LIMITS.PHONE_MAX}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 ..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-900"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Organisation / Company Name (Optional)
        </label>
        <input
          type="text"
          maxLength={FIELD_LIMITS.ORG_NAME_MAX}
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Registered business or entity name"
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-900"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Scope &amp; Requirements</label>
        <textarea
          required
          rows={4}
          minLength={5}
          maxLength={FIELD_LIMITS.MESSAGE_MAX}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe your objectives, timelines, or questions..."
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-900"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 disabled:opacity-50 transition-colors cursor-pointer"
      >
        {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
      </button>
    </form>
  );
}

interface BookingFormProps {
  orgId: OrgId;
  bookingType: 'consultation' | 'training' | 'workspace' | 'foundation_partnership';
  title: string;
  subtitle: string;
  optionsLabel: string;
  options: string[];
  showSeats?: boolean;
  ctaLabel: string;
}

export function BookingForm({
  orgId,
  bookingType,
  title,
  subtitle,
  optionsLabel,
  options,
  showSeats = false,
  ctaLabel,
}: BookingFormProps) {
  const { firebaseUser, userProfile } = useAuth();
  const [programOrSpace, setProgramOrSpace] = useState(options[0] || '');
  const [fullName, setFullName] = useState(userProfile?.displayName || firebaseUser?.displayName || '');
  const [email, setEmail] = useState(userProfile?.email || firebaseUser?.email || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('10:00 AM');
  const [attendeesOrSeats, setAttendeesOrSeats] = useState(1);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmationRef, setConfirmationRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!fullName.trim() || !email.trim() || !preferredDate) {
      setErrorMsg('Please complete your name, email, and preferred date.');
      return;
    }

    setSubmitting(true);
    const clientId = firebaseUser?.uid || 'public_guest';
    const path = 'bookings';
    try {
      const ref = await addDoc(collection(db, path), {
        clientId,
        orgId,
        bookingType,
        programOrSpace: programOrSpace.slice(0, 160),
        fullName: fullName.trim().slice(0, FIELD_LIMITS.NAME_MAX),
        email: email.trim().toLowerCase().slice(0, FIELD_LIMITS.EMAIL_MAX),
        phone: phone.trim().slice(0, FIELD_LIMITS.PHONE_MAX),
        preferredDate: preferredDate.slice(0, 40),
        preferredTime: preferredTime.slice(0, 40),
        attendeesOrSeats: Number(attendeesOrSeats) || 1,
        notes: notes.trim().slice(0, FIELD_LIMITS.NOTES_MAX),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const orgName = ORGANISATIONS[orgId].name;
      const mailRes = await dispatchEmailNotification({
        recipientEmail: email.trim(),
        subject: `Booking Request Received — ${programOrSpace}`,
        message: `Dear ${fullName.trim()},\n\nWe have logged your ${bookingType} request for "${programOrSpace}" on ${preferredDate} (${preferredTime}). Reference: ${ref.id}.\n\nBest regards,\n${orgName}`,
        orgName,
      });

      await addDoc(collection(db, 'notifications'), {
        clientId,
        orgId,
        recipientEmail: email.trim().toLowerCase().slice(0, FIELD_LIMITS.EMAIL_MAX),
        subject: `Booking Request: ${programOrSpace}`.slice(0, 180),
        message: `Scheduled for ${preferredDate} at ${preferredTime} · Ref ${ref.id}`,
        channel: 'email_and_app',
        deliveryStatus: mailRes.deliveryStatus,
        read: false,
        createdAt: serverTimestamp(),
      });

      setConfirmationRef(ref.id);
      setNotes('');
    } catch (err) {
      if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmationRef) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
        <div className="flex items-center gap-3 text-emerald-700">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <h3 className="font-serif text-xl font-semibold text-navy-900">Booking Logged</h3>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Reservation reference <span className="font-mono text-navy-900 font-medium">{confirmationRef}</span>{' '}
          for <strong>{programOrSpace}</strong> on <span className="tabular-nums">{preferredDate}</span> has
          been queued for confirmation.
        </p>
        <button
          type="button"
          onClick={() => setConfirmationRef(null)}
          className="px-4 py-2 text-xs font-semibold text-navy-900 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Make Another Reservation
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
      <div>
        <h3 className="font-serif text-2xl font-semibold text-navy-900">{title}</h3>
        <p className="text-sm text-slate-600 mt-1">{subtitle}</p>
      </div>

      {errorMsg && (
        <div className="p-3.5 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg">
          {errorMsg}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">{optionsLabel}</label>
        <select
          value={programOrSpace}
          onChange={(e) => setProgramOrSpace(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-navy-900"
        >
          {options.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
          <input
            type="text"
            required
            maxLength={FIELD_LIMITS.NAME_MAX}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Contact person"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-900"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
          <input
            type="email"
            required
            maxLength={FIELD_LIMITS.EMAIL_MAX}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Date</label>
          <input
            type="date"
            required
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-900 tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Time</label>
          <select
            value={preferredTime}
            onChange={(e) => setPreferredTime(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-navy-900"
          >
            <option value="09:00 AM">09:00 AM</option>
            <option value="10:00 AM">10:00 AM</option>
            <option value="12:00 PM">12:00 PM</option>
            <option value="02:00 PM">02:00 PM</option>
            <option value="04:00 PM">04:00 PM</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {showSeats ? 'Seats / Attendees' : 'Phone'}
          </label>
          {showSeats ? (
            <input
              type="number"
              min={1}
              max={200}
              value={attendeesOrSeats}
              onChange={(e) => setAttendeesOrSeats(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-900 tabular-nums"
            />
          ) : (
            <input
              type="tel"
              maxLength={FIELD_LIMITS.PHONE_MAX}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234 ..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-900"
            />
          )}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Additional Notes</label>
        <textarea
          rows={3}
          maxLength={FIELD_LIMITS.NOTES_MAX}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Special requirements, team size, or agenda notes..."
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-900"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 disabled:opacity-50 transition-colors cursor-pointer"
      >
        {submitting ? 'Processing...' : ctaLabel}
      </button>
    </form>
  );
}

interface PaystackModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  email: string;
  amount: number;
  currency: CurrencyCode;
  purpose: 'commercial_invoice' | 'foundation_donation';
  orgId: OrgId;
  metadata?: Record<string, unknown>;
  onVerified: (result: { reference: string; channel: string; paidAt: string }) => Promise<void>;
}

export function PaystackPaymentModal({
  open,
  onClose,
  title,
  subtitle,
  email,
  amount,
  currency,
  purpose,
  orgId,
  metadata,
  onVerified,
}: PaystackModalProps) {
  const [step, setStep] = useState<'ready' | 'initialized' | 'verifying'>('ready');
  const [mode, setMode] = useState<'live' | 'sandbox_preview'>('sandbox_preview');
  const [reference, setReference] = useState('');
  const [authUrl, setAuthUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleInitialize = async () => {
    setErrorMsg(null);
    setStep('verifying');
    try {
      const init = await initializePaystackTransaction({
        email,
        amount,
        currency,
        purpose,
        orgId,
        metadata,
      });
      setMode(init.mode);
      setReference(init.reference);
      setAuthUrl(init.authorization_url);
      setStep('initialized');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to start Paystack payment.');
      setStep('ready');
    }
  };

  const handleConfirmAndVerify = async () => {
    setErrorMsg(null);
    setStep('verifying');
    try {
      const result = await verifyPaystackTransaction({ reference, mode });
      await onVerified({
        reference: result.reference,
        channel: result.channel,
        paidAt: result.paidAt,
      });
      setStep('ready');
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Verification failed.');
      setStep('initialized');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-gold-600">
              {purpose === 'foundation_donation'
                ? 'Foundation Charitable Ledger'
                : 'Commercial Settlement Ledger'}
            </p>
            <h3 className="font-serif text-xl font-semibold text-navy-900 mt-1">{title}</h3>
            <p className="text-xs text-slate-600 mt-1">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment window"
            className="p-2 text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>Payer Email</span>
            <span className="font-medium text-slate-900">{email}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Total Amount</span>
            <span className="font-mono text-lg font-semibold text-navy-900 tabular-nums">
              {formatMoney(amount, currency)}
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg">
            {errorMsg}
          </div>
        )}

        {step === 'ready' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleInitialize}
              className="w-full py-3 px-4 bg-navy-900 text-white text-sm font-semibold rounded-lg hover:bg-navy-800 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              Proceed with Paystack
            </button>
            <p className="text-xs text-slate-500 flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              Server-verified Paystack reference &amp; ledger isolation
            </p>
          </div>
        )}

        {step === 'initialized' && (
          <div className="space-y-4">
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 space-y-1">
              <p className="font-semibold">
                {mode === 'live'
                  ? 'Paystack Checkout Session Ready'
                  : 'Paystack Preview Checkout Mode'}
              </p>
              <p>
                Reference: <span className="font-mono font-medium">{reference}</span>
              </p>
              {mode === 'sandbox_preview' && (
                <p className="text-amber-800">
                  Live Paystack charges activate automatically once PAYSTACK_SECRET_KEY is configured in
                  environment secrets. Click below to verify and settle this preview transaction.
                </p>
              )}
            </div>

            {authUrl && (
              <a
                href={authUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center py-2.5 px-4 border border-navy-900 text-navy-900 text-sm font-semibold rounded-lg hover:bg-slate-50 transition-colors"
              >
                Open Hosted Paystack Checkout ↗
              </a>
            )}

            <button
              type="button"
              onClick={handleConfirmAndVerify}
              className="w-full py-3 px-4 bg-emerald-700 text-white text-sm font-semibold rounded-lg hover:bg-emerald-800 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Verify &amp; Complete Payment
            </button>
          </div>
        )}

        {step === 'verifying' && (
          <div className="py-6 text-center text-sm text-slate-600">
            Communicating with Paystack verification endpoint...
          </div>
        )}
      </div>
    </div>
  );
}

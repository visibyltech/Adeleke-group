import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { CheckCircle2, HeartHandshake, Calendar, MapPin, ShieldCheck, Users } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { dispatchEmailNotification } from '../lib/api';
import { PaystackPaymentModal } from '../components/ServiceWorkflowForms';
import { useAuth } from '../context/AuthContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import {
  CurrencyCode,
  FIELD_LIMITS,
  FOUNDATION_NINE_OBJECTIVES,
  FoundationOutreachRecord,
  formatMoney,
} from '../types/domain';

const DEFAULT_OUTREACH_DISPLAY: Omit<FoundationOutreachRecord, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'outreach_welfare_drive',
    orgId: 'streams_mercy',
    title: 'Community Family Welfare & Food Distribution',
    pillar: 'Charity & Welfare',
    location: 'Community Outreach Centre [Location Editable in Admin]',
    eventDate: '2026-12-20',
    summary:
      'Distribution of household staple packs, essential hygiene kits, and family care packages for vulnerable households and widows.',
    status: 'upcoming',
  },
  {
    id: 'outreach_medical_mission',
    orgId: 'streams_mercy',
    title: 'Free Preventive Health Screening & Maternal Care',
    pillar: 'Healthcare Outreach',
    location: 'Regional Primary Health Grounds [Location Editable in Admin]',
    eventDate: '2027-01-16',
    summary:
      'Volunteer physicians, nurses, and pharmacists delivering blood pressure checks, malaria screening, optical checks, and essential medications.',
    status: 'upcoming',
  },
  {
    id: 'outreach_youth_women',
    orgId: 'streams_mercy',
    title: 'Youth Digital Skills & Women Micro-Enterprise Cohort',
    pillar: 'Youth & Women Empowerment',
    location: 'Training Hub [Location Editable in Admin]',
    eventDate: '2027-02-04',
    summary:
      'Practical vocational training, bookkeeping fundamentals, mentorship pairing, and micro-grant readiness for emerging entrepreneurs.',
    status: 'ongoing',
  },
];

export function FoundationPage() {
  const { firebaseUser, userProfile } = useAuth();
  const { settings } = useSiteSettings();

  // Outreach feed
  const [outreachItems, setOutreachItems] = useState<FoundationOutreachRecord[]>([]);
  const [outreachFilter, setOutreachFilter] = useState<'all' | 'upcoming' | 'ongoing' | 'completed'>('all');

  // Donation state
  const [donorName, setDonorName] = useState(userProfile?.displayName || firebaseUser?.displayName || '');
  const [donorEmail, setDonorEmail] = useState(userProfile?.email || firebaseUser?.email || '');
  const [cause, setCause] = useState<string>(FOUNDATION_NINE_OBJECTIVES[0].title);
  const [frequency, setFrequency] = useState<'one_time' | 'monthly'>('one_time');
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [amount, setAmount] = useState<number>(25000);
  const [anonymous, setAnonymous] = useState(false);
  const [paystackOpen, setPaystackOpen] = useState(false);
  const [donationSuccessRef, setDonationSuccessRef] = useState<string | null>(null);
  const [donationError, setDonationError] = useState<string | null>(null);

  // Volunteer & Partner state
  const [volName, setVolName] = useState(userProfile?.displayName || firebaseUser?.displayName || '');
  const [volEmail, setVolEmail] = useState(userProfile?.email || firebaseUser?.email || '');
  const [volPhone, setVolPhone] = useState(userProfile?.phone || '');
  const [involvementType, setInvolvementType] = useState<
    'volunteer' | 'partner_organization' | 'mentor' | 'medical_outreach'
  >('volunteer');
  const [focusArea, setFocusArea] = useState<string>(FOUNDATION_NINE_OBJECTIVES[2].title);
  const [availability, setAvailability] = useState('Weekends / Monthly Outreach');
  const [motivation, setMotivation] = useState('');
  const [volSubmitting, setVolSubmitting] = useState(false);
  const [volSuccessId, setVolSuccessId] = useState<string | null>(null);
  const [volError, setVolError] = useState<string | null>(null);

  useEffect(() => {
    const loadOutreach = async () => {
      try {
        const q = query(
          collection(db, 'foundation_outreach'),
          where('orgId', '==', 'streams_mercy'),
          orderBy('eventDate', 'desc'),
          limit(20)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          setOutreachItems(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FoundationOutreachRecord, 'id'>) }))
          );
        }
      } catch {
        // Fallback to curated preview list if none seeded yet
      }
    };
    loadOutreach();
  }, []);

  const displayedOutreach =
    outreachItems.length > 0 ? outreachItems : (DEFAULT_OUTREACH_DISPLAY as FoundationOutreachRecord[]);
  const filteredOutreach =
    outreachFilter === 'all'
      ? displayedOutreach
      : displayedOutreach.filter((item) => item.status === outreachFilter);

  const presetAmounts = currency === 'NGN' ? [10000, 25000, 50000, 100000] : [25, 50, 100, 250];

  const handleOpenDonationCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setDonationError(null);
    if (!donorName.trim() || !donorEmail.trim() || amount <= 0) {
      setDonationError('Please provide donor name, email, and a positive donation amount.');
      return;
    }
    setPaystackOpen(true);
  };

  const handleDonationVerified = async (result: {
    reference: string;
    channel: string;
    paidAt: string;
  }) => {
    const clientId = firebaseUser?.uid || 'public_guest';
    const path = 'foundation_donations';
    try {
      await addDoc(collection(db, path), {
        clientId,
        orgId: 'streams_mercy',
        donorName: donorName.trim().slice(0, FIELD_LIMITS.NAME_MAX),
        donorEmail: donorEmail.trim().toLowerCase().slice(0, FIELD_LIMITS.EMAIL_MAX),
        cause: cause.slice(0, 140),
        frequency,
        currency,
        amount: Number(amount),
        reference: result.reference.slice(0, 120),
        status: 'confirmed',
        anonymous,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const orgName = 'Kemi Adeleke Streams of Mercy Foundation';
      const mailRes = await dispatchEmailNotification({
        recipientEmail: donorEmail.trim(),
        subject: `Thank You for Supporting ${orgName}`,
        message: `Dear ${donorName.trim()},\n\nWe gratefully acknowledge your ${frequency.replace('_', ' ')} donation of ${formatMoney(amount, currency)} toward "${cause}".\nReceipt Reference: ${result.reference}\n\nAll foundation gifts are held strictly in our charitable ledger.\n\nWith gratitude,\n${orgName}`,
        orgName,
      });

      await addDoc(collection(db, 'notifications'), {
        clientId,
        orgId: 'streams_mercy',
        recipientEmail: donorEmail.trim().toLowerCase().slice(0, FIELD_LIMITS.EMAIL_MAX),
        subject: `Donation Receipt — ${formatMoney(amount, currency)}`,
        message: `Dedicated to ${cause} · Ref ${result.reference}`,
        channel: 'email_and_app',
        deliveryStatus: mailRes.deliveryStatus,
        read: false,
        createdAt: serverTimestamp(),
      });

      setDonationSuccessRef(result.reference);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setVolError(null);
    if (!volName.trim() || !volEmail.trim()) {
      setVolError('Please enter your name and email address.');
      return;
    }
    setVolSubmitting(true);
    const clientId = firebaseUser?.uid || 'public_guest';
    const path = 'foundation_volunteers';
    try {
      const ref = await addDoc(collection(db, path), {
        clientId,
        orgId: 'streams_mercy',
        fullName: volName.trim().slice(0, FIELD_LIMITS.NAME_MAX),
        email: volEmail.trim().toLowerCase().slice(0, FIELD_LIMITS.EMAIL_MAX),
        phone: volPhone.trim().slice(0, FIELD_LIMITS.PHONE_MAX),
        involvementType,
        focusArea: focusArea.slice(0, 140),
        availability: availability.trim().slice(0, 120),
        motivation: motivation.trim().slice(0, FIELD_LIMITS.NOTES_MAX),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const orgName = 'Kemi Adeleke Streams of Mercy Foundation';
      const mailRes = await dispatchEmailNotification({
        recipientEmail: volEmail.trim(),
        subject: `Volunteer & Partnership Registration Received`,
        message: `Dear ${volName.trim()},\n\nThank you for registering as a ${involvementType.replace('_', ' ')} with ${orgName} (Focus: ${focusArea}). Your application reference is ${ref.id}.\n\nWarm regards,\n${orgName}`,
        orgName,
      });

      await addDoc(collection(db, 'notifications'), {
        clientId,
        orgId: 'streams_mercy',
        recipientEmail: volEmail.trim().toLowerCase().slice(0, FIELD_LIMITS.EMAIL_MAX),
        subject: `Volunteer Application: ${focusArea}`.slice(0, 180),
        message: `Ref ${ref.id} received by foundation coordinator.`,
        channel: 'email_and_app',
        deliveryStatus: mailRes.deliveryStatus,
        read: false,
        createdAt: serverTimestamp(),
      });

      setVolSuccessId(ref.id);
      setMotivation('');
    } catch (err) {
      if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
      setVolError(err instanceof Error ? err.message : 'Unable to submit registration.');
    } finally {
      setVolSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FBF9F5] text-slate-900">
      {/* Humanitarian Institutional Header */}
      <section className="bg-navy-950 text-white border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-amber-400">
                <HeartHandshake className="w-4 h-4" />
                <span>Humanitarian Non-Profit Foundation · Dedicated Charitable Governance</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-white">
                Kemi Adeleke Streams of Mercy Foundation
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                Our mission is to bring practical mercy, sustainable empowerment, educational access,
                healthcare relief, and faith-rooted hope to vulnerable families, youths, and women.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#donate-section"
                  className="px-6 py-3 bg-gold-500 text-navy-950 text-sm font-semibold rounded-lg hover:bg-amber-400 transition-colors"
                >
                  Give to a Cause
                </a>
                <a
                  href="#volunteer-section"
                  className="px-6 py-3 border border-slate-500 text-white text-sm font-medium rounded-lg hover:bg-navy-900 transition-colors"
                >
                  Become a Volunteer or Partner
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 bg-navy-900 border border-navy-800 rounded-xl p-6 space-y-3 text-xs text-slate-300">
              <div className="flex items-center gap-2 text-amber-400 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Financial Ring-Fencing Commitment</span>
              </div>
              <p className="leading-relaxed">
                Every donation and charitable pledge recorded here enters a dedicated non-profit
                ledger completely separated from commercial consulting operations.
              </p>
              <div className="pt-2 border-t border-navy-800 text-slate-400 space-y-1">
                <p>{settings.streams_mercy.registrationPlaceholder}</p>
                <p>{settings.streams_mercy.emailPlaceholder}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Nine Objectives */}
      <section className="py-16 lg:py-20 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-gold-600">
              Foundation Charter
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-navy-900 mt-2">
              Our Nine Humanitarian Objectives
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
              Every outreach mission, scholarship fund, and community partnership operates under these
              nine foundational pillars.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FOUNDATION_NINE_OBJECTIVES.map((item) => (
              <div
                key={item.number}
                className="bg-white border border-stone-200 rounded-xl p-6 space-y-3"
              >
                <span className="font-mono text-xs font-semibold text-gold-600">
                  Objective {item.number}
                </span>
                <h3 className="font-serif text-xl font-semibold text-navy-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Outreach Activities */}
      <section className="py-16 lg:py-20 bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl font-semibold text-navy-900">
                Outreach Activities &amp; Field Missions
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Scheduled welfare distributions, healthcare clinics, and empowerment workshops.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
              {(['all', 'upcoming', 'ongoing', 'completed'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setOutreachFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-semibold capitalize rounded-md transition-colors cursor-pointer ${
                    outreachFilter === tab
                      ? 'bg-white text-navy-900 shadow-xs'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredOutreach.map((activity) => (
              <article
                key={activity.id}
                className="bg-[#FBF9F5] border border-stone-200 rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium text-gold-600">{activity.pillar}</span>
                    <span className="capitalize font-medium text-navy-900">{activity.status}</span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-navy-900">
                    {activity.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{activity.summary}</p>
                </div>
                <div className="pt-3 border-t border-stone-200 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-navy-900 shrink-0" />
                    <span className="tabular-nums">{activity.eventDate}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-navy-900 shrink-0" />
                    <span>{activity.location}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Donations & Volunteer Registration */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* Donation Module */}
          <div id="donate-section" className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-semibold text-gold-600">Dedicated Foundation Giving</p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-navy-900 mt-1">
                Support a Humanitarian Pillar
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Processed through Paystack directly into the Foundation’s isolated charitable ledger.
              </p>
            </div>

            {donationSuccessRef ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3">
                <div className="flex items-center gap-2.5 text-emerald-800">
                  <CheckCircle2 className="w-5 h-5" />
                  <h3 className="font-semibold text-base">Donation Recorded</h3>
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  Thank you for your generosity. Receipt reference:{' '}
                  <span className="font-mono font-semibold">{donationSuccessRef}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setDonationSuccessRef(null)}
                  className="px-4 py-2 bg-white border border-emerald-300 text-emerald-900 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Make Another Gift
                </button>
              </div>
            ) : (
              <form onSubmit={handleOpenDonationCheckout} className="space-y-4">
                {donationError && (
                  <div className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg">
                    {donationError}
                  </div>
                )}

                <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-lg w-fit">
                  <button
                    type="button"
                    onClick={() => setFrequency('one_time')}
                    className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                      frequency === 'one_time' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    One-Time Gift
                  </button>
                  <button
                    type="button"
                    onClick={() => setFrequency('monthly')}
                    className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer ${
                      frequency === 'monthly' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Monthly Partner
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Designated Cause
                  </label>
                  <select
                    value={cause}
                    onChange={(e) => setCause(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {FOUNDATION_NINE_OBJECTIVES.map((o) => (
                      <option key={o.number} value={o.title}>
                        {o.number}. {o.title}
                      </option>
                    ))}
                    <option value="Where Most Needed (General Mercy Fund)">
                      Where Most Needed (General Mercy Fund)
                    </option>
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Currency
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => {
                        const c = e.target.value as CurrencyCode;
                        setCurrency(c);
                        setAmount(c === 'NGN' ? 25000 : 50);
                      }}
                      className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="NGN">NGN (₦)</option>
                      <option value="USD">USD ($)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Amount
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={amount}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {presetAmounts.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(preset)}
                      className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer tabular-nums ${
                        amount === preset
                          ? 'bg-navy-900 text-white border-navy-900'
                          : 'bg-white text-slate-700 border-slate-300 hover:border-navy-900'
                      }`}
                    >
                      {formatMoney(preset, currency)}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Donor Name
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.NAME_MAX}
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email for Receipt
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={FIELD_LIMITS.EMAIL_MAX}
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Record my gift anonymously in public recognition summaries
                </label>

                <button
                  type="submit"
                  className="w-full py-3 px-6 bg-navy-900 text-white text-sm font-semibold rounded-lg hover:bg-navy-800 transition-colors cursor-pointer"
                >
                  Donate {formatMoney(amount || 0, currency)} via Paystack
                </button>
              </form>
            )}
          </div>

          {/* Volunteer & Partnership Registration */}
          <div
            id="volunteer-section"
            className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-gold-600">
                <Users className="w-4 h-4" />
                <span>Serve With Us</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-navy-900 mt-1">
                Volunteer &amp; Partnership Registration
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Join medical missions, youth mentorship, logistics, or institutional partnerships.
              </p>
            </div>

            {volSuccessId ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3">
                <div className="flex items-center gap-2.5 text-emerald-800">
                  <CheckCircle2 className="w-5 h-5" />
                  <h3 className="font-semibold text-base">Application Submitted</h3>
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  Thank you for stepping forward. Application reference:{' '}
                  <span className="font-mono font-semibold">{volSuccessId}</span>. Our foundation
                  coordinator will follow up shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setVolSuccessId(null)}
                  className="px-4 py-2 bg-white border border-emerald-300 text-emerald-900 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Submit Another Registration
                </button>
              </div>
            ) : (
              <form onSubmit={handleVolunteerSubmit} className="space-y-4">
                {volError && (
                  <div className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg">
                    {volError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Involvement Role
                    </label>
                    <select
                      value={involvementType}
                      onChange={(e) =>
                        setInvolvementType(
                          e.target.value as
                            | 'volunteer'
                            | 'partner_organization'
                            | 'mentor'
                            | 'medical_outreach'
                        )
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="volunteer">Field &amp; Welfare Volunteer</option>
                      <option value="medical_outreach">Medical Outreach Specialist</option>
                      <option value="mentor">Youth &amp; Career Mentor</option>
                      <option value="partner_organization">Institutional / Corporate Partner</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Focus Pillar
                    </label>
                    <select
                      value={focusArea}
                      onChange={(e) => setFocusArea(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      {FOUNDATION_NINE_OBJECTIVES.map((o) => (
                        <option key={o.number} value={o.title}>
                          {o.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full Name / Representative
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.NAME_MAX}
                      value={volName}
                      onChange={(e) => setVolName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={FIELD_LIMITS.EMAIL_MAX}
                      value={volEmail}
                      onChange={(e) => setVolEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      maxLength={FIELD_LIMITS.PHONE_MAX}
                      value={volPhone}
                      onChange={(e) => setVolPhone(e.target.value)}
                      placeholder="+234 ..."
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Availability
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      placeholder="e.g., Weekends, Monthly Outreach"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Skills, Experience &amp; Motivation
                  </label>
                  <textarea
                    rows={3}
                    maxLength={FIELD_LIMITS.NOTES_MAX}
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    placeholder="Share how you or your organisation would like to collaborate..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <button
                  type="submit"
                  disabled={volSubmitting}
                  className="w-full py-3 px-6 bg-gold-500 text-navy-950 text-sm font-semibold rounded-lg hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {volSubmitting ? 'Submitting Registration...' : 'Submit Volunteer / Partner Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <PaystackPaymentModal
        open={paystackOpen}
        onClose={() => setPaystackOpen(false)}
        title="Foundation Gift Checkout"
        subtitle={`Kemi Adeleke Streams of Mercy Foundation · ${cause}`}
        email={donorEmail}
        amount={Number(amount) || 0}
        currency={currency}
        purpose="foundation_donation"
        orgId="streams_mercy"
        metadata={{ cause, frequency, anonymous }}
        onVerified={handleDonationVerified}
      />
    </div>
  );
}

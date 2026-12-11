import React, { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Bell,
  Briefcase,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  FolderKanban,
  HeartHandshake,
  LogOut,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  dispatchEmailNotification,
  downloadClientDocumentFile,
  uploadClientDocumentFile,
} from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { PaystackPaymentModal } from '../components/ServiceWorkflowForms';
import {
  BookingRecord,
  ClientDocumentRecord,
  CommercialInvoiceRecord,
  FIELD_LIMITS,
  formatFirestoreTimestamp,
  formatMoney,
  FoundationDonationRecord,
  FoundationVolunteerRecord,
  NotificationRecord,
  ORGANISATIONS,
  OrgId,
  ProjectRecord,
  ServiceEnquiry,
} from '../types/domain';
import { AppRoute } from '../components/Navbar';

type ClientTab = 'overview' | 'requests' | 'documents' | 'invoices' | 'foundation' | 'notifications' | 'profile';

interface ClientDashboardPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ClientDashboardPage({ onNavigate }: ClientDashboardPageProps) {
  const {
    authReady,
    firebaseUser,
    userProfile,
    effectiveRole,
    needsOnboarding,
    authError,
    signInWithGoogle,
    completeRegistration,
    updateOwnProfile,
    signOut,
  } = useAuth();

  const [tab, setTab] = useState<ClientTab>('overview');
  const [loadingData, setLoadingData] = useState(false);

  // Onboarding & Profile form state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regOrgName, setRegOrgName] = useState('');
  const [regPrimaryOrg, setRegPrimaryOrg] = useState<OrgId>('adeleke_co');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);

  // Portal records
  const [enquiries, setEnquiries] = useState<ServiceEnquiry[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [documents, setDocuments] = useState<ClientDocumentRecord[]>([]);
  const [invoices, setInvoices] = useState<CommercialInvoiceRecord[]>([]);
  const [donations, setDonations] = useState<FoundationDonationRecord[]>([]);
  const [volunteers, setVolunteers] = useState<FoundationVolunteerRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);

  // Document upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadOrgId, setUploadOrgId] = useState<OrgId>('adeleke_co');
  const [uploadCategory, setUploadCategory] = useState('Financial Statements & Trial Balance');
  const [uploadProjectId, setUploadProjectId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);

  // Paystack invoice modal
  const [activeInvoice, setActiveInvoice] = useState<CommercialInvoiceRecord | null>(null);

  useEffect(() => {
    if (firebaseUser) {
      setRegName(userProfile?.displayName || firebaseUser.displayName || '');
      setRegPhone(userProfile?.phone || '');
      setRegOrgName(userProfile?.organizationName || '');
      setRegPrimaryOrg(userProfile?.primaryOrg || 'adeleke_co');
    }
  }, [firebaseUser, userProfile]);

  const loadClientPortalData = useCallback(async () => {
    if (!authReady || !firebaseUser) return;
    setLoadingData(true);
    const uid = firebaseUser.uid;
    try {
      const [enqSnap, bookSnap, projSnap, docSnap, invSnap, donSnap, volSnap, notifSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'service_enquiries'), where('clientId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'bookings'), where('clientId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'projects'), where('clientId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'client_documents'), where('clientId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'invoices'), where('clientId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'foundation_donations'), where('clientId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'foundation_volunteers'), where('clientId', '==', uid), limit(50))),
          getDocs(query(collection(db, 'notifications'), where('clientId', '==', uid), limit(50))),
        ]);

      setEnquiries(enqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceEnquiry, 'id'>) })));
      setBookings(bookSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) })));
      setProjects(projSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectRecord, 'id'>) })));
      setDocuments(docSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClientDocumentRecord, 'id'>) })));
      setInvoices(invSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommercialInvoiceRecord, 'id'>) })));
      setDonations(donSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FoundationDonationRecord, 'id'>) })));
      setVolunteers(volSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FoundationVolunteerRecord, 'id'>) })));
      setNotifications(notifSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationRecord, 'id'>) })));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'client_portal_collections');
    } finally {
      setLoadingData(false);
    }
  }, [authReady, firebaseUser]);

  useEffect(() => {
    if (authReady && firebaseUser && !needsOnboarding) {
      loadClientPortalData();
    }
  }, [authReady, firebaseUser, needsOnboarding, loadClientPortalData]);

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-slate-600">
        Verifying session...
      </div>
    );
  }

  // Unauthenticated Login / Registration screen
  if (!firebaseUser) {
    return (
      <div className="bg-slate-50 py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
          <div className="md:col-span-7 bg-navy-950 text-white rounded-xl p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-amber-400 uppercase tracking-widest">
                Client &amp; Partner Portal
              </p>
              <h1 className="font-serif text-3xl font-semibold leading-tight">
                Secure Document Exchange, Project Tracking, and Billing.
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Register or sign in to submit confidential audit, tax, and consultancy records, track
                live engagement milestones, settle commercial invoices via Paystack, and review
                foundation giving receipts.
              </p>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-300 border-t border-navy-800 pt-5">
              <li>01. Encrypted upload vault for PDF, Excel, Word, and image records</li>
              <li>02. Real-time tracking across enquiries, consultations, and projects</li>
              <li>03. Isolated Paystack invoicing for commercial services</li>
            </ul>
          </div>

          <div className="md:col-span-5 bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-center space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-navy-900">
                Sign In or Register
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Authenticate securely with your verified Google account. New users complete a brief
                client profile right after sign-in.
              </p>
            </div>

            {authError && (
              <div className="p-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full py-3 px-4 bg-navy-900 text-white text-sm font-semibold rounded-lg hover:bg-navy-800 transition-colors cursor-pointer"
            >
              Continue with Google
            </button>

            <p className="text-xs text-slate-500 leading-relaxed">
              Protected by Firebase Authentication and role-based Firestore security rules.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // First-time Registration Profile Completion
  if (needsOnboarding) {
    const handleCompleteRegistration = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!regName.trim()) return;
      setSavingProfile(true);
      try {
        await completeRegistration({
          displayName: regName,
          phone: regPhone,
          organizationName: regOrgName,
          primaryOrg: regPrimaryOrg,
        });
      } finally {
        setSavingProfile(false);
      }
    };

    return (
      <div className="bg-slate-50 py-16 px-4">
        <form
          onSubmit={handleCompleteRegistration}
          className="max-w-xl mx-auto bg-white border border-slate-200 rounded-xl p-8 space-y-5"
        >
          <div className="flex items-center gap-2.5 text-navy-900">
            <UserCheck className="w-5 h-5 text-gold-600" />
            <h1 className="font-serif text-2xl font-semibold">Complete Client Registration</h1>
          </div>
          <p className="text-xs text-slate-600">
            Signed in as <span className="font-medium text-slate-900">{firebaseUser.email}</span>.
            Confirm your contact details to activate your portal workspace.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.NAME_MAX}
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                maxLength={FIELD_LIMITS.PHONE_MAX}
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="+234 ..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Primary Organisation Interest
              </label>
              <select
                value={regPrimaryOrg}
                onChange={(e) => setRegPrimaryOrg(e.target.value as OrgId)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="adeleke_co">Adeleke Oluwakemi E &amp; Co</option>
                <option value="advance_mc">Advance Management Consultancy</option>
                <option value="streams_mercy">Streams of Mercy Foundation</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Company / Organisation Name (Optional)
            </label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.ORG_NAME_MAX}
              value={regOrgName}
              onChange={(e) => setRegOrgName(e.target.value)}
              placeholder="Your company or institution"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={signOut}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Sign out
            </button>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-2.5 bg-navy-900 text-white text-sm font-semibold rounded-lg hover:bg-navy-800 disabled:opacity-50 cursor-pointer"
            >
              {savingProfile ? 'Saving Profile...' : 'Activate Client Portal'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const handleDocumentUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !firebaseUser) return;
    setUploading(true);
    setUploadFeedback(null);
    const path = 'client_documents';
    try {
      const uploaded = await uploadClientDocumentFile(uploadFile, uploadOrgId);
      await addDoc(collection(db, path), {
        clientId: firebaseUser.uid,
        orgId: uploadOrgId,
        projectId: uploadProjectId || '',
        storageFileId: uploaded.storageFileId,
        fileName: uploaded.originalName.slice(0, 200),
        mimeType: uploaded.mimeType.slice(0, 120),
        sizeBytes: uploaded.sizeBytes,
        category: uploadCategory.slice(0, 80),
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const orgName = ORGANISATIONS[uploadOrgId].name;
      await dispatchEmailNotification({
        recipientEmail: firebaseUser.email || '',
        subject: `Document Received — ${uploaded.originalName}`,
        message: `Your document "${uploaded.originalName}" (${uploadCategory}) has been securely uploaded for ${orgName}.`,
        orgName,
      });

      setUploadFile(null);
      setUploadFeedback(`Uploaded "${uploaded.originalName}" securely.`);
      await loadClientPortalData();
    } catch (err) {
      if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
      setUploadFeedback(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (docItem: ClientDocumentRecord) => {
    const path = `client_documents/${docItem.id}`;
    try {
      await deleteDoc(doc(db, 'client_documents', docItem.id));
      await loadClientPortalData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    const path = `bookings/${bookingId}`;
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      await loadClientPortalData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleInvoicePaid = async (result: {
    reference: string;
    channel: string;
    paidAt: string;
  }) => {
    if (!activeInvoice || !firebaseUser) return;
    const invPath = `invoices/${activeInvoice.id}`;
    const payPath = 'commercial_payments';
    try {
      await updateDoc(doc(db, 'invoices', activeInvoice.id), {
        status: 'paid',
        paystackReference: result.reference.slice(0, 120),
        paidAt: result.paidAt.slice(0, 60),
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, payPath), {
        clientId: firebaseUser.uid,
        orgId: activeInvoice.orgId,
        invoiceId: activeInvoice.id,
        reference: result.reference.slice(0, 120),
        amount: activeInvoice.amount,
        currency: activeInvoice.currency,
        channel: result.channel.slice(0, 60),
        status: 'success',
        createdAt: serverTimestamp(),
      });

      const orgName = ORGANISATIONS[activeInvoice.orgId].name;
      const mailRes = await dispatchEmailNotification({
        recipientEmail: activeInvoice.clientEmail,
        subject: `Payment Receipt — Invoice ${activeInvoice.invoiceNumber}`,
        message: `Payment of ${formatMoney(activeInvoice.amount, activeInvoice.currency)} for Invoice ${activeInvoice.invoiceNumber} has been verified.\nPaystack Reference: ${result.reference}`,
        orgName,
      });

      await addDoc(collection(db, 'notifications'), {
        clientId: firebaseUser.uid,
        orgId: activeInvoice.orgId,
        recipientEmail: activeInvoice.clientEmail,
        subject: `Invoice ${activeInvoice.invoiceNumber} Paid`,
        message: `${formatMoney(activeInvoice.amount, activeInvoice.currency)} settled · Ref ${result.reference}`,
        channel: 'email_and_app',
        deliveryStatus: mailRes.deliveryStatus,
        read: false,
        createdAt: serverTimestamp(),
      });

      setActiveInvoice(null);
      await loadClientPortalData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, invPath);
    }
  };

  const handleMarkNotificationRead = async (notifId: string) => {
    const path = `notifications/${notifId}`;
    try {
      await updateDoc(doc(db, 'notifications', notifId), { read: true });
      setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, read: true } : n)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSavedMsg(null);
    try {
      await updateOwnProfile({
        displayName: regName,
        phone: regPhone,
        organizationName: regOrgName,
        primaryOrg: regPrimaryOrg,
      });
      setProfileSavedMsg('Profile updated.');
    } finally {
      setSavingProfile(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const unpaidInvoicesCount = invoices.filter((i) => i.status === 'unpaid' || i.status === 'overdue').length;

  const sidebarTabs: { id: ClientTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'requests', label: 'Requests & Projects', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'documents', label: 'Document Vault', icon: <FileText className="w-4 h-4" /> },
    { id: 'invoices', label: 'Commercial Invoices', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'foundation', label: 'Foundation Giving', icon: <HeartHandshake className="w-4 h-4" /> },
    { id: 'notifications', label: `Updates (${unreadCount})`, icon: <Bell className="w-4 h-4" /> },
    { id: 'profile', label: 'Account Profile', icon: <UserCheck className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-slate-50 min-h-[80vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Context Header */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">
              Client Portal · {userProfile?.organizationName || userProfile?.email}
            </p>
            <h1 className="font-serif text-2xl font-semibold text-navy-900 mt-0.5">
              Welcome, {userProfile?.displayName || firebaseUser.displayName}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {(effectiveRole === 'admin' || effectiveRole === 'staff') && (
              <button
                type="button"
                onClick={() => onNavigate('admin-portal')}
                className="px-4 py-2 bg-gold-500 text-navy-950 text-xs font-semibold rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
              >
                Open Admin Console
              </button>
            )}
            <button
              type="button"
              onClick={loadClientPortalData}
              className="px-3.5 py-2 border border-slate-300 text-xs font-medium text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              {loadingData ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 text-xs font-medium text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-3 space-y-1">
            {sidebarTabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors text-left cursor-pointer ${
                  tab === item.id
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </aside>

          {/* Main Viewport */}
          <main className="lg:col-span-9 space-y-6">
            {tab === 'overview' && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Active Projects</p>
                    <p className="font-mono text-2xl font-semibold text-navy-900 mt-1 tabular-nums">
                      {projects.length}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Enquiries &amp; Bookings</p>
                    <p className="font-mono text-2xl font-semibold text-navy-900 mt-1 tabular-nums">
                      {enquiries.length + bookings.length}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Documents Filed</p>
                    <p className="font-mono text-2xl font-semibold text-navy-900 mt-1 tabular-nums">
                      {documents.length}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Open Invoices</p>
                    <p className="font-mono text-2xl font-semibold text-amber-700 mt-1 tabular-nums">
                      {unpaidInvoicesCount}
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-navy-900">Quick Workflows</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setTab('documents')}
                      className="p-4 text-left border border-slate-200 rounded-lg hover:border-navy-900 transition-colors cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-navy-900">Submit Documents</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Upload financial statements, tax schedules, or corporate records.
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('adeleke-co')}
                      className="p-4 text-left border border-slate-200 rounded-lg hover:border-navy-900 transition-colors cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-navy-900">Book Consultation</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Schedule audit, tax, or business advisory sessions.
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('advance-consultancy')}
                      className="p-4 text-left border border-slate-200 rounded-lg hover:border-navy-900 transition-colors cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-navy-900">Training &amp; Workspaces</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Enroll teams in executive training or reserve boardrooms.
                      </p>
                    </button>
                  </div>
                </div>
              </>
            )}

            {tab === 'requests' && (
              <div className="space-y-6">
                <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-navy-900">
                    Assigned Projects &amp; Deliverables
                  </h2>
                  {projects.length === 0 ? (
                    <p className="text-sm text-slate-500 py-4">
                      No active projects assigned yet. Once our team converts an enquiry or booking
                      into an active mandate, progress updates appear here.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {projects.map((proj) => (
                        <div
                          key={proj.id}
                          className="border border-slate-200 rounded-lg p-5 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-xs text-gold-600 font-medium">
                                {ORGANISATIONS[proj.orgId].name} · {proj.serviceType}
                              </p>
                              <h3 className="text-base font-semibold text-navy-900">{proj.title}</h3>
                            </div>
                            <span className="text-xs font-mono font-semibold text-navy-900 capitalize">
                              {proj.status.replace('_', ' ')} · {proj.progressPercent}%
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-navy-900 transition-all"
                              style={{ width: `${Math.min(100, Math.max(0, proj.progressPercent))}%` }}
                            />
                          </div>
                          {proj.latestUpdate && (
                            <p className="text-xs text-slate-600">{proj.latestUpdate}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-navy-900">
                    Bookings &amp; Reservations
                  </h2>
                  {bookings.length === 0 ? (
                    <p className="text-sm text-slate-500">No bookings recorded under your account.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs text-slate-500">
                            <th className="py-2.5 pr-4 font-semibold">Program / Space</th>
                            <th className="py-2.5 pr-4 font-semibold">Organisation</th>
                            <th className="py-2.5 pr-4 font-semibold">Date</th>
                            <th className="py-2.5 pr-4 font-semibold">Status</th>
                            <th className="py-2.5 font-semibold text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {bookings.map((b) => (
                            <tr key={b.id}>
                              <td className="py-3 pr-4 font-medium text-navy-900">
                                {b.programOrSpace}
                              </td>
                              <td className="py-3 pr-4 text-xs text-slate-600">
                                {ORGANISATIONS[b.orgId].shortName}
                              </td>
                              <td className="py-3 pr-4 text-xs font-mono tabular-nums text-slate-600">
                                {b.preferredDate} {b.preferredTime ? `· ${b.preferredTime}` : ''}
                              </td>
                              <td className="py-3 pr-4 text-xs capitalize font-medium text-slate-700">
                                {b.status}
                              </td>
                              <td className="py-3 text-right">
                                {b.status === 'pending' && (
                                  <button
                                    type="button"
                                    onClick={() => handleCancelBooking(b.id)}
                                    className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>

                <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-navy-900">
                    Service Enquiries
                  </h2>
                  {enquiries.length === 0 ? (
                    <p className="text-sm text-slate-500">No enquiries submitted yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {enquiries.map((eq) => (
                        <div key={eq.id} className="py-3.5 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-navy-900">
                              {ORGANISATIONS[eq.orgId].shortName} · {eq.serviceCategory}
                            </span>
                            <span className="capitalize font-medium text-slate-600">
                              {eq.status.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-sm text-slate-700">{eq.message}</p>
                          {eq.adminNotes && (
                            <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded p-2 mt-1">
                              Response Note: {eq.adminNotes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {tab === 'documents' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleDocumentUpload}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <h2 className="font-serif text-xl font-semibold text-navy-900">
                    Submit Confidential Document
                  </h2>
                  <p className="text-xs text-slate-600">
                    Accepted formats: PDF, PNG, JPG, DOCX, XLSX, CSV, TXT (max 20 MB). Stored with
                    authenticated owner and staff access verification.
                  </p>

                  {uploadFeedback && (
                    <div className="p-3 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800">
                      {uploadFeedback}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Organisation
                      </label>
                      <select
                        value={uploadOrgId}
                        onChange={(e) => setUploadOrgId(e.target.value as OrgId)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="adeleke_co">Adeleke Oluwakemi E &amp; Co</option>
                        <option value="advance_mc">Advance Management Consultancy</option>
                        <option value="streams_mercy">Streams of Mercy Foundation</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Document Category
                      </label>
                      <select
                        value={uploadCategory}
                        onChange={(e) => setUploadCategory(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="Financial Statements & Trial Balance">
                          Financial Statements &amp; Trial Balance
                        </option>
                        <option value="Tax Filing & Statutory Records">
                          Tax Filing &amp; Statutory Records
                        </option>
                        <option value="Corporate Incorporation & KYC">
                          Corporate Incorporation &amp; KYC
                        </option>
                        <option value="Training & Workspace Brief">
                          Training &amp; Workspace Brief
                        </option>
                        <option value="Foundation Partnership / Grant File">
                          Foundation Partnership / Grant File
                        </option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Link to Project (Optional)
                      </label>
                      <select
                        value={uploadProjectId}
                        onChange={(e) => setUploadProjectId(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="">General Submission</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <input
                      type="file"
                      required
                      accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx,.csv,.txt"
                      onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                      className="text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-slate-50 file:text-navy-900 hover:file:bg-slate-100"
                    />
                    <button
                      type="submit"
                      disabled={uploading || !uploadFile}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-navy-900 text-white text-xs font-semibold rounded-lg hover:bg-navy-800 disabled:opacity-50 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      {uploading ? 'Uploading...' : 'Upload Document'}
                    </button>
                  </div>
                </form>

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-navy-900">
                    Submitted Documents
                  </h3>
                  {documents.length === 0 ? (
                    <p className="text-sm text-slate-500">No documents uploaded yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs text-slate-500">
                            <th className="py-2.5 pr-4 font-semibold">File Name</th>
                            <th className="py-2.5 pr-4 font-semibold">Organisation</th>
                            <th className="py-2.5 pr-4 font-semibold">Category</th>
                            <th className="py-2.5 pr-4 font-semibold">Status</th>
                            <th className="py-2.5 font-semibold text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {documents.map((d) => (
                            <tr key={d.id}>
                              <td className="py-3 pr-4 font-medium text-navy-900">
                                {d.fileName}
                                {d.reviewNote && (
                                  <p className="text-xs text-slate-500 mt-0.5">Note: {d.reviewNote}</p>
                                )}
                              </td>
                              <td className="py-3 pr-4 text-xs text-slate-600">
                                {ORGANISATIONS[d.orgId].shortName}
                              </td>
                              <td className="py-3 pr-4 text-xs text-slate-600">{d.category}</td>
                              <td className="py-3 pr-4 text-xs capitalize font-medium text-slate-700">
                                {d.status.replace('_', ' ')}
                              </td>
                              <td className="py-3 text-right space-x-3">
                                <button
                                  type="button"
                                  onClick={() => downloadClientDocumentFile(d.storageFileId, d.fileName)}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:underline cursor-pointer"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  Download
                                </button>
                                {d.status === 'submitted' && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteDocument(d)}
                                    className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Remove
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'invoices' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-navy-900">
                    Commercial Invoices (Adeleke &amp; Co / Advance Consultancy)
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Settle open commercial invoices securely via Paystack. Foundation donations are
                    managed in a separate tab.
                  </p>
                </div>

                {invoices.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4">
                    No commercial invoices issued to your account yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs text-slate-500">
                          <th className="py-2.5 pr-4 font-semibold">Invoice #</th>
                          <th className="py-2.5 pr-4 font-semibold">Entity</th>
                          <th className="py-2.5 pr-4 font-semibold">Description</th>
                          <th className="py-2.5 pr-4 font-semibold">Due Date</th>
                          <th className="py-2.5 pr-4 font-semibold text-right">Amount</th>
                          <th className="py-2.5 pr-4 font-semibold">Status</th>
                          <th className="py-2.5 font-semibold text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {invoices.map((inv) => (
                          <tr key={inv.id}>
                            <td className="py-3 pr-4 font-mono text-xs font-semibold text-navy-900">
                              {inv.invoiceNumber}
                            </td>
                            <td className="py-3 pr-4 text-xs text-slate-600">
                              {ORGANISATIONS[inv.orgId].shortName}
                            </td>
                            <td className="py-3 pr-4 text-xs text-slate-700">{inv.description}</td>
                            <td className="py-3 pr-4 font-mono text-xs tabular-nums text-slate-600">
                              {inv.dueDate}
                            </td>
                            <td className="py-3 pr-4 font-mono text-sm font-semibold text-navy-900 text-right tabular-nums">
                              {formatMoney(inv.amount, inv.currency)}
                            </td>
                            <td className="py-3 pr-4 text-xs capitalize font-semibold">
                              <span
                                className={
                                  inv.status === 'paid'
                                    ? 'text-emerald-700'
                                    : inv.status === 'overdue'
                                      ? 'text-red-700'
                                      : 'text-amber-700'
                                }
                              >
                                {inv.status}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              {(inv.status === 'unpaid' || inv.status === 'overdue') ? (
                                <button
                                  type="button"
                                  onClick={() => setActiveInvoice(inv)}
                                  className="px-3 py-1.5 bg-navy-900 text-white text-xs font-semibold rounded-md hover:bg-navy-800 cursor-pointer"
                                >
                                  Pay Now
                                </button>
                              ) : (
                                <span className="font-mono text-xs text-slate-500">
                                  {inv.paystackReference || 'Settled'}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'foundation' && (
              <div className="space-y-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-navy-900">
                        Foundation Charitable Donations
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Isolated humanitarian ledger for Kemi Adeleke Streams of Mercy Foundation.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('foundation')}
                      className="px-4 py-2 bg-gold-500 text-navy-950 text-xs font-semibold rounded-lg hover:bg-amber-400 cursor-pointer"
                    >
                      Make a Donation
                    </button>
                  </div>

                  {donations.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No foundation donations recorded under this account.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs text-slate-500">
                            <th className="py-2.5 pr-4 font-semibold">Reference</th>
                            <th className="py-2.5 pr-4 font-semibold">Cause</th>
                            <th className="py-2.5 pr-4 font-semibold">Frequency</th>
                            <th className="py-2.5 pr-4 font-semibold text-right">Amount</th>
                            <th className="py-2.5 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {donations.map((don) => (
                            <tr key={don.id}>
                              <td className="py-3 pr-4 font-mono text-xs text-navy-900">
                                {don.reference}
                              </td>
                              <td className="py-3 pr-4 text-xs text-slate-700">{don.cause}</td>
                              <td className="py-3 pr-4 text-xs capitalize text-slate-600">
                                {don.frequency.replace('_', ' ')}
                              </td>
                              <td className="py-3 pr-4 font-mono text-sm font-semibold text-right tabular-nums">
                                {formatMoney(don.amount, don.currency)}
                              </td>
                              <td className="py-3 text-xs capitalize font-semibold text-emerald-700">
                                {don.status}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-navy-900">
                    Volunteer &amp; Partnership Applications
                  </h3>
                  {volunteers.length === 0 ? (
                    <p className="text-sm text-slate-500">No volunteer registrations yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {volunteers.map((v) => (
                        <div key={v.id} className="py-3 flex items-center justify-between text-xs">
                          <div>
                            <p className="font-semibold text-navy-900">
                              {v.involvementType.replace('_', ' ')} · {v.focusArea}
                            </p>
                            <p className="text-slate-500 mt-0.5">{v.availability}</p>
                          </div>
                          <span className="capitalize font-semibold text-slate-700">{v.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'notifications' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-navy-900">
                  Notifications &amp; Automated Email Log
                </h2>
                {notifications.length === 0 ? (
                  <p className="text-sm text-slate-500">No updates yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {notifications.map((n) => (
                      <div key={n.id} className="py-4 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-semibold text-navy-900">
                              {ORGANISATIONS[n.orgId].shortName}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formatFirestoreTimestamp(n.createdAt)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{n.read ? 'Read' : 'Unread'}</span>
                          </div>
                          <p className="text-sm font-semibold text-slate-900">{n.subject}</p>
                          <p className="text-xs text-slate-600">{n.message}</p>
                        </div>
                        {!n.read && (
                          <button
                            type="button"
                            onClick={() => handleMarkNotificationRead(n.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 text-xs font-medium rounded-lg hover:bg-slate-50 shrink-0 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Mark Read
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 max-w-2xl"
              >
                <h2 className="font-serif text-xl font-semibold text-navy-900">Account Profile</h2>
                {profileSavedMsg && (
                  <div className="p-3 text-xs bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg">
                    {profileSavedMsg}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Primary Organisation
                    </label>
                    <select
                      value={regPrimaryOrg}
                      onChange={(e) => setRegPrimaryOrg(e.target.value as OrgId)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="adeleke_co">Adeleke Oluwakemi E &amp; Co</option>
                      <option value="advance_mc">Advance Management Consultancy</option>
                      <option value="streams_mercy">Streams of Mercy Foundation</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Company / Organisation Name
                  </label>
                  <input
                    type="text"
                    value={regOrgName}
                    onChange={(e) => setRegOrgName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-6 py-2.5 bg-navy-900 text-white text-sm font-semibold rounded-lg hover:bg-navy-800 disabled:opacity-50 cursor-pointer"
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            )}
          </main>
        </div>
      </div>

      {activeInvoice && (
        <PaystackPaymentModal
          open={Boolean(activeInvoice)}
          onClose={() => setActiveInvoice(null)}
          title={`Settle Invoice ${activeInvoice.invoiceNumber}`}
          subtitle={`${ORGANISATIONS[activeInvoice.orgId].name} · ${activeInvoice.description}`}
          email={activeInvoice.clientEmail}
          amount={activeInvoice.amount}
          currency={activeInvoice.currency}
          purpose="commercial_invoice"
          orgId={activeInvoice.orgId}
          metadata={{ invoiceId: activeInvoice.id, invoiceNumber: activeInvoice.invoiceNumber }}
          onVerified={handleInvoicePaid}
        />
      )}
    </div>
  );
}

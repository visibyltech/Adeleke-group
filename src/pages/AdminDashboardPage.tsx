import React, { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  BarChart3,
  Building2,
  Calendar,
  CreditCard,
  Download,
  FileCheck2,
  FolderKanban,
  HeartHandshake,
  Inbox,
  Plus,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  dispatchEmailNotification,
  downloadClientDocumentFile,
  syncStaffAccessOnServer,
} from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import {
  BookingRecord,
  ClientDocumentRecord,
  CommercialInvoiceRecord,
  CommercialOrgId,
  CommercialPaymentRecord,
  CurrencyCode,
  DEFAULT_SITE_SETTINGS,
  FIELD_LIMITS,
  formatMoney,
  FoundationDonationRecord,
  FoundationOutreachRecord,
  FoundationVolunteerRecord,
  NotificationRecord,
  ORGANISATIONS,
  OrgId,
  ProjectRecord,
  ServiceEnquiry,
  SiteSettingsRecord,
  StaffMember,
  UserProfile,
} from '../types/domain';
import { AppRoute } from '../components/Navbar';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'bookings'
  | 'projects'
  | 'documents'
  | 'commercial_finance'
  | 'foundation'
  | 'clients'
  | 'staff'
  | 'reports'
  | 'settings';

interface AdminDashboardPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function AdminDashboardPage({ onNavigate }: AdminDashboardPageProps) {
  const { authReady, firebaseUser, effectiveRole, signInWithGoogle } = useAuth();
  const { settings, refreshSettings } = useSiteSettings();

  const [orgScope, setOrgScope] = useState<'all' | OrgId>('all');
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);

  // Collections
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [enquiries, setEnquiries] = useState<ServiceEnquiry[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [documents, setDocuments] = useState<ClientDocumentRecord[]>([]);
  const [invoices, setInvoices] = useState<CommercialInvoiceRecord[]>([]);
  const [payments, setPayments] = useState<CommercialPaymentRecord[]>([]);
  const [donations, setDonations] = useState<FoundationDonationRecord[]>([]);
  const [volunteers, setVolunteers] = useState<FoundationVolunteerRecord[]>([]);
  const [outreach, setOutreach] = useState<FoundationOutreachRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);

  // Forms inside Admin
  const [newProjClientId, setNewProjClientId] = useState('');
  const [newProjOrg, setNewProjOrg] = useState<OrgId>('adeleke_co');
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjService, setNewProjService] = useState('Audit and Assurance Services');
  const [newProjDue, setNewProjDue] = useState('');

  const [newInvClientId, setNewInvClientId] = useState('');
  const [newInvOrg, setNewInvOrg] = useState<CommercialOrgId>('adeleke_co');
  const [newInvNumber, setNewInvNumber] = useState(`INV-${new Date().getFullYear()}-101`);
  const [newInvDesc, setNewInvDesc] = useState('');
  const [newInvCurrency, setNewInvCurrency] = useState<CurrencyCode>('NGN');
  const [newInvAmount, setNewInvAmount] = useState(150000);
  const [newInvDue, setNewInvDue] = useState('');

  const [newStaffUid, setNewStaffUid] = useState('');
  const [newStaffTitle, setNewStaffTitle] = useState('Senior Consultant');
  const [newStaffDept, setNewStaffDept] = useState('Audit & Assurance');
  const [newStaffOrgs, setNewStaffOrgs] = useState<OrgId[]>(['adeleke_co']);

  const [newOutreachTitle, setNewOutreachTitle] = useState('');
  const [newOutreachPillar, setNewOutreachPillar] = useState('Community Welfare and Family Support');
  const [newOutreachLocation, setNewOutreachLocation] = useState('');
  const [newOutreachDate, setNewOutreachDate] = useState('');
  const [newOutreachSummary, setNewOutreachSummary] = useState('');

  const [editableSettings, setEditableSettings] =
    useState<Record<OrgId, SiteSettingsRecord>>(DEFAULT_SITE_SETTINGS);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  useEffect(() => {
    setEditableSettings(settings);
  }, [settings]);

  const loadAllAdminData = useCallback(async () => {
    if (!authReady || !firebaseUser || (effectiveRole !== 'admin' && effectiveRole !== 'staff')) {
      return;
    }
    setLoading(true);
    try {
      const [
        uSnap,
        sSnap,
        eSnap,
        bSnap,
        pSnap,
        dSnap,
        iSnap,
        paySnap,
        donSnap,
        vSnap,
        oSnap,
        nSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'users'), limit(100))),
        getDocs(query(collection(db, 'staff_members'), limit(100))),
        getDocs(query(collection(db, 'service_enquiries'), limit(100))),
        getDocs(query(collection(db, 'bookings'), limit(100))),
        getDocs(query(collection(db, 'projects'), limit(100))),
        getDocs(query(collection(db, 'client_documents'), limit(100))),
        getDocs(query(collection(db, 'invoices'), limit(100))),
        getDocs(query(collection(db, 'commercial_payments'), limit(100))),
        getDocs(query(collection(db, 'foundation_donations'), limit(100))),
        getDocs(query(collection(db, 'foundation_volunteers'), limit(100))),
        getDocs(query(collection(db, 'foundation_outreach'), limit(100))),
        getDocs(query(collection(db, 'notifications'), limit(100))),
      ]);

      const loadedUsers = uSnap.docs.map((d) => d.data() as UserProfile);
      setUsers(loadedUsers);
      if (loadedUsers.length > 0 && !newProjClientId) {
        setNewProjClientId(loadedUsers[0].uid);
        setNewInvClientId(loadedUsers[0].uid);
        setNewStaffUid(loadedUsers[0].uid);
      }

      const loadedStaff = sSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<StaffMember, 'id'>),
      }));
      setStaffMembers(loadedStaff);
      setEnquiries(eSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceEnquiry, 'id'>) })));
      setBookings(bSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) })));
      setProjects(pSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectRecord, 'id'>) })));
      setDocuments(dSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClientDocumentRecord, 'id'>) })));
      setInvoices(iSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommercialInvoiceRecord, 'id'>) })));
      setPayments(paySnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommercialPaymentRecord, 'id'>) })));
      setDonations(donSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FoundationDonationRecord, 'id'>) })));
      setVolunteers(vSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FoundationVolunteerRecord, 'id'>) })));
      setOutreach(oSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FoundationOutreachRecord, 'id'>) })));
      setNotifications(nSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationRecord, 'id'>) })));

      if (effectiveRole === 'admin') {
        const activeEmails = loadedStaff.filter((s) => s.status === 'active').map((s) => s.email);
        syncStaffAccessOnServer(activeEmails).catch(() => {});
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin_console_collections');
    } finally {
      setLoading(false);
    }
  }, [authReady, firebaseUser, effectiveRole, newProjClientId]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-slate-600">
        Verifying administrative permissions...
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="max-w-lg mx-auto my-20 bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
        <ShieldAlert className="w-8 h-8 text-navy-900 mx-auto" />
        <h1 className="font-serif text-2xl font-semibold text-navy-900">
          Staff &amp; Admin Authentication Required
        </h1>
        <p className="text-sm text-slate-600">
          Sign in with an authorized administrator or staff account to access the multi-organisation
          management console.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="px-6 py-2.5 bg-navy-900 text-white text-sm font-semibold rounded-lg hover:bg-navy-800 cursor-pointer"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  if (effectiveRole !== 'admin' && effectiveRole !== 'staff') {
    return (
      <div className="max-w-lg mx-auto my-20 bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
        <ShieldAlert className="w-8 h-8 text-amber-600 mx-auto" />
        <h1 className="font-serif text-2xl font-semibold text-navy-900">Restricted Workspace</h1>
        <p className="text-sm text-slate-600">
          Your account ({firebaseUser.email}) currently holds client access. Contact the system
          administrator to be assigned staff permissions.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('client-portal')}
          className="px-6 py-2.5 bg-navy-900 text-white text-sm font-semibold rounded-lg hover:bg-navy-800 cursor-pointer"
        >
          Go to Client Portal
        </button>
      </div>
    );
  }

  const filterByOrg = <T extends { orgId: OrgId }>(items: T[]): T[] =>
    orgScope === 'all' ? items : items.filter((item) => item.orgId === orgScope);

  const filteredEnquiries = filterByOrg(enquiries);
  const filteredBookings = filterByOrg(bookings);
  const filteredProjects = filterByOrg(projects);
  const filteredDocuments = filterByOrg(documents);
  const filteredInvoices =
    orgScope === 'streams_mercy'
      ? []
      : orgScope === 'all'
        ? invoices
        : invoices.filter((i) => i.orgId === orgScope);

  // Separate financial metrics (NEVER mix commercial & foundation)
  const commercialPaidNgn = invoices
    .filter((i) => i.status === 'paid' && i.currency === 'NGN')
    .reduce((sum, i) => sum + i.amount, 0);
  const commercialPendingNgn = invoices
    .filter((i) => (i.status === 'unpaid' || i.status === 'overdue') && i.currency === 'NGN')
    .reduce((sum, i) => sum + i.amount, 0);
  const foundationDonationsNgn = donations
    .filter((d) => d.status === 'confirmed' && d.currency === 'NGN')
    .reduce((sum, d) => sum + d.amount, 0);

  // Mutation handlers
  const updateEnquiryStatus = async (
    enq: ServiceEnquiry,
    status: ServiceEnquiry['status'],
    adminNotes: string
  ) => {
    const path = `service_enquiries/${enq.id}`;
    try {
      await updateDoc(doc(db, 'service_enquiries', enq.id), {
        status,
        adminNotes: adminNotes.slice(0, FIELD_LIMITS.NOTES_MAX),
        updatedAt: serverTimestamp(),
      });
      const orgName = ORGANISATIONS[enq.orgId].name;
      const mailRes = await dispatchEmailNotification({
        recipientEmail: enq.email,
        subject: `Enquiry Update (${status.replace('_', ' ')}) — ${orgName}`,
        message: `Dear ${enq.fullName},\n\nYour enquiry regarding "${enq.serviceCategory}" is now marked as ${status.replace('_', ' ')}.\n${adminNotes ? `\nNotes: ${adminNotes}` : ''}`,
        orgName,
      });
      await addDoc(collection(db, 'notifications'), {
        clientId: enq.clientId,
        orgId: enq.orgId,
        recipientEmail: enq.email,
        subject: `Enquiry Status: ${status.replace('_', ' ')}`,
        message: adminNotes || `Updated by ${firebaseUser.email}`,
        channel: 'email_and_app',
        deliveryStatus: mailRes.deliveryStatus,
        read: false,
        createdAt: serverTimestamp(),
      });
      setStatusBanner(`Enquiry ${enq.id} updated.`);
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const updateBookingStatus = async (b: BookingRecord, status: BookingRecord['status']) => {
    const path = `bookings/${b.id}`;
    try {
      await updateDoc(doc(db, 'bookings', b.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      const orgName = ORGANISATIONS[b.orgId].name;
      const mailRes = await dispatchEmailNotification({
        recipientEmail: b.email,
        subject: `Booking ${status} — ${b.programOrSpace}`,
        message: `Dear ${b.fullName},\n\nYour booking for "${b.programOrSpace}" on ${b.preferredDate} is now ${status}.`,
        orgName,
      });
      await addDoc(collection(db, 'notifications'), {
        clientId: b.clientId,
        orgId: b.orgId,
        recipientEmail: b.email,
        subject: `Booking ${status}: ${b.programOrSpace}`,
        message: `Date: ${b.preferredDate}`,
        channel: 'email_and_app',
        deliveryStatus: mailRes.deliveryStatus,
        read: false,
        createdAt: serverTimestamp(),
      });
      setStatusBanner(`Booking marked ${status}.`);
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = users.find((u) => u.uid === newProjClientId);
    if (!client || !newProjTitle.trim()) return;
    const path = 'projects';
    try {
      await addDoc(collection(db, path), {
        clientId: client.uid,
        clientName: client.displayName.slice(0, 120),
        orgId: newProjOrg,
        title: newProjTitle.trim().slice(0, 180),
        serviceType: newProjService.slice(0, 120),
        assignedStaffEmail: (firebaseUser.email || '').slice(0, 180),
        status: 'initiated',
        progressPercent: 10,
        latestUpdate: 'Engagement initiated and workspace provisioned.',
        dueDate: newProjDue.slice(0, 40),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewProjTitle('');
      setStatusBanner('Project created for client.');
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const updateProjectProgress = async (
    proj: ProjectRecord,
    status: ProjectRecord['status'],
    progressPercent: number,
    latestUpdate: string
  ) => {
    const path = `projects/${proj.id}`;
    try {
      await updateDoc(doc(db, 'projects', proj.id), {
        status,
        progressPercent: Math.min(100, Math.max(0, Number(progressPercent))),
        latestUpdate: latestUpdate.slice(0, 1000),
        updatedAt: serverTimestamp(),
      });
      setStatusBanner(`Updated project "${proj.title}".`);
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const updateDocumentReview = async (
    docItem: ClientDocumentRecord,
    status: ClientDocumentRecord['status'],
    reviewNote: string
  ) => {
    const path = `client_documents/${docItem.id}`;
    try {
      await updateDoc(doc(db, 'client_documents', docItem.id), {
        status,
        reviewNote: reviewNote.slice(0, FIELD_LIMITS.REVIEW_NOTE_MAX),
        updatedAt: serverTimestamp(),
      });
      setStatusBanner(`Document "${docItem.fileName}" marked ${status}.`);
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = users.find((u) => u.uid === newInvClientId);
    if (!client || !newInvDesc.trim() || newInvAmount <= 0 || !newInvDue) return;
    const path = 'invoices';
    try {
      await addDoc(collection(db, path), {
        clientId: client.uid,
        clientEmail: client.email,
        clientName: client.displayName,
        orgId: newInvOrg,
        invoiceNumber: newInvNumber.trim().slice(0, 60),
        description: newInvDesc.trim().slice(0, 500),
        currency: newInvCurrency,
        amount: Number(newInvAmount),
        status: 'unpaid',
        dueDate: newInvDue,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const orgName = ORGANISATIONS[newInvOrg].name;
      const mailRes = await dispatchEmailNotification({
        recipientEmail: client.email,
        subject: `New Commercial Invoice ${newInvNumber} — ${orgName}`,
        message: `Dear ${client.displayName},\n\nAn invoice (${newInvNumber}) for ${formatMoney(newInvAmount, newInvCurrency)} has been issued for "${newInvDesc}". Due date: ${newInvDue}.\nPlease log into the Client Portal to review and pay securely via Paystack.`,
        orgName,
      });

      await addDoc(collection(db, 'notifications'), {
        clientId: client.uid,
        orgId: newInvOrg,
        recipientEmail: client.email,
        subject: `Invoice Issued: ${newInvNumber}`,
        message: `${formatMoney(newInvAmount, newInvCurrency)} due ${newInvDue}`,
        channel: 'email_and_app',
        deliveryStatus: mailRes.deliveryStatus,
        read: false,
        createdAt: serverTimestamp(),
      });

      setNewInvDesc('');
      setNewInvNumber(`INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
      setStatusBanner('Commercial invoice issued and client notified.');
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handleAssignStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (effectiveRole !== 'admin') return;
    const targetUser = users.find((u) => u.uid === newStaffUid);
    if (!targetUser || newStaffOrgs.length === 0) return;

    const staffPath = `staff_members/${targetUser.uid}`;
    const userPath = `users/${targetUser.uid}`;
    try {
      await setDoc(doc(db, 'staff_members', targetUser.uid), {
        uid: targetUser.uid,
        fullName: targetUser.displayName,
        email: targetUser.email,
        title: newStaffTitle.trim().slice(0, 120),
        department: newStaffDept.trim().slice(0, 100),
        assignedOrgs: newStaffOrgs.slice(0, 3),
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (targetUser.role === 'client') {
        await updateDoc(doc(db, 'users', targetUser.uid), {
          role: 'staff',
          updatedAt: serverTimestamp(),
        });
      }
      setStatusBanner(`Assigned ${targetUser.displayName} as active staff.`);
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${staffPath} / ${userPath}`);
    }
  };

  const toggleStaffStatus = async (member: StaffMember) => {
    if (effectiveRole !== 'admin') return;
    const nextStatus = member.status === 'active' ? 'inactive' : 'active';
    const path = `staff_members/${member.id}`;
    try {
      await updateDoc(doc(db, 'staff_members', member.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setStatusBanner(`${member.fullName} marked ${nextStatus}.`);
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const updateVolunteerStatus = async (
    v: FoundationVolunteerRecord,
    status: FoundationVolunteerRecord['status']
  ) => {
    const path = `foundation_volunteers/${v.id}`;
    try {
      await updateDoc(doc(db, 'foundation_volunteers', v.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setStatusBanner(`Volunteer ${v.fullName} marked ${status}.`);
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handlePublishOutreach = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOutreachTitle.trim() || !newOutreachLocation.trim() || !newOutreachDate) return;
    const path = 'foundation_outreach';
    try {
      await addDoc(collection(db, path), {
        orgId: 'streams_mercy',
        title: newOutreachTitle.trim().slice(0, 160),
        pillar: newOutreachPillar.slice(0, 100),
        location: newOutreachLocation.trim().slice(0, 140),
        eventDate: newOutreachDate.slice(0, 40),
        summary: newOutreachSummary.trim().slice(0, 1200),
        status: 'upcoming',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewOutreachTitle('');
      setNewOutreachLocation('');
      setNewOutreachSummary('');
      setStatusBanner('Outreach event published to Foundation page.');
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handleSaveSiteSettings = async (orgId: OrgId) => {
    if (effectiveRole !== 'admin') return;
    const record = editableSettings[orgId];
    const path = `site_settings/${orgId}`;
    try {
      await setDoc(doc(db, 'site_settings', orgId), {
        ...record,
        orgId,
        updatedAt: serverTimestamp(),
      });
      await refreshSettings();
      setStatusBanner(`Saved official placeholders for ${ORGANISATIONS[orgId].name}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const exportCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const escapeCell = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Executive Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'enquiries', label: `Enquiries (${filteredEnquiries.length})`, icon: <Inbox className="w-4 h-4" /> },
    { id: 'bookings', label: `Bookings (${filteredBookings.length})`, icon: <Calendar className="w-4 h-4" /> },
    { id: 'projects', label: `Projects (${filteredProjects.length})`, icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'documents', label: `Documents (${filteredDocuments.length})`, icon: <FileCheck2 className="w-4 h-4" /> },
    { id: 'commercial_finance', label: 'Commercial Finance', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'foundation', label: 'Foundation Module', icon: <HeartHandshake className="w-4 h-4" /> },
    { id: 'clients', label: `Clients (${users.length})`, icon: <Users className="w-4 h-4" /> },
    { id: 'staff', label: `Staff & RBAC (${staffMembers.length})`, icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports & Exports', icon: <Download className="w-4 h-4" /> },
    { id: 'settings', label: 'Org Placeholders', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-slate-50 min-h-[85vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Management Bar & Organisation Module Switcher */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-gold-600">
              Central Business &amp; Foundation Administration · Role: {effectiveRole.toUpperCase()}
            </p>
            <h1 className="font-serif text-2xl font-semibold text-navy-900 mt-0.5">
              Integrated Management Suite
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'all', label: 'All Entities' },
                  { id: 'adeleke_co', label: 'Adeleke & Co' },
                  { id: 'advance_mc', label: 'Advance Consultancy' },
                  { id: 'streams_mercy', label: 'Streams of Mercy' },
                ] as const
              ).map((scope) => (
                <button
                  key={scope.id}
                  type="button"
                  onClick={() => setOrgScope(scope.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    orgScope === scope.id
                      ? 'bg-navy-900 text-white'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {scope.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={loadAllAdminData}
              className="px-3.5 py-2 border border-slate-300 text-xs font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              {loading ? 'Syncing...' : 'Sync Data'}
            </button>
          </div>
        </div>

        {statusBanner && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-medium text-emerald-900 flex items-center justify-between">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-emerald-700 underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-colors text-left cursor-pointer ${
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

          {/* Main Admin Panel */}
          <main className="lg:col-span-9 space-y-6">
            {tab === 'overview' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Commercial Finance Summary */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <p className="text-xs font-semibold text-navy-900">
                          Commercial Business Ledger
                        </p>
                        <p className="text-xs text-slate-500">
                          Adeleke &amp; Co + Advance Consultancy only
                        </p>
                      </div>
                      <Building2 className="w-5 h-5 text-navy-900" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-slate-500">Collected (NGN)</p>
                        <p className="font-mono text-xl font-semibold text-emerald-700 mt-1 tabular-nums">
                          {formatMoney(commercialPaidNgn, 'NGN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Receivables (NGN)</p>
                        <p className="font-mono text-xl font-semibold text-amber-700 mt-1 tabular-nums">
                          {formatMoney(commercialPendingNgn, 'NGN')}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Foundation Charitable Summary */}
                  <div className="bg-[#FBF9F5] border border-stone-200 rounded-xl p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                      <div>
                        <p className="text-xs font-semibold text-navy-900">
                          Foundation Charitable Ledger
                        </p>
                        <p className="text-xs text-slate-500">
                          Strictly isolated · Streams of Mercy only
                        </p>
                      </div>
                      <HeartHandshake className="w-5 h-5 text-gold-600" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-slate-500">Donations Confirmed (NGN)</p>
                        <p className="font-mono text-xl font-semibold text-navy-900 mt-1 tabular-nums">
                          {formatMoney(foundationDonationsNgn, 'NGN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Volunteers &amp; Partners</p>
                        <p className="font-mono text-xl font-semibold text-navy-900 mt-1 tabular-nums">
                          {volunteers.length}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Open Enquiries</p>
                    <p className="font-mono text-2xl font-semibold text-navy-900 mt-1 tabular-nums">
                      {filteredEnquiries.filter((e) => e.status === 'new').length}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Pending Bookings</p>
                    <p className="font-mono text-2xl font-semibold text-navy-900 mt-1 tabular-nums">
                      {filteredBookings.filter((b) => b.status === 'pending').length}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Active Projects</p>
                    <p className="font-mono text-2xl font-semibold text-navy-900 mt-1 tabular-nums">
                      {filteredProjects.filter((p) => p.status !== 'completed').length}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Notifications Logged</p>
                    <p className="font-mono text-2xl font-semibold text-navy-900 mt-1 tabular-nums">
                      {notifications.length}
                    </p>
                  </div>
                </div>
              </>
            )}

            {tab === 'enquiries' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-navy-900">
                  Service Enquiries Management
                </h2>
                {filteredEnquiries.length === 0 ? (
                  <p className="text-sm text-slate-500">No enquiries in this scope.</p>
                ) : (
                  <div className="space-y-4">
                    {filteredEnquiries.map((enq) => (
                      <EnquiryRowCard
                        key={enq.id}
                        enquiry={enq}
                        onSave={(status, notes) => updateEnquiryStatus(enq, status, notes)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'bookings' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-navy-900">
                  Consultations, Training &amp; Workspace Reservations
                </h2>
                {filteredBookings.length === 0 ? (
                  <p className="text-sm text-slate-500">No bookings in this scope.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs text-slate-500">
                          <th className="py-2.5 pr-4 font-semibold">Client</th>
                          <th className="py-2.5 pr-4 font-semibold">Type &amp; Selection</th>
                          <th className="py-2.5 pr-4 font-semibold">Date &amp; Time</th>
                          <th className="py-2.5 pr-4 font-semibold">Status</th>
                          <th className="py-2.5 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredBookings.map((b) => (
                          <tr key={b.id}>
                            <td className="py-3 pr-4">
                              <p className="font-semibold text-navy-900">{b.fullName}</p>
                              <p className="text-xs text-slate-500">{b.email}</p>
                            </td>
                            <td className="py-3 pr-4">
                              <p className="text-xs font-medium text-gold-600 capitalize">
                                {ORGANISATIONS[b.orgId].shortName} · {b.bookingType}
                              </p>
                              <p className="text-xs text-slate-700">{b.programOrSpace}</p>
                            </td>
                            <td className="py-3 pr-4 font-mono text-xs tabular-nums text-slate-600">
                              {b.preferredDate} {b.preferredTime || ''}
                            </td>
                            <td className="py-3 pr-4 text-xs capitalize font-semibold">{b.status}</td>
                            <td className="py-3 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() => updateBookingStatus(b, 'confirmed')}
                                className="px-2.5 py-1 text-xs font-semibold bg-emerald-700 text-white rounded cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => updateBookingStatus(b, 'completed')}
                                className="px-2.5 py-1 text-xs font-semibold border border-slate-300 text-slate-700 rounded cursor-pointer"
                              >
                                Complete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'projects' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateProject}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <h2 className="font-serif text-xl font-semibold text-navy-900">
                    Create Client Project / Mandate
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Client Account
                      </label>
                      <select
                        value={newProjClientId}
                        onChange={(e) => setNewProjClientId(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        {users.map((u) => (
                          <option key={u.uid} value={u.uid}>
                            {u.displayName} ({u.email})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Organisation
                      </label>
                      <select
                        value={newProjOrg}
                        onChange={(e) => setNewProjOrg(e.target.value as OrgId)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="adeleke_co">Adeleke Oluwakemi E &amp; Co</option>
                        <option value="advance_mc">Advance Management Consultancy</option>
                        <option value="streams_mercy">Streams of Mercy Foundation</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Project Title
                      </label>
                      <input
                        type="text"
                        required
                        value={newProjTitle}
                        onChange={(e) => setNewProjTitle(e.target.value)}
                        placeholder="FY2026 Statutory Audit"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Service Line
                      </label>
                      <input
                        type="text"
                        required
                        value={newProjService}
                        onChange={(e) => setNewProjService(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Target Due Date
                      </label>
                      <input
                        type="date"
                        value={newProjDue}
                        onChange={(e) => setNewProjDue(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-navy-900 text-white text-xs font-semibold rounded-lg hover:bg-navy-800 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Create Project
                  </button>
                </form>

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-navy-900">
                    Active Projects ({filteredProjects.length})
                  </h3>
                  <div className="space-y-4">
                    {filteredProjects.map((p) => (
                      <ProjectRowEditor
                        key={p.id}
                        project={p}
                        onSave={(status, pct, note) => updateProjectProgress(p, status, pct, note)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'documents' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-navy-900">
                  Client Document Submissions &amp; Verification
                </h2>
                {filteredDocuments.length === 0 ? (
                  <p className="text-sm text-slate-500">No documents submitted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {filteredDocuments.map((d) => (
                      <div
                        key={d.id}
                        className="border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <p className="text-xs font-medium text-gold-600">
                            {ORGANISATIONS[d.orgId].shortName} · {d.category}
                          </p>
                          <p className="text-sm font-semibold text-navy-900">{d.fileName}</p>
                          <p className="text-xs text-slate-500">
                            Status: <span className="capitalize font-medium">{d.status.replace('_', ' ')}</span>
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => downloadClientDocumentFile(d.storageFileId, d.fileName)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 text-xs font-semibold rounded-md hover:bg-slate-50 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Download
                          </button>
                          <button
                            type="button"
                            onClick={() => updateDocumentReview(d, 'approved', 'Verified and accepted.')}
                            className="px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-md cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateDocumentReview(d, 'revision_requested', 'Please upload an updated copy.')
                            }
                            className="px-3 py-1.5 bg-amber-600 text-white text-xs font-semibold rounded-md cursor-pointer"
                          >
                            Request Revision
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'commercial_finance' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateInvoice}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-navy-900">
                      Issue Commercial Invoice (Paystack Enabled)
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Strictly restricted to Adeleke Oluwakemi E &amp; Co and Advance Management
                      Consultancy Professional.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Client</label>
                      <select
                        value={newInvClientId}
                        onChange={(e) => setNewInvClientId(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        {users.map((u) => (
                          <option key={u.uid} value={u.uid}>
                            {u.displayName} ({u.email})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Commercial Entity
                      </label>
                      <select
                        value={newInvOrg}
                        onChange={(e) => setNewInvOrg(e.target.value as CommercialOrgId)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="adeleke_co">Adeleke Oluwakemi E &amp; Co</option>
                        <option value="advance_mc">Advance Management Consultancy</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Invoice Number
                      </label>
                      <input
                        type="text"
                        required
                        value={newInvNumber}
                        onChange={(e) => setNewInvNumber(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Description
                      </label>
                      <input
                        type="text"
                        required
                        value={newInvDesc}
                        onChange={(e) => setNewInvDesc(e.target.value)}
                        placeholder="Annual Statutory Audit Retainer"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Currency &amp; Amount
                      </label>
                      <div className="flex gap-2">
                        <select
                          value={newInvCurrency}
                          onChange={(e) => setNewInvCurrency(e.target.value as CurrencyCode)}
                          className="px-2 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="NGN">NGN</option>
                          <option value="USD">USD</option>
                          <option value="GBP">GBP</option>
                        </select>
                        <input
                          type="number"
                          min={1}
                          required
                          value={newInvAmount}
                          onChange={(e) => setNewInvAmount(Number(e.target.value))}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Due Date
                      </label>
                      <input
                        type="date"
                        required
                        value={newInvDue}
                        onChange={(e) => setNewInvDue(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-navy-900 text-white text-xs font-semibold rounded-lg hover:bg-navy-800 cursor-pointer"
                  >
                    Issue Commercial Invoice
                  </button>
                </form>

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-navy-900">
                    Commercial Invoices Ledger ({filteredInvoices.length})
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs text-slate-500">
                          <th className="py-2 pr-4 font-semibold">Invoice #</th>
                          <th className="py-2 pr-4 font-semibold">Client</th>
                          <th className="py-2 pr-4 font-semibold">Entity</th>
                          <th className="py-2 pr-4 font-semibold text-right">Amount</th>
                          <th className="py-2 pr-4 font-semibold">Status</th>
                          <th className="py-2 font-semibold">Paystack Ref</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredInvoices.map((inv) => (
                          <tr key={inv.id}>
                            <td className="py-2.5 pr-4 font-mono text-xs">{inv.invoiceNumber}</td>
                            <td className="py-2.5 pr-4 text-xs">{inv.clientName}</td>
                            <td className="py-2.5 pr-4 text-xs text-slate-600">
                              {ORGANISATIONS[inv.orgId].shortName}
                            </td>
                            <td className="py-2.5 pr-4 font-mono text-xs text-right tabular-nums">
                              {formatMoney(inv.amount, inv.currency)}
                            </td>
                            <td className="py-2.5 pr-4 text-xs capitalize font-semibold">{inv.status}</td>
                            <td className="py-2.5 font-mono text-xs text-slate-500">
                              {inv.paystackReference || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-slate-500 pt-2">
                    Verified Commercial Payments Logged: <span className="font-mono">{payments.length}</span>
                  </p>
                </div>
              </div>
            )}

            {tab === 'foundation' && (
              <div className="space-y-6">
                <div className="bg-[#FBF9F5] border border-stone-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-serif text-xl font-semibold text-navy-900">
                    Foundation Donations Ledger (Ring-Fenced)
                  </h2>
                  {donations.length === 0 ? (
                    <p className="text-sm text-slate-500">No foundation donations recorded yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-stone-200 text-xs text-slate-500">
                            <th className="py-2 pr-4 font-semibold">Donor</th>
                            <th className="py-2 pr-4 font-semibold">Cause</th>
                            <th className="py-2 pr-4 font-semibold">Reference</th>
                            <th className="py-2 pr-4 font-semibold text-right">Amount</th>
                            <th className="py-2 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {donations.map((d) => (
                            <tr key={d.id}>
                              <td className="py-2.5 pr-4 text-xs font-semibold text-navy-900">
                                {d.anonymous ? 'Anonymous Donor' : d.donorName}
                              </td>
                              <td className="py-2.5 pr-4 text-xs text-slate-700">{d.cause}</td>
                              <td className="py-2.5 pr-4 font-mono text-xs">{d.reference}</td>
                              <td className="py-2.5 pr-4 font-mono text-xs text-right tabular-nums">
                                {formatMoney(d.amount, d.currency)}
                              </td>
                              <td className="py-2.5 text-xs capitalize text-emerald-700 font-semibold">
                                {d.status}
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
                    Volunteer &amp; Partner Approvals ({volunteers.length})
                  </h3>
                  <div className="space-y-3">
                    {volunteers.map((v) => (
                      <div
                        key={v.id}
                        className="border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-navy-900">
                            {v.fullName} · <span className="text-xs font-normal text-slate-600">{v.email}</span>
                          </p>
                          <p className="text-xs text-slate-600">
                            {v.involvementType.replace('_', ' ')} · {v.focusArea} · Status:{' '}
                            <span className="capitalize font-semibold">{v.status}</span>
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => updateVolunteerStatus(v, 'approved')}
                            className="px-3 py-1.5 bg-navy-900 text-white text-xs font-semibold rounded cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => updateVolunteerStatus(v, 'active')}
                            className="px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded cursor-pointer"
                          >
                            Mark Active
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={handlePublishOutreach}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <h3 className="font-serif text-lg font-semibold text-navy-900">
                    Publish Foundation Outreach Activity
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      value={newOutreachTitle}
                      onChange={(e) => setNewOutreachTitle(e.target.value)}
                      placeholder="Outreach Activity Title"
                      className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      required
                      value={newOutreachPillar}
                      onChange={(e) => setNewOutreachPillar(e.target.value)}
                      placeholder="Humanitarian Pillar"
                      className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      required
                      value={newOutreachLocation}
                      onChange={(e) => setNewOutreachLocation(e.target.value)}
                      placeholder="Location"
                      className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                    <input
                      type="date"
                      required
                      value={newOutreachDate}
                      onChange={(e) => setNewOutreachDate(e.target.value)}
                      className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={newOutreachSummary}
                    onChange={(e) => setNewOutreachSummary(e.target.value)}
                    placeholder="Activity summary and community impact..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-navy-900 text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Publish Outreach Event ({outreach.length} live)
                  </button>
                </form>
              </div>
            )}

            {tab === 'clients' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-serif text-xl font-semibold text-navy-900">
                  Registered Client &amp; Account Directory
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-slate-500">
                        <th className="py-2 pr-4 font-semibold">Name</th>
                        <th className="py-2 pr-4 font-semibold">Email</th>
                        <th className="py-2 pr-4 font-semibold">Organisation</th>
                        <th className="py-2 pr-4 font-semibold">Primary Entity</th>
                        <th className="py-2 font-semibold">Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map((u) => (
                        <tr key={u.uid}>
                          <td className="py-2.5 pr-4 font-medium text-navy-900">{u.displayName}</td>
                          <td className="py-2.5 pr-4 text-xs text-slate-600">{u.email}</td>
                          <td className="py-2.5 pr-4 text-xs text-slate-600">
                            {u.organizationName || '—'}
                          </td>
                          <td className="py-2.5 pr-4 text-xs text-slate-600">
                            {ORGANISATIONS[u.primaryOrg]?.shortName || u.primaryOrg}
                          </td>
                          <td className="py-2.5 text-xs capitalize font-semibold">{u.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'staff' && (
              <div className="space-y-6">
                {effectiveRole === 'admin' && (
                  <form
                    onSubmit={handleAssignStaff}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                  >
                    <h2 className="font-serif text-xl font-semibold text-navy-900">
                      Assign Staff Role &amp; Organisation Scope
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Registered User
                        </label>
                        <select
                          value={newStaffUid}
                          onChange={(e) => setNewStaffUid(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        >
                          {users.map((u) => (
                            <option key={u.uid} value={u.uid}>
                              {u.displayName} ({u.email})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Role Title
                        </label>
                        <input
                          type="text"
                          required
                          value={newStaffTitle}
                          onChange={(e) => setNewStaffTitle(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Department
                        </label>
                        <input
                          type="text"
                          required
                          value={newStaffDept}
                          onChange={(e) => setNewStaffDept(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs">
                      {(['adeleke_co', 'advance_mc', 'streams_mercy'] as const).map((oid) => (
                        <label key={oid} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newStaffOrgs.includes(oid)}
                            onChange={(e) =>
                              setNewStaffOrgs((prev) =>
                                e.target.checked ? [...prev, oid] : prev.filter((x) => x !== oid)
                              )
                            }
                          />
                          {ORGANISATIONS[oid].name}
                        </label>
                      ))}
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-navy-900 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Save Staff Assignment
                    </button>
                  </form>
                )}

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-navy-900">
                    Active Staff Roster
                  </h3>
                  {staffMembers.length === 0 ? (
                    <p className="text-sm text-slate-500">No additional staff assigned yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {staffMembers.map((m) => (
                        <div key={m.id} className="py-3 flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold text-navy-900">
                              {m.fullName} · <span className="text-xs font-normal text-slate-600">{m.title}</span>
                            </p>
                            <p className="text-xs text-slate-500">
                              {m.email} · {m.department} · Orgs:{' '}
                              {m.assignedOrgs.map((o) => ORGANISATIONS[o].shortName).join(', ')}
                            </p>
                          </div>
                          {effectiveRole === 'admin' && (
                            <button
                              type="button"
                              onClick={() => toggleStaffStatus(m)}
                              className="px-3 py-1.5 border border-slate-300 text-xs font-semibold rounded-md cursor-pointer"
                            >
                              {m.status === 'active' ? 'Deactivate' : 'Reactivate'}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'reports' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-navy-900">
                    Separated Financial &amp; Operational Reports
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Export commercial invoicing ledgers independently from foundation donations.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-slate-200 rounded-xl p-5 space-y-3">
                    <h3 className="font-semibold text-navy-900 text-sm">
                      Commercial Invoices Ledger CSV
                    </h3>
                    <p className="text-xs text-slate-600">
                      Includes Adeleke Oluwakemi E &amp; Co and Advance Management Consultancy
                      Professional records only ({invoices.length} rows).
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        exportCsv(
                          'commercial_invoices_ledger.csv',
                          ['Invoice #', 'Entity', 'Client', 'Currency', 'Amount', 'Status', 'Due Date', 'Paystack Ref'],
                          invoices.map((i) => [
                            i.invoiceNumber,
                            ORGANISATIONS[i.orgId].name,
                            i.clientName,
                            i.currency,
                            i.amount,
                            i.status,
                            i.dueDate,
                            i.paystackReference || '',
                          ])
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 bg-navy-900 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      Download Commercial CSV
                    </button>
                  </div>

                  <div className="border border-stone-200 bg-[#FBF9F5] rounded-xl p-5 space-y-3">
                    <h3 className="font-semibold text-navy-900 text-sm">
                      Foundation Donations Ledger CSV
                    </h3>
                    <p className="text-xs text-slate-600">
                      Strictly isolated Kemi Adeleke Streams of Mercy Foundation charitable records (
                      {donations.length} rows).
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        exportCsv(
                          'foundation_donations_ledger.csv',
                          ['Reference', 'Donor', 'Cause', 'Frequency', 'Currency', 'Amount', 'Status'],
                          donations.map((d) => [
                            d.reference,
                            d.anonymous ? 'Anonymous' : d.donorName,
                            d.cause,
                            d.frequency,
                            d.currency,
                            d.amount,
                            d.status,
                          ])
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gold-500 text-navy-950 text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      Download Foundation CSV
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === 'settings' && (
              <div className="space-y-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="font-serif text-xl font-semibold text-navy-900">
                    Editable Registration, Credential &amp; Contact Placeholders
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Update official company registration numbers, professional credentials,
                    addresses, and contact lines without code changes.
                  </p>
                </div>

                {(['adeleke_co', 'advance_mc', 'streams_mercy'] as const).map((oid) => {
                  const s = editableSettings[oid];
                  return (
                    <div
                      key={oid}
                      className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                    >
                      <h3 className="font-serif text-lg font-semibold text-navy-900">
                        {ORGANISATIONS[oid].name}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Registration Number Placeholder
                          </label>
                          <input
                            type="text"
                            value={s.registrationPlaceholder}
                            onChange={(e) =>
                              setEditableSettings((prev) => ({
                                ...prev,
                                [oid]: { ...prev[oid], registrationPlaceholder: e.target.value },
                              }))
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Credentials / Governance Placeholder
                          </label>
                          <input
                            type="text"
                            value={s.credentialsPlaceholder}
                            onChange={(e) =>
                              setEditableSettings((prev) => ({
                                ...prev,
                                [oid]: { ...prev[oid], credentialsPlaceholder: e.target.value },
                              }))
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Office Address Placeholder
                          </label>
                          <input
                            type="text"
                            value={s.addressPlaceholder}
                            onChange={(e) =>
                              setEditableSettings((prev) => ({
                                ...prev,
                                [oid]: { ...prev[oid], addressPlaceholder: e.target.value },
                              }))
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Email
                            </label>
                            <input
                              type="text"
                              value={s.emailPlaceholder}
                              onChange={(e) =>
                                setEditableSettings((prev) => ({
                                  ...prev,
                                  [oid]: { ...prev[oid], emailPlaceholder: e.target.value },
                                }))
                              }
                              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Phone
                            </label>
                            <input
                              type="text"
                              value={s.phonePlaceholder}
                              onChange={(e) =>
                                setEditableSettings((prev) => ({
                                  ...prev,
                                  [oid]: { ...prev[oid], phonePlaceholder: e.target.value },
                                }))
                              }
                              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                            />
                          </div>
                        </div>
                      </div>
                      {effectiveRole === 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleSaveSiteSettings(oid)}
                          className="px-4 py-2 bg-navy-900 text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          Save {ORGANISATIONS[oid].shortName} Settings
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function EnquiryRowCard({
  enquiry,
  onSave,
}: {
  enquiry: ServiceEnquiry;
  onSave: (status: ServiceEnquiry['status'], notes: string) => void;
}) {
  const [status, setStatus] = useState<ServiceEnquiry['status']>(enquiry.status);
  const [notes, setNotes] = useState(enquiry.adminNotes || '');

  return (
    <div className="border border-slate-200 rounded-lg p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-navy-900">
          {ORGANISATIONS[enquiry.orgId].shortName} · {enquiry.serviceCategory}
        </span>
        <span className="text-slate-500">
          {enquiry.fullName} ({enquiry.email})
        </span>
      </div>
      <p className="text-sm text-slate-700">{enquiry.message}</p>
      <div className="flex flex-col sm:flex-row gap-2 pt-2">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as ServiceEnquiry['status'])}
          className="px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
        >
          <option value="new">New</option>
          <option value="in_review">In Review</option>
          <option value="responded">Responded</option>
          <option value="archived">Archived</option>
        </select>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Internal note or client response..."
          className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-md"
        />
        <button
          type="button"
          onClick={() => onSave(status, notes)}
          className="px-4 py-1.5 bg-navy-900 text-white text-xs font-semibold rounded-md cursor-pointer"
        >
          Update &amp; Notify
        </button>
      </div>
    </div>
  );
}

function ProjectRowEditor({
  project,
  onSave,
}: {
  project: ProjectRecord;
  onSave: (status: ProjectRecord['status'], pct: number, note: string) => void;
}) {
  const [status, setStatus] = useState<ProjectRecord['status']>(project.status);
  const [pct, setPct] = useState<number>(project.progressPercent);
  const [note, setNote] = useState(project.latestUpdate || '');

  return (
    <div className="border border-slate-200 rounded-lg p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-gold-600">
            {ORGANISATIONS[project.orgId].shortName} · Client: {project.clientName}
          </p>
          <p className="text-sm font-semibold text-navy-900">{project.title}</p>
        </div>
        <span className="font-mono text-xs text-slate-600 tabular-nums">{pct}%</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as ProjectRecord['status'])}
          className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
        >
          <option value="initiated">Initiated</option>
          <option value="in_progress">In Progress</option>
          <option value="awaiting_client">Awaiting Client</option>
          <option value="completed">Completed</option>
        </select>
        <input
          type="number"
          min={0}
          max={100}
          value={pct}
          onChange={(e) => setPct(Number(e.target.value))}
          className="sm:col-span-2 px-2.5 py-1.5 text-xs border border-slate-300 rounded-md font-mono tabular-nums"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Latest milestone update..."
          className="sm:col-span-5 px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
        />
        <button
          type="button"
          onClick={() => onSave(status, pct, note)}
          className="sm:col-span-2 px-3 py-1.5 bg-navy-900 text-white text-xs font-semibold rounded-md cursor-pointer"
        >
          Save
        </button>
      </div>
    </div>
  );
}

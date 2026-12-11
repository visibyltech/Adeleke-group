export type OrgId = 'adeleke_co' | 'advance_mc' | 'streams_mercy';
export type CommercialOrgId = 'adeleke_co' | 'advance_mc';
export type CurrencyCode = 'NGN' | 'USD' | 'GBP';
export type UserRole = 'client' | 'staff' | 'admin';

export const BOOTSTRAP_ADMIN_EMAIL = 'usitakatelvin@gmail.com';
export const LOGO_ASSET_PATH = '/assets/aistudio/file_0000000048348210bf421acc47a350b5_54b90e5b.png';

export const FIELD_LIMITS = {
  NAME_MAX: 120,
  EMAIL_MAX: 180,
  PHONE_MAX: 40,
  ORG_NAME_MAX: 160,
  TITLE_MAX: 180,
  MESSAGE_MAX: 2500,
  NOTES_MAX: 1500,
  REVIEW_NOTE_MAX: 500,
  SUMMARY_MAX: 1200,
} as const;

export interface OrgDescriptor {
  id: OrgId;
  name: string;
  shortName: string;
  category: string;
  tagline: string;
  description: string;
  isNonProfit: boolean;
}

export const ORGANISATIONS: Record<OrgId, OrgDescriptor> = {
  adeleke_co: {
    id: 'adeleke_co',
    name: 'Adeleke Oluwakemi E & Co',
    shortName: 'Adeleke & Co',
    category: 'Audit, Tax, Accounting & Advisory',
    tagline: 'Rigorous financial stewardship, statutory assurance, and strategic tax advisory.',
    description:
      'Chartered financial governance serving corporate enterprises, SMEs, and institutions across audit, regulatory compliance, accounting systems, and business advisory.',
    isNonProfit: false,
  },
  advance_mc: {
    id: 'advance_mc',
    name: 'Advance Management Consultancy Professional',
    shortName: 'Advance Consultancy',
    category: 'Training & Workspace Services',
    tagline: 'Executive capability development and flexible professional workspace infrastructure.',
    description:
      'Structured corporate training programs, leadership certifications, business support services, and ready-to-operate executive workspaces and meeting rooms.',
    isNonProfit: false,
  },
  streams_mercy: {
    id: 'streams_mercy',
    name: 'Kemi Adeleke Streams of Mercy Foundation',
    shortName: 'Streams of Mercy',
    category: 'Humanitarian Non-Profit Foundation',
    tagline: 'Restoring dignity through welfare, education, healthcare outreach, and empowerment.',
    description:
      'An independent humanitarian non-profit organisation committed to compassionate community upliftment, strictly governed with dedicated charitable accounting.',
    isNonProfit: true,
  },
};

export const ADELEKE_CO_SERVICES = [
  {
    code: '01',
    title: 'Audit and Assurance Services',
    summary:
      'Independent statutory audits, internal control evaluations, and assurance engagements designed to strengthen stakeholder confidence and governance.',
    deliverables: [
      'Statutory & external financial statement audits',
      'Internal audit & risk control assessments',
      'Special purpose & donor grant compliance audits',
      'Governance & audit committee reporting',
    ],
  },
  {
    code: '02',
    title: 'Tax Consultancy and Compliance',
    summary:
      'Proactive tax planning, statutory filings, and regulatory representation to ensure full compliance while optimizing legitimate tax positions.',
    deliverables: [
      'Corporate income tax, VAT & withholding tax filings',
      'Tax health checks & regulatory audit support',
      'Payroll PAYE & statutory remittance advisory',
      'Cross-border & restructuring tax planning',
    ],
  },
  {
    code: '03',
    title: 'Accounting and Financial Management',
    summary:
      'Structured bookkeeping, IFRS-aligned financial reporting, and fractional CFO oversight for growing and established organisations.',
    deliverables: [
      'Monthly management accounts & financial reporting',
      'Accounting software setup & chart of accounts design',
      'Cash flow forecasting & treasury management',
      'Payroll administration & statutory reconciliations',
    ],
  },
  {
    code: '04',
    title: 'Business Advisory and Consultancy',
    summary:
      'Evidence-based commercial advisory covering business restructuring, financial modeling, feasibility studies, and operational efficiency.',
    deliverables: [
      'Business plans, feasibility studies & capital readiness',
      'Corporate restructuring & turnaround strategy',
      'Internal process documentation & SOP design',
      'Valuation & due diligence support',
    ],
  },
] as const;

export const ADVANCE_MC_TRAINING_TRACKS = [
  {
    code: 'TR-01',
    title: 'Corporate Governance & Financial Leadership',
    duration: '3 Days · Executive Cohort',
    format: 'In-Person & Hybrid',
    description:
      'Equips directors, finance leads, and managers with boardroom governance frameworks, internal control fluency, and strategic budgeting.',
  },
  {
    code: 'TR-02',
    title: 'Tax Compliance & Regulatory Operations Workshop',
    duration: '2 Days · Intensive Practical',
    format: 'In-Person Workshop',
    description:
      'Hands-on statutory filing procedures, payroll compliance, audit readiness, and documentation standards for finance and HR teams.',
  },
  {
    code: 'TR-03',
    title: 'SME Management Systems & Productivity',
    duration: '4 Weeks · Modular Program',
    format: 'Cohort & Coaching',
    description:
      'Operational playbooks, SOP design, client service workflows, and KPI tracking tailored for scaling businesses and NGOs.',
  },
  {
    code: 'TR-04',
    title: 'Custom Corporate & Institutional Training',
    duration: 'Tailored Schedule',
    format: 'On-Site or Workspace Hub',
    description:
      'Bespoke curriculum designed around your organisation’s capability gaps, team size, and sector compliance requirements.',
  },
] as const;

export const ADVANCE_MC_WORKSPACE_OPTIONS = [
  {
    id: 'executive_suite',
    name: 'Private Executive Office Suite',
    capacity: '1–4 Professionals',
    amenities: 'High-speed fibre internet, lockable suite, printing allowance, reception support',
    cadence: 'Daily / Monthly Retainer',
  },
  {
    id: 'boardroom',
    name: 'Executive Boardroom & Seminar Hall',
    capacity: '8–24 Participants',
    amenities: 'Presentation display, conferencing audio, whiteboard wall, refreshments option',
    cadence: 'Half-Day / Full-Day',
  },
  {
    id: 'coworking_desk',
    name: 'Dedicated Professional Workstation',
    capacity: '1 Seat',
    amenities: 'Ergonomic seating, reliable power backup, quiet focus zone, lounge access',
    cadence: 'Day Pass / Weekly / Monthly',
  },
  {
    id: 'business_support',
    name: 'Virtual Office & Administrative Support',
    capacity: 'Remote Teams',
    amenities: 'Mail & parcel handling, client reception desk, scheduled meeting room hours',
    cadence: 'Monthly / Quarterly',
  },
] as const;

export const FOUNDATION_NINE_OBJECTIVES = [
  {
    number: '01',
    title: 'Charity and Poverty Alleviation',
    description:
      'Providing direct food relief, emergency household essentials, and dignity-preserving assistance to vulnerable families.',
  },
  {
    number: '02',
    title: 'Community Welfare and Family Support',
    description:
      'Supporting widows, elderly citizens, and low-income households with sustained welfare care and community safety nets.',
  },
  {
    number: '03',
    title: 'Education and Scholarship Access',
    description:
      'Funding tuition scholarships, learning materials, and literacy initiatives so children and youths remain in school.',
  },
  {
    number: '04',
    title: 'Healthcare Outreach and Medical Missions',
    description:
      'Organizing free medical screenings, maternal wellness support, essential medications, and preventive health awareness.',
  },
  {
    number: '05',
    title: 'Youth Empowerment and Vocational Skills',
    description:
      'Equipping young people with market-ready vocational, digital, and entrepreneurial skills for sustainable livelihoods.',
  },
  {
    number: '06',
    title: 'Women Empowerment and Enterprise Support',
    description:
      'Enabling women through micro-enterprise coaching, starter grants, financial literacy, and cooperative networks.',
  },
  {
    number: '07',
    title: 'Mentorship and Leadership Formation',
    description:
      'Connecting emerging leaders and students with principled mentors for career guidance, ethics, and personal growth.',
  },
  {
    number: '08',
    title: 'Faith-Based Support and Pastoral Care',
    description:
      'Extending compassionate spiritual encouragement, counsel, and faith-anchored community fellowship during hardship.',
  },
  {
    number: '09',
    title: 'Strategic Partnerships and Institutional Collaboration',
    description:
      'Partnering with churches, civic organisations, healthcare teams, and corporate sponsors to multiply humanitarian reach.',
  },
] as const;

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  organizationName?: string;
  primaryOrg: OrgId;
  role: UserRole;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StaffMember {
  id: string;
  uid: string;
  fullName: string;
  email: string;
  title: string;
  department: string;
  assignedOrgs: OrgId[];
  status: 'active' | 'inactive';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceEnquiry {
  id: string;
  clientId: string;
  orgId: OrgId;
  serviceCategory: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  message: string;
  status: 'new' | 'in_review' | 'responded' | 'archived';
  adminNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingRecord {
  id: string;
  clientId: string;
  orgId: OrgId;
  bookingType: 'consultation' | 'training' | 'workspace' | 'foundation_partnership';
  programOrSpace: string;
  fullName: string;
  email: string;
  phone?: string;
  preferredDate: string;
  preferredTime?: string;
  attendeesOrSeats?: number;
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectRecord {
  id: string;
  clientId: string;
  clientName: string;
  orgId: OrgId;
  title: string;
  serviceType: string;
  assignedStaffEmail?: string;
  status: 'initiated' | 'in_progress' | 'awaiting_client' | 'completed';
  progressPercent: number;
  latestUpdate?: string;
  dueDate?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClientDocumentRecord {
  id: string;
  clientId: string;
  orgId: OrgId;
  projectId?: string;
  storageFileId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  category: string;
  status: 'submitted' | 'under_review' | 'approved' | 'revision_requested';
  reviewNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CommercialInvoiceRecord {
  id: string;
  clientId: string;
  clientEmail: string;
  clientName: string;
  orgId: CommercialOrgId;
  invoiceNumber: string;
  description: string;
  currency: CurrencyCode;
  amount: number;
  status: 'unpaid' | 'paid' | 'overdue' | 'cancelled';
  dueDate: string;
  paystackReference?: string;
  paidAt?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CommercialPaymentRecord {
  id: string;
  clientId: string;
  orgId: CommercialOrgId;
  invoiceId: string;
  reference: string;
  amount: number;
  currency: CurrencyCode;
  channel?: string;
  status: 'success' | 'pending' | 'failed';
  createdAt?: unknown;
}

export interface FoundationDonationRecord {
  id: string;
  clientId: string;
  orgId: 'streams_mercy';
  donorName: string;
  donorEmail: string;
  cause: string;
  frequency: 'one_time' | 'monthly';
  currency: CurrencyCode;
  amount: number;
  reference: string;
  status: 'confirmed' | 'pending' | 'failed';
  anonymous?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FoundationVolunteerRecord {
  id: string;
  clientId: string;
  orgId: 'streams_mercy';
  fullName: string;
  email: string;
  phone?: string;
  involvementType: 'volunteer' | 'partner_organization' | 'mentor' | 'medical_outreach';
  focusArea: string;
  availability?: string;
  motivation?: string;
  status: 'pending' | 'approved' | 'active';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FoundationOutreachRecord {
  id: string;
  orgId: 'streams_mercy';
  title: string;
  pillar: string;
  location: string;
  eventDate: string;
  summary: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NotificationRecord {
  id: string;
  clientId: string;
  orgId: OrgId;
  recipientEmail: string;
  subject: string;
  message: string;
  channel: 'email_and_app' | 'in_app';
  deliveryStatus: 'sent' | 'queued_in_app' | 'failed';
  read: boolean;
  createdAt?: unknown;
}

export interface SiteSettingsRecord {
  orgId: OrgId;
  legalName: string;
  registrationPlaceholder: string;
  credentialsPlaceholder: string;
  addressPlaceholder: string;
  emailPlaceholder: string;
  phonePlaceholder: string;
  updatedAt?: unknown;
}

export const DEFAULT_SITE_SETTINGS: Record<OrgId, SiteSettingsRecord> = {
  adeleke_co: {
    orgId: 'adeleke_co',
    legalName: 'Adeleke Oluwakemi E & Co',
    registrationPlaceholder: '[Practice Registration / RC No. — Editable in Admin]',
    credentialsPlaceholder: '[Professional Practice Credentials — Editable in Admin]',
    addressPlaceholder: '[Head Office Street Address, City — Editable in Admin]',
    emailPlaceholder: '[advisory@adeleke-example.org — Editable in Admin]',
    phonePlaceholder: '[+234 (0) 000 000 0001 — Editable in Admin]',
  },
  advance_mc: {
    orgId: 'advance_mc',
    legalName: 'Advance Management Consultancy Professional',
    registrationPlaceholder: '[Business Registration / RC No. — Editable in Admin]',
    credentialsPlaceholder: '[Training & Accreditation Details — Editable in Admin]',
    addressPlaceholder: '[Consultancy & Workspace Hub Address — Editable in Admin]',
    emailPlaceholder: '[consultancy@adeleke-example.org — Editable in Admin]',
    phonePlaceholder: '[+234 (0) 000 000 0002 — Editable in Admin]',
  },
  streams_mercy: {
    orgId: 'streams_mercy',
    legalName: 'Kemi Adeleke Streams of Mercy Foundation',
    registrationPlaceholder: '[Non-Profit Trustees / Charity Reg. No. — Editable in Admin]',
    credentialsPlaceholder: '[Humanitarian Governance & Charter — Editable in Admin]',
    addressPlaceholder: '[Foundation Outreach Centre Address — Editable in Admin]',
    emailPlaceholder: '[mercyfoundation@adeleke-example.org — Editable in Admin]',
    phonePlaceholder: '[+234 (0) 000 000 0003 — Editable in Admin]',
  },
};

export function formatMoney(amount: number, currency: CurrencyCode = 'NGN'): string {
  const symbols: Record<CurrencyCode, string> = {
    NGN: '₦',
    USD: '$',
    GBP: '£',
  };
  return `${symbols[currency] || '₦'}${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatFirestoreTimestamp(ts: unknown): string {
  if (!ts) return 'Just now';
  if (typeof ts === 'string') return ts.slice(0, 10);
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  return 'Recent';
}

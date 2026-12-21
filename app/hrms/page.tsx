'use client';

import { useState } from 'react';

/* ============================================================================
   HRMS PORTAL — Demo
   Single-file demo: shared login + Employee Console + Management Panel
   ============================================================================ */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface Employee {
  id: string;
  empId: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  role: string;
  joinDate: string;
  status: 'Active' | 'Inactive';
}

interface ProjectItem {
  id: string;
  name: string;
  client: string;
  status: 'Planning' | 'In Progress' | 'On Hold' | 'Completed';
  progress: number;
  deadline: string;
  team: string[];
  description: string;
}

interface DocItem {
  id: string;
  name: string;
  category: 'ID Proof' | 'Address Proof' | 'Education' | 'Experience Letter' | 'Other';
  status: 'Pending' | 'Submitted' | 'Verified' | 'Rejected';
  uploadedOn?: string;
}

interface AttendanceDay {
  id: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  hours?: string;
  workSummary?: string;
  status: 'Present' | 'Absent' | 'Half Day' | 'Weekend';
}

interface LeaveRequest {
  id: string;
  employeeName: string;
  empId: string;
  type: 'Casual Leave' | 'Sick Leave' | 'Earned Leave' | 'Unpaid Leave';
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  appliedOn: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

interface Holiday {
  id: string;
  name: string;
  date: string;
  day: string;
  type: 'National' | 'Festival' | 'Optional';
}

interface Payslip {
  id: string;
  month: string;
  year: string;
  basic: number;
  hra: number;
  allowances: number;
  deductions: number;
  netPay: number;
  status: 'Paid' | 'Processing';
  paidOn?: string;
}

interface RoleConfig {
  id: string;
  name: string;
  permissions: string[];
  employeeCount: number;
}

interface EmailRecord {
  id: string;
  subject: string;
  to: string;
  body: string;
  sentOn: string;
  status: 'Sent' | 'Opened' | 'Failed';
  opens: number;
}

interface AttendanceSummaryRow {
  empId: string;
  name: string;
  department: string;
  present: number;
  absent: number;
  workingDays: number;
}

interface SubAdminItem {
  id: string;
  name: string;
  email: string;
  permissions: string[];
  status: 'Active' | 'Suspended';
}

interface CredentialRow {
  empId: string;
  name: string;
  email: string;
  tempPassword: string;
  access: 'Enabled' | 'Disabled';
  lastLogin: string;
}

interface ProjectRegisterMeta {
  code: string;
  manager: string;
  startDate: string;
  budget: number;
  billed: number;
  health: 'On Track' | 'At Risk' | 'Delayed';
  phase: 'Discovery' | 'Design' | 'Development' | 'UAT' | 'Delivered';
}

interface SalesAccount {
  id: string;
  name: string;
  industry: string;
  city: string;
  owner: string;
  tier: 'Enterprise' | 'Mid-Market' | 'Startup';
  status: 'Active' | 'Prospect' | 'Inactive';
}

interface SalesContact {
  id: string;
  name: string;
  account: string;
  title: string;
  email: string;
  phone: string;
  status: 'Active' | 'Inactive';
}

interface SalesLead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: 'Website' | 'Referral' | 'LinkedIn' | 'Inbound' | 'Event';
  value: number;
  owner: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost';
}

interface SalesDeal {
  id: string;
  title: string;
  account: string;
  stage: 'Discovery' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost';
  amount: number;
  probability: number;
  closeDate: string;
  owner: string;
}

interface SalesProduct {
  id: string;
  sku: string;
  name: string;
  category: 'Software' | 'Service' | 'Retainer' | 'Hardware';
  price: number;
  billing: 'One-Time' | 'Monthly' | 'Annual';
  stock: number;
  status: 'In Stock' | 'Low Stock' | 'Active';
}

interface SalesDocument {
  id: string;
  title: string;
  account: string;
  type: 'Proposal' | 'SOW' | 'NDA' | 'MSA' | 'Quote';
  owner: string;
  updatedOn: string;
  value: number;
  status: 'Draft' | 'Sent' | 'Signed' | 'Expired';
}

interface PurchaseItem {
  id: string;
  poNumber: string;
  item: string;
  vendor: string;
  category: 'Cloud' | 'License' | 'Hardware' | 'Subcontract';
  qty: number;
  unitCost: number;
  orderedOn: string;
  status: 'Pending' | 'Ordered' | 'Received';
}

interface SalesInvoice {
  id: string;
  invoiceNo: string;
  account: string;
  issuedOn: string;
  dueDate: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue' | 'Draft';
}

type Role = 'employee' | 'admin' | null;
type EmployeeTab =
  | 'dashboard' | 'documentation' | 'projects' | 'attendance' | 'leaves' | 'calendar' | 'payslips';
type AdminTab =
  | 'dashboard' | 'roles' | 'projects' | 'project-register' | 'employees' | 'emails' | 'email-tracking'
  | 'attendance' | 'leave-approvals' | 'calendar' | 'payroll' | 'access' | 'sub-admin'
  | 'sales-overview' | 'sales-leads' | 'sales-contacts' | 'sales-accounts' | 'sales-deals'
  | 'sales-products' | 'sales-forecasts' | 'sales-documents' | 'sales-purchase-items' | 'sales-invoices';

// ---------------------------------------------------------------------------
// Small building blocks
// ---------------------------------------------------------------------------
const avatarUrl = (name: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=4A6B1A&color=fff&bold=true&font-size=0.4`;

const formatINR = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Sent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Won: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Signed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Received: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'On Track': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Qualified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Converted: 'bg-violet-50 text-violet-700 border-violet-200',
    Delivered: 'bg-violet-50 text-violet-700 border-violet-200',
    Opened: 'bg-sky-50 text-sky-700 border-sky-200',
    Submitted: 'bg-sky-50 text-sky-700 border-sky-200',
    'In Progress': 'bg-sky-50 text-sky-700 border-sky-200',
    Contacted: 'bg-sky-50 text-sky-700 border-sky-200',
    Discovery: 'bg-sky-50 text-sky-700 border-sky-200',
    Ordered: 'bg-sky-50 text-sky-700 border-sky-200',
    Prospect: 'bg-sky-50 text-sky-700 border-sky-200',
    New: 'bg-[#F1F5E6] text-[#3F5A12] border-[#D5E0B5]',
    Proposal: 'bg-[#F1F5E6] text-[#3F5A12] border-[#D5E0B5]',
    Development: 'bg-sky-50 text-sky-700 border-sky-200',
    Design: 'bg-[#F1F5E6] text-[#3F5A12] border-[#D5E0B5]',
    UAT: 'bg-amber-50 text-amber-700 border-amber-200',
    Processing: 'bg-amber-50 text-amber-700 border-amber-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    'Half Day': 'bg-amber-50 text-amber-700 border-amber-200',
    Planning: 'bg-amber-50 text-amber-700 border-amber-200',
    Negotiation: 'bg-amber-50 text-amber-700 border-amber-200',
    'At Risk': 'bg-amber-50 text-amber-700 border-amber-200',
    'Low Stock': 'bg-amber-50 text-amber-700 border-amber-200',
    Inactive: 'bg-rose-50 text-rose-700 border-rose-200',
    Absent: 'bg-rose-50 text-rose-700 border-rose-200',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
    Failed: 'bg-rose-50 text-rose-700 border-rose-200',
    Disabled: 'bg-rose-50 text-rose-700 border-rose-200',
    Suspended: 'bg-rose-50 text-rose-700 border-rose-200',
    'On Hold': 'bg-rose-50 text-rose-700 border-rose-200',
    Lost: 'bg-rose-50 text-rose-700 border-rose-200',
    Overdue: 'bg-rose-50 text-rose-700 border-rose-200',
    Delayed: 'bg-rose-50 text-rose-700 border-rose-200',
    Expired: 'bg-rose-50 text-rose-700 border-rose-200',
    Weekend: 'bg-slate-100 text-slate-500 border-slate-200',
    Draft: 'bg-slate-100 text-slate-600 border-slate-200',
    Completed: 'bg-violet-50 text-violet-700 border-violet-200',
    Enabled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${map[status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
      {status}
    </span>
  );
}

function SectionCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-[#E6E6DC] rounded-[28px] shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`}>
      {children}
    </div>
  );
}

function EmptyState({ icon, title, note }: { icon: string; title: string; note: string }) {
  return (
    <div className="py-14 text-center">
      <div className="text-3xl mb-3">{icon}</div>
      <p className="font-bold text-[#1C2111] text-[15px]">{title}</p>
      <p className="text-[13px] text-[#6B6B60] font-medium mt-1">{note}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export default function HRMSPortal() {
  // Auth
  const [role, setRole] = useState<Role>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginShake, setLoginShake] = useState(false);
  const [currentUserName, setCurrentUserName] = useState('');

  // Nav
  const [empTab, setEmpTab] = useState<EmployeeTab>('dashboard');
  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');
  const [isSalesOpen, setIsSalesOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // ---------------------------------------------------------------------
  // Mock data
  // ---------------------------------------------------------------------
  const [employees, setEmployees] = useState<Employee[]>([
    { id: 'e1', empId: 'RKV-1042', name: 'Ananya Reddy', email: 'ananya.reddy@Demo.in', department: 'Engineering', designation: 'Frontend Developer', role: 'Employee', joinDate: '2024-02-12', status: 'Active' },
    { id: 'e2', empId: 'RKV-1043', name: 'Karthik Iyer', email: 'karthik.iyer@Demo.in', department: 'Engineering', designation: 'Backend Developer', role: 'Employee', joinDate: '2023-11-04', status: 'Active' },
    { id: 'e3', empId: 'RKV-1044', name: 'Meera Nair', email: 'meera.nair@Demo.in', department: 'Design', designation: 'UI/UX Designer', role: 'Employee', joinDate: '2024-05-20', status: 'Active' },
    { id: 'e4', empId: 'RKV-1045', name: 'Suresh Pillai', email: 'suresh.pillai@Demo.in', department: 'QA', designation: 'QA Engineer', role: 'Employee', joinDate: '2023-08-01', status: 'Active' },
    { id: 'e5', empId: 'RKV-1046', name: 'Divya Krishnan', email: 'divya.krishnan@Demo.in', department: 'HR', designation: 'HR Executive', role: 'Employee', joinDate: '2024-01-15', status: 'Inactive' },
    { id: 'e6', empId: 'RKV-1001', name: 'Priya Sharma', email: 'admin@Demo.in', department: 'Management', designation: 'HR Manager', role: 'Admin', joinDate: '2021-06-01', status: 'Active' },
  ]);

  const [projects, setProjects] = useState<ProjectItem[]>([
    { id: 'p1', name: 'Demo Client Portal Revamp', client: 'Internal', status: 'In Progress', progress: 68, deadline: '2026-10-15', team: ['Ananya Reddy', 'Karthik Iyer'], description: 'Redesign the client-facing portal with a new component system and faster load times.' },
    { id: 'p2', name: 'Nimbus Retail — POS Integration', client: 'Nimbus Retail', status: 'In Progress', progress: 42, deadline: '2026-11-02', team: ['Karthik Iyer', 'Suresh Pillai'], description: 'Integrate the in-store POS terminals with the central inventory service.' },
    { id: 'p3', name: 'Orbit Health App', client: 'Orbit Health', status: 'Planning', progress: 10, deadline: '2026-12-20', team: ['Meera Nair'], description: 'Patient scheduling and records app for a chain of clinics.' },
    { id: 'p4', name: 'Ferro Logistics Dashboard', client: 'Ferro Logistics', status: 'Completed', progress: 100, deadline: '2026-08-05', team: ['Ananya Reddy', 'Suresh Pillai', 'Meera Nair'], description: 'Fleet tracking dashboard with live GPS and delivery SLAs.' },
  ]);

  const [documents, setDocuments] = useState<DocItem[]>([
    { id: 'd1', name: 'Aadhaar Card', category: 'ID Proof', status: 'Verified', uploadedOn: '2024-02-14' },
    { id: 'd2', name: 'PAN Card', category: 'ID Proof', status: 'Verified', uploadedOn: '2024-02-14' },
    { id: 'd3', name: 'Rental Agreement', category: 'Address Proof', status: 'Submitted', uploadedOn: '2026-08-30' },
    { id: 'd4', name: 'Degree Certificate', category: 'Education', status: 'Pending' },
    { id: 'd5', name: 'Relieving Letter — Previous Employer', category: 'Experience Letter', status: 'Rejected', uploadedOn: '2026-08-10' },
  ]);
  const [newDocName, setNewDocName] = useState('');
  const [newDocCategory, setNewDocCategory] = useState<DocItem['category']>('Other');

  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceDay[]>([
    { id: 'a1', date: '2026-09-06', checkIn: '09:42 AM', checkOut: '06:51 PM', hours: '9h 09m', workSummary: 'Shipped the leave-approval flow and fixed two dashboard chart bugs.', status: 'Present' },
    { id: 'a2', date: '2026-09-05', checkIn: '09:38 AM', checkOut: '06:40 PM', hours: '9h 02m', workSummary: 'Paired with Karthik on the POS integration API contract.', status: 'Present' },
    { id: 'a3', date: '2026-09-04', checkIn: '10:05 AM', checkOut: '02:15 PM', hours: '4h 10m', workSummary: 'Half day — attended a family function in the afternoon.', status: 'Half Day' },
    { id: 'a4', date: '2026-09-03', checkIn: '09:30 AM', checkOut: '06:35 PM', hours: '9h 05m', workSummary: 'Client portal revamp: component library cleanup.', status: 'Present' },
    { id: 'a5', date: '2026-09-02', status: 'Absent', workSummary: 'On approved sick leave.' },
  ]);
  const [checkInState, setCheckInState] = useState<'idle' | 'checked-in' | 'checked-out'>('idle');
  const [checkInTime, setCheckInTime] = useState('');
  const [checkOutTime, setCheckOutTime] = useState('');
  const [captureStage, setCaptureStage] = useState<'idle' | 'capturing' | 'captured'>('idle');
  const [todayWorkNote, setTodayWorkNote] = useState('');

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([
    { id: 'l1', employeeName: 'Ananya Reddy', empId: 'RKV-1042', type: 'Casual Leave', fromDate: '2026-09-15', toDate: '2026-09-16', days: 2, reason: 'Attending a cousin\u2019s wedding out of town.', appliedOn: '2026-09-04', status: 'Pending' },
    { id: 'l2', employeeName: 'Karthik Iyer', empId: 'RKV-1043', type: 'Sick Leave', fromDate: '2026-09-08', toDate: '2026-09-08', days: 1, reason: 'Fever and needs rest.', appliedOn: '2026-09-06', status: 'Pending' },
    { id: 'l3', employeeName: 'Meera Nair', empId: 'RKV-1044', type: 'Earned Leave', fromDate: '2026-08-20', toDate: '2026-08-22', days: 3, reason: 'Pre-planned family trip.', appliedOn: '2026-08-05', status: 'Approved' },
    { id: 'l4', employeeName: 'Suresh Pillai', empId: 'RKV-1045', type: 'Unpaid Leave', fromDate: '2026-08-12', toDate: '2026-08-12', days: 1, reason: 'Personal errand, insufficient leave balance.', appliedOn: '2026-08-04', status: 'Rejected' },
  ]);
  const [leaveType, setLeaveType] = useState<LeaveRequest['type']>('Casual Leave');
  const [leaveFrom, setLeaveFrom] = useState('');
  const [leaveTo, setLeaveTo] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveFormError, setLeaveFormError] = useState('');

  const [holidays, setHolidays] = useState<Holiday[]>([
    { id: 'h1', name: 'Gandhi Jayanti', date: '2026-10-02', day: 'Friday', type: 'National' },
    { id: 'h2', name: 'Dussehra', date: '2026-10-20', day: 'Tuesday', type: 'Festival' },
    { id: 'h4', name: 'Kannada Rajyotsava', date: '2026-11-01', day: 'Sunday', type: 'Optional' },
    { id: 'h3', name: 'Diwali', date: '2026-11-08', day: 'Sunday', type: 'Festival' },
    { id: 'h5', name: 'Christmas', date: '2026-12-25', day: 'Friday', type: 'National' },
  ]);
  const [newHolidayName, setNewHolidayName] = useState('');
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayType, setNewHolidayType] = useState<Holiday['type']>('National');

  const [payslips, setPayslips] = useState<Payslip[]>([
    { id: 'ps4', month: 'September', year: '2026', basic: 45000, hra: 18000, allowances: 6000, deductions: 5200, netPay: 63800, status: 'Processing' },
    { id: 'ps1', month: 'August', year: '2026', basic: 45000, hra: 18000, allowances: 6000, deductions: 5200, netPay: 63800, status: 'Paid', paidOn: '2026-09-01' },
    { id: 'ps2', month: 'July', year: '2026', basic: 45000, hra: 18000, allowances: 6000, deductions: 5200, netPay: 63800, status: 'Paid', paidOn: '2026-08-01' },
    { id: 'ps3', month: 'June', year: '2026', basic: 45000, hra: 18000, allowances: 4000, deductions: 5200, netPay: 61800, status: 'Paid', paidOn: '2026-07-01' },
  ]);
  const [selectedPayslip, setSelectedPayslip] = useState<Payslip | null>(null);

  const [roleConfigs, setRoleConfigs] = useState<RoleConfig[]>([
    { id: 'r1', name: 'Frontend Developer', permissions: ['Projects', 'Attendance', 'Leaves'], employeeCount: 1 },
    { id: 'r2', name: 'Backend Developer', permissions: ['Projects', 'Attendance', 'Leaves'], employeeCount: 1 },
    { id: 'r3', name: 'UI/UX Designer', permissions: ['Projects', 'Attendance', 'Leaves'], employeeCount: 1 },
    { id: 'r5', name: 'QA Engineer', permissions: ['Projects', 'Attendance', 'Leaves'], employeeCount: 1 },
    { id: 'r4', name: 'HR Executive', permissions: ['Employees', 'Leaves', 'Payroll', 'Attendance'], employeeCount: 1 },
  ]);
  const [newRoleName, setNewRoleName] = useState('');
  const allPermissions = ['Projects', 'Attendance', 'Leaves', 'Employees', 'Payroll', 'Emails'];
  const [newRolePerms, setNewRolePerms] = useState<string[]>([]);

  const [emails, setEmails] = useState<EmailRecord[]>([
    { id: 'em1', subject: 'Welcome to Demo — Onboarding Checklist', to: 'ananya.reddy@Demo.in', body: 'Hi Ananya, welcome aboard! Please complete the checklist attached...', sentOn: '2026-09-05 11:20 AM', status: 'Opened', opens: 3 },
    { id: 'em2', subject: 'September Payroll Processed', to: 'all-employees@Demo.in', body: 'Hi team, your September payslip is now available in the portal.', sentOn: '2026-09-01 09:05 AM', status: 'Sent', opens: 0 },
    { id: 'em3', subject: 'Leave Request Approved', to: 'meera.nair@Demo.in', body: 'Hi Meera, your leave request from Aug 20 to Aug 22 has been approved.', sentOn: '2026-08-06 03:40 PM', status: 'Opened', opens: 1 },
    { id: 'em4', subject: 'Reminder: Submit Pending Documents', to: 'suresh.pillai@Demo.in', body: 'Hi Suresh, a reminder to upload your pending documents this week.', sentOn: '2026-08-28 10:00 AM', status: 'Failed', opens: 0 },
  ]);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');

  const [attendanceSummary, setAttendanceSummary] = useState<AttendanceSummaryRow[]>([
    { empId: 'RKV-1042', name: 'Ananya Reddy', department: 'Engineering', present: 21, absent: 1, workingDays: 22 },
    { empId: 'RKV-1043', name: 'Karthik Iyer', department: 'Engineering', present: 22, absent: 0, workingDays: 22 },
    { empId: 'RKV-1044', name: 'Meera Nair', department: 'Design', present: 19, absent: 3, workingDays: 22 },
    { empId: 'RKV-1045', name: 'Suresh Pillai', department: 'QA', present: 20, absent: 2, workingDays: 22 },
    { empId: 'RKV-1046', name: 'Divya Krishnan', department: 'HR', present: 15, absent: 7, workingDays: 22 },
  ]);

  const [subAdmins, setSubAdmins] = useState<SubAdminItem[]>([
    { id: 'sa1', name: 'Rahul Menon', email: 'rahul.menon@Demo.in', permissions: ['Employees', 'Attendance', 'Leaves'], status: 'Active' },
    { id: 'sa2', name: 'Kavya Das', email: 'kavya.das@Demo.in', permissions: ['Payroll', 'Emails'], status: 'Active' },
  ]);
  const [newSubAdminName, setNewSubAdminName] = useState('');
  const [newSubAdminEmail, setNewSubAdminEmail] = useState('');
  const [newSubAdminPerms, setNewSubAdminPerms] = useState<string[]>([]);

  const lastLoginMap: Record<string, string> = {
    'RKV-1042': '2026-09-06 09:42 AM',
    'RKV-1043': '2026-09-06 09:35 AM',
    'RKV-1044': '2026-09-05 10:12 AM',
    'RKV-1045': '2026-09-06 09:50 AM',
    'RKV-1046': '2026-08-18 05:12 PM',
  };

  const credentials: CredentialRow[] = employees
    .filter((e) => e.role === 'Employee')
    .map((e) => ({
      empId: e.empId,
      name: e.name,
      email: e.email,
      tempPassword: 'Rkv@' + e.empId.split('-')[1],
      access: e.status === 'Active' ? 'Enabled' : 'Disabled',
      lastLogin: lastLoginMap[e.empId] || 'Never',
    }));

  const [newProjName, setNewProjName] = useState('');
  const [newProjClient, setNewProjClient] = useState('');
  const [newProjDeadline, setNewProjDeadline] = useState('');
  const [newProjTeam, setNewProjTeam] = useState<string[]>([]);
  const [isAddProjectModalOpen, setIsAddProjectModalOpen] = useState(false);

  const [isAddEmployeeModalOpen, setIsAddEmployeeModalOpen] = useState(false);
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpEmail, setNewEmpEmail] = useState('');
  const [newEmpDept, setNewEmpDept] = useState('Engineering');
  const [newEmpDesignation, setNewEmpDesignation] = useState('');

  const [payrollMonth, setPayrollMonth] = useState('September 2026');
  const [payrollUpdates, setPayrollUpdates] = useState<Record<string, number>>({});
  const [payrollNotice, setPayrollNotice] = useState('');

  // Project Register metadata keyed by ProjectItem.id
  const [projectRegisterMeta, setProjectRegisterMeta] = useState<Record<string, ProjectRegisterMeta>>({
    p1: { code: 'PRJ-2026-001', manager: 'Ananya Reddy', startDate: '2026-06-15', budget: 480000, billed: 320000, health: 'On Track', phase: 'Development' },
    p2: { code: 'PRJ-2026-002', manager: 'Karthik Iyer', startDate: '2026-07-08', budget: 850000, billed: 425000, health: 'At Risk', phase: 'Development' },
    p3: { code: 'PRJ-2026-003', manager: 'Meera Nair', startDate: '2026-08-20', budget: 620000, billed: 120000, health: 'On Track', phase: 'Discovery' },
    p4: { code: 'PRJ-2026-004', manager: 'Ananya Reddy', startDate: '2026-03-10', budget: 540000, billed: 540000, health: 'On Track', phase: 'Delivered' },
  });

  // Sales CRM demo data (cross-linked with project clients)
  const [salesAccounts, setSalesAccounts] = useState<SalesAccount[]>([
    { id: 'acc1', name: 'Nimbus Retail', industry: 'Retail & POS', city: 'Bengaluru', owner: 'Priya Sharma', tier: 'Enterprise', status: 'Active' },
    { id: 'acc2', name: 'Orbit Health', industry: 'Healthcare', city: 'Chennai', owner: 'Priya Sharma', tier: 'Enterprise', status: 'Active' },
    { id: 'acc3', name: 'Ferro Logistics', industry: 'Logistics & Supply Chain', city: 'Hyderabad', owner: 'Rahul Menon', tier: 'Mid-Market', status: 'Active' },
    { id: 'acc4', name: 'Kaveri Foods', industry: 'FMCG', city: 'Coimbatore', owner: 'Rahul Menon', tier: 'Mid-Market', status: 'Prospect' },
    { id: 'acc5', name: 'Zentrix FinTech', industry: 'FinTech', city: 'Pune', owner: 'Priya Sharma', tier: 'Startup', status: 'Prospect' },
  ]);

  const [salesContacts, setSalesContacts] = useState<SalesContact[]>([
    { id: 'ct1', name: 'Vikram Rao', account: 'Nimbus Retail', title: 'VP Operations', email: 'vikram.rao@nimbusretail.in', phone: '+91 98450 11220', status: 'Active' },
    { id: 'ct2', name: 'Dr. Sneha Menon', account: 'Orbit Health', title: 'Chief Digital Officer', email: 'sneha.menon@orbithealth.in', phone: '+91 98401 33445', status: 'Active' },
    { id: 'ct3', name: 'Arjun Shetty', account: 'Ferro Logistics', title: 'Fleet Director', email: 'arjun.shetty@ferrologistics.in', phone: '+91 97012 88991', status: 'Active' },
    { id: 'ct4', name: 'Lakshmi Narayanan', account: 'Kaveri Foods', title: 'Head of IT', email: 'lakshmi.n@kaverifoods.in', phone: '+91 99442 55670', status: 'Active' },
    { id: 'ct5', name: 'Rohan Deshmukh', account: 'Zentrix FinTech', title: 'Co-Founder', email: 'rohan@zentrixfin.in', phone: '+91 98230 77881', status: 'Active' },
  ]);

  const [salesLeads, setSalesLeads] = useState<SalesLead[]>([
    { id: 'ld1', name: 'Neha Kulkarni', company: 'Vayu Mobility', email: 'neha@vayumobility.in', phone: '+91 98801 44123', source: 'LinkedIn', value: 450000, owner: 'Priya Sharma', status: 'Qualified' },
    { id: 'ld2', name: 'Siddharth Bose', company: 'Apex Textiles', email: 'siddharth@apextextiles.in', phone: '+91 98300 66210', source: 'Website', value: 280000, owner: 'Rahul Menon', status: 'New' },
    { id: 'ld3', name: 'Pooja Verma', company: 'Deccan Agro', email: 'pooja@deccanagro.in', phone: '+91 99002 19384', source: 'Referral', value: 620000, owner: 'Priya Sharma', status: 'Contacted' },
    { id: 'ld4', name: 'Harish Kumar', company: 'Kaveri Foods', email: 'harish@kaverifoods.in', phone: '+91 94430 71209', source: 'Event', value: 390000, owner: 'Rahul Menon', status: 'Qualified' },
    { id: 'ld5', name: 'Deepak Jain', company: 'Solace Diagnostics', email: 'deepak@solacediag.in', phone: '+91 98111 82045', source: 'Inbound', value: 190000, owner: 'Priya Sharma', status: 'Lost' },
  ]);

  const [salesDeals, setSalesDeals] = useState<SalesDeal[]>([
    { id: 'dl1', title: 'Nimbus POS Phase 2 Rollout', account: 'Nimbus Retail', stage: 'Negotiation', amount: 850000, probability: 75, closeDate: '2026-09-30', owner: 'Priya Sharma' },
    { id: 'dl2', title: 'Orbit Clinic App Annual Support', account: 'Orbit Health', stage: 'Proposal', amount: 620000, probability: 55, closeDate: '2026-10-18', owner: 'Priya Sharma' },
    { id: 'dl3', title: 'Ferro Fleet Analytics Module', account: 'Ferro Logistics', stage: 'Won', amount: 540000, probability: 100, closeDate: '2026-08-22', owner: 'Rahul Menon' },
    { id: 'dl4', title: 'Kaveri Dealer Portal', account: 'Kaveri Foods', stage: 'Discovery', amount: 420000, probability: 30, closeDate: '2026-11-15', owner: 'Rahul Menon' },
    { id: 'dl5', title: 'Zentrix Compliance Dashboard', account: 'Zentrix FinTech', stage: 'Proposal', amount: 310000, probability: 50, closeDate: '2026-10-28', owner: 'Priya Sharma' },
  ]);

  const [salesProducts, setSalesProducts] = useState<SalesProduct[]>([
    { id: 'pr1', sku: 'RKV-CRM-01', name: 'Demo CRM Enterprise Suite', category: 'Software', price: 180000, billing: 'Annual', stock: 99, status: 'Active' },
    { id: 'pr2', sku: 'RKV-HRM-02', name: 'HRMS & Payroll Module', category: 'Software', price: 120000, billing: 'Annual', stock: 99, status: 'Active' },
    { id: 'pr3', sku: 'RKV-POS-03', name: 'POS Integration Service', category: 'Service', price: 250000, billing: 'One-Time', stock: 12, status: 'In Stock' },
    { id: 'pr4', sku: 'RKV-AMC-04', name: 'Managed Cloud Support', category: 'Retainer', price: 45000, billing: 'Monthly', stock: 20, status: 'Active' },
    { id: 'pr5', sku: 'RKV-BIO-05', name: 'Biometric Attendance Terminal', category: 'Hardware', price: 18500, billing: 'One-Time', stock: 4, status: 'Low Stock' },
  ]);

  const [salesDocuments, setSalesDocuments] = useState<SalesDocument[]>([
    { id: 'sd1', title: 'Nimbus POS Integration SOW v2', account: 'Nimbus Retail', type: 'SOW', owner: 'Priya Sharma', updatedOn: '2026-09-02', value: 850000, status: 'Signed' },
    { id: 'sd2', title: 'Orbit Health App Proposal', account: 'Orbit Health', type: 'Proposal', owner: 'Priya Sharma', updatedOn: '2026-09-05', value: 620000, status: 'Sent' },
    { id: 'sd3', title: 'Ferro Logistics MSA 2026', account: 'Ferro Logistics', type: 'MSA', owner: 'Rahul Menon', updatedOn: '2026-08-14', value: 540000, status: 'Signed' },
    { id: 'sd4', title: 'Kaveri Foods Mutual NDA', account: 'Kaveri Foods', type: 'NDA', owner: 'Rahul Menon', updatedOn: '2026-09-04', value: 0, status: 'Sent' },
    { id: 'sd5', title: 'Zentrix Compliance Quote', account: 'Zentrix FinTech', type: 'Quote', owner: 'Priya Sharma', updatedOn: '2026-09-06', value: 310000, status: 'Draft' },
  ]);

  const [purchaseItems, setPurchaseItems] = useState<PurchaseItem[]>([
    { id: 'pi1', poNumber: 'PO-2026-101', item: 'AWS Production Cluster (Q3)', vendor: 'Amazon Web Services', category: 'Cloud', qty: 1, unitCost: 92000, orderedOn: '2026-08-01', status: 'Received' },
    { id: 'pi2', poNumber: 'PO-2026-102', item: 'Biometric Terminals (Batch 4)', vendor: 'eSSL Security India', category: 'Hardware', qty: 6, unitCost: 12500, orderedOn: '2026-08-29', status: 'Ordered' },
    { id: 'pi3', poNumber: 'PO-2026-103', item: 'UI Design Team Licenses', vendor: 'Figma Inc.', category: 'License', qty: 5, unitCost: 4200, orderedOn: '2026-09-01', status: 'Received' },
    { id: 'pi4', poNumber: 'PO-2026-104', item: 'POS Field QA Testing Kit', vendor: 'TechNova Devices', category: 'Hardware', qty: 2, unitCost: 28000, orderedOn: '2026-09-05', status: 'Pending' },
  ]);

  const [salesInvoices, setSalesInvoices] = useState<SalesInvoice[]>([
    { id: 'inv1', invoiceNo: 'INV-2026-081', account: 'Ferro Logistics', issuedOn: '2026-08-05', dueDate: '2026-08-20', amount: 540000, status: 'Paid' },
    { id: 'inv2', invoiceNo: 'INV-2026-082', account: 'Nimbus Retail', issuedOn: '2026-08-18', dueDate: '2026-09-02', amount: 425000, status: 'Paid' },
    { id: 'inv3', invoiceNo: 'INV-2026-083', account: 'Nimbus Retail', issuedOn: '2026-08-28', dueDate: '2026-09-12', amount: 225000, status: 'Pending' },
    { id: 'inv4', invoiceNo: 'INV-2026-084', account: 'Orbit Health', issuedOn: '2026-08-10', dueDate: '2026-08-25', amount: 120000, status: 'Overdue' },
  ]);

  // ---------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------
  const handleLogin = () => {
    const normalizedEmail = loginEmail.trim().toLowerCase();
    if ((normalizedEmail === 'ananya.reddy@demo.in' || normalizedEmail === 'employee@demo.in') && loginPassword === 'employee123') {
      setRole('employee');
      setCurrentUserName('Ananya Reddy');
      setLoginError('');
    } else if (normalizedEmail === 'admin@demo.in' && loginPassword === 'admin123') {
      setRole('admin');
      setCurrentUserName('Priya Sharma');
      setLoginError('');
    } else {
      setLoginError('Invalid credentials. Use one of the demo logins below.');
    }
  };

  const fillDemo = (which: 'employee' | 'admin') => {
    if (which === 'employee') {
      setLoginEmail('ananya.reddy@Demo.in');
      setLoginPassword('employee123');
    } else {
      setLoginEmail('admin@Demo.in');
      setLoginPassword('admin123');
    }
    setLoginError('');
  };

  const handleLogout = () => {
    setRole(null);
    setLoginEmail('');
    setLoginPassword('');
    setEmpTab('dashboard');
    setAdminTab('dashboard');
  };

  const handleCheckIn = () => {
    setCaptureStage('capturing');
    setTimeout(() => {
      setCaptureStage('captured');
      const now = new Date();
      setCheckInTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setCheckInState('checked-in');
    }, 1400);
  };

  const handleCheckOut = () => {
    const now = new Date();
    setCheckOutTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setCheckInState('checked-out');
    setAttendanceHistory([
      {
        id: `a-${Date.now()}`,
        date: 'Today',
        checkIn: checkInTime,
        checkOut: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        hours: '—',
        workSummary: todayWorkNote || 'No summary added.',
        status: 'Present',
      },
      ...attendanceHistory,
    ]);
  };

  const daysBetween = (from: string, to: string) => {
    if (!from || !to) return 0;
    const diff = (new Date(to).getTime() - new Date(from).getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 ? diff + 1 : 0;
  };

  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    setLeaveFormError('');
    if (!leaveFrom || !leaveTo || !leaveReason.trim()) {
      setLeaveFormError('Please fill in the dates and a reason.');
      return;
    }
    const today = new Date('2026-09-07');
    const fromDate = new Date(leaveFrom);
    const toDate = new Date(leaveTo);
    if (toDate < fromDate) {
      setLeaveFormError('End date cannot be earlier than start date.');
      return;
    }
    const noticeDays = (fromDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
    if (noticeDays < 7) {
      setLeaveFormError('Leaves must be applied at least one week (7 days) in advance. Choose a later start date, or contact HR directly for urgent cases.');
      return;
    }
    setLeaveRequests([
      {
        id: `l-${Date.now()}`,
        employeeName: currentUserName,
        empId: 'RKV-1042',
        type: leaveType,
        fromDate: leaveFrom,
        toDate: leaveTo,
        days: daysBetween(leaveFrom, leaveTo),
        reason: leaveReason,
        appliedOn: '2026-09-07',
        status: 'Pending',
      },
      ...leaveRequests,
    ]);
    setLeaveFrom('');
    setLeaveTo('');
    setLeaveReason('');
  };

  const handleAddDocument = () => {
    if (!newDocName.trim()) return;
    setDocuments([
      { id: `d-${Date.now()}`, name: newDocName, category: newDocCategory, status: 'Submitted', uploadedOn: '2026-09-07' },
      ...documents,
    ]);
    setNewDocName('');
  };

  const handleAddHoliday = () => {
    if (!newHolidayName.trim() || !newHolidayDate) return;
    const dayName = new Date(newHolidayDate).toLocaleDateString('en-US', { weekday: 'long' });
    setHolidays([
      ...holidays,
      { id: `h-${Date.now()}`, name: newHolidayName, date: newHolidayDate, day: dayName, type: newHolidayType },
    ].sort((a, b) => a.date.localeCompare(b.date)));
    setNewHolidayName('');
    setNewHolidayDate('');
  };

  const handleAddRole = () => {
    if (!newRoleName.trim()) return;
    setRoleConfigs([
      ...roleConfigs,
      { id: `r-${Date.now()}`, name: newRoleName, permissions: newRolePerms, employeeCount: 0 },
    ]);
    setNewRoleName('');
    setNewRolePerms([]);
  };

  const handleSendEmail = () => {
    if (!composeTo.trim() || !composeSubject.trim()) return;
    setEmails([
      { id: `em-${Date.now()}`, subject: composeSubject, to: composeTo, body: composeBody, sentOn: 'Just now', status: 'Sent', opens: 0 },
      ...emails,
    ]);
    setComposeTo('');
    setComposeSubject('');
    setComposeBody('');
  };

  const handleLeaveDecision = (id: string, decision: 'Approved' | 'Rejected') => {
    setLeaveRequests(leaveRequests.map((l) => (l.id === id ? { ...l, status: decision } : l)));
  };

  const toggleAccess = (empId: string) => {
    setEmployees((prev) =>
      prev.map((e) => (e.empId === empId ? { ...e, status: e.status === 'Active' ? 'Inactive' : 'Active' } : e))
    );
  };

  const handleAddProject = () => {
    if (!newProjName.trim() || !newProjClient.trim()) return;
    setProjects([
      { id: `p-${Date.now()}`, name: newProjName, client: newProjClient, status: 'Planning', progress: 0, deadline: newProjDeadline || 'TBD', team: newProjTeam, description: 'New project — details to be added.' },
      ...projects,
    ]);
    setNewProjName('');
    setNewProjClient('');
    setNewProjDeadline('');
    setNewProjTeam([]);
    setIsAddProjectModalOpen(false);
  };

  const handleAddEmployee = () => {
    if (!newEmpName.trim() || !newEmpEmail.trim()) return;
    const maxNum = Math.max(
      1041,
      ...employees
        .filter((e) => e.role === 'Employee')
        .map((e) => parseInt(e.empId.split('-')[1], 10) || 1041)
    );
    const nextEmpId = `RKV-${maxNum + 1}`;
    setEmployees([
      ...employees,
      { id: `e-${Date.now()}`, empId: nextEmpId, name: newEmpName, email: newEmpEmail, department: newEmpDept, designation: newEmpDesignation || 'Team Member', role: 'Employee', joinDate: '2026-09-07', status: 'Active' },
    ]);
    setAttendanceSummary((prev) => [
      ...prev,
      { empId: nextEmpId, name: newEmpName, department: newEmpDept, present: 0, absent: 0, workingDays: 22 },
    ]);
    setNewEmpName('');
    setNewEmpEmail('');
    setNewEmpDesignation('');
    setIsAddEmployeeModalOpen(false);
  };

  const handleReleasePayslip = (emp: Employee, netPay: number) => {
    const [monthName, yearStr] = payrollMonth.split(' ');
    if (emp.empId === 'RKV-1042') {
      setPayslips((prev) => {
        const idx = prev.findIndex((p) => p.month === monthName && p.year === yearStr);
        if (idx >= 0) {
          return prev.map((p, i) =>
            i === idx ? { ...p, netPay, status: 'Paid', paidOn: '2026-09-07' } : p
          );
        }
        return [
          { id: `ps-${Date.now()}`, month: monthName, year: yearStr || '2026', basic: 45000, hra: 18000, allowances: Math.max(0, netPay - 57800), deductions: 5200, netPay, status: 'Paid', paidOn: '2026-09-07' },
          ...prev,
        ];
      });
    }
    setPayrollNotice(`Payslip released to ${emp.name} for ${payrollMonth}: ₹${netPay.toLocaleString()}`);
  };

  const staffList = employees.filter((e) => e.role === 'Employee');
  const staffCount = staffList.length;
  const departmentCount = new Set(staffList.map((e) => e.department)).size;
  const activeStaff = staffList.filter((e) => e.status === 'Active');
  const totalMonthlyPayroll = activeStaff.reduce(
    (sum, e) => sum + (payrollUpdates[`${payrollMonth}-${e.id}`] ?? 63800),
    0
  );
  const myProjects = projects.filter((p) => p.team.includes(currentUserName));

  // =======================================================================
  // LOGIN SCREEN
  // =======================================================================
  if (!role) {
    const submitLogin = () => {
      if (loggingIn) return;
      setLoggingIn(true);
      setTimeout(() => {
        setLoggingIn(false);
        const normalizedEmail = loginEmail.trim().toLowerCase();
        const ok = ((normalizedEmail === 'ananya.reddy@demo.in' || normalizedEmail === 'employee@demo.in') && loginPassword === 'employee123') || (normalizedEmail === 'admin@demo.in' && loginPassword === 'admin123');
        if (!ok) setLoginShake(true);
        handleLogin();
      }, 450);
    };
    const fieldIcon = 'absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8A7E] pointer-events-none';
    const field = 'w-full h-[52px] pl-12 pr-4 bg-[#F6F6F0] border border-[#E6E6DC] rounded-2xl text-[14.5px] text-[#1C2111] placeholder:text-[#A8A89C] focus:outline-none focus:bg-white focus:border-[#4A6B1A] transition-all font-semibold';
    return (
      <div className="hr-app hr-login min-h-screen bg-[#F6F6F0] flex antialiased text-[#1C2111]">
        {/* Brand panel */}
        <aside className="hidden lg:flex relative w-[46%] max-w-[680px] overflow-hidden bg-gradient-to-br from-[#26330F] via-[#1C2111] to-[#12160A] text-white flex-col justify-between p-12 xl:p-14">
          <span aria-hidden="true" className="hr-drift absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-[#4A6B1A]/45 blur-[110px]" />
          <span aria-hidden="true" className="hr-drift absolute -bottom-40 right-[-10%] w-[420px] h-[420px] rounded-full bg-[#F5B400]/20 blur-[110px]" style={{ animationDelay: '-6s' }} />
          <span aria-hidden="true" className="absolute inset-0 opacity-[0.07] bg-[linear-gradient(rgba(255,255,255,.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.8)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />

          <div className="relative hr-rise flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl bg-[#FBFAF3] flex items-center justify-center shadow-[0_10px_30px_-10px_rgba(245,180,0,0.6)]"><img src="/hrms-favicon.png" alt="" className="w-9 h-9 object-contain" /></span>
            <span className="leading-none">
              <span className="block text-[21px] font-extrabold tracking-[-0.03em]">Demo Rakvih <span className="text-[#F5B400]">HRMS</span></span>
              <span className="block mt-1.5 text-[10.5px] font-bold uppercase tracking-[0.24em] text-white/50">HRMS · People & Sales</span>
            </span>
          </div>

          <div className="relative">
            <h1 className="hr-rise text-[44px] xl:text-[54px] font-extrabold leading-[1.02] tracking-[-0.04em]" style={{ animationDelay: '.08s' }}>
              Your team, your sales, <span className="bg-gradient-to-r from-[#F5B400] to-[#FFDA6B] bg-clip-text text-transparent">one workspace.</span>
            </h1>
            <p className="hr-rise mt-5 text-[16px] leading-relaxed text-white/65 max-w-md" style={{ animationDelay: '.16s' }}>Attendance, leaves, payroll, projects and the sales pipeline, all in one place for employees and managers.</p>

            <div className="relative mt-10 h-[230px]">
              <div className="hr-float absolute left-0 top-0 w-[260px] rounded-[22px] bg-white/[0.07] backdrop-blur-md border border-white/12 p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">Today&apos;s attendance</p>
                <p className="mt-2 text-[30px] font-extrabold tracking-tight">94%</p>
                <div className="mt-3 flex items-end gap-1.5 h-12">
                  {[60, 82, 74, 90, 68, 94, 88].map((h, i) => <span key={i} className="hr-bar flex-1 rounded-t-[4px] bg-gradient-to-t from-[#7A9A2E] to-[#B5CC6A]" style={{ height: `${h}%`, animationDelay: `${0.3 + i * 0.06}s` }} />)}
                </div>
              </div>
              <div className="hr-float-late absolute right-0 top-16 w-[250px] rounded-[22px] bg-[#FBFAF3] text-[#1C2111] p-4 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.7)]">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#F5B400] flex items-center justify-center text-[13px] font-extrabold">AR</span>
                  <span className="min-w-0"><span className="block text-[13.5px] font-bold truncate">Leave approved</span><span className="block text-[12px] text-[#6B6B60]">Ananya · 2 days casual</span></span>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-[#F1F5E6] px-3 py-2 text-[12px] font-bold text-[#3F5A12]"><span>Checked in</span><span>09:12 AM</span></div>
              </div>
            </div>
          </div>

          <div className="relative grid grid-cols-4 gap-3 text-[12px] font-semibold text-white/70">
            {[['🕘', 'Attendance'], ['🌴', 'Leaves'], ['💳', 'Payroll'], ['📈', 'Sales CRM']].map(([icon, label]) => (
              <div key={label} className="rounded-2xl bg-white/[0.05] border border-white/10 px-3 py-3 text-center"><span className="block text-[18px]">{icon}</span><span className="mt-1 block">{label}</span></div>
            ))}
          </div>
        </aside>

        {/* Form */}
        <main className="flex-1 flex items-center justify-center p-5 sm:p-10 relative overflow-hidden">
          <span aria-hidden="true" className="lg:hidden absolute -top-32 -right-24 w-[360px] h-[360px] rounded-full bg-[#F5B400]/15 blur-[90px]" />
          <div className="relative w-full max-w-[440px]">
            <img src="/hrms-logo.png" alt="Demo Rakvih HRMS" className="lg:hidden h-14 w-auto mx-auto mb-8 object-contain" />
            <div className="hr-rise">
              <p className="inline-flex items-center gap-2 h-8 px-3 rounded-full bg-[#F1F5E6] border border-[#D5E0B5] text-[12px] font-bold text-[#3F5A12]"><span className="w-2 h-2 rounded-full bg-[#7A9A2E] animate-pulse" /> HRMS workspace</p>
              <h2 className="mt-5 text-[32px] sm:text-[36px] font-extrabold tracking-[-0.035em] leading-[1.05]">Welcome back 👋</h2>
              <p className="mt-2 text-[15px] text-[#6B6B60] font-medium">Sign in with your work email to continue.</p>
            </div>

            <div className="mt-8 hr-rise" style={{ animationDelay: '.08s' }}>
            <form
              onSubmit={(e) => { e.preventDefault(); submitLogin(); }}
              onAnimationEnd={(e) => { if (e.target === e.currentTarget) setLoginShake(false); }}
              className={`space-y-4 ${loginShake ? 'hr-shake' : ''}`}
            >
              <div>
                <label htmlFor="hr-email" className="block text-[12px] font-bold text-[#4B4B40] mb-2">Work email</label>
                <div className="relative">
                  <span className={fieldIcon}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg></span>
                  <input id="hr-email" type="email" autoComplete="username" value={loginEmail} onChange={(e) => { setLoginEmail(e.target.value); setLoginError(''); }} placeholder="you@demo.in" className={field} />
                </div>
              </div>
              <div>
                <label htmlFor="hr-password" className="block text-[12px] font-bold text-[#4B4B40] mb-2">Password</label>
                <div className="relative">
                  <span className={fieldIcon}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg></span>
                  <input id="hr-password" type={showLoginPassword ? 'text' : 'password'} autoComplete="current-password" value={loginPassword} onChange={(e) => { setLoginPassword(e.target.value); setLoginError(''); }} placeholder="••••••••" className={`${field} pr-14`} />
                  <button type="button" onClick={() => setShowLoginPassword((v) => !v)} aria-label={showLoginPassword ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl text-[#8A8A7E] hover:text-[#1C2111] hover:bg-[#EFEFE6] flex items-center justify-center">
                    {showLoginPassword
                      ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22" /></svg>
                      : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>}
                  </button>
                </div>
              </div>

              {loginError && (
                <p role="alert" className="flex items-center gap-2 text-rose-700 text-[13px] font-semibold bg-rose-50 border border-rose-200 px-4 py-3 rounded-2xl">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>{loginError}
                </p>
              )}

              <button type="submit" disabled={loggingIn} className="w-full h-[52px] bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[15px] rounded-2xl shadow-[0_16px_34px_-14px_rgba(74,107,26,0.8)] hover:brightness-110 transition-all active:scale-[0.98] flex items-center justify-center gap-2.5 disabled:opacity-90">
                {loggingIn ? <><span className="hr-spinner" /> Signing in…</> : <>Sign in <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></>}
              </button>
            </form>
            </div>

            <div className="mt-8 hr-rise" style={{ animationDelay: '.16s' }}>
              <div className="flex items-center gap-3 text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#8A8A7E]"><span className="flex-1 h-px bg-[#E6E6DC]" />Demo access<span className="flex-1 h-px bg-[#E6E6DC]" /></div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {([['employee', 'Employee console', 'ananya.reddy@demo.in', 'employee123', 'AR', 'bg-[#F5B400] text-[#1C2111]'], ['admin', 'Management panel', 'admin@demo.in', 'admin123', 'PS', 'bg-[#4A6B1A] text-white']] as const).map(([key, title, email, pass, initials, tile]) => (
                  <button key={key} type="button" onClick={() => fillDemo(key)} className="group text-left p-4 bg-white border border-[#E6E6DC] hover:border-[#7A9A2E] hover:shadow-[0_16px_30px_-20px_rgba(28,33,17,0.45)] rounded-2xl transition-all">
                    <span className="flex items-center gap-3">
                      <span className={`w-10 h-10 shrink-0 rounded-xl ${tile} flex items-center justify-center text-[13px] font-extrabold`}>{initials}</span>
                      <span className="min-w-0">
                        <span className="block text-[13.5px] font-bold text-[#1C2111]">{title}</span>
                        <span className="block text-[11.5px] font-medium text-[#6B6B60] truncate">{email} · {pass}</span>
                      </span>
                    </span>
                    <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-[#4A6B1A] group-hover:gap-2 transition-all">Use this login <span aria-hidden="true">→</span></span>
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-8 text-center text-[12px] font-medium text-[#8A8A7E]">© {new Date().getFullYear()} Demo Rakvih HRMS · Demo data only</p>
          </div>
        </main>
      </div>
    );
  }

  // =======================================================================
  // SHARED CHROME (Sidebar + Header) — content switches on `role`
  // =======================================================================
  const empNavItems: { id: EmployeeTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg> },
    { id: 'documentation', label: 'Documentation Process', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg> },
    { id: 'projects', label: 'My Projects', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /></svg> },
    { id: 'attendance', label: 'Attendance', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg> },
    { id: 'leaves', label: 'Apply Leaves', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg> },
    { id: 'calendar', label: 'Holidays & Calendar', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" /></svg> },
    { id: 'payslips', label: 'My Payslips', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg> },
  ];

  const adminTopNavItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg> },
    { id: 'projects', label: 'Projects', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /></svg> },
    { id: 'project-register', label: 'Project Register', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" /><rect x="9" y="3" width="6" height="4" rx="1" /><path d="M9 12h6M9 16h4" /></svg> },
  ];

  const salesNavItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'sales-overview', label: 'Sales overview', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg> },
    { id: 'sales-leads', label: 'Leads', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></svg> },
    { id: 'sales-contacts', label: 'Contacts', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="3.5" /><path d="M20 8v6M23 11h-6" /></svg> },
    { id: 'sales-accounts', label: 'Accounts', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01" /></svg> },
    { id: 'sales-deals', label: 'Deals', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .9-3 2s1.3 1.7 3 2 3 .9 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2" /></svg> },
    { id: 'sales-products', label: 'Products', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg> },
    { id: 'sales-forecasts', label: 'Forecasts', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg> },
    { id: 'sales-documents', label: 'Documents', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg> },
    { id: 'sales-purchase-items', label: 'Purchase Items', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></svg> },
    { id: 'sales-invoices', label: 'Invoices', icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" /><rect x="9" y="3" width="6" height="4" rx="1" /><path d="M9 12h6M9 16h6" /></svg> },
  ];

  const peopleNavItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'employees', label: 'Employees', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg> },
    { id: 'attendance', label: 'Attendance', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg> },
    { id: 'leave-approvals', label: 'Leave approvals', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg> },
    { id: 'calendar', label: 'Holidays & calendar', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg> },
  ];

  const adminSectionNavItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'payroll', label: 'Payroll', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg> },
    { id: 'emails', label: 'Emails', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16v16H4z" /><path d="m4 6 8 7 8-7" /></svg> },
    { id: 'email-tracking', label: 'Email tracking', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg> },
    { id: 'access', label: 'Employee access', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg> },
    { id: 'roles', label: 'Role configurations', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></svg> },
    { id: 'sub-admin', label: 'Sub-admins', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a8 8 0 0 1 16 0v1" /><path d="M19 8h3M20.5 6.5v3" /></svg> },
  ];

  const allAdminNavItems = [...adminTopNavItems, ...salesNavItems, ...peopleNavItems, ...adminSectionNavItems];
  const activeId = role === 'employee' ? empTab : adminTab;
  const isSalesTabActive = role === 'admin' && adminTab.startsWith('sales-');
  const setActive = (id: string) => {
    if (role === 'employee') setEmpTab(id as EmployeeTab);
    else setAdminTab(id as AdminTab);
    setIsMobileSidebarOpen(false);
  };
  const portalLabel = role === 'employee' ? 'Employee Console' : 'Management Panel';
  const activeLabel = (role === 'employee' ? empNavItems : allAdminNavItems).find((n) => n.id === activeId)?.label || '';

  return (
    <div className="hr-app min-h-screen bg-[#F6F6F0] text-[#1C2111] flex antialiased selection:bg-[#E5EDCF] selection:text-[#4A6B1A]">
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 md:hidden" onClick={() => setIsMobileSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`w-[270px] min-w-[270px] bg-gradient-to-b from-[#24300F] via-[#1C2111] to-[#141909] flex flex-col justify-between h-screen z-40 shadow-[4px_0_30px_rgba(0,0,0,0.12)] transition-transform duration-300 ${isMobileSidebarOpen ? 'fixed top-0 bottom-0 left-0 translate-x-0' : 'fixed top-0 bottom-0 left-0 -translate-x-full md:translate-x-0 md:sticky md:top-0'}`}>
        <div className="flex-1 min-h-0 flex flex-col">
          <div className="shrink-0 mx-4 mt-7 flex items-center gap-3 px-2 pb-5 border-b border-white/[0.08]">
            <span className="w-11 h-11 shrink-0 rounded-2xl bg-[#FBFAF3] flex items-center justify-center shadow-[0_10px_24px_-10px_rgba(245,180,0,0.55)]"><img src="/hrms-favicon.png" alt="" className="w-8 h-8 object-contain" /></span>
            <span className="min-w-0 leading-none">
              <span className="block text-[16px] font-extrabold tracking-[-0.03em] text-white whitespace-nowrap">Demo Rakvih <span className="text-[#F5B400]">HRMS</span></span>
              <span className="block mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">{portalLabel}</span>
            </span>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-4 [mask-image:linear-gradient(to_bottom,transparent,black_12px,black_calc(100%-12px),transparent)]">

          {role === 'employee' ? (
            <nav className="space-y-1 text-[14px]">
              {empNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActive(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl transition-all flex items-center gap-3 ${activeId === item.id ? 'bg-gradient-to-r from-[#F5B400] to-[#FFCB3D] text-[#1C2111] font-bold shadow-[0_10px_24px_-12px_rgba(245,180,0,0.75)]' : 'text-white/70 font-semibold hover:bg-white/[0.06] hover:text-white'}`}
                >
                  <span className="opacity-80 flex-shrink-0">{item.icon}</span>
                  <span className="leading-tight">{item.label}</span>
                </button>
              ))}
            </nav>
          ) : (
            <nav className="space-y-1 text-[14px]">
              {adminTopNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActive(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl transition-all flex items-center gap-3 ${activeId === item.id ? 'bg-gradient-to-r from-[#F5B400] to-[#FFCB3D] text-[#1C2111] font-bold shadow-[0_10px_24px_-12px_rgba(245,180,0,0.75)]' : 'text-white/70 font-semibold hover:bg-white/[0.06] hover:text-white'}`}
                >
                  <span className="opacity-80 flex-shrink-0">{item.icon}</span>
                  <span className="leading-tight">{item.label}</span>
                </button>
              ))}

              {/* Collapsible Sales section */}
              <div className="pt-1">
                <button
                  onClick={() => setIsSalesOpen((prev) => !prev)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl transition-all flex items-center justify-between ${isSalesTabActive ? 'bg-white/[0.08] text-[#F5B400] font-bold' : 'text-white/70 font-semibold hover:bg-white/[0.06] hover:text-white'}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="opacity-80 flex-shrink-0">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .9-3 2s1.3 1.7 3 2 3 .9 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2" /></svg>
                    </span>
                    <span className="leading-tight">Sales</span>
                  </span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-200 ${isSalesOpen ? 'rotate-180' : ''}`}><polyline points="6 9 12 15 18 9" /></svg>
                </button>
                {isSalesOpen && (
                  <div className="mt-1 ml-5 pl-3 border-l border-white/10 space-y-0.5 text-[13px]">
                    {salesNavItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setActive(item.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl transition-all flex items-center gap-2.5 ${activeId === item.id ? 'bg-gradient-to-r from-[#F5B400] to-[#FFCB3D] text-[#1C2111] font-bold shadow-[0_10px_24px_-12px_rgba(245,180,0,0.75)]' : 'text-white/70 font-semibold hover:bg-white/[0.06] hover:text-white'}`}
                      >
                        <span className="opacity-80 flex-shrink-0">{item.icon}</span>
                        <span className="leading-tight">{item.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* PEOPLE group */}
              <p className="px-4 pt-5 pb-1 text-[10px] font-extrabold text-white/35 uppercase tracking-[0.16em]">People</p>
              {peopleNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActive(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl transition-all flex items-center gap-3 ${activeId === item.id ? 'bg-gradient-to-r from-[#F5B400] to-[#FFCB3D] text-[#1C2111] font-bold shadow-[0_10px_24px_-12px_rgba(245,180,0,0.75)]' : 'text-white/70 font-semibold hover:bg-white/[0.06] hover:text-white'}`}
                >
                  <span className="opacity-80 flex-shrink-0">{item.icon}</span>
                  <span className="leading-tight">{item.label}</span>
                </button>
              ))}

              {/* ADMINISTRATION group */}
              <p className="px-4 pt-5 pb-1 text-[10px] font-extrabold text-white/35 uppercase tracking-[0.16em]">Administration</p>
              {adminSectionNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActive(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl transition-all flex items-center gap-3 ${activeId === item.id ? 'bg-gradient-to-r from-[#F5B400] to-[#FFCB3D] text-[#1C2111] font-bold shadow-[0_10px_24px_-12px_rgba(245,180,0,0.75)]' : 'text-white/70 font-semibold hover:bg-white/[0.06] hover:text-white'}`}
                >
                  <span className="opacity-80 flex-shrink-0">{item.icon}</span>
                  <span className="leading-tight">{item.label}</span>
                </button>
              ))}
            </nav>
          )}
          </div>
        </div>

        <div className="p-4 border-t border-white/[0.08]">
          <div className="flex items-center gap-3 p-2.5 mb-3 rounded-2xl bg-white/[0.05] border border-white/[0.07]">
            <span className="relative shrink-0">
              <img src={avatarUrl(currentUserName)} alt="" className="w-10 h-10 rounded-xl" />
              <span className="absolute -right-0.5 -bottom-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#1C2111]" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-[13.5px] text-white truncate">{currentUserName}</p>
              <p className="text-[11px] text-white/50 font-semibold">{role === 'employee' ? 'RKV-1042 · Employee' : 'RKV-1001 · HR Admin'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2.5 px-4 bg-white/[0.06] hover:bg-rose-500/15 text-white/75 hover:text-rose-300 font-bold rounded-xl text-[13px] transition-all flex items-center justify-center gap-2 border border-white/[0.07]"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-4 pt-16 md:pt-6 md:p-9 lg:p-10 overflow-y-auto max-h-screen">
        <button
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          className="fixed top-4 left-4 z-20 md:hidden w-10 h-10 bg-white border border-[#E6E6DC] rounded-full flex items-center justify-center shadow-md"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1C2111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {isMobileSidebarOpen ? (<><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>) : (<><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></>)}
          </svg>
        </button>

        <div key={activeId} className="hr-view max-w-6xl mx-auto space-y-7">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E6E6DC]">
            <div>
              <div className="flex items-center gap-2 text-[11.5px] font-bold text-[#8A8A7E] uppercase tracking-[0.12em] mb-1.5">
                <span>{portalLabel}</span><span className="text-[#C9C9BC]">/</span><span className="text-[#4A6B1A]">{activeLabel}</span>
              </div>
              <h1 className="text-[28px] md:text-[34px] font-extrabold tracking-[-0.035em] leading-tight">{activeLabel}</h1>
            </div>
            <div className="flex items-center gap-2.5 self-start md:self-auto">
              <span className="h-10 px-4 bg-white border border-[#E6E6DC] text-[#1C2111] rounded-full text-[12.5px] font-bold shadow-sm flex items-center gap-2">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7A9A2E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg> Sep 7, 2026
              </span>
              <span className="h-10 pl-1.5 pr-4 bg-white border border-[#E6E6DC] rounded-full shadow-sm flex items-center gap-2.5">
                <img src={avatarUrl(currentUserName)} alt="" className="w-7 h-7 rounded-full" />
                <span className="text-[12.5px] font-bold text-[#1C2111]">Hi, {currentUserName.split(' ')[0]}</span>
              </span>
            </div>
          </header>

          {role === 'employee' ? (
            <EmployeeContent
              tab={empTab}
              currentUserName={currentUserName}
              documents={documents}
              newDocName={newDocName} setNewDocName={setNewDocName}
              newDocCategory={newDocCategory} setNewDocCategory={setNewDocCategory}
              handleAddDocument={handleAddDocument}
              projects={myProjects}
              attendanceHistory={attendanceHistory}
              attendanceSummaryRow={attendanceSummary.find((r) => r.empId === 'RKV-1042')}
              checkInState={checkInState} checkInTime={checkInTime} checkOutTime={checkOutTime}
              captureStage={captureStage}
              todayWorkNote={todayWorkNote} setTodayWorkNote={setTodayWorkNote}
              handleCheckIn={handleCheckIn} handleCheckOut={handleCheckOut}
              leaveRequests={leaveRequests.filter((l) => l.empId === 'RKV-1042')}
              leaveType={leaveType} setLeaveType={setLeaveType}
              leaveFrom={leaveFrom} setLeaveFrom={setLeaveFrom}
              leaveTo={leaveTo} setLeaveTo={setLeaveTo}
              leaveReason={leaveReason} setLeaveReason={setLeaveReason}
              leaveFormError={leaveFormError}
              handleApplyLeave={handleApplyLeave}
              holidays={holidays}
              payslips={payslips}
              selectedPayslip={selectedPayslip} setSelectedPayslip={setSelectedPayslip}
            />
          ) : (
            adminTab === 'project-register' || adminTab.startsWith('sales-') ? (
              <ProjectRegisterAndSalesContent
                tab={adminTab}
                setAdminTab={setAdminTab}
                employees={employees}
                projects={projects}
                setProjects={setProjects}
                projectRegisterMeta={projectRegisterMeta}
                setProjectRegisterMeta={setProjectRegisterMeta}
                salesAccounts={salesAccounts}
                setSalesAccounts={setSalesAccounts}
                salesContacts={salesContacts}
                setSalesContacts={setSalesContacts}
                salesLeads={salesLeads}
                setSalesLeads={setSalesLeads}
                salesDeals={salesDeals}
                setSalesDeals={setSalesDeals}
                salesProducts={salesProducts}
                setSalesProducts={setSalesProducts}
                salesDocuments={salesDocuments}
                setSalesDocuments={setSalesDocuments}
                purchaseItems={purchaseItems}
                setPurchaseItems={setPurchaseItems}
                salesInvoices={salesInvoices}
                setSalesInvoices={setSalesInvoices}
              />
            ) : (
              <AdminContent
                tab={adminTab}
                employees={employees}
                projects={projects}
                roleConfigs={roleConfigs}
                newRoleName={newRoleName} setNewRoleName={setNewRoleName}
                allPermissions={allPermissions}
                newRolePerms={newRolePerms} setNewRolePerms={setNewRolePerms}
                handleAddRole={handleAddRole}
                isAddProjectModalOpen={isAddProjectModalOpen} setIsAddProjectModalOpen={setIsAddProjectModalOpen}
                newProjName={newProjName} setNewProjName={setNewProjName}
                newProjClient={newProjClient} setNewProjClient={setNewProjClient}
                newProjDeadline={newProjDeadline} setNewProjDeadline={setNewProjDeadline}
                newProjTeam={newProjTeam} setNewProjTeam={setNewProjTeam}
                handleAddProject={handleAddProject}
                isAddEmployeeModalOpen={isAddEmployeeModalOpen} setIsAddEmployeeModalOpen={setIsAddEmployeeModalOpen}
                newEmpName={newEmpName} setNewEmpName={setNewEmpName}
                newEmpEmail={newEmpEmail} setNewEmpEmail={setNewEmpEmail}
                newEmpDept={newEmpDept} setNewEmpDept={setNewEmpDept}
                newEmpDesignation={newEmpDesignation} setNewEmpDesignation={setNewEmpDesignation}
                handleAddEmployee={handleAddEmployee}
                emails={emails}
                composeTo={composeTo} setComposeTo={setComposeTo}
                composeSubject={composeSubject} setComposeSubject={setComposeSubject}
                composeBody={composeBody} setComposeBody={setComposeBody}
                handleSendEmail={handleSendEmail}
                attendanceSummary={attendanceSummary}
                leaveRequests={leaveRequests}
                handleLeaveDecision={handleLeaveDecision}
                holidays={holidays}
                newHolidayName={newHolidayName} setNewHolidayName={setNewHolidayName}
                newHolidayDate={newHolidayDate} setNewHolidayDate={setNewHolidayDate}
                newHolidayType={newHolidayType} setNewHolidayType={setNewHolidayType}
                handleAddHoliday={handleAddHoliday}
                setHolidays={setHolidays}
                payrollMonth={payrollMonth} setPayrollMonth={setPayrollMonth}
                payrollUpdates={payrollUpdates} setPayrollUpdates={setPayrollUpdates}
                payrollNotice={payrollNotice} setPayrollNotice={setPayrollNotice}
                handleReleasePayslip={handleReleasePayslip}
                totalMonthlyPayroll={totalMonthlyPayroll}
                credentials={credentials}
                toggleAccess={toggleAccess}
                subAdmins={subAdmins} setSubAdmins={setSubAdmins}
                newSubAdminName={newSubAdminName} setNewSubAdminName={setNewSubAdminName}
                newSubAdminEmail={newSubAdminEmail} setNewSubAdminEmail={setNewSubAdminEmail}
                newSubAdminPerms={newSubAdminPerms} setNewSubAdminPerms={setNewSubAdminPerms}
                staffCount={staffCount}
                departmentCount={departmentCount}
              />
            )
          )}
        </div>
      </main>
    </div>
  );
}

// =============================================================================
// EMPLOYEE CONSOLE CONTENT
// =============================================================================
function EmployeeContent(props: any) {
  const {
    tab, currentUserName, documents, newDocName, setNewDocName, newDocCategory, setNewDocCategory, handleAddDocument,
    projects, attendanceHistory, attendanceSummaryRow, checkInState, checkInTime, checkOutTime, captureStage, todayWorkNote, setTodayWorkNote,
    handleCheckIn, handleCheckOut, leaveRequests, leaveType, setLeaveType, leaveFrom, setLeaveFrom, leaveTo, setLeaveTo,
    leaveReason, setLeaveReason, leaveFormError, handleApplyLeave, holidays, payslips, selectedPayslip, setSelectedPayslip,
  } = props;

  if (tab === 'dashboard') {
    const basePresent = attendanceSummaryRow?.present ?? 21;
    const workingDays = attendanceSummaryRow?.workingDays ?? 22;
    const presentCount = Math.min(workingDays, basePresent + (checkInState === 'checked-out' ? 1 : 0));
    const attendancePct = Math.round((presentCount / workingDays) * 100);
    const usedLeaveDays = leaveRequests
      .filter((l: LeaveRequest) => l.status !== 'Rejected' && l.type !== 'Unpaid Leave')
      .reduce((sum: number, l: LeaveRequest) => sum + l.days, 0);
    const remainingLeave = Math.max(0, 12 - usedLeaveDays);

    const parseHours = (row: AttendanceDay) => {
      if (row.status === 'Absent') return 0;
      if (row.hours && row.hours !== '—') {
        const m = row.hours.match(/(\d+)h\s*(\d+)?m?/);
        if (m) return parseInt(m[1], 10) + (parseInt(m[2] || '0', 10) / 60);
      }
      return row.status === 'Half Day' ? 4.5 : 8.5;
    };
    const chartRows = [...attendanceHistory].slice(0, 7).reverse();

    const stats = [
      { label: 'Present This Month', value: `${presentCount} / ${workingDays}`, sub: `${attendancePct}% attendance`, icon: '🗓️' },
      { label: 'Active Projects', value: projects.filter((p: ProjectItem) => p.status === 'In Progress').length.toString(), sub: `${projects.length} assigned to you`, icon: '📁' },
      { label: 'Leave Balance', value: `${remainingLeave} days`, sub: 'Casual + Earned', icon: '🌴' },
      { label: 'Pending Documents', value: documents.filter((d: DocItem) => d.status === 'Pending').length.toString(), sub: 'Needs your action', icon: '📄' },
    ];
    return (
      <div className="space-y-7">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((s, i) => (
            <SectionCard key={i} className="p-6">
              <div className="flex justify-between items-start mb-2">
                <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">{s.label}</p>
                <span className="text-lg p-2 bg-[#F6F6F0] rounded-lg">{s.icon}</span>
              </div>
              <p className="text-[26px] font-extrabold tracking-tight">{s.value}</p>
              <p className="text-[12px] text-[#6B6B60] font-medium mt-1.5">{s.sub}</p>
            </SectionCard>
          ))}
        </div>

        <SectionCard className="p-7">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h3 className="text-lg font-bold tracking-tight">Your recent attendance</h3>
              <p className="text-[12px] text-[#6B6B60] font-medium mt-0.5">Hours logged from your recent check-in history</p>
            </div>
          </div>
          <div className="h-52 flex items-end justify-between gap-2 px-1">
            {chartRows.map((row: AttendanceDay) => {
              const h = parseHours(row);
              return (
                <div key={row.id} title={`${row.date}: ${row.hours || row.status}`} className="w-full bg-[#F6F6F0] rounded-t-lg relative h-full flex items-end">
                  <div className="w-full bg-gradient-to-t from-[#4A6B1A] to-[#7A9A2E] rounded-t-lg opacity-85" style={{ height: `${Math.min(100, (h / 9.5) * 100)}%` }} />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-3 text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide px-1">
            {chartRows.map((row: AttendanceDay) => (
              <span key={row.id} className="flex-1 text-center truncate">{row.date === 'Today' ? 'Today' : row.date.slice(5)}</span>
            ))}
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SectionCard className="p-7">
            <h3 className="text-lg font-bold tracking-tight mb-4">Your projects</h3>
            <div className="space-y-3">
              {projects.slice(0, 3).map((p: ProjectItem) => (
                <div key={p.id} className="p-4 bg-[#F6F6F0] rounded-2xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-[13px]">{p.name}</span>
                    <StatusPill status={p.status} />
                  </div>
                  <div className="w-full bg-white rounded-full h-2 overflow-hidden border border-[#E6E6DC]">
                    <div className="h-full bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] rounded-full" style={{ width: `${p.progress}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard className="p-7">
            <h3 className="text-lg font-bold tracking-tight mb-4">Upcoming holiday</h3>
            {holidays.length > 0 ? (
              <div className="p-5 bg-gradient-to-br from-[#4A6B1A] to-[#7A9A2E] rounded-2xl text-white">
                <p className="text-[11px] font-bold uppercase tracking-wide opacity-80">{holidays[0].type} Holiday</p>
                <p className="text-xl font-extrabold mt-1">{holidays[0].name}</p>
                <p className="text-[13px] font-medium opacity-90 mt-1">{holidays[0].date} · {holidays[0].day}</p>
              </div>
            ) : <EmptyState icon="🌴" title="No holidays scheduled" note="Check back later." />}
            <p className="text-[12px] text-[#6B6B60] font-medium mt-4">Reminder: leave requests need at least a week's notice — plan ahead of long weekends.</p>
          </SectionCard>
        </div>
      </div>
    );
  }

  if (tab === 'documentation') {
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-1">Send a document to the company</h3>
          <p className="text-[13px] text-[#6B6B60] font-medium mb-5">Upload ID proofs, certificates, or letters requested by HR.</p>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px_auto] gap-3">
            <input type="text" value={newDocName} onChange={(e) => setNewDocName(e.target.value)} placeholder="Document name (e.g. Passport Copy)" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[14px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
            <select value={newDocCategory} onChange={(e) => setNewDocCategory(e.target.value)} className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[14px] font-semibold focus:outline-none focus:bg-white focus:border-[#4A6B1A]">
              {['ID Proof', 'Address Proof', 'Education', 'Experience Letter', 'Other'].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button onClick={handleAddDocument} className="px-6 py-3 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md">Upload & Submit</button>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Document</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Category</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Uploaded</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {documents.map((d: DocItem) => (
                  <tr key={d.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3 font-bold">{d.name}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{d.category}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{d.uploadedOn || '—'}</td>
                    <td className="py-3.5 px-3"><StatusPill status={d.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  if (tab === 'projects') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((p: ProjectItem) => (
          <SectionCard key={p.id} className="p-7">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-bold text-[16px] leading-snug">{p.name}</h4>
                <p className="text-[12px] text-[#6B6B60] font-medium mt-0.5">Client: {p.client}</p>
              </div>
              <StatusPill status={p.status} />
            </div>
            <p className="text-[13px] text-[#4B4B40] font-medium leading-relaxed mb-4">{p.description}</p>
            <div className="mb-3">
              <div className="flex justify-between text-[12px] font-bold mb-1.5">
                <span className="text-[#6B6B60]">Progress</span><span className="text-[#4A6B1A]">{p.progress}%</span>
              </div>
              <div className="w-full bg-[#F6F6F0] rounded-full h-2.5 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] rounded-full" style={{ width: `${p.progress}%` }} />
              </div>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-[#EFEFE6]">
              <div className="flex -space-x-2">
                {p.team.map((t) => <img key={t} src={avatarUrl(t)} alt={t} title={t} className="w-7 h-7 rounded-full border-2 border-white" />)}
              </div>
              <span className="text-[12px] font-bold text-[#6B6B60]">Due {p.deadline}</span>
            </div>
          </SectionCard>
        ))}
      </div>
    );
  }

  if (tab === 'attendance') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <SectionCard className="lg:col-span-2 p-7 space-y-5">
          <div>
            <h3 className="text-lg font-bold tracking-tight">Today — Sep 7, 2026</h3>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-0.5">Check in with a photo, then log what you worked on.</p>
          </div>

          <div className="h-44 bg-[#1C2111] rounded-2xl relative overflow-hidden flex flex-col items-center justify-center text-white border-2 border-dashed border-[#4A6B1A]/50">
            {captureStage === 'capturing' ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-9 h-9 border-4 border-[#7A9A2E] border-t-transparent rounded-full animate-spin" />
                <span className="text-[12px] font-bold text-violet-300">Capturing photo…</span>
              </div>
            ) : captureStage === 'captured' ? (
              <div className="text-center space-y-1.5">
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-[11px] font-black uppercase">Photo Captured</span>
                <p className="text-[13px] font-bold text-neutral-200">Checked in at {checkInTime}</p>
              </div>
            ) : (
              <div className="text-center text-neutral-400 text-[13px] font-medium">Camera preview appears here</div>
            )}
          </div>

          {checkInState === 'idle' && (
            <button onClick={handleCheckIn} className="w-full py-3.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[14px] rounded-xl shadow-md">Check In with Photo</button>
          )}
          {checkInState === 'checked-in' && (
            <>
              <div className="p-3.5 bg-[#F6F6F0] rounded-xl flex justify-between text-[13px] font-semibold">
                <span className="text-[#6B6B60]">Checked in</span><span className="text-[#1C2111] font-bold">{checkInTime}</span>
              </div>
              <textarea rows={3} value={todayWorkNote} onChange={(e) => setTodayWorkNote(e.target.value)} placeholder="What are you working on today?" className="w-full p-4 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A] resize-none" />
              <button onClick={handleCheckOut} className="w-full py-3.5 bg-[#1C2111] hover:bg-black text-white font-bold text-[14px] rounded-xl shadow-md">Check Out</button>
            </>
          )}
          {checkInState === 'checked-out' && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
              <p className="font-bold text-emerald-700 text-[14px]">Day complete ✓</p>
              <p className="text-[12px] text-emerald-700 font-medium mt-1">{checkInTime} – {checkOutTime}</p>
            </div>
          )}
        </SectionCard>

        <SectionCard className="lg:col-span-3 p-6">
          <h3 className="text-lg font-bold tracking-tight mb-4 px-1">Recent history</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Date</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">In / Out</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Work Summary</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {attendanceHistory.map((a: AttendanceDay) => (
                  <tr key={a.id}>
                    <td className="py-3 px-3 font-bold whitespace-nowrap">{a.date}</td>
                    <td className="py-3 px-3 text-[#6B6B60] font-medium whitespace-nowrap">{a.checkIn ? `${a.checkIn} – ${a.checkOut}` : '—'}</td>
                    <td className="py-3 px-3 text-[#4B4B40] font-medium max-w-xs">{a.workSummary}</td>
                    <td className="py-3 px-3"><StatusPill status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  if (tab === 'leaves') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <SectionCard className="lg:col-span-2 p-7">
          <h3 className="text-lg font-bold tracking-tight mb-1">Apply for leave</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-5">Must be submitted at least 7 days before the start date.</p>
          <form onSubmit={handleApplyLeave} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-1.5">Leave type</label>
              <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)} className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold focus:outline-none focus:bg-white focus:border-[#4A6B1A]">
                {['Casual Leave', 'Sick Leave', 'Earned Leave', 'Unpaid Leave'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-1.5">From</label>
                <input type="date" value={leaveFrom} onChange={(e) => setLeaveFrom(e.target.value)} className="w-full px-3 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-1.5">To</label>
                <input type="date" value={leaveTo} onChange={(e) => setLeaveTo(e.target.value)} className="w-full px-3 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-1.5">Reason</label>
              <textarea rows={3} value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)} placeholder="Briefly explain the reason for your leave" className="w-full p-4 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A] resize-none" />
            </div>
            {leaveFormError && <p className="text-rose-600 text-[12px] font-semibold bg-rose-50 px-4 py-2.5 rounded-xl">{leaveFormError}</p>}
            <button type="submit" className="w-full py-3.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[14px] rounded-xl shadow-md">Submit Request</button>
          </form>
        </SectionCard>

        <SectionCard className="lg:col-span-3 p-6">
          <h3 className="text-lg font-bold tracking-tight mb-4 px-1">Your leave history</h3>
          {leaveRequests.length === 0 ? <EmptyState icon="🌴" title="No leave requests yet" note="Requests you submit will appear here." /> : (
            <div className="space-y-3">
              {leaveRequests.map((l: LeaveRequest) => (
                <div key={l.id} className="p-4 bg-[#F6F6F0] rounded-2xl flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                  <div>
                    <span className="font-bold text-[13px]">{l.type}</span>
                    <p className="text-[12px] text-[#6B6B60] font-medium mt-0.5">{l.fromDate} → {l.toDate} · {l.days} day(s)</p>
                    <p className="text-[12px] text-[#4B4B40] font-medium mt-1 max-w-md">{l.reason}</p>
                  </div>
                  <StatusPill status={l.status} />
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    );
  }

  if (tab === 'calendar') {
    return (
      <SectionCard className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
              <tr>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Holiday</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Date</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Day</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFE6]">
              {holidays.map((h: Holiday) => (
                <tr key={h.id} className="hover:bg-[#F6F6F0]/60">
                  <td className="py-3.5 px-3 font-bold">{h.name}</td>
                  <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{h.date}</td>
                  <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{h.day}</td>
                  <td className="py-3.5 px-3"><StatusPill status={h.type} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    );
  }

  if (tab === 'payslips') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {payslips.map((p: Payslip) => (
          <SectionCard key={p.id} className="p-7 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-bold text-[17px]">{p.month} {p.year}</h4>
                  <p className="text-[12px] text-[#6B6B60] font-medium mt-0.5">{p.status === 'Paid' ? `Paid on ${p.paidOn}` : 'Processing this month'}</p>
                </div>
                <StatusPill status={p.status} />
              </div>
              <p className="text-[28px] font-extrabold tracking-tight text-[#4A6B1A]">₹{p.netPay.toLocaleString()}</p>
              <p className="text-[12px] text-[#6B6B60] font-medium mt-1">Net pay</p>
            </div>
            <button onClick={() => setSelectedPayslip(p)} className="mt-5 w-full py-3 bg-[#F6F6F0] hover:bg-[#ECEFE0] text-[#4A6B1A] font-bold text-[13px] rounded-xl transition-all">View Breakdown</button>
          </SectionCard>
        ))}

        {selectedPayslip && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedPayslip(null)}>
            <div className="bg-white rounded-[28px] p-8 max-w-sm w-full shadow-2xl space-y-5" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">{selectedPayslip.month} {selectedPayslip.year} Payslip</h3>
                <button onClick={() => setSelectedPayslip(null)} className="w-8 h-8 rounded-full bg-[#F6F6F0] hover:bg-[#E6E6DC] flex items-center justify-center font-bold">✕</button>
              </div>
              <div className="space-y-2.5 text-[13px] font-semibold">
                <div className="flex justify-between"><span className="text-[#6B6B60]">Basic Pay</span><span>₹{selectedPayslip.basic.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-[#6B6B60]">HRA</span><span>₹{selectedPayslip.hra.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-[#6B6B60]">Allowances</span><span>₹{selectedPayslip.allowances.toLocaleString()}</span></div>
                <div className="flex justify-between text-rose-600"><span>Deductions</span><span>−₹{selectedPayslip.deductions.toLocaleString()}</span></div>
                <div className="pt-3 border-t border-[#E6E6DC] flex justify-between text-[16px] font-extrabold"><span>Net Pay</span><span className="text-[#4A6B1A]">₹{selectedPayslip.netPay.toLocaleString()}</span></div>
              </div>
              <button onClick={() => setSelectedPayslip(null)} className="w-full py-3 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl">Close</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}

// =============================================================================
// MANAGEMENT PANEL CONTENT
// =============================================================================
function AdminContent(props: any) {
  const {
    tab, employees, projects, roleConfigs, newRoleName, setNewRoleName, allPermissions, newRolePerms, setNewRolePerms,
    handleAddRole, isAddProjectModalOpen, setIsAddProjectModalOpen, newProjName, setNewProjName, newProjClient, setNewProjClient,
    newProjDeadline, setNewProjDeadline, newProjTeam, setNewProjTeam, handleAddProject, isAddEmployeeModalOpen,
    setIsAddEmployeeModalOpen, newEmpName, setNewEmpName, newEmpEmail, setNewEmpEmail, newEmpDept, setNewEmpDept,
    newEmpDesignation, setNewEmpDesignation, handleAddEmployee, emails, composeTo, setComposeTo, composeSubject,
    setComposeSubject, composeBody, setComposeBody, handleSendEmail, attendanceSummary, leaveRequests, handleLeaveDecision,
    holidays, newHolidayName, setNewHolidayName, newHolidayDate, setNewHolidayDate, newHolidayType, setNewHolidayType,
    handleAddHoliday, setHolidays, payrollMonth, setPayrollMonth, payrollUpdates, setPayrollUpdates, payrollNotice,
    setPayrollNotice, handleReleasePayslip, totalMonthlyPayroll, credentials, toggleAccess, subAdmins, setSubAdmins,
    newSubAdminName, setNewSubAdminName, newSubAdminEmail, setNewSubAdminEmail, newSubAdminPerms, setNewSubAdminPerms,
    staffCount, departmentCount,
  } = props;

  if (tab === 'dashboard') {
    const stats = [
      { label: 'Total Employees', value: staffCount.toString(), sub: `${departmentCount} departments`, icon: '🧑\u200d💼' },
      { label: 'Active Projects', value: projects.filter((p: ProjectItem) => p.status === 'In Progress').length.toString(), sub: `${projects.length} total`, icon: '📁' },
      { label: 'Pending Leaves', value: leaveRequests.filter((l: LeaveRequest) => l.status === 'Pending').length.toString(), sub: 'Awaiting decision', icon: '🗓️' },
      { label: 'Payroll This Month', value: `₹${(totalMonthlyPayroll / 100000).toFixed(2)}L`, sub: `Active staff · ${payrollMonth}`, icon: '💰' },
    ];
    return (
      <div className="space-y-7">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((s, i) => (
            <SectionCard key={i} className="p-6">
              <div className="flex justify-between items-start mb-2">
                <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">{s.label}</p>
                <span className="text-lg p-2 bg-[#F6F6F0] rounded-lg">{s.icon}</span>
              </div>
              <p className="text-[26px] font-extrabold tracking-tight">{s.value}</p>
              <p className="text-[12px] text-[#6B6B60] font-medium mt-1.5">{s.sub}</p>
            </SectionCard>
          ))}
        </div>

        <SectionCard className="p-7">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h3 className="text-lg font-bold tracking-tight">Attendance across the company</h3>
              <p className="text-[12px] text-[#6B6B60] font-medium mt-0.5">Present days this month, out of 22 working days</p>
            </div>
          </div>
          <div className="space-y-3">
            {attendanceSummary.map((row: AttendanceSummaryRow) => (
              <div key={row.empId} className="flex items-center gap-4">
                <div className="w-36 text-[13px] font-bold truncate">{row.name}</div>
                <div className="flex-1 bg-[#F6F6F0] rounded-full h-3 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] rounded-full" style={{ width: `${(row.present / row.workingDays) * 100}%` }} />
                </div>
                <div className="w-20 text-right text-[12px] font-extrabold text-[#4A6B1A]">{row.present}/{row.workingDays}</div>
              </div>
            ))}
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SectionCard className="p-7">
            <h3 className="text-lg font-bold tracking-tight mb-4">Leave requests awaiting review</h3>
            <div className="space-y-3">
              {leaveRequests.filter((l: LeaveRequest) => l.status === 'Pending').slice(0, 3).map((l: LeaveRequest) => (
                <div key={l.id} className="p-4 bg-[#F6F6F0] rounded-2xl flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[13px]">{l.employeeName}</span>
                    <p className="text-[12px] text-[#6B6B60] font-medium">{l.type} · {l.days} day(s)</p>
                  </div>
                  <StatusPill status={l.status} />
                </div>
              ))}
            </div>
          </SectionCard>
          <SectionCard className="p-7">
            <h3 className="text-lg font-bold tracking-tight mb-4">Recently sent emails</h3>
            <div className="space-y-3">
              {emails.slice(0, 3).map((em: EmailRecord) => (
                <div key={em.id} className="p-4 bg-[#F6F6F0] rounded-2xl">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[13px] truncate max-w-[70%]">{em.subject}</span>
                    <StatusPill status={em.status} />
                  </div>
                  <p className="text-[12px] text-[#6B6B60] font-medium mt-1">To {em.to}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    );
  }

  if (tab === 'roles') {
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-1">Create a role</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-5">Define what each role can access in the portal.</p>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 mb-4">
            <input type="text" value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} placeholder="Role name (e.g. Product Manager)" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[14px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
            <button onClick={handleAddRole} className="px-6 py-3 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md">Create Role</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {allPermissions.map((perm: string) => (
              <button key={perm} onClick={() => setNewRolePerms((prev: string[]) => prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm])} className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold border transition-all ${newRolePerms.includes(perm) ? 'bg-[#4A6B1A] text-white border-transparent' : 'bg-[#F6F6F0] text-[#6B6B60] border-[#E6E6DC]'}`}>{perm}</button>
            ))}
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {roleConfigs.map((r: RoleConfig) => {
            const liveCount = employees.filter(
              (e: Employee) => e.designation.toLowerCase() === r.name.toLowerCase()
            ).length;
            return (
              <SectionCard key={r.id} className="p-6">
                <h4 className="font-bold text-[15px] mb-1">{r.name}</h4>
                <p className="text-[12px] text-[#6B6B60] font-medium mb-3">{liveCount} employee(s)</p>
                <div className="flex flex-wrap gap-1.5">
                  {r.permissions.map((p) => <span key={p} className="px-2.5 py-1 bg-[#F6F6F0] text-[#4B4B40] rounded-full text-[11px] font-bold">{p}</span>)}
                </div>
              </SectionCard>
            );
          })}
        </div>
      </div>
    );
  }

  if (tab === 'projects') {
    const employeeNames = employees.filter((e: Employee) => e.role === 'Employee').map((e: Employee) => e.name);
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-5 rounded-[24px] border border-[#E6E6DC]">
          <div>
            <h3 className="text-lg font-bold tracking-tight">Project List</h3>
            <p className="text-[12px] text-[#6B6B60] font-medium">{projects.length} projects on file</p>
          </div>
          <button onClick={() => setIsAddProjectModalOpen(true)} className="px-5 py-2.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white rounded-full text-[13px] font-bold shadow-md">+ New Project</button>
        </div>

        <SectionCard className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Project</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Client</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Team</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Deadline</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {projects.map((p: ProjectItem) => (
                  <tr key={p.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3 font-bold">{p.name}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{p.client}</td>
                    <td className="py-3.5 px-3">
                      <div className="flex -space-x-2">{p.team.map((t) => <img key={t} src={avatarUrl(t)} title={t} className="w-7 h-7 rounded-full border-2 border-white" />)}</div>
                    </td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{p.deadline}</td>
                    <td className="py-3.5 px-3"><StatusPill status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        {isAddProjectModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setIsAddProjectModalOpen(false)}>
            <div className="bg-white rounded-[28px] p-8 max-w-md w-full shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Allocate a new project</h3>
                <button onClick={() => setIsAddProjectModalOpen(false)} className="w-8 h-8 rounded-full bg-[#F6F6F0] hover:bg-[#E6E6DC] flex items-center justify-center font-bold">✕</button>
              </div>
              <input type="text" value={newProjName} onChange={(e) => setNewProjName(e.target.value)} placeholder="Project name" className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
              <input type="text" value={newProjClient} onChange={(e) => setNewProjClient(e.target.value)} placeholder="Client name" className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
              <input type="date" value={newProjDeadline} onChange={(e) => setNewProjDeadline(e.target.value)} className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
              <div className="flex flex-wrap gap-2">
                {employeeNames.map((n: string) => (
                  <button key={n} onClick={() => setNewProjTeam((prev: string[]) => prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n])} className={`px-3 py-1.5 rounded-full text-[12px] font-bold border ${newProjTeam.includes(n) ? 'bg-[#4A6B1A] text-white border-transparent' : 'bg-[#F6F6F0] text-[#6B6B60] border-[#E6E6DC]'}`}>{n}</button>
                ))}
              </div>
              <button onClick={handleAddProject} className="w-full py-3.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md">Allocate Project</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (tab === 'employees') {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-5 rounded-[24px] border border-[#E6E6DC]">
          <div>
            <h3 className="text-lg font-bold tracking-tight">Employee List</h3>
            <p className="text-[12px] text-[#6B6B60] font-medium">{employees.length} people on record</p>
          </div>
          <button onClick={() => setIsAddEmployeeModalOpen(true)} className="px-5 py-2.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white rounded-full text-[13px] font-bold shadow-md">+ Add Employee</button>
        </div>

        <SectionCard className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Employee</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">ID</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Department</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Joined</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {employees.map((e: Employee) => (
                  <tr key={e.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        <img src={avatarUrl(e.name)} className="w-9 h-9 rounded-full" />
                        <div>
                          <span className="font-bold block">{e.name}</span>
                          <span className="text-[11px] text-[#8A8A7E] font-medium">{e.designation}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono font-bold text-[#4A6B1A] text-[12px]">{e.empId}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{e.department}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{e.joinDate}</td>
                    <td className="py-3.5 px-3"><StatusPill status={e.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        {isAddEmployeeModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setIsAddEmployeeModalOpen(false)}>
            <div className="bg-white rounded-[28px] p-8 max-w-md w-full shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Add employee</h3>
                <button onClick={() => setIsAddEmployeeModalOpen(false)} className="w-8 h-8 rounded-full bg-[#F6F6F0] hover:bg-[#E6E6DC] flex items-center justify-center font-bold">✕</button>
              </div>
              <input type="text" value={newEmpName} onChange={(e) => setNewEmpName(e.target.value)} placeholder="Full name" className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
              <input type="email" value={newEmpEmail} onChange={(e) => setNewEmpEmail(e.target.value)} placeholder="Work email" className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
              <select value={newEmpDept} onChange={(e) => setNewEmpDept(e.target.value)} className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
                {['Engineering', 'Design', 'QA', 'HR', 'Management'].map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <input type="text" value={newEmpDesignation} onChange={(e) => setNewEmpDesignation(e.target.value)} placeholder="Designation" className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
              <button onClick={handleAddEmployee} className="w-full py-3.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md">Add to Roster</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (tab === 'emails') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <SectionCard className="lg:col-span-2 p-7">
          <h3 className="text-lg font-bold tracking-tight mb-5">Compose email</h3>
          <div className="space-y-4">
            <input type="text" value={composeTo} onChange={(e) => setComposeTo(e.target.value)} placeholder="To (employee email or 'all-employees@Demo.in')" className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="text" value={composeSubject} onChange={(e) => setComposeSubject(e.target.value)} placeholder="Subject" className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <textarea rows={6} value={composeBody} onChange={(e) => setComposeBody(e.target.value)} placeholder="Write your message…" className="w-full p-4 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium resize-none" />
            <button onClick={handleSendEmail} className="w-full py-3.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[14px] rounded-xl shadow-md">Send Email</button>
          </div>
        </SectionCard>
        <SectionCard className="lg:col-span-3 p-6">
          <h3 className="text-lg font-bold tracking-tight mb-4 px-1">Recently sent</h3>
          <div className="space-y-3">
            {emails.slice(0, 5).map((em: EmailRecord) => (
              <div key={em.id} className="p-4 bg-[#F6F6F0] rounded-2xl">
                <div className="flex justify-between items-start">
                  <span className="font-bold text-[13px]">{em.subject}</span>
                  <StatusPill status={em.status} />
                </div>
                <p className="text-[12px] text-[#6B6B60] font-medium mt-1">To {em.to} · {em.sentOn}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    );
  }

  if (tab === 'email-tracking') {
    return (
      <SectionCard className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
              <tr>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Subject</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Recipient</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Sent</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Opens</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFE6]">
              {emails.map((em: EmailRecord) => (
                <tr key={em.id} className="hover:bg-[#F6F6F0]/60">
                  <td className="py-3.5 px-3 font-bold">{em.subject}</td>
                  <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{em.to}</td>
                  <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{em.sentOn}</td>
                  <td className="py-3.5 px-3 font-bold">{em.opens}</td>
                  <td className="py-3.5 px-3"><StatusPill status={em.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    );
  }

  if (tab === 'attendance') {
    return (
      <SectionCard className="p-6">
        <div className="flex justify-between items-center mb-4 px-1">
          <h3 className="text-lg font-bold tracking-tight">Monthly attendance — September 2026</h3>
          <span className="px-3.5 py-1.5 bg-[#F6F6F0] text-[#4A6B1A] rounded-full text-[12px] font-bold">22 working days</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
              <tr>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Employee</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Department</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Present</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Absent</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Attendance %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFE6]">
              {attendanceSummary.map((row: AttendanceSummaryRow) => (
                <tr key={row.empId} className="hover:bg-[#F6F6F0]/60">
                  <td className="py-3.5 px-3 font-bold">{row.name}</td>
                  <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{row.department}</td>
                  <td className="py-3.5 px-3 font-bold text-emerald-600">{row.present}</td>
                  <td className="py-3.5 px-3 font-bold text-rose-600">{row.absent}</td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-[#F6F6F0] rounded-full h-2 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] rounded-full" style={{ width: `${(row.present / row.workingDays) * 100}%` }} /></div>
                      <span className="font-bold text-[12px]">{Math.round((row.present / row.workingDays) * 100)}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    );
  }

  if (tab === 'leave-approvals') {
    return (
      <SectionCard className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
              <tr>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Employee</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Type</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Dates</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Reason</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Status</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFE6]">
              {leaveRequests.map((l: LeaveRequest) => (
                <tr key={l.id} className="hover:bg-[#F6F6F0]/60">
                  <td className="py-3.5 px-3">
                    <span className="font-bold block">{l.employeeName}</span>
                    <span className="text-[11px] text-[#8A8A7E] font-medium">{l.empId}</span>
                  </td>
                  <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{l.type}</td>
                  <td className="py-3.5 px-3 text-[#6B6B60] font-medium whitespace-nowrap">{l.fromDate} → {l.toDate}</td>
                  <td className="py-3.5 px-3 text-[#4B4B40] font-medium max-w-xs">{l.reason}</td>
                  <td className="py-3.5 px-3"><StatusPill status={l.status} /></td>
                  <td className="py-3.5 px-3 text-right">
                    {l.status === 'Pending' ? (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleLeaveDecision(l.id, 'Approved')} className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-full text-[12px] font-bold">Approve</button>
                        <button onClick={() => handleLeaveDecision(l.id, 'Rejected')} className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-full text-[12px] font-bold">Reject</button>
                      </div>
                    ) : <span className="text-[12px] text-[#8A8A7E] font-medium">Decided</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    );
  }

  if (tab === 'calendar') {
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-1">Add a holiday</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-5">Published holidays appear on every employee's calendar.</p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input type="text" value={newHolidayName} onChange={(e) => setNewHolidayName(e.target.value)} placeholder="Holiday name" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="date" value={newHolidayDate} onChange={(e) => setNewHolidayDate(e.target.value)} className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <select value={newHolidayType} onChange={(e) => setNewHolidayType(e.target.value)} className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              {['National', 'Festival', 'Optional'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <button onClick={handleAddHoliday} className="px-6 py-3 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md">Add Holiday</button>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Holiday</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Date</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Type</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {holidays.map((h: Holiday) => (
                  <tr key={h.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3 font-bold">{h.name}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{h.date} · {h.day}</td>
                    <td className="py-3.5 px-3"><StatusPill status={h.type} /></td>
                    <td className="py-3.5 px-3 text-right">
                      <button onClick={() => setHolidays((prev: Holiday[]) => prev.filter((x) => x.id !== h.id))} className="text-rose-500 hover:text-rose-700 text-[12px] font-bold">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  if (tab === 'payroll') {
    const activeStaff = employees.filter((e: Employee) => e.role === 'Employee' && e.status === 'Active');
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-5 rounded-[24px] border border-[#E6E6DC]">
          <div>
            <h3 className="text-lg font-bold tracking-tight">Payroll & Salary</h3>
            <p className="text-[12px] text-[#6B6B60] font-medium">Active staff ({activeStaff.length}) · Total ₹{totalMonthlyPayroll.toLocaleString()}</p>
          </div>
          <select value={payrollMonth} onChange={(e) => { setPayrollMonth(e.target.value); setPayrollNotice(''); }} className="px-4 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-full text-[13px] font-bold">
            {['September 2026', 'August 2026', 'July 2026'].map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        {payrollNotice && (
          <div className="px-5 py-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-[13px] font-semibold flex justify-between items-center">
            <span>{payrollNotice}</span>
            <button onClick={() => setPayrollNotice('')} className="text-emerald-700 font-bold ml-4">✕</button>
          </div>
        )}

        <SectionCard className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Employee</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Department</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Net Pay (₹)</th>
                  <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {activeStaff.map((e: Employee) => {
                  const key = `${payrollMonth}-${e.id}`;
                  const value = payrollUpdates[key] ?? 63800;
                  return (
                    <tr key={e.id} className="hover:bg-[#F6F6F0]/60">
                      <td className="py-3.5 px-3 font-bold">{e.name}</td>
                      <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{e.department}</td>
                      <td className="py-3.5 px-3">
                        <input
                          type="number"
                          value={value}
                          onChange={(ev) => setPayrollUpdates((prev: Record<string, number>) => ({ ...prev, [key]: parseFloat(ev.target.value) || 0 }))}
                          className="w-28 px-3 py-1.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-lg text-[13px] font-bold"
                        />
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <button onClick={() => handleReleasePayslip(e, value)} className="px-4 py-1.5 bg-[#F6F6F0] hover:bg-[#ECEFE0] text-[#4A6B1A] rounded-full text-[12px] font-bold">Release Payslip</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  if (tab === 'access') {
    return (
      <SectionCard className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
              <tr>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Employee</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Login Email</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Temp Password</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Last Login</th>
                <th className="pb-3 pt-1 px-3 font-bold uppercase text-[11px] tracking-wide">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFE6]">
              {credentials.map((c: CredentialRow) => (
                <tr key={c.empId} className="hover:bg-[#F6F6F0]/60">
                  <td className="py-3.5 px-3 font-bold">{c.name} <span className="text-[11px] text-[#8A8A7E] font-medium">({c.empId})</span></td>
                  <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{c.email}</td>
                  <td className="py-3.5 px-3 font-mono font-bold text-[12px]">{c.tempPassword}</td>
                  <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{c.lastLogin}</td>
                  <td className="py-3.5 px-3">
                    <button onClick={() => toggleAccess(c.empId)} className="flex items-center gap-2">
                      <StatusPill status={c.access} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    );
  }

  if (tab === 'sub-admin') {
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-1">Create sub admin</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-5">Sub admins get scoped access to specific modules only.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <input type="text" value={newSubAdminName} onChange={(e) => setNewSubAdminName(e.target.value)} placeholder="Full name" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="email" value={newSubAdminEmail} onChange={(e) => setNewSubAdminEmail(e.target.value)} placeholder="Work email" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {allPermissions.map((perm: string) => (
              <button key={perm} onClick={() => setNewSubAdminPerms((prev: string[]) => prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm])} className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold border ${newSubAdminPerms.includes(perm) ? 'bg-[#4A6B1A] text-white border-transparent' : 'bg-[#F6F6F0] text-[#6B6B60] border-[#E6E6DC]'}`}>{perm}</button>
            ))}
          </div>
          <button
            onClick={() => {
              if (!newSubAdminName.trim() || !newSubAdminEmail.trim()) return;
              setSubAdmins((prev: SubAdminItem[]) => [...prev, { id: `sa-${Date.now()}`, name: newSubAdminName, email: newSubAdminEmail, permissions: newSubAdminPerms, status: 'Active' }]);
              setNewSubAdminName(''); setNewSubAdminEmail(''); setNewSubAdminPerms([]);
            }}
            className="px-6 py-3 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md"
          >
            Create Sub Admin
          </button>
        </SectionCard>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {subAdmins.map((sa: SubAdminItem) => (
            <SectionCard key={sa.id} className="p-6">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <img src={avatarUrl(sa.name)} className="w-10 h-10 rounded-full" />
                  <div>
                    <p className="font-bold text-[14px]">{sa.name}</p>
                    <p className="text-[11px] text-[#8A8A7E] font-medium">{sa.email}</p>
                  </div>
                </div>
                <StatusPill status={sa.status} />
              </div>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {sa.permissions.map((p) => <span key={p} className="px-2.5 py-1 bg-[#F6F6F0] text-[#4B4B40] rounded-full text-[11px] font-bold">{p}</span>)}
              </div>
              <button
                onClick={() => setSubAdmins((prev: SubAdminItem[]) => prev.map((x) => x.id === sa.id ? { ...x, status: x.status === 'Active' ? 'Suspended' : 'Active' } : x))}
                className="w-full py-2.5 bg-[#F6F6F0] hover:bg-[#ECEFE0] text-[#4B4B40] font-bold text-[12px] rounded-xl"
              >
                {sa.status === 'Active' ? 'Suspend Access' : 'Reactivate Access'}
              </button>
            </SectionCard>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

// =============================================================================
// PROJECT REGISTER & SALES CRM CONTENT
// =============================================================================
function ProjectRegisterAndSalesContent(props: {
  tab: AdminTab;
  setAdminTab: (tab: AdminTab) => void;
  employees: Employee[];
  projects: ProjectItem[];
  setProjects: React.Dispatch<React.SetStateAction<ProjectItem[]>>;
  projectRegisterMeta: Record<string, ProjectRegisterMeta>;
  setProjectRegisterMeta: React.Dispatch<React.SetStateAction<Record<string, ProjectRegisterMeta>>>;
  salesAccounts: SalesAccount[];
  setSalesAccounts: React.Dispatch<React.SetStateAction<SalesAccount[]>>;
  salesContacts: SalesContact[];
  setSalesContacts: React.Dispatch<React.SetStateAction<SalesContact[]>>;
  salesLeads: SalesLead[];
  setSalesLeads: React.Dispatch<React.SetStateAction<SalesLead[]>>;
  salesDeals: SalesDeal[];
  setSalesDeals: React.Dispatch<React.SetStateAction<SalesDeal[]>>;
  salesProducts: SalesProduct[];
  setSalesProducts: React.Dispatch<React.SetStateAction<SalesProduct[]>>;
  salesDocuments: SalesDocument[];
  setSalesDocuments: React.Dispatch<React.SetStateAction<SalesDocument[]>>;
  purchaseItems: PurchaseItem[];
  setPurchaseItems: React.Dispatch<React.SetStateAction<PurchaseItem[]>>;
  salesInvoices: SalesInvoice[];
  setSalesInvoices: React.Dispatch<React.SetStateAction<SalesInvoice[]>>;
}) {
  const {
    tab, setAdminTab, employees, projects, setProjects,
    projectRegisterMeta, setProjectRegisterMeta,
    salesAccounts, setSalesAccounts,
    salesContacts, setSalesContacts,
    salesLeads, setSalesLeads,
    salesDeals, setSalesDeals,
    salesProducts, setSalesProducts,
    salesDocuments, setSalesDocuments,
    purchaseItems, setPurchaseItems,
    salesInvoices, setSalesInvoices,
  } = props;

  // Shared filters & inline form states
  const [regSearch, setRegSearch] = useState('');
  const [regHealthFilter, setRegHealthFilter] = useState('All');
  const [regName, setRegName] = useState('');
  const [regClient, setRegClient] = useState('');
  const [regManager, setRegManager] = useState('Ananya Reddy');
  const [regBudget, setRegBudget] = useState('');
  const [regDeadline, setRegDeadline] = useState('');

  const [leadFilter, setLeadFilter] = useState('All');
  const [leadName, setLeadName] = useState('');
  const [leadCompany, setLeadCompany] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadValue, setLeadValue] = useState('');
  const [leadSource, setLeadSource] = useState<SalesLead['source']>('Website');

  const [contactSearch, setContactSearch] = useState('');
  const [ctName, setCtName] = useState('');
  const [ctAccount, setCtAccount] = useState(salesAccounts[0]?.name || '');
  const [ctTitle, setCtTitle] = useState('');
  const [ctEmail, setCtEmail] = useState('');
  const [ctPhone, setCtPhone] = useState('');

  const [accName, setAccName] = useState('');
  const [accIndustry, setAccIndustry] = useState('');
  const [accCity, setAccCity] = useState('');
  const [accTier, setAccTier] = useState<SalesAccount['tier']>('Mid-Market');

  const [dealStageFilter, setDealStageFilter] = useState('All');
  const [dealTitle, setDealTitle] = useState('');
  const [dealAccount, setDealAccount] = useState(salesAccounts[0]?.name || '');
  const [dealAmount, setDealAmount] = useState('');
  const [dealStage, setDealStage] = useState<SalesDeal['stage']>('Discovery');
  const [dealCloseDate, setDealCloseDate] = useState('');

  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCat, setProdCat] = useState<SalesProduct['category']>('Software');
  const [prodPrice, setProdPrice] = useState('');
  const [prodBilling, setProdBilling] = useState<SalesProduct['billing']>('Annual');

  const [docTitle, setDocTitle] = useState('');
  const [docAccount, setDocAccount] = useState(salesAccounts[0]?.name || '');
  const [docType, setDocType] = useState<SalesDocument['type']>('Proposal');
  const [docValue, setDocValue] = useState('');

  const [poItem, setPoItem] = useState('');
  const [poVendor, setPoVendor] = useState('');
  const [poCat, setPoCat] = useState<PurchaseItem['category']>('Cloud');
  const [poQty, setPoQty] = useState('1');
  const [poUnitCost, setPoUnitCost] = useState('');

  const [invFilter, setInvFilter] = useState('All');
  const [invAccount, setInvAccount] = useState(salesAccounts[0]?.name || '');
  const [invAmount, setInvAmount] = useState('');
  const [invDueDate, setInvDueDate] = useState('');

  const staffNames = employees.filter((e) => e.role === 'Employee').map((e) => e.name);

  const stageProbability: Record<SalesDeal['stage'], number> = {
    Discovery: 30,
    Proposal: 55,
    Negotiation: 75,
    Won: 100,
    Lost: 0,
  };

  // Live Sales KPIs
  const openDeals = salesDeals.filter((d) => d.stage !== 'Won' && d.stage !== 'Lost');
  const wonDeals = salesDeals.filter((d) => d.stage === 'Won');
  const pipelineValue = openDeals.reduce((s, d) => s + d.amount, 0);
  const weightedForecast = openDeals.reduce((s, d) => s + Math.round((d.amount * d.probability) / 100), 0);
  const collectedRevenue = salesInvoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.amount, 0);
  const outstandingReceivables = salesInvoices.filter((i) => i.status === 'Pending' || i.status === 'Overdue').reduce((s, i) => s + i.amount, 0);

  // ---------------------------------------------------------------------------
  // 1. PROJECT REGISTER
  // ---------------------------------------------------------------------------
  if (tab === 'project-register') {
    const enriched = projects.map((p, idx) => {
      const meta: ProjectRegisterMeta = projectRegisterMeta[p.id] || {
        code: `PRJ-2026-${String(idx + 1).padStart(3, '0')}`,
        manager: p.team[0] || 'Priya Sharma',
        startDate: '2026-09-07',
        budget: 350000,
        billed: 0,
        health: p.status === 'On Hold' ? 'Delayed' : 'On Track',
        phase: p.status === 'Completed' ? 'Delivered' : p.status === 'Planning' ? 'Discovery' : 'Development',
      };
      return { ...p, meta };
    });
    const filtered = enriched.filter((p) => {
      const matchesSearch = !regSearch.trim()
        || p.name.toLowerCase().includes(regSearch.toLowerCase())
        || p.client.toLowerCase().includes(regSearch.toLowerCase())
        || p.meta.code.toLowerCase().includes(regSearch.toLowerCase());
      const matchesHealth = regHealthFilter === 'All' || p.meta.health === regHealthFilter;
      return matchesSearch && matchesHealth;
    });
    const totalBudget = enriched.reduce((s, p) => s + p.meta.budget, 0);
    const totalBilled = enriched.reduce((s, p) => s + p.meta.billed, 0);
    const atRiskCount = enriched.filter((p) => p.meta.health !== 'On Track').length;

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <SectionCard className="p-6">
            <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">Registered Projects</p>
            <p className="text-[26px] font-extrabold tracking-tight mt-2">{enriched.length}</p>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-1">Synced with Projects</p>
          </SectionCard>
          <SectionCard className="p-6">
            <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">Total Budget</p>
            <p className="text-[26px] font-extrabold tracking-tight mt-2">{formatINR(totalBudget)}</p>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-1">Approved contract value</p>
          </SectionCard>
          <SectionCard className="p-6">
            <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">Total Billed</p>
            <p className="text-[26px] font-extrabold tracking-tight text-[#4A6B1A] mt-2">{formatINR(totalBilled)}</p>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-1">{totalBudget ? Math.round((totalBilled / totalBudget) * 100) : 0}% of budget billed</p>
          </SectionCard>
          <SectionCard className="p-6">
            <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">At Risk / Delayed</p>
            <p className="text-[26px] font-extrabold tracking-tight mt-2">{atRiskCount}</p>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-1">Needs PM attention</p>
          </SectionCard>
        </div>

        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-1">Register a new project</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-4">Entries added here automatically appear in Projects as well.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input type="text" value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Project name" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium lg:col-span-2" />
            <input type="text" value={regClient} onChange={(e) => setRegClient(e.target.value)} placeholder="Client" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <select value={regManager} onChange={(e) => setRegManager(e.target.value)} className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              {(staffNames.length ? staffNames : ['Priya Sharma']).map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <input type="number" value={regBudget} onChange={(e) => setRegBudget(e.target.value)} placeholder="Budget (₹)" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="date" value={regDeadline} onChange={(e) => setRegDeadline(e.target.value)} className="w-full px-3 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
          </div>
          <div className="mt-3 flex justify-end">
            <button
              onClick={() => {
                if (!regName.trim() || !regClient.trim()) return;
                const id = `p-${Date.now()}`;
                const code = `PRJ-2026-${String(projects.length + 1).padStart(3, '0')}`;
                setProjects((prev) => [
                  { id, name: regName.trim(), client: regClient.trim(), status: 'Planning', progress: 0, deadline: regDeadline || 'TBD', team: [regManager], description: 'Registered via Project Register.' },
                  ...prev,
                ]);
                setProjectRegisterMeta((prev) => ({
                  ...prev,
                  [id]: { code, manager: regManager, startDate: '2026-09-07', budget: Number(regBudget) || 350000, billed: 0, health: 'On Track', phase: 'Discovery' },
                }));
                setRegName(''); setRegClient(''); setRegBudget(''); setRegDeadline('');
              }}
              className="px-6 py-2.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md"
            >
              + Register Project
            </button>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 px-1">
            <input type="text" value={regSearch} onChange={(e) => setRegSearch(e.target.value)} placeholder="Search code, project, or client…" className="px-4 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium w-full sm:w-72" />
            <div className="flex gap-2 flex-wrap">
              {['All', 'On Track', 'At Risk', 'Delayed'].map((h) => (
                <button key={h} onClick={() => setRegHealthFilter(h)} className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold border ${regHealthFilter === h ? 'bg-[#4A6B1A] text-white border-transparent' : 'bg-[#F6F6F0] text-[#6B6B60] border-[#E6E6DC]'}`}>{h}</button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Code</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Project / Client</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Manager</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Phase</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Budget / Billed</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Health</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3 font-mono font-bold text-[#4A6B1A] text-[12px] whitespace-nowrap">{p.meta.code}</td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold text-[#1C2111]">{p.name}</p>
                      <p className="text-[11px] text-[#8A8A7E] font-medium">{p.client}</p>
                    </td>
                    <td className="py-3.5 px-3 text-[#4B4B40] font-medium">{p.meta.manager}</td>
                    <td className="py-3.5 px-3">
                      <select
                        value={p.meta.phase}
                        onChange={(e) => setProjectRegisterMeta((prev) => ({ ...prev, [p.id]: { ...p.meta, phase: e.target.value as ProjectRegisterMeta['phase'] } }))}
                        className="px-2.5 py-1 bg-[#F6F6F0] border border-[#E6E6DC] rounded-lg text-[12px] font-semibold"
                      >
                        {['Discovery', 'Design', 'Development', 'UAT', 'Delivered'].map((ph) => <option key={ph} value={ph}>{ph}</option>)}
                      </select>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <p className="font-bold">{formatINR(p.meta.budget)}</p>
                      <p className="text-[11px] text-[#6B6B60] font-medium">Billed: {formatINR(p.meta.billed)}</p>
                    </td>
                    <td className="py-3.5 px-3"><StatusPill status={p.meta.health} /></td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium whitespace-nowrap">{p.deadline}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. SALES OVERVIEW
  // ---------------------------------------------------------------------------
  if (tab === 'sales-overview') {
    const stageTotals: { stage: SalesDeal['stage']; total: number; count: number }[] = (['Discovery', 'Proposal', 'Negotiation', 'Won'] as SalesDeal['stage'][]).map((stage) => {
      const rows = salesDeals.filter((d) => d.stage === stage);
      return { stage, total: rows.reduce((s, d) => s + d.amount, 0), count: rows.length };
    });
    const maxStageTotal = Math.max(1, ...stageTotals.map((s) => s.total));

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <SectionCard className="p-6">
            <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">Open Pipeline</p>
            <p className="text-[26px] font-extrabold tracking-tight mt-2">{formatINR(pipelineValue)}</p>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-1">{openDeals.length} active deals</p>
          </SectionCard>
          <SectionCard className="p-6">
            <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">Weighted Forecast</p>
            <p className="text-[26px] font-extrabold tracking-tight text-[#4A6B1A] mt-2">{formatINR(weightedForecast)}</p>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-1">Based on stage probability</p>
          </SectionCard>
          <SectionCard className="p-6">
            <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">Collected Revenue</p>
            <p className="text-[26px] font-extrabold tracking-tight mt-2">{formatINR(collectedRevenue)}</p>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-1">{wonDeals.length} deal(s) won · {salesInvoices.filter((i) => i.status === 'Paid').length} paid invoice(s)</p>
          </SectionCard>
          <SectionCard className="p-6">
            <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">Receivables Due</p>
            <p className="text-[26px] font-extrabold tracking-tight mt-2">{formatINR(outstandingReceivables)}</p>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-1">{salesInvoices.filter((i) => i.status === 'Overdue').length} overdue invoice(s)</p>
          </SectionCard>
        </div>

        <SectionCard className="p-7">
          <div className="flex justify-between items-center mb-5">
            <div>
              <h3 className="text-lg font-bold tracking-tight">Pipeline by stage</h3>
              <p className="text-[12px] text-[#6B6B60] font-medium mt-0.5">Live totals from Deals ({salesDeals.length} total)</p>
            </div>
            <button onClick={() => setAdminTab('sales-deals')} className="px-4 py-2 bg-[#F6F6F0] hover:bg-[#ECEFE0] text-[#4A6B1A] rounded-full text-[12px] font-bold">View Deals →</button>
          </div>
          <div className="space-y-4">
            {stageTotals.map((st) => (
              <div key={st.stage} className="flex items-center gap-4">
                <div className="w-28 text-[13px] font-bold">{st.stage}</div>
                <div className="flex-1 bg-[#F6F6F0] rounded-full h-3.5 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] rounded-full" style={{ width: `${(st.total / maxStageTotal) * 100}%` }} />
                </div>
                <div className="w-36 text-right text-[12px] font-extrabold text-[#1C2111]">{formatINR(st.total)} <span className="text-[#8A8A7E] font-semibold">({st.count})</span></div>
              </div>
            ))}
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SectionCard className="p-7">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold tracking-tight">Active leads</h3>
              <button onClick={() => setAdminTab('sales-leads')} className="text-[12px] font-bold text-[#4A6B1A] hover:underline">Manage →</button>
            </div>
            <div className="space-y-3">
              {salesLeads.slice(0, 4).map((l) => (
                <div key={l.id} className="p-4 bg-[#F6F6F0] rounded-2xl flex justify-between items-center">
                  <div>
                    <p className="font-bold text-[13px]">{l.name} <span className="text-[#8A8A7E] font-medium">· {l.company}</span></p>
                    <p className="text-[12px] text-[#6B6B60] font-medium">{l.source} · {formatINR(l.value)}</p>
                  </div>
                  <StatusPill status={l.status} />
                </div>
              ))}
            </div>
          </SectionCard>
          <SectionCard className="p-7">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold tracking-tight">Recent invoices</h3>
              <button onClick={() => setAdminTab('sales-invoices')} className="text-[12px] font-bold text-[#4A6B1A] hover:underline">View all →</button>
            </div>
            <div className="space-y-3">
              {salesInvoices.slice(0, 4).map((inv) => (
                <div key={inv.id} className="p-4 bg-[#F6F6F0] rounded-2xl flex justify-between items-center">
                  <div>
                    <p className="font-bold text-[13px]">{inv.invoiceNo} <span className="text-[#8A8A7E] font-medium">· {inv.account}</span></p>
                    <p className="text-[12px] text-[#6B6B60] font-medium">Due {inv.dueDate} · {formatINR(inv.amount)}</p>
                  </div>
                  <StatusPill status={inv.status} />
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 3. SALES — LEADS
  // ---------------------------------------------------------------------------
  if (tab === 'sales-leads') {
    const filtered = salesLeads.filter((l) => leadFilter === 'All' || l.status === leadFilter);
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-1">Add a lead</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-4">Capture new prospects and convert qualified leads directly into Deals.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input type="text" value={leadName} onChange={(e) => setLeadName(e.target.value)} placeholder="Contact name" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="text" value={leadCompany} onChange={(e) => setLeadCompany(e.target.value)} placeholder="Company" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="email" value={leadEmail} onChange={(e) => setLeadEmail(e.target.value)} placeholder="Email" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="number" value={leadValue} onChange={(e) => setLeadValue(e.target.value)} placeholder="Est. value (₹)" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <select value={leadSource} onChange={(e) => setLeadSource(e.target.value as SalesLead['source'])} className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              {['Website', 'Referral', 'LinkedIn', 'Inbound', 'Event'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button
              onClick={() => {
                if (!leadName.trim() || !leadCompany.trim()) return;
                setSalesLeads((prev) => [{ id: `ld-${Date.now()}`, name: leadName.trim(), company: leadCompany.trim(), email: leadEmail.trim() || 'contact@demo.in', phone: '+91 98450 00000', source: leadSource, value: Number(leadValue) || 200000, owner: 'Priya Sharma', status: 'New' }, ...prev]);
                setLeadName(''); setLeadCompany(''); setLeadEmail(''); setLeadValue('');
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md"
            >
              + Add Lead
            </button>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="flex gap-2 flex-wrap mb-4 px-1">
            {['All', 'New', 'Contacted', 'Qualified', 'Converted', 'Lost'].map((st) => (
              <button key={st} onClick={() => setLeadFilter(st)} className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold border ${leadFilter === st ? 'bg-[#4A6B1A] text-white border-transparent' : 'bg-[#F6F6F0] text-[#6B6B60] border-[#E6E6DC]'}`}>{st}</button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Lead</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Source</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Est. Value</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Owner</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Status</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3">
                      <p className="font-bold">{l.name}</p>
                      <p className="text-[11px] text-[#8A8A7E] font-medium">{l.company} · {l.email}</p>
                    </td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{l.source}</td>
                    <td className="py-3.5 px-3 font-bold">{formatINR(l.value)}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{l.owner}</td>
                    <td className="py-3.5 px-3">
                      <select
                        value={l.status}
                        onChange={(e) => setSalesLeads((prev) => prev.map((x) => x.id === l.id ? { ...x, status: e.target.value as SalesLead['status'] } : x))}
                        className="px-2.5 py-1 bg-[#F6F6F0] border border-[#E6E6DC] rounded-lg text-[12px] font-semibold"
                      >
                        {['New', 'Contacted', 'Qualified', 'Converted', 'Lost'].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      {l.status !== 'Converted' && l.status !== 'Lost' ? (
                        <button
                          onClick={() => {
                            setSalesLeads((prev) => prev.map((x) => x.id === l.id ? { ...x, status: 'Converted' } : x));
                            setSalesDeals((prev) => [{ id: `dl-${Date.now()}`, title: `${l.company} Opportunity`, account: l.company, stage: 'Discovery', amount: l.value, probability: 30, closeDate: '2026-11-30', owner: l.owner }, ...prev]);
                            if (!salesAccounts.some((a) => a.name.toLowerCase() === l.company.toLowerCase())) {
                              setSalesAccounts((prev) => [...prev, { id: `acc-${Date.now()}`, name: l.company, industry: 'Technology', city: 'Bengaluru', owner: l.owner, tier: 'Startup', status: 'Prospect' }]);
                            }
                          }}
                          className="px-3 py-1.5 bg-[#F6F6F0] hover:bg-[#F1F5E6] text-[#4A6B1A] rounded-full text-[12px] font-bold"
                        >
                          Convert → Deal
                        </button>
                      ) : <span className="text-[12px] text-[#8A8A7E] font-medium">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 4. SALES — CONTACTS
  // ---------------------------------------------------------------------------
  if (tab === 'sales-contacts') {
    const filtered = salesContacts.filter((c) =>
      !contactSearch.trim()
      || c.name.toLowerCase().includes(contactSearch.toLowerCase())
      || c.account.toLowerCase().includes(contactSearch.toLowerCase())
      || c.email.toLowerCase().includes(contactSearch.toLowerCase())
    );
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-4">Add contact</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input type="text" value={ctName} onChange={(e) => setCtName(e.target.value)} placeholder="Full name" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <select value={ctAccount} onChange={(e) => setCtAccount(e.target.value)} className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              {salesAccounts.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
            </select>
            <input type="text" value={ctTitle} onChange={(e) => setCtTitle(e.target.value)} placeholder="Job title" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="email" value={ctEmail} onChange={(e) => setCtEmail(e.target.value)} placeholder="Email" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="text" value={ctPhone} onChange={(e) => setCtPhone(e.target.value)} placeholder="Phone" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <button
              onClick={() => {
                if (!ctName.trim() || !ctEmail.trim()) return;
                setSalesContacts((prev) => [{ id: `ct-${Date.now()}`, name: ctName.trim(), account: ctAccount, title: ctTitle.trim() || 'Decision Maker', email: ctEmail.trim(), phone: ctPhone.trim() || '+91 98450 00000', status: 'Active' }, ...prev]);
                setCtName(''); setCtTitle(''); setCtEmail(''); setCtPhone('');
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md"
            >
              + Add Contact
            </button>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="mb-4 px-1">
            <input type="text" value={contactSearch} onChange={(e) => setContactSearch(e.target.value)} placeholder="Search contacts by name, account, or email…" className="px-4 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium w-full sm:w-80" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Name</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Account</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Email</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Phone</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        <img src={avatarUrl(c.name)} className="w-8 h-8 rounded-full" />
                        <div>
                          <p className="font-bold">{c.name}</p>
                          <p className="text-[11px] text-[#8A8A7E] font-medium">{c.title}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-[#4A6B1A]">{c.account}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{c.email}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium whitespace-nowrap">{c.phone}</td>
                    <td className="py-3.5 px-3"><StatusPill status={c.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 5. SALES — ACCOUNTS
  // ---------------------------------------------------------------------------
  if (tab === 'sales-accounts') {
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-4">Add account</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input type="text" value={accName} onChange={(e) => setAccName(e.target.value)} placeholder="Account / company name" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="text" value={accIndustry} onChange={(e) => setAccIndustry(e.target.value)} placeholder="Industry" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="text" value={accCity} onChange={(e) => setAccCity(e.target.value)} placeholder="City" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <select value={accTier} onChange={(e) => setAccTier(e.target.value as SalesAccount['tier'])} className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              {['Enterprise', 'Mid-Market', 'Startup'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <button
              onClick={() => {
                if (!accName.trim()) return;
                setSalesAccounts((prev) => [{ id: `acc-${Date.now()}`, name: accName.trim(), industry: accIndustry.trim() || 'Technology', city: accCity.trim() || 'Bengaluru', owner: 'Priya Sharma', tier: accTier, status: 'Prospect' }, ...prev]);
                setAccName(''); setAccIndustry(''); setAccCity('');
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md"
            >
              + Add Account
            </button>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Account</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Tier</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Contacts</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Pipeline</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Billed Revenue</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {salesAccounts.map((a) => {
                  const cCount = salesContacts.filter((c) => c.account === a.name).length;
                  const pipe = salesDeals.filter((d) => d.account === a.name && d.stage !== 'Lost').reduce((s, d) => s + d.amount, 0);
                  const rev = salesInvoices.filter((i) => i.account === a.name && i.status === 'Paid').reduce((s, i) => s + i.amount, 0);
                  return (
                    <tr key={a.id} className="hover:bg-[#F6F6F0]/60">
                      <td className="py-3.5 px-3">
                        <p className="font-bold">{a.name}</p>
                        <p className="text-[11px] text-[#8A8A7E] font-medium">{a.industry} · {a.city}</p>
                      </td>
                      <td className="py-3.5 px-3 text-[#6B6B60] font-semibold">{a.tier}</td>
                      <td className="py-3.5 px-3 font-bold">{cCount}</td>
                      <td className="py-3.5 px-3 font-bold text-[#4A6B1A]">{formatINR(pipe)}</td>
                      <td className="py-3.5 px-3 font-bold">{formatINR(rev)}</td>
                      <td className="py-3.5 px-3"><StatusPill status={a.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 6. SALES — DEALS
  // ---------------------------------------------------------------------------
  if (tab === 'sales-deals') {
    const filtered = salesDeals.filter((d) => dealStageFilter === 'All' || d.stage === dealStageFilter);
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-1">Add deal</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-4">Updating deal stages recalculates Sales overview and Forecasts automatically.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input type="text" value={dealTitle} onChange={(e) => setDealTitle(e.target.value)} placeholder="Deal title" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium lg:col-span-2" />
            <select value={dealAccount} onChange={(e) => setDealAccount(e.target.value)} className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              {salesAccounts.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
            </select>
            <input type="number" value={dealAmount} onChange={(e) => setDealAmount(e.target.value)} placeholder="Amount (₹)" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <select value={dealStage} onChange={(e) => setDealStage(e.target.value as SalesDeal['stage'])} className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              {['Discovery', 'Proposal', 'Negotiation', 'Won', 'Lost'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button
              onClick={() => {
                if (!dealTitle.trim()) return;
                setSalesDeals((prev) => [{ id: `dl-${Date.now()}`, title: dealTitle.trim(), account: dealAccount, stage: dealStage, amount: Number(dealAmount) || 300000, probability: stageProbability[dealStage], closeDate: dealCloseDate || '2026-11-30', owner: 'Priya Sharma' }, ...prev]);
                setDealTitle(''); setDealAmount(''); setDealCloseDate('');
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md"
            >
              + Add Deal
            </button>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="flex gap-2 flex-wrap mb-4 px-1">
            {['All', 'Discovery', 'Proposal', 'Negotiation', 'Won', 'Lost'].map((st) => (
              <button key={st} onClick={() => setDealStageFilter(st)} className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold border ${dealStageFilter === st ? 'bg-[#4A6B1A] text-white border-transparent' : 'bg-[#F6F6F0] text-[#6B6B60] border-[#E6E6DC]'}`}>{st}</button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Deal</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Stage</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Amount</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Weighted</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Close Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {filtered.map((d) => (
                  <tr key={d.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3">
                      <p className="font-bold">{d.title}</p>
                      <p className="text-[11px] text-[#8A8A7E] font-medium">{d.account} · {d.owner}</p>
                    </td>
                    <td className="py-3.5 px-3">
                      <select
                        value={d.stage}
                        onChange={(e) => {
                          const nextStage = e.target.value as SalesDeal['stage'];
                          setSalesDeals((prev) => prev.map((x) => x.id === d.id ? { ...x, stage: nextStage, probability: stageProbability[nextStage] } : x));
                        }}
                        className="px-2.5 py-1 bg-[#F6F6F0] border border-[#E6E6DC] rounded-lg text-[12px] font-semibold"
                      >
                        {['Discovery', 'Proposal', 'Negotiation', 'Won', 'Lost'].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="py-3.5 px-3 font-bold">{formatINR(d.amount)}</td>
                    <td className="py-3.5 px-3 text-[#4A6B1A] font-bold">{formatINR(Math.round((d.amount * d.probability) / 100))} <span className="text-[11px] text-[#8A8A7E]">({d.probability}%)</span></td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium whitespace-nowrap">{d.closeDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 7. SALES — PRODUCTS
  // ---------------------------------------------------------------------------
  if (tab === 'sales-products') {
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-4">Add product or service</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input type="text" value={prodName} onChange={(e) => setProdName(e.target.value)} placeholder="Product name" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium lg:col-span-2" />
            <input type="text" value={prodSku} onChange={(e) => setProdSku(e.target.value)} placeholder="SKU" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <select value={prodCat} onChange={(e) => setProdCat(e.target.value as SalesProduct['category'])} className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              {['Software', 'Service', 'Retainer', 'Hardware'].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="number" value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} placeholder="Price (₹)" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <button
              onClick={() => {
                if (!prodName.trim()) return;
                setSalesProducts((prev) => [{ id: `pr-${Date.now()}`, sku: prodSku.trim() || `RKV-${prev.length + 10}`, name: prodName.trim(), category: prodCat, price: Number(prodPrice) || 50000, billing: prodBilling, stock: 25, status: 'Active' }, ...prev]);
                setProdName(''); setProdSku(''); setProdPrice('');
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md"
            >
              + Add Product
            </button>
          </div>
          <div className="mt-3 flex gap-2 items-center text-[12px] text-[#6B6B60] font-medium">
            <span>Billing cycle:</span>
            {(['One-Time', 'Monthly', 'Annual'] as SalesProduct['billing'][]).map((b) => (
              <button key={b} onClick={() => setProdBilling(b)} className={`px-3 py-1 rounded-full font-bold border ${prodBilling === b ? 'bg-[#4A6B1A] text-white border-transparent' : 'bg-[#F6F6F0] text-[#6B6B60] border-[#E6E6DC]'}`}>{b}</button>
            ))}
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">SKU</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Product</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Category</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Unit Price</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Billing</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {salesProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3 font-mono font-bold text-[#4A6B1A] text-[12px]">{p.sku}</td>
                    <td className="py-3.5 px-3 font-bold">{p.name}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{p.category}</td>
                    <td className="py-3.5 px-3 font-bold">{formatINR(p.price)}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{p.billing}</td>
                    <td className="py-3.5 px-3"><StatusPill status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 8. SALES — FORECASTS
  // ---------------------------------------------------------------------------
  if (tab === 'sales-forecasts') {
    const quarterlyTarget = 2500000;
    const closedWonTotal = wonDeals.reduce((s, d) => s + d.amount, 0);
    const projectedTotal = closedWonTotal + weightedForecast;
    const attainmentPct = Math.min(100, Math.round((projectedTotal / quarterlyTarget) * 100));

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <SectionCard className="p-6">
            <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">Q3 Target</p>
            <p className="text-[26px] font-extrabold tracking-tight mt-2">{formatINR(quarterlyTarget)}</p>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-1">Jul – Sep 2026</p>
          </SectionCard>
          <SectionCard className="p-6">
            <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">Closed Won</p>
            <p className="text-[26px] font-extrabold tracking-tight text-emerald-600 mt-2">{formatINR(closedWonTotal)}</p>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-1">{wonDeals.length} deal(s)</p>
          </SectionCard>
          <SectionCard className="p-6">
            <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">Weighted Open</p>
            <p className="text-[26px] font-extrabold tracking-tight text-[#4A6B1A] mt-2">{formatINR(weightedForecast)}</p>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-1">{openDeals.length} open deal(s)</p>
          </SectionCard>
          <SectionCard className="p-6">
            <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">Projected Attainment</p>
            <p className="text-[26px] font-extrabold tracking-tight mt-2">{attainmentPct}%</p>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-1">{formatINR(projectedTotal)} projected</p>
          </SectionCard>
        </div>

        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-2">Target attainment</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-4">Live sum of Closed Won + probability-weighted open deals vs Q3 target.</p>
          <div className="w-full bg-[#F6F6F0] rounded-full h-4 overflow-hidden border border-[#E6E6DC]">
            <div className="h-full bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] rounded-full transition-all" style={{ width: `${attainmentPct}%` }} />
          </div>
          <div className="flex justify-between text-[12px] font-bold text-[#6B6B60] mt-2">
            <span>0%</span>
            <span className="text-[#4A6B1A]">{formatINR(projectedTotal)} / {formatINR(quarterlyTarget)}</span>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <h3 className="text-lg font-bold tracking-tight mb-4 px-1">Deal-by-deal weighted breakdown</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Deal</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Stage</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Amount</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Probability</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Weighted Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {salesDeals.filter((d) => d.stage !== 'Lost').map((d) => (
                  <tr key={d.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3">
                      <p className="font-bold">{d.title}</p>
                      <p className="text-[11px] text-[#8A8A7E] font-medium">{d.account}</p>
                    </td>
                    <td className="py-3.5 px-3"><StatusPill status={d.stage} /></td>
                    <td className="py-3.5 px-3 font-bold">{formatINR(d.amount)}</td>
                    <td className="py-3.5 px-3 font-bold text-[#6B6B60]">{d.probability}%</td>
                    <td className="py-3.5 px-3 font-extrabold text-[#4A6B1A]">{formatINR(Math.round((d.amount * d.probability) / 100))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 9. SALES — DOCUMENTS
  // ---------------------------------------------------------------------------
  if (tab === 'sales-documents') {
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-4">Add sales document</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input type="text" value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder="Document title" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <select value={docAccount} onChange={(e) => setDocAccount(e.target.value)} className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              {salesAccounts.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
            </select>
            <select value={docType} onChange={(e) => setDocType(e.target.value as SalesDocument['type'])} className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              {['Proposal', 'SOW', 'NDA', 'MSA', 'Quote'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input type="number" value={docValue} onChange={(e) => setDocValue(e.target.value)} placeholder="Value (₹)" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <button
              onClick={() => {
                if (!docTitle.trim()) return;
                setSalesDocuments((prev) => [{ id: `sd-${Date.now()}`, title: docTitle.trim(), account: docAccount, type: docType, owner: 'Priya Sharma', updatedOn: '2026-09-07', value: Number(docValue) || 0, status: 'Draft' }, ...prev]);
                setDocTitle(''); setDocValue('');
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md"
            >
              + Add Document
            </button>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Title</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Account</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Type</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Value</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Updated</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {salesDocuments.map((d) => (
                  <tr key={d.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3 font-bold">{d.title}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{d.account}</td>
                    <td className="py-3.5 px-3 font-semibold text-[#4A6B1A]">{d.type}</td>
                    <td className="py-3.5 px-3 font-bold">{d.value ? formatINR(d.value) : '—'}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium whitespace-nowrap">{d.updatedOn}</td>
                    <td className="py-3.5 px-3">
                      <select
                        value={d.status}
                        onChange={(e) => setSalesDocuments((prev) => prev.map((x) => x.id === d.id ? { ...x, status: e.target.value as SalesDocument['status'] } : x))}
                        className="px-2.5 py-1 bg-[#F6F6F0] border border-[#E6E6DC] rounded-lg text-[12px] font-semibold"
                      >
                        {['Draft', 'Sent', 'Signed', 'Expired'].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 10. SALES — PURCHASE ITEMS
  // ---------------------------------------------------------------------------
  if (tab === 'sales-purchase-items') {
    const totalSpend = purchaseItems.reduce((s, p) => s + p.qty * p.unitCost, 0);
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold tracking-tight">Add purchase order item</h3>
            <span className="px-3.5 py-1.5 bg-[#F6F6F0] text-[#4A6B1A] rounded-full text-[12px] font-bold">Total Spend: {formatINR(totalSpend)}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input type="text" value={poItem} onChange={(e) => setPoItem(e.target.value)} placeholder="Item description" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="text" value={poVendor} onChange={(e) => setPoVendor(e.target.value)} placeholder="Vendor" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <select value={poCat} onChange={(e) => setPoCat(e.target.value as PurchaseItem['category'])} className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              {['Cloud', 'License', 'Hardware', 'Subcontract'].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="number" min={1} value={poQty} onChange={(e) => setPoQty(e.target.value)} placeholder="Qty" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="number" value={poUnitCost} onChange={(e) => setPoUnitCost(e.target.value)} placeholder="Unit cost (₹)" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <button
              onClick={() => {
                if (!poItem.trim() || !poVendor.trim()) return;
                const poNumber = `PO-2026-${101 + purchaseItems.length}`;
                setPurchaseItems((prev) => [{ id: `pi-${Date.now()}`, poNumber, item: poItem.trim(), vendor: poVendor.trim(), category: poCat, qty: Math.max(1, Number(poQty) || 1), unitCost: Number(poUnitCost) || 10000, orderedOn: '2026-09-07', status: 'Pending' }, ...prev]);
                setPoItem(''); setPoVendor(''); setPoQty('1'); setPoUnitCost('');
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md"
            >
              + Add PO Item
            </button>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">PO #</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Item / Vendor</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Category</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Qty × Unit</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Total</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {purchaseItems.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3 font-mono font-bold text-[#4A6B1A] text-[12px] whitespace-nowrap">{p.poNumber}</td>
                    <td className="py-3.5 px-3">
                      <p className="font-bold">{p.item}</p>
                      <p className="text-[11px] text-[#8A8A7E] font-medium">{p.vendor} · {p.orderedOn}</p>
                    </td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium">{p.category}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium whitespace-nowrap">{p.qty} × {formatINR(p.unitCost)}</td>
                    <td className="py-3.5 px-3 font-bold whitespace-nowrap">{formatINR(p.qty * p.unitCost)}</td>
                    <td className="py-3.5 px-3">
                      <select
                        value={p.status}
                        onChange={(e) => setPurchaseItems((prev) => prev.map((x) => x.id === p.id ? { ...x, status: e.target.value as PurchaseItem['status'] } : x))}
                        className="px-2.5 py-1 bg-[#F6F6F0] border border-[#E6E6DC] rounded-lg text-[12px] font-semibold"
                      >
                        {['Pending', 'Ordered', 'Received'].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 11. SALES — INVOICES
  // ---------------------------------------------------------------------------
  if (tab === 'sales-invoices') {
    const filtered = salesInvoices.filter((i) => invFilter === 'All' || i.status === invFilter);
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-1">Create invoice</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-4">Marking invoices Paid updates Collected Revenue and Receivables in Sales overview.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select value={invAccount} onChange={(e) => setInvAccount(e.target.value)} className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              {salesAccounts.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
            </select>
            <input type="number" value={invAmount} onChange={(e) => setInvAmount(e.target.value)} placeholder="Amount (₹)" className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input type="date" value={invDueDate} onChange={(e) => setInvDueDate(e.target.value)} className="px-3.5 py-2.5 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <button
              onClick={() => {
                if (!invAmount) return;
                const invoiceNo = `INV-2026-${String(81 + salesInvoices.length).padStart(3, '0')}`;
                setSalesInvoices((prev) => [{ id: `inv-${Date.now()}`, invoiceNo, account: invAccount, issuedOn: '2026-09-07', dueDate: invDueDate || '2026-09-22', amount: Number(invAmount) || 0, status: 'Pending' }, ...prev]);
                setInvAmount(''); setInvDueDate('');
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md"
            >
              + Issue Invoice
            </button>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="flex gap-2 flex-wrap mb-4 px-1">
            {['All', 'Paid', 'Pending', 'Overdue', 'Draft'].map((st) => (
              <button key={st} onClick={() => setInvFilter(st)} className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold border ${invFilter === st ? 'bg-[#4A6B1A] text-white border-transparent' : 'bg-[#F6F6F0] text-[#6B6B60] border-[#E6E6DC]'}`}>{st}</button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Invoice #</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Account</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Issued / Due</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Amount</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide">Status</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[11px] tracking-wide text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F6F6F0]/60">
                    <td className="py-3.5 px-3 font-mono font-bold text-[#4A6B1A] text-[12px] whitespace-nowrap">{inv.invoiceNo}</td>
                    <td className="py-3.5 px-3 font-bold">{inv.account}</td>
                    <td className="py-3.5 px-3 text-[#6B6B60] font-medium whitespace-nowrap">{inv.issuedOn} → {inv.dueDate}</td>
                    <td className="py-3.5 px-3 font-bold">{formatINR(inv.amount)}</td>
                    <td className="py-3.5 px-3"><StatusPill status={inv.status} /></td>
                    <td className="py-3.5 px-3 text-right">
                      {inv.status !== 'Paid' ? (
                        <button
                          onClick={() => setSalesInvoices((prev) => prev.map((x) => x.id === inv.id ? { ...x, status: 'Paid' } : x))}
                          className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-full text-[12px] font-bold"
                        >
                          Mark Paid
                        </button>
                      ) : <span className="text-[12px] text-[#8A8A7E] font-medium">Settled</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    );
  }

  return null;
}
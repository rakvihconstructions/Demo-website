'use client';

import { useState } from 'react';

/* ============================================================================
   RAKVIH HR PORTAL
   Single-file demo: shared login + Recruitment Hub (admin) + Application
   Journey (external vendor/recruiter)
   ============================================================================ */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface JobRequirement {
  id: string;
  organization: string;
  jobTitle: string;
  experienceBand: string;
  vacancies: number;
  skills: string[];
  description: string;
  postedOn: string;
  status: 'Open' | 'On Hold' | 'Closed';
  applicants: number;
}

type CandidateStage = 'Screening' | 'Interview' | 'Offer' | 'Joining' | 'Rejected';

interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  experienceStatus: 'Fresher' | 'Experienced';
  noticePeriod: 'Immediate' | '1 Month Notice' | '3 Months Notice';
  expectedSalary: string;
  aadhar: string;
  pan: string;
  requirement: string;
  screeningNotes: string;
  resumeFileName: string;
  stage: CandidateStage;
  addedBy: 'admin' | 'vendor';
  addedOn: string;
}

interface PanelMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  roles: string[];
}

interface InterviewSlot {
  id: string;
  candidateName: string;
  requirement: string;
  panelMember: string;
  date: string;
  time: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
}

interface CredentialAccount {
  id: string;
  accountId: string;
  password?: string;
  tier: 'INTERNAL' | 'EXTERNAL';
  generatedOn: string;
  status: 'Active' | 'Revoked';
}

type Role = 'admin' | 'vendor' | null;
type AdminTab =
  | 'dashboard' | 'post-job' | 'search-resumes' | 'manage-resumes' | 'panel-members'
  | 'track-stages' | 'interviews' | 'credentials';
type VendorTab = 'dashboard' | 'profile' | 'interview-details' | 'onboarding';

const experienceBands = [
  { years: '1–3 years', label: 'Junior / Associate' },
  { years: '3–5 years', label: 'Mid-Senior level' },
  { years: '5–8 years', label: 'Lead Specialist' },
  { years: '8+ years', label: 'Principal / Director' },
];

// ---------------------------------------------------------------------------
// Small building blocks
// ---------------------------------------------------------------------------
const avatarUrl = (name: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=4A6B1A&color=fff&bold=true&font-size=0.4`;

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    Open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Scheduled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Completed: 'bg-sky-50 text-sky-700 border-sky-200',
    Interview: 'bg-sky-50 text-sky-700 border-sky-200',
    'On Hold': 'bg-amber-50 text-amber-700 border-amber-200',
    Screening: 'bg-amber-50 text-amber-700 border-amber-200',
    Offer: 'bg-violet-50 text-violet-700 border-violet-200',
    Joining: 'bg-[#ECEFE0] text-[#4A6B1A] border-[#D5DCC0]',
    Closed: 'bg-slate-100 text-slate-500 border-slate-200',
    Cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
    Revoked: 'bg-rose-50 text-rose-700 border-rose-200',
    INTERNAL: 'bg-[#ECEFE0] text-[#4A6B1A] border-[#D5DCC0]',
    EXTERNAL: 'bg-amber-50 text-amber-700 border-amber-200',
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

function Dropzone({ fileName, onPick }: { fileName: string; onPick: (name: string) => void }) {
  const sample = ['Resume_Final.pdf', 'CV_Updated.docx', 'Profile_2026.pdf'];
  return (
    <button
      type="button"
      onClick={() => onPick(sample[Math.floor(Math.random() * sample.length)])}
      className="w-full py-8 border-2 border-dashed border-[#D5DCC0] rounded-2xl bg-[#F8F8F0] hover:bg-[#ECEFE0] hover:border-[#4A6B1A] transition-all text-center"
    >
      {fileName ? (
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-2xl">📄</span>
          <span className="font-bold text-[13px] text-[#1C2111]">{fileName}</span>
          <span className="text-[11px] text-[#4A6B1A] font-bold">Click to replace</span>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1.5">
          <span className="text-2xl opacity-60">📎</span>
          <span className="font-semibold text-[13px] text-[#4B4B40]">Drag and drop resume document here</span>
          <span className="text-[11px] text-[#8A8A7E] font-medium">Supports PDF, DOCX up to 10MB</span>
        </div>
      )}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Candidate form state shape (shared by admin + vendor)
// ---------------------------------------------------------------------------
interface CandidateFormState {
  firstName: string; lastName: string; email: string; phone: string;
  experienceStatus: 'Fresher' | 'Experienced';
  noticePeriod: 'Immediate' | '1 Month Notice' | '3 Months Notice';
  expectedSalary: string; aadhar: string; pan: string;
  requirement: string; screeningNotes: string; resumeFileName: string;
}
const blankCandidateForm: CandidateFormState = {
  firstName: '', lastName: '', email: '', phone: '',
  experienceStatus: 'Fresher', noticePeriod: 'Immediate',
  expectedSalary: '', aadhar: '', pan: '', requirement: '', screeningNotes: '', resumeFileName: '',
};

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export default function HRRecruitmentPortal() {
  const [role, setRole] = useState<Role>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [currentUserName, setCurrentUserName] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginShake, setLoginShake] = useState(false);

  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');
  const [vendorTab, setVendorTab] = useState<VendorTab>('dashboard');

  // -----------------------------------------------------------------------
  // Shared data
  // -----------------------------------------------------------------------
  const [requirements, setRequirements] = useState<JobRequirement[]>([
    { id: 'req1', organization: 'Rakvih', jobTitle: 'Web Full Stack Development', experienceBand: '3–5 years — Mid-Senior level', vacancies: 4, skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL'], description: 'Build and maintain client-facing web applications across the stack, from API design to production-ready UI.', postedOn: '2026-08-18', status: 'Open', applicants: 5 },
    { id: 'req2', organization: 'Dev Tech', jobTitle: 'Junior Developer', experienceBand: '1–3 years — Junior / Associate', vacancies: 2, skills: ['JavaScript', 'HTML/CSS'], description: 'Entry-level developer role supporting feature work on internal tools under senior guidance.', postedOn: '2026-08-25', status: 'Open', applicants: 2 },
    { id: 'req3', organization: 'Rakvih', jobTitle: 'Web Stack Lead', experienceBand: '5–8 years — Lead Specialist', vacancies: 1, skills: ['Next.js', 'GraphQL', 'AWS'], description: 'Lead architecture decisions for the platform team and mentor mid-level engineers.', postedOn: '2026-09-01', status: 'Open', applicants: 2 },
  ]);

  const [candidates, setCandidates] = useState<Candidate[]>([
    { id: 'c1', firstName: 'Rohit', lastName: 'Bhatia', email: 'rohit.bhatia@mail.com', phone: '98450 11221', experienceStatus: 'Experienced', noticePeriod: '1 Month Notice', expectedSalary: '₹14 LPA', aadhar: '•••• •••• 4521', pan: 'ABCDE1234F', requirement: 'Web Full Stack Development (Rakvih)', screeningNotes: 'Strong React background, 4 yrs at a mid-size product company.', resumeFileName: 'Rohit_Bhatia_CV.pdf', stage: 'Screening', addedBy: 'admin', addedOn: '2026-08-20' },
    { id: 'c2', firstName: 'Sneha', lastName: 'Kapoor', email: 'sneha.kapoor@mail.com', phone: '98450 33441', experienceStatus: 'Experienced', noticePeriod: 'Immediate', expectedSalary: '₹16 LPA', aadhar: '•••• •••• 7842', pan: 'BCDEF2345G', requirement: 'Web Full Stack Development (Rakvih)', screeningNotes: 'Solid full-stack profile, good communication in screening call.', resumeFileName: 'Sneha_Kapoor_Resume.pdf', stage: 'Interview', addedBy: 'admin', addedOn: '2026-08-22' },
    { id: 'c3', firstName: 'Arjun', lastName: 'Verma', email: 'arjun.verma@mail.com', phone: '98450 55112', experienceStatus: 'Fresher', noticePeriod: 'Immediate', expectedSalary: '₹5 LPA', aadhar: '•••• •••• 1290', pan: 'CDEFG3456H', requirement: 'Junior Developer (Dev Tech)', screeningNotes: 'Recent bootcamp graduate, keen and available immediately.', resumeFileName: 'Arjun_Verma_CV.pdf', stage: 'Screening', addedBy: 'admin', addedOn: '2026-08-27' },
    { id: 'c4', firstName: 'Lakshmi', lastName: 'Iyer', email: 'lakshmi.iyer@mail.com', phone: '98450 77332', experienceStatus: 'Experienced', noticePeriod: '3 Months Notice', expectedSalary: '₹24 LPA', aadhar: '•••• •••• 6603', pan: 'DEFGH4567I', requirement: 'Web Stack Lead (Rakvih)', screeningNotes: 'Ex-lead engineer, excellent system design round.', resumeFileName: 'Lakshmi_Iyer_Profile.pdf', stage: 'Offer', addedBy: 'admin', addedOn: '2026-09-02' },
    { id: 'c5', firstName: 'Mohit', lastName: 'Malhotra', email: 'mohit.malhotra@mail.com', phone: '98450 99213', experienceStatus: 'Fresher', noticePeriod: 'Immediate', expectedSalary: '₹6 LPA', aadhar: '•••• •••• 3387', pan: 'EFGHI5678J', requirement: 'Web Full Stack Development (Rakvih)', screeningNotes: 'Good fundamentals, needs mentoring on backend.', resumeFileName: 'Mohit_Malhotra_CV.pdf', stage: 'Interview', addedBy: 'admin', addedOn: '2026-09-03' },
    { id: 'c6', firstName: 'Pooja', lastName: 'Agarwal', email: 'pooja.agarwal@mail.com', phone: '98450 22156', experienceStatus: 'Fresher', noticePeriod: 'Immediate', expectedSalary: '₹5.5 LPA', aadhar: '•••• •••• 9021', pan: 'FGHIJ6789K', requirement: 'Junior Developer (Dev Tech)', screeningNotes: 'Offer accepted, awaiting joining formalities.', resumeFileName: 'Pooja_Agarwal_Resume.pdf', stage: 'Joining', addedBy: 'admin', addedOn: '2026-08-15' },
    { id: 'c7', firstName: 'Vivek', lastName: 'Chandran', email: 'vivek.chandran@mail.com', phone: '98450 44887', experienceStatus: 'Experienced', noticePeriod: '3 Months Notice', expectedSalary: '₹28 LPA', aadhar: '•••• •••• 5514', pan: 'GHIJK7890L', requirement: 'Web Stack Lead (Rakvih)', screeningNotes: 'Salary expectations exceeded budget for this role.', resumeFileName: 'Vivek_Chandran_CV.pdf', stage: 'Rejected', addedBy: 'admin', addedOn: '2026-08-10' },
    { id: 'c8', firstName: 'Neha', lastName: 'Kulkarni', email: 'neha.kulkarni@mail.com', phone: '98450 66778', experienceStatus: 'Fresher', noticePeriod: 'Immediate', expectedSalary: '₹4.5 LPA', aadhar: '•••• •••• 2231', pan: 'HIJKL8901M', requirement: 'Web Full Stack Development (Rakvih)', screeningNotes: 'Referred through NextGen Staffing, solid portfolio projects.', resumeFileName: 'Neha_Kulkarni_CV.pdf', stage: 'Screening', addedBy: 'vendor', addedOn: '2026-09-04' },
    { id: 'c9', firstName: 'Aditya', lastName: 'Rao', email: 'aditya.rao@mail.com', phone: '98450 88990', experienceStatus: 'Experienced', noticePeriod: '1 Month Notice', expectedSalary: '₹15 LPA', aadhar: '•••• •••• 7765', pan: 'IJKLM9012N', requirement: 'Web Full Stack Development (Rakvih)', screeningNotes: 'Strong TypeScript skills, cleared technical round comfortably.', resumeFileName: 'Aditya_Rao_Resume.pdf', stage: 'Offer', addedBy: 'vendor', addedOn: '2026-09-05' },
  ]);

  const [panelMembers, setPanelMembers] = useState<PanelMember[]>([
    { id: 'pm1', name: 'Kavitha Suresh', email: 'kavitha.suresh@rakvih.in', phone: '98450 10101', roles: ['HR Screening'] },
    { id: 'pm2', name: 'Naveen Kumar', email: 'naveen.kumar@rakvih.in', phone: '98450 20202', roles: ['Technical (Ops)'] },
    { id: 'pm3', name: 'Priya Sharma', email: 'priya.sharma@rakvih.in', phone: '98450 30303', roles: ['HR Screening', 'Final Round'] },
  ]);

  const [interviews, setInterviews] = useState<InterviewSlot[]>([
    { id: 'iv1', candidateName: 'Sneha Kapoor', requirement: 'Web Full Stack Development (Rakvih)', panelMember: 'Naveen Kumar', date: '2026-09-10', time: '11:00 AM', status: 'Scheduled' },
    { id: 'iv2', candidateName: 'Mohit Malhotra', requirement: 'Web Full Stack Development (Rakvih)', panelMember: 'Kavitha Suresh', date: '2026-09-09', time: '3:00 PM', status: 'Scheduled' },
    { id: 'iv3', candidateName: 'Aditya Rao', requirement: 'Web Full Stack Development (Rakvih)', panelMember: 'Naveen Kumar', date: '2026-09-05', time: '10:30 AM', status: 'Completed' },
  ]);

  const [credentialAccounts, setCredentialAccounts] = useState<CredentialAccount[]>([
    { id: 'ca1', accountId: 'vendor@rakvih.in', password: 'vendor123', tier: 'EXTERNAL', generatedOn: '2026-08-20', status: 'Active' },
    { id: 'ca2', accountId: 'ops.lead@rakvih.in', password: 'ops123', tier: 'INTERNAL', generatedOn: '2026-07-15', status: 'Active' },
  ]);

  // -----------------------------------------------------------------------
  // Post Job Requirement form state
  // -----------------------------------------------------------------------
  const [reqOrg, setReqOrg] = useState('');
  const [reqTitle, setReqTitle] = useState('');
  const [reqBand, setReqBand] = useState(experienceBands[0]);
  const [reqVacancies, setReqVacancies] = useState('1');
  const [reqSkillInput, setReqSkillInput] = useState('');
  const [reqSkills, setReqSkills] = useState<string[]>([]);
  const [reqDescription, setReqDescription] = useState('');

  const handleAddSkill = () => {
    if (!reqSkillInput.trim()) return;
    setReqSkills([...reqSkills, reqSkillInput.trim()]);
    setReqSkillInput('');
  };
  const handleDiscardReq = () => {
    setReqOrg(''); setReqTitle(''); setReqBand(experienceBands[0]); setReqVacancies('1'); setReqSkills([]); setReqSkillInput(''); setReqDescription('');
  };
  const handleDeployReq = () => {
    if (!reqOrg.trim() || !reqTitle.trim()) return;
    setRequirements([
      { id: `req-${Date.now()}`, organization: reqOrg, jobTitle: reqTitle, experienceBand: `${reqBand.years} — ${reqBand.label}`, vacancies: parseInt(reqVacancies) || 1, skills: reqSkills, description: reqDescription, postedOn: '2026-09-07', status: 'Open', applicants: 0 },
      ...requirements,
    ]);
    handleDiscardReq();
  };

  // -----------------------------------------------------------------------
  // Candidate form (used by both Upload & Manage and Profile & Resume)
  // -----------------------------------------------------------------------
  const [adminCandidateForm, setAdminCandidateForm] = useState<CandidateFormState>(blankCandidateForm);
  const [vendorCandidateForm, setVendorCandidateForm] = useState<CandidateFormState>(blankCandidateForm);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [bulkUploadText, setBulkUploadText] = useState('');

  const addCandidate = (form: CandidateFormState, addedBy: 'admin' | 'vendor', reset: () => void) => {
    if (!form.firstName.trim() || !form.email.trim()) return;
    setCandidates((prev) => [
      {
        id: `c-${Date.now()}`,
        firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone,
        experienceStatus: form.experienceStatus, noticePeriod: form.noticePeriod, expectedSalary: form.expectedSalary || '—',
        aadhar: form.aadhar || '—', pan: form.pan || '—',
        requirement: form.requirement || 'General pool', screeningNotes: form.screeningNotes,
        resumeFileName: form.resumeFileName || 'No file', stage: 'Screening', addedBy, addedOn: '2026-09-07',
      },
      ...prev,
    ]);
    reset();
  };

  // -----------------------------------------------------------------------
  // Panel member form
  // -----------------------------------------------------------------------
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('');
  const [newMemberRoles, setNewMemberRoles] = useState<string[]>([]);
  const panelRoleOptions = ['HR Screening', 'Technical (Ops)', 'Final Round'];

  const handleSaveMember = () => {
    if (!newMemberName.trim() || !newMemberEmail.trim()) return;
    setPanelMembers([...panelMembers, { id: `pm-${Date.now()}`, name: newMemberName, email: newMemberEmail, phone: newMemberPhone, roles: newMemberRoles }]);
    setNewMemberName(''); setNewMemberEmail(''); setNewMemberPhone(''); setNewMemberRoles([]);
  };

  // -----------------------------------------------------------------------
  // Interview scheduling form
  // -----------------------------------------------------------------------
  const [ivCandidate, setIvCandidate] = useState('');
  const [ivPanel, setIvPanel] = useState('');
  const [ivDate, setIvDate] = useState('');
  const [ivTime, setIvTime] = useState('');

  const handleScheduleInterview = () => {
    if (!ivCandidate || !ivPanel || !ivDate || !ivTime) return;
    const cand = candidates.find((c) => c.id === ivCandidate);
    if (!cand) return;
    setInterviews([
      { id: `iv-${Date.now()}`, candidateName: `${cand.firstName} ${cand.lastName}`, requirement: cand.requirement, panelMember: ivPanel, date: ivDate, time: ivTime, status: 'Scheduled' },
      ...interviews,
    ]);
    setCandidates(candidates.map((c) => (c.id === ivCandidate ? { ...c, stage: 'Interview' } : c)));
    setIvCandidate(''); setIvPanel(''); setIvDate(''); setIvTime('');
  };

  // -----------------------------------------------------------------------
  // Credentials Access form
  // -----------------------------------------------------------------------
  const [credAccountId, setCredAccountId] = useState('');
  const [credPassword, setCredPassword] = useState('');
  const [credTier, setCredTier] = useState<'INTERNAL' | 'EXTERNAL'>('EXTERNAL');

  const handleGenerateCredential = () => {
    if (!credAccountId.trim() || !credPassword.trim()) return;
    setCredentialAccounts([
      { id: `ca-${Date.now()}`, accountId: credAccountId.trim(), password: credPassword, tier: credTier, generatedOn: '2026-09-07', status: 'Active' },
      ...credentialAccounts,
    ]);
    setCredAccountId(''); setCredPassword('');
  };

  // -----------------------------------------------------------------------
  // Search resumes
  // -----------------------------------------------------------------------
  const [searchTerm, setSearchTerm] = useState('');
  const [searchExpFilter, setSearchExpFilter] = useState('All');

  // -----------------------------------------------------------------------
  // Auth handlers
  // -----------------------------------------------------------------------
  const handleLogin = (): boolean => {
    const normalized = loginEmail.trim().toLowerCase();
    if (normalized === 'admin@rakvih.in' && loginPassword === 'recruit123') {
      setRole('admin'); setCurrentUserName('Priya Sharma'); setLoginError('');
      return true;
    }
    if (normalized === 'vendor@rakvih.in' && loginPassword === 'vendor123') {
      setRole('vendor'); setCurrentUserName('NextGen Staffing'); setLoginError('');
      return true;
    }
    const matchedAccount = credentialAccounts.find(
      (acc) => acc.accountId.toLowerCase() === normalized && acc.password === loginPassword && acc.status === 'Active'
    );
    if (matchedAccount) {
      setRole(matchedAccount.tier === 'INTERNAL' ? 'admin' : 'vendor');
      setCurrentUserName(matchedAccount.accountId.split('@')[0] || matchedAccount.accountId);
      setLoginError('');
      return true;
    }
    setLoginError('Invalid credentials. Use one of the demo logins below.');
    return false;
  };
  const fillDemo = (which: 'admin' | 'vendor') => {
    if (which === 'admin') { setLoginEmail('admin@rakvih.in'); setLoginPassword('recruit123'); }
    else { setLoginEmail('vendor@rakvih.in'); setLoginPassword('vendor123'); }
    setLoginError('');
  };
  const handleLogout = () => {
    setRole(null); setLoginEmail(''); setLoginPassword(''); setShowLoginPassword(false);
    setAdminTab('dashboard'); setVendorTab('dashboard');
  };

  const vendorCandidates = candidates.filter((c) => c.addedBy === 'vendor');

  // =======================================================================
  // LOGIN SCREEN
  // =======================================================================
  if (!role) {
    const submitLogin = () => {
      if (loggingIn) return;
      setLoggingIn(true);
      setTimeout(() => {
        setLoggingIn(false);
        if (!handleLogin()) setLoginShake(true);
      }, 450);
    };
    const fieldIcon = 'absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8A7E] pointer-events-none';
    const field = 'w-full h-[52px] [@media(max-height:860px)]:h-[46px] pl-12 pr-4 bg-white border border-[#E8E1CC] rounded-2xl text-[14.5px] text-[#1C2111] placeholder:text-[#A8A89C] focus:outline-none focus:border-[#E39A00] transition-all font-semibold';
    const pipeline = [['Screening', 3], ['Interview', 2], ['Offer', 2], ['Joining', 1]] as const;
    return (
      <div className="hr-app hr-login h-screen overflow-hidden bg-[#FBF8EF] flex antialiased text-[#1C2111]">
        {/* Form */}
        <main className="flex-1 h-full flex flex-col p-6 sm:p-10 lg:px-14 lg:py-10 [@media(max-height:860px)]:lg:py-6 relative overflow-y-auto">
          <div className="hr-rise flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-white border border-[#EDE6D0] flex items-center justify-center shadow-sm"><img src="/hrportal-favicon.png" alt="" className="w-8 h-8 object-contain" /></span>
            <span className="leading-none">
              <span className="block text-[19px] font-extrabold tracking-[-0.03em]">Demo Rakvih <span className="text-[#E39A00]">HR</span></span>
              <span className="block mt-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A8A7E]">Recruitment · Onboarding</span>
            </span>
          </div>

          <div className="flex-1 flex items-center">
            <div className="w-full max-w-[440px] mx-auto lg:mx-0 lg:ml-[8%] py-8 [@media(max-height:860px)]:py-4">
              <div className="hr-rise">
                <p className="[@media(max-height:860px)]:hidden inline-flex items-center gap-2 h-8 px-3 rounded-full bg-[#FFF3CC] border border-[#F7DF94] text-[12px] font-bold text-[#8A5A00]"><span className="w-2 h-2 rounded-full bg-[#F5B400] animate-pulse" /> Recruitment workspace</p>
                <h2 className="mt-5 [@media(max-height:860px)]:mt-0 text-[34px] sm:text-[40px] [@media(max-height:860px)]:sm:text-[32px] font-extrabold tracking-[-0.04em] leading-[1.02]">Sign in to<br className="[@media(max-height:860px)]:hidden" /> your hiring desk</h2>
                <p className="mt-3 [@media(max-height:860px)]:mt-2 text-[15px] text-[#6B6B60] font-medium">Manage openings, candidates and interviews in one place.</p>
              </div>

              <div className="mt-8 [@media(max-height:860px)]:mt-5 hr-rise" style={{ animationDelay: '.08s' }}>
                <form
                  onSubmit={(e) => { e.preventDefault(); submitLogin(); }}
                  onAnimationEnd={(e) => { if (e.target === e.currentTarget) setLoginShake(false); }}
                  className={`space-y-4 [@media(max-height:860px)]:space-y-3 ${loginShake ? 'hr-shake' : ''}`}
                >
                  <div>
                    <label htmlFor="hrp-email" className="block text-[12px] font-bold text-[#4B4B40] mb-2">Work email</label>
                    <div className="relative">
                      <span className={fieldIcon}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg></span>
                      <input id="hrp-email" type="email" autoComplete="username" value={loginEmail} onChange={(e) => { setLoginEmail(e.target.value); setLoginError(''); }} placeholder="you@rakvih.in" className={field} />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="hrp-password" className="block text-[12px] font-bold text-[#4B4B40] mb-2">Password</label>
                    <div className="relative">
                      <span className={fieldIcon}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg></span>
                      <input id="hrp-password" type={showLoginPassword ? 'text' : 'password'} autoComplete="current-password" value={loginPassword} onChange={(e) => { setLoginPassword(e.target.value); setLoginError(''); }} placeholder="••••••••" className={`${field} pr-14`} />
                      <button type="button" onClick={() => setShowLoginPassword((v) => !v)} aria-label={showLoginPassword ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl text-[#8A8A7E] hover:text-[#1C2111] hover:bg-[#F6F1E2] flex items-center justify-center">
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

                  <button type="submit" disabled={loggingIn} className="w-full h-[52px] [@media(max-height:860px)]:h-[48px] bg-[#1C2111] hover:bg-[#2B3419] text-white font-bold text-[15px] rounded-2xl shadow-[0_16px_34px_-16px_rgba(28,33,17,0.9)] transition-all active:scale-[0.98] flex items-center justify-center gap-2.5 disabled:opacity-90">
                    {loggingIn ? <><span className="hr-spinner" /> Signing in…</> : <>Sign in <span className="w-7 h-7 rounded-full bg-[#F5B400] text-[#1C2111] flex items-center justify-center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span></>}
                  </button>
                </form>
              </div>

              <div className="mt-8 [@media(max-height:860px)]:mt-5 hr-rise" style={{ animationDelay: '.16s' }}>
                <div className="flex items-center gap-3 text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#8A8A7E]"><span className="flex-1 h-px bg-[#E8E1CC]" />Demo access<span className="flex-1 h-px bg-[#E8E1CC]" /></div>
                <div className="mt-4 [@media(max-height:860px)]:mt-3 space-y-2.5 [@media(max-height:860px)]:space-y-2">
                  {([['admin', 'Recruitment Hub', 'HR team', 'admin@rakvih.in', 'recruit123', 'PS', 'bg-[#4A6B1A] text-white'], ['vendor', 'Application Journey', 'Hiring partner', 'vendor@rakvih.in', 'vendor123', 'NS', 'bg-[#F5B400] text-[#1C2111]']] as const).map(([key, title, who, email, pass, initials, tile]) => (
                    <button key={key} type="button" onClick={() => fillDemo(key)} className="group w-full flex items-center gap-3 text-left p-3 [@media(max-height:860px)]:p-2.5 bg-white border border-[#E8E1CC] hover:border-[#F5B400] hover:shadow-[0_16px_30px_-20px_rgba(28,33,17,0.45)] rounded-2xl transition-all">
                      <span className={`w-10 h-10 shrink-0 rounded-xl ${tile} flex items-center justify-center text-[13px] font-extrabold`}>{initials}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-bold text-[#1C2111]">{title} <span className="ml-1 text-[11px] font-semibold text-[#8A8A7E]">{who}</span></span>
                        <span className="block text-[12px] font-medium text-[#6B6B60] truncate">{email} · {pass}</span>
                      </span>
                      <span className="shrink-0 text-[12px] font-bold text-[#8A5A00] group-hover:translate-x-0.5 transition-transform">Use →</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <p className="text-[12px] font-medium text-[#8A8A7E]">© {new Date().getFullYear()} Demo Rakvih HR · Demo data only</p>
        </main>

        {/* Brand panel */}
        <aside className="hidden lg:flex relative w-[50%] max-w-[720px] h-[calc(100%-24px)] m-3 ml-0 rounded-[32px] overflow-hidden bg-gradient-to-br from-[#FFD54F] via-[#F5B400] to-[#E39A00] text-[#1C2111] flex-col justify-between gap-6 p-12 xl:p-14 [@media(max-height:860px)]:p-9">
          <svg aria-hidden="true" className="absolute inset-0 w-full h-full opacity-[0.13]">
            <defs><pattern id="hrp-hex" width="56" height="97" patternUnits="userSpaceOnUse"><path d="M28 0 56 16v32L28 64 0 48V16zM28 64v33M0 97V81l28-17 28 17v16" fill="none" stroke="#1C2111" strokeWidth="1.4" /></pattern></defs>
            <rect width="100%" height="100%" fill="url(#hrp-hex)" />
          </svg>
          <span aria-hidden="true" className="hr-drift absolute -bottom-40 -left-24 w-[420px] h-[420px] rounded-full bg-white/35 blur-[100px]" />

          <div className="relative hr-rise flex justify-end">
            <span className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-[#1C2111] text-white text-[12px] font-bold"><span className="w-2 h-2 rounded-full bg-[#9BD15A]" /> 3 roles hiring now</span>
          </div>

          <div className="relative">
            <h1 className="hr-rise text-[46px] xl:text-[58px] [@media(max-height:860px)]:text-[40px] [@media(max-height:860px)]:xl:text-[46px] font-extrabold leading-[0.98] tracking-[-0.045em]" style={{ animationDelay: '.08s' }}>
              Hire faster.<br />Onboard better.
            </h1>
            <p className="hr-rise mt-5 [@media(max-height:860px)]:mt-3 text-[16px] [@media(max-height:860px)]:text-[14.5px] leading-relaxed text-[#1C2111]/75 max-w-md font-medium" style={{ animationDelay: '.16s' }}>Post openings, collect resumes from partners, run interviews and welcome new joiners, all from one desk.</p>

            <div className="relative mt-10 h-[220px] [@media(max-height:860px)]:mt-6 [@media(max-height:860px)]:h-[180px]">
              <div className="hr-float absolute left-0 top-0 w-[280px] rounded-[24px] bg-white p-5 shadow-[0_30px_60px_-30px_rgba(28,33,17,0.55)]">
                <div className="flex items-center justify-between"><p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A8A7E]">Hiring pipeline</p><span className="text-[11px] font-bold text-[#4A6B1A] bg-[#EEF3DF] px-2 py-0.5 rounded-full">8 active</span></div>
                <div className="mt-4 flex items-end gap-2.5 h-[84px]">
                  {pipeline.map(([label, n], i) => (
                    <div key={label} className="flex-1 flex flex-col items-center gap-1.5">
                      <span className="text-[12px] font-extrabold">{n}</span>
                      <span className={`hr-bar w-full rounded-t-lg ${i % 2 ? 'bg-[#F5B400]' : 'bg-[#4A6B1A]'}`} style={{ height: `${(n / 3) * 52}px`, animationDelay: `${0.3 + i * 0.07}s` }} />
                    </div>
                  ))}
                </div>
                <div className="mt-1.5 flex gap-2.5 text-[10px] font-bold text-[#8A8A7E]">{pipeline.map(([l]) => <span key={l} className="flex-1 text-center">{l}</span>)}</div>
              </div>
              <div className="hr-float-late absolute right-0 top-24 [@media(max-height:860px)]:top-14 w-[250px] rounded-[22px] bg-[#1C2111] text-white p-4 shadow-[0_30px_60px_-25px_rgba(28,33,17,0.8)]">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#F5B400] text-[#1C2111] flex items-center justify-center text-[13px] font-extrabold">SK</span>
                  <span className="min-w-0"><span className="block text-[13.5px] font-bold truncate">Interview scheduled</span><span className="block text-[12px] text-white/60">Sneha Kapoor · Full Stack</span></span>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 text-[12px] font-bold"><span>Sep 10</span><span className="text-[#FFD54F]">11:00 AM</span></div>
              </div>
            </div>
          </div>

          <div className="relative flex flex-wrap gap-2 text-[12.5px] font-bold">
            {['📌 Job posts', '📄 Resumes', '🗓️ Interviews', '🤝 Onboarding'].map((t) => (
              <span key={t} className="px-3.5 py-2 rounded-full bg-white/45 border border-white/60 backdrop-blur-sm">{t}</span>
            ))}
          </div>
        </aside>
      </div>
    );
  }

  // =======================================================================
  // SHARED CHROME
  // =======================================================================
  const adminNavItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Recruitment Dashboard', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg> },
    { id: 'post-job', label: 'Post Job Requirements', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="12" y1="18" x2="12" y2="12" /><line x1="9" y1="15" x2="15" y2="15" /></svg> },
    { id: 'search-resumes', label: 'Search Resumes', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg> },
    { id: 'manage-resumes', label: 'Upload & Manage', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg> },
    { id: 'panel-members', label: 'HR Panel Members', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg> },
    { id: 'track-stages', label: 'Track Candidate Stages', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18" /><path d="M18.7 8 14 12.7l-3-3L7 14" /></svg> },
    { id: 'interviews', label: 'Schedule Interviews', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg> },
    { id: 'credentials', label: 'Credentials Access', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg> },
  ];

  const vendorNavItems: { id: VendorTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg> },
    { id: 'profile', label: 'Profile & Resume', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg> },
    { id: 'interview-details', label: 'Interview Schedule', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg> },
    { id: 'onboarding', label: 'Offer & Onboarding', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg> },
  ];

  const navItems = role === 'admin' ? adminNavItems : vendorNavItems;
  const activeId = role === 'admin' ? adminTab : vendorTab;
  const setActive = (id: string) => {
    if (role === 'admin') setAdminTab(id as AdminTab); else setVendorTab(id as VendorTab);
  };
  const portalLabel = role === 'admin' ? 'Recruitment Hub' : 'Application Journey';
  const activeLabel = navItems.find((n) => n.id === activeId)?.label || '';

  const tabNames: Record<string, string> = role === 'admin'
    ? { dashboard: 'Dashboard', 'post-job': 'Post a job', 'search-resumes': 'Search', 'manage-resumes': 'Upload', 'panel-members': 'Panel', 'track-stages': 'Stages', interviews: 'Interviews', credentials: 'Credentials' }
    : {};
  const pageNotes: Record<string, string> = {
    dashboard: role === 'admin' ? 'Openings, pipeline and upcoming interviews at a glance.' : 'How your submitted candidates are moving through hiring.',
    'post-job': 'Publish a new opening for the HR team and partners.',
    'search-resumes': 'Find the right profile across the whole candidate pool.',
    'manage-resumes': 'Add candidates one by one or in bulk.',
    'panel-members': 'The people who interview and decide.',
    'track-stages': 'Move candidates from screening to joining.',
    interviews: 'Book interview slots with the panel.',
    credentials: 'Create and revoke logins for staff and partners.',
    profile: 'Submit a candidate profile with their resume.',
    'interview-details': 'Upcoming and past interviews for your candidates.',
    onboarding: 'Offers made and joining progress.',
  };

  return (
    <div className="hr-app hrp min-h-screen bg-[#FBF8EF] text-[#1C2111] antialiased selection:bg-[#FFE69A] selection:text-[#1C2111]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#EDE6D0]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-[68px] flex items-center gap-4">
          <span className="w-10 h-10 shrink-0 rounded-xl bg-[#FFF6D6] border border-[#F7DF94] flex items-center justify-center"><img src="/hrportal-favicon.png" alt="" className="w-7 h-7 object-contain" /></span>
          <span className="leading-none min-w-0">
            <span className="block text-[17px] font-extrabold tracking-[-0.03em] whitespace-nowrap">Demo Rakvih <span className="text-[#E39A00]">HR</span></span>
            <span className="block mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8A8A7E] truncate">{portalLabel}</span>
          </span>
          <span className="flex-1" />
          <span className="hidden sm:flex h-10 px-4 bg-[#FBF8EF] border border-[#EDE6D0] rounded-full text-[12.5px] font-bold items-center gap-2">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#E39A00" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg> Sep 7, 2026
          </span>
          <span className="h-11 pl-1.5 pr-1.5 sm:pr-2 bg-white border border-[#EDE6D0] rounded-full flex items-center gap-2.5">
            <span className="relative shrink-0">
              <img src={avatarUrl(currentUserName)} alt="" className="w-8 h-8 rounded-full" />
              <span className="absolute -right-0.5 -bottom-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
            </span>
            <span className="hidden sm:block leading-tight pr-1">
              <span className="block text-[12.5px] font-bold">{currentUserName}</span>
              <span className="block text-[10.5px] font-semibold text-[#8A8A7E]">{role === 'admin' ? 'Recruitment Lead' : 'External Partner'}</span>
            </span>
            <button onClick={handleLogout} title="Log out" aria-label="Log out" className="w-8 h-8 rounded-full bg-[#FBF8EF] hover:bg-rose-50 text-[#6B6B60] hover:text-rose-600 flex items-center justify-center transition-colors">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
            </button>
          </span>
        </div>
        <nav className="max-w-7xl mx-auto px-4 md:px-8 flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {navItems.map((item) => {
            const on = activeId === item.id;
            return (
              <button key={item.id} onClick={() => setActive(item.id)} className={`relative shrink-0 flex items-center gap-2 px-3.5 h-12 text-[13.5px] whitespace-nowrap transition-colors ${on ? 'text-[#1C2111] font-bold' : 'text-[#6B6B60] font-semibold hover:text-[#1C2111]'}`}>
                <span className={`flex-shrink-0 [&>svg]:w-4 [&>svg]:h-4 ${on ? 'text-[#E39A00]' : 'opacity-70'}`}>{item.icon}</span>
                {tabNames[item.id] || item.label}
                <span className={`absolute left-2 right-2 bottom-0 h-[3px] rounded-t-full bg-[#F5B400] transition-transform origin-center ${on ? 'scale-x-100' : 'scale-x-0'}`} />
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-7 md:py-9">
        <div key={activeId} className="hr-view space-y-7">
          <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-[#F5B400] via-[#FFC933] to-[#FFDE7A] px-7 py-7 md:px-9 md:py-8">
            <svg aria-hidden="true" className="absolute right-0 top-0 h-full w-[45%] opacity-[0.16]">
              <defs><pattern id="hrp-hex-hero" width="44" height="76" patternUnits="userSpaceOnUse"><path d="M22 0 44 12.5v25L22 50 0 37.5v-25zM22 50v26M0 76V63.5L22 50l22 13.5V76" fill="none" stroke="#1C2111" strokeWidth="1.3" /></pattern></defs>
              <rect width="100%" height="100%" fill="url(#hrp-hex-hero)" />
            </svg>
            <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#1C2111]/60 mb-2">
                  <span>{portalLabel}</span><span>/</span><span className="text-[#1C2111]">{activeLabel}</span>
                </div>
                <h1 className="text-[28px] md:text-[36px] font-extrabold tracking-[-0.04em] leading-tight">{activeLabel}</h1>
                <p className="mt-1.5 text-[14.5px] font-medium text-[#1C2111]/70">{pageNotes[activeId]}</p>
              </div>
              <span className="self-start md:self-auto inline-flex items-center gap-2 h-9 px-4 rounded-full bg-[#1C2111] text-white text-[12px] font-bold">
                <span className="w-2 h-2 rounded-full bg-[#9BD15A]" /> {role === 'admin' ? `${requirements.filter((r) => r.status === 'Open').length} open roles` : `${vendorCandidates.length} candidates submitted`}
              </span>
            </div>
          </section>

          {role === 'admin' ? (
            <AdminContent
              tab={adminTab}
              requirements={requirements}
              reqOrg={reqOrg} setReqOrg={setReqOrg}
              reqTitle={reqTitle} setReqTitle={setReqTitle}
              reqBand={reqBand} setReqBand={setReqBand}
              reqVacancies={reqVacancies} setReqVacancies={setReqVacancies}
              reqSkillInput={reqSkillInput} setReqSkillInput={setReqSkillInput}
              reqSkills={reqSkills} setReqSkills={setReqSkills}
              reqDescription={reqDescription} setReqDescription={setReqDescription}
              handleAddSkill={handleAddSkill} handleDiscardReq={handleDiscardReq} handleDeployReq={handleDeployReq}
              candidates={candidates}
              adminCandidateForm={adminCandidateForm} setAdminCandidateForm={setAdminCandidateForm}
              addCandidate={addCandidate}
              isBulkUploadOpen={isBulkUploadOpen} setIsBulkUploadOpen={setIsBulkUploadOpen}
              bulkUploadText={bulkUploadText} setBulkUploadText={setBulkUploadText}
              setCandidates={setCandidates}
              panelMembers={panelMembers}
              newMemberName={newMemberName} setNewMemberName={setNewMemberName}
              newMemberEmail={newMemberEmail} setNewMemberEmail={setNewMemberEmail}
              newMemberPhone={newMemberPhone} setNewMemberPhone={setNewMemberPhone}
              newMemberRoles={newMemberRoles} setNewMemberRoles={setNewMemberRoles}
              panelRoleOptions={panelRoleOptions} handleSaveMember={handleSaveMember}
              interviews={interviews} setInterviews={setInterviews}
              ivCandidate={ivCandidate} setIvCandidate={setIvCandidate}
              ivPanel={ivPanel} setIvPanel={setIvPanel}
              ivDate={ivDate} setIvDate={setIvDate}
              ivTime={ivTime} setIvTime={setIvTime}
              handleScheduleInterview={handleScheduleInterview}
              credentialAccounts={credentialAccounts} setCredentialAccounts={setCredentialAccounts}
              credAccountId={credAccountId} setCredAccountId={setCredAccountId}
              credPassword={credPassword} setCredPassword={setCredPassword}
              credTier={credTier} setCredTier={setCredTier}
              handleGenerateCredential={handleGenerateCredential}
              searchTerm={searchTerm} setSearchTerm={setSearchTerm}
              searchExpFilter={searchExpFilter} setSearchExpFilter={setSearchExpFilter}
            />
          ) : (
            <VendorContent
              tab={vendorTab}
              vendorCandidates={vendorCandidates}
              requirements={requirements}
              vendorCandidateForm={vendorCandidateForm} setVendorCandidateForm={setVendorCandidateForm}
              addCandidate={addCandidate}
              interviews={interviews.filter((iv) => vendorCandidates.some((c) => `${c.firstName} ${c.lastName}` === iv.candidateName))}
              setCandidates={setCandidates}
            />
          )}
        </div>
      </main>
    </div>
  );
}

// =============================================================================
// SHARED — Candidate profile form (rendered differently per portal)
// =============================================================================
function CandidateProfileForm({
  form, setForm, requirementOptions, onSubmit, restrictedPipeline, submitLabel,
}: {
  form: CandidateFormState;
  setForm: React.Dispatch<React.SetStateAction<CandidateFormState>>;
  requirementOptions: string[];
  onSubmit: () => void;
  restrictedPipeline?: boolean;
  submitLabel: string;
}) {
  const update = (patch: Partial<CandidateFormState>) => setForm((prev) => ({ ...prev, ...patch }));
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-2">Resume File</label>
        <Dropzone fileName={form.resumeFileName} onPick={(name) => update({ resumeFileName: name })} />
      </div>

      <div>
        <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-2">Candidate Details</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input value={form.firstName} onChange={(e) => update({ firstName: e.target.value })} placeholder="First Name" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
          <input value={form.lastName} onChange={(e) => update({ lastName: e.target.value })} placeholder="Last Name" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
          <input value={form.email} onChange={(e) => update({ email: e.target.value })} placeholder="Contact Email" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
          <input value={form.phone} onChange={(e) => update({ phone: e.target.value })} placeholder="Phone Number" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
        </div>
      </div>

      <div>
        <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-2">Experience & Availability</p>
        <div className="space-y-3">
          <div className="flex gap-2">
            {(['Fresher', 'Experienced'] as const).map((s) => (
              <button key={s} onClick={() => update({ experienceStatus: s })} className={`flex-1 py-2.5 rounded-xl text-[12px] font-bold border transition-all ${form.experienceStatus === s ? 'bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white border-transparent shadow-sm' : 'bg-[#F6F6F0] text-[#4B4B40] border-[#E6E6DC]'}`}>
                {s === 'Fresher' ? 'New Joining / Fresher' : 'Experienced'}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {(['Immediate', '1 Month Notice', '3 Months Notice'] as const).map((n) => (
              <button key={n} onClick={() => update({ noticePeriod: n })} className={`flex-1 py-2.5 rounded-xl text-[11px] font-bold border transition-all ${form.noticePeriod === n ? 'bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white border-transparent shadow-sm' : 'bg-[#F6F6F0] text-[#4B4B40] border-[#E6E6DC]'}`}>
                {n}
              </button>
            ))}
          </div>
          <input value={form.expectedSalary} onChange={(e) => update({ expectedSalary: e.target.value })} placeholder="Expected Salary / CTC" className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
        </div>
      </div>

      <div>
        <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-1">Identity Documents</p>
        <p className="text-[11px] text-[#8A8A7E] font-medium mb-2">Stored for verification purposes only. Handle with the same care as any other PII.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input value={form.aadhar} onChange={(e) => update({ aadhar: e.target.value })} placeholder="Aadhar Card Number" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
          <input value={form.pan} onChange={(e) => update({ pan: e.target.value })} placeholder="PAN Card Number" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-2">Pipeline Mapping</label>
        <select value={form.requirement} onChange={(e) => update({ requirement: e.target.value })} className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold focus:outline-none focus:bg-white focus:border-[#4A6B1A]">
          {restrictedPipeline ? (
            <>
              <option value="">Select a requirement…</option>
              {requirementOptions.map((r) => <option key={r} value={r}>{r}</option>)}
            </>
          ) : (
            <>
              <option value="">Open Pipeline Requirement (Optional — General pool)</option>
              {requirementOptions.map((r) => <option key={r} value={r}>{r}</option>)}
            </>
          )}
        </select>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-2">Screening Notes</label>
        <textarea rows={3} value={form.screeningNotes} onChange={(e) => update({ screeningNotes: e.target.value })} placeholder="Initial Screening Log Remarks" className="w-full p-4 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A] resize-none" />
      </div>

      <button onClick={onSubmit} className="w-full py-3.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[14px] rounded-xl shadow-md">{submitLabel}</button>
    </div>
  );
}

// =============================================================================
// ADMIN — Recruitment Hub content
// =============================================================================
function AdminContent(props: any) {
  const {
    tab, requirements, reqOrg, setReqOrg, reqTitle, setReqTitle, reqBand, setReqBand, reqVacancies, setReqVacancies,
    reqSkillInput, setReqSkillInput, reqSkills, setReqSkills, reqDescription, setReqDescription, handleAddSkill,
    handleDiscardReq, handleDeployReq, candidates, adminCandidateForm, setAdminCandidateForm, addCandidate,
    isBulkUploadOpen, setIsBulkUploadOpen, bulkUploadText, setBulkUploadText, setCandidates, panelMembers,
    newMemberName, setNewMemberName, newMemberEmail, setNewMemberEmail, newMemberPhone, setNewMemberPhone,
    newMemberRoles, setNewMemberRoles, panelRoleOptions, handleSaveMember, interviews, setInterviews, ivCandidate, setIvCandidate,
    ivPanel, setIvPanel, ivDate, setIvDate, ivTime, setIvTime, handleScheduleInterview, credentialAccounts, setCredentialAccounts,
    credAccountId, setCredAccountId, credPassword, setCredPassword, credTier, setCredTier, handleGenerateCredential,
    searchTerm, setSearchTerm, searchExpFilter, setSearchExpFilter,
  } = props;

  const [previewCandidate, setPreviewCandidate] = useState<Candidate | null>(null);
  const requirementOptions = requirements.map((r: JobRequirement) => `${r.jobTitle} (${r.organization})`);
  const stages: CandidateStage[] = ['Screening', 'Interview', 'Offer', 'Joining', 'Rejected'];
  const getApplicantCount = (r: JobRequirement) =>
    candidates.filter((c: Candidate) => c.requirement === `${r.jobTitle} (${r.organization})`).length;

  if (tab === 'dashboard') {
    const stats = [
      { label: 'Open Requirements', value: requirements.filter((r: JobRequirement) => r.status === 'Open').length.toString(), sub: `${requirements.length} total posted`, icon: '📋' },
      { label: 'Candidates in Pool', value: candidates.length.toString(), sub: 'Across all pipelines', icon: '🧑‍💻' },
      { label: 'Scheduled Interviews', value: interviews.filter((i: InterviewSlot) => i.status === 'Scheduled').length.toString(), sub: 'Scheduled sessions', icon: '🗓️' },
      { label: 'Offers Extended', value: candidates.filter((c: Candidate) => c.stage === 'Offer' || c.stage === 'Joining').length.toString(), sub: 'This quarter', icon: '🤝' },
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
          <h3 className="text-lg font-bold tracking-tight mb-1">Candidates by stage</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-6">Where the current pool stands across the pipeline</p>
          <div className="h-52 flex items-end justify-between gap-4 px-2">
            {stages.map((s) => {
              const count = candidates.filter((c: Candidate) => c.stage === s).length;
              const max = Math.max(...stages.map((st) => candidates.filter((c: Candidate) => c.stage === st).length), 1);
              return (
                <div key={s} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[13px] font-extrabold">{count}</span>
                  <div className="w-full bg-[#F6F6F0] rounded-t-lg relative flex items-end" style={{ height: '80%' }}>
                    <div className="w-full bg-gradient-to-t from-[#4A6B1A] to-[#7A9A2E] rounded-t-lg opacity-85" style={{ height: `${(count / max) * 100}%` }} />
                  </div>
                  <span className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide">{s}</span>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SectionCard className="p-7">
            <h3 className="text-lg font-bold tracking-tight mb-4">Open requirements</h3>
            <div className="space-y-3">
              {requirements.slice(0, 3).map((r: JobRequirement) => (
                <div key={r.id} className="p-4 bg-[#F6F6F0] rounded-2xl flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[13px]">{r.jobTitle}</span>
                    <p className="text-[12px] text-[#6B6B60] font-medium">{r.organization} · {r.vacancies} vacancies · {getApplicantCount(r)} applicants</p>
                  </div>
                  <StatusPill status={r.status} />
                </div>
              ))}
            </div>
          </SectionCard>
          <SectionCard className="p-7">
            <h3 className="text-lg font-bold tracking-tight mb-4">Upcoming interviews</h3>
            <div className="space-y-3">
              {interviews.filter((i: InterviewSlot) => i.status === 'Scheduled').slice(0, 3).map((i: InterviewSlot) => (
                <div key={i.id} className="p-4 bg-[#F6F6F0] rounded-2xl">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[13px]">{i.candidateName}</span>
                    <StatusPill status={i.status} />
                  </div>
                  <p className="text-[12px] text-[#6B6B60] font-medium mt-1">{i.date} · {i.time} with {i.panelMember}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    );
  }

  if (tab === 'post-job') {
    return (
      <div className="space-y-6">
        <SectionCard className="p-7 md:p-8">
          <div className="mb-6">
            <h3 className="text-lg font-bold tracking-tight">Client & Role Details</h3>
            <p className="text-[12px] text-[#6B6B60] font-medium mt-0.5">Basic information</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-7">
            <div>
              <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-1.5">Organization</label>
              <input value={reqOrg} onChange={(e) => setReqOrg(e.target.value)} placeholder="e.g. Rakvih" className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-1.5">Job Title</label>
              <input value={reqTitle} onChange={(e) => setReqTitle(e.target.value)} placeholder="e.g. Web Full Stack Development" className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
            </div>
          </div>

          <div className="mb-7">
            <h4 className="text-[15px] font-bold mb-1">Scope & Capacity</h4>
            <p className="text-[12px] text-[#6B6B60] font-medium mb-4">Parameters</p>
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-2">Experience Band</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {experienceBands.map((band) => (
                  <button key={band.label} onClick={() => setReqBand(band)} className={`text-left p-3.5 rounded-xl border transition-all ${reqBand.label === band.label ? 'bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white border-transparent shadow-sm' : 'bg-[#F6F6F0] text-[#4B4B40] border-[#E6E6DC]'}`}>
                    <span className="font-bold text-[13px] block">{band.years}</span>
                    <span className={`text-[11px] font-semibold ${reqBand.label === band.label ? 'text-white/85' : 'text-[#8A8A7E]'}`}>{band.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-1.5">Total Vacancies</label>
              <input type="number" min={1} value={reqVacancies} onChange={(e) => setReqVacancies(e.target.value)} className="w-32 px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-bold focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
            </div>
          </div>

          <div className="mb-7">
            <h4 className="text-[15px] font-bold mb-1">Core Competencies</h4>
            <p className="text-[12px] text-[#6B6B60] font-medium mb-3">Requirements</p>
            <div className="flex gap-2 mb-3">
              <input value={reqSkillInput} onChange={(e) => setReqSkillInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()} placeholder="e.g. React, PostgreSQL, AWS" className="flex-1 px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
              <button onClick={handleAddSkill} className="px-5 py-3 bg-[#1C2111] hover:bg-black text-white font-bold text-[13px] rounded-xl">Add</button>
            </div>
            {reqSkills.length === 0 ? (
              <p className="text-[12px] text-[#8A8A7E] font-medium italic">No core skills defined. Please attach required competencies.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {reqSkills.map((s: string, i: number) => (
                  <span key={i} className="px-3 py-1.5 bg-[#ECEFE0] text-[#4A6B1A] rounded-full text-[12px] font-bold flex items-center gap-1.5">
                    {s}
                    <button onClick={() => setReqSkills(reqSkills.filter((_: string, idx: number) => idx !== i))} className="hover:text-rose-600">✕</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mb-7">
            <h4 className="text-[15px] font-bold mb-1">Brief & Context</h4>
            <p className="text-[12px] text-[#6B6B60] font-medium mb-3">Job description</p>
            <textarea rows={5} value={reqDescription} onChange={(e) => setReqDescription(e.target.value)} placeholder="Describe the role, responsibilities, and what success looks like…" className="w-full p-4 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A] resize-none" />
          </div>

          <div className="flex gap-3">
            <button onClick={handleDeployReq} className="px-8 py-3.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md">Deploy Requirement</button>
            <button onClick={handleDiscardReq} className="px-8 py-3.5 bg-white border border-[#E6E6DC] hover:bg-[#F6F6F0] text-[#4B4B40] font-bold text-[13px] rounded-xl">Discard</button>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <h3 className="text-lg font-bold tracking-tight mb-4 px-1">Posted requirements</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requirements.map((r: JobRequirement) => (
              <div key={r.id} className="p-5 bg-[#F6F6F0] rounded-2xl">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-bold text-[14px]">{r.jobTitle}</p>
                    <p className="text-[12px] text-[#6B6B60] font-medium">{r.organization} · {r.experienceBand}</p>
                  </div>
                  <StatusPill status={r.status} />
                </div>
                <div className="flex flex-wrap gap-1.5 my-2">
                  {r.skills.map((s) => <span key={s} className="px-2.5 py-1 bg-white text-[#4B4B40] rounded-full text-[11px] font-bold border border-[#E6E6DC]">{s}</span>)}
                </div>
                <div className="flex justify-between text-[12px] font-semibold text-[#6B6B60] pt-2 border-t border-[#E6E6DC] mt-2">
                  <span>{r.vacancies} vacancies</span><span>{getApplicantCount(r)} applicants</span>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    );
  }

  if (tab === 'search-resumes') {
    const filtered = candidates.filter((c: Candidate) => {
      const q = searchTerm.toLowerCase();
      const matchesQ = !q || `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) || c.requirement.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
      const matchesExp = searchExpFilter === 'All' || c.experienceStatus === searchExpFilter;
      return matchesQ && matchesExp;
    });
    return (
      <div className="space-y-6">
        <SectionCard className="p-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search by candidate name, email, or requirement…" className="flex-1 px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium focus:outline-none focus:bg-white focus:border-[#4A6B1A]" />
            <select value={searchExpFilter} onChange={(e) => setSearchExpFilter(e.target.value)} className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold focus:outline-none focus:bg-white focus:border-[#4A6B1A]">
              {['All', 'Fresher', 'Experienced'].map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </SectionCard>

        {filtered.length === 0 ? (
          <SectionCard className="p-6"><EmptyState icon="🔍" title="No resumes match your search" note="Try a different name, email, or requirement." /></SectionCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((c: Candidate) => (
              <SectionCard key={c.id} className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <img src={avatarUrl(`${c.firstName} ${c.lastName}`)} className="w-10 h-10 rounded-full" />
                    <div>
                      <p className="font-bold text-[14px]">{c.firstName} {c.lastName}</p>
                      <p className="text-[11px] text-[#8A8A7E] font-medium">{c.email}</p>
                    </div>
                  </div>
                  <StatusPill status={c.stage} />
                </div>
                <p className="text-[12px] text-[#4B4B40] font-semibold mb-1">{c.requirement}</p>
                <p className="text-[12px] text-[#6B6B60] font-medium mb-3">{c.experienceStatus} · {c.noticePeriod} · {c.expectedSalary}</p>
                <div className="flex items-center justify-between pt-3 border-t border-[#EFEFE6]">
                  <span className="text-[12px] font-bold text-[#4A6B1A]">📄 {c.resumeFileName}</span>
                  <button onClick={() => setPreviewCandidate(c)} className="px-3.5 py-1.5 bg-[#F6F6F0] hover:bg-[#ECEFE0] text-[#4A6B1A] rounded-full text-[12px] font-bold">View Resume</button>
                </div>
              </SectionCard>
            ))}
          </div>
        )}

        {previewCandidate && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setPreviewCandidate(null)}>
            <div className="bg-white rounded-[28px] p-8 max-w-lg w-full shadow-2xl space-y-5" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <img src={avatarUrl(`${previewCandidate.firstName} ${previewCandidate.lastName}`)} className="w-12 h-12 rounded-full" />
                  <div>
                    <h3 className="text-lg font-bold leading-tight">{previewCandidate.firstName} {previewCandidate.lastName}</h3>
                    <p className="text-[12px] text-[#6B6B60] font-medium">{previewCandidate.email} · {previewCandidate.phone}</p>
                  </div>
                </div>
                <button onClick={() => setPreviewCandidate(null)} className="w-8 h-8 rounded-full bg-[#F6F6F0] hover:bg-[#E6E6DC] flex items-center justify-center font-bold">✕</button>
              </div>
              <div className="space-y-2.5 text-[13px] border-t border-b border-[#E6E6DC] py-4">
                <div className="flex justify-between"><span className="text-[#8A8A7E] font-semibold">Requirement</span><span className="font-bold text-right">{previewCandidate.requirement}</span></div>
                <div className="flex justify-between"><span className="text-[#8A8A7E] font-semibold">Experience</span><span className="font-bold">{previewCandidate.experienceStatus}</span></div>
                <div className="flex justify-between"><span className="text-[#8A8A7E] font-semibold">Notice Period</span><span className="font-bold">{previewCandidate.noticePeriod}</span></div>
                <div className="flex justify-between"><span className="text-[#8A8A7E] font-semibold">Expected Salary</span><span className="font-bold">{previewCandidate.expectedSalary}</span></div>
                <div className="flex justify-between items-center"><span className="text-[#8A8A7E] font-semibold">Current Stage</span><StatusPill status={previewCandidate.stage} /></div>
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-1.5">Screening Notes</p>
                <p className="text-[13px] text-[#4B4B40] font-medium bg-[#F6F6F0] rounded-xl p-3.5">{previewCandidate.screeningNotes || 'No screening notes recorded.'}</p>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[12px] font-bold text-[#4A6B1A]">📄 {previewCandidate.resumeFileName}</span>
                <button onClick={() => setPreviewCandidate(null)} className="px-5 py-2 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white rounded-xl text-[12px] font-bold">Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (tab === 'manage-resumes') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-5 rounded-[24px] border border-[#E6E6DC]">
          <div>
            <h3 className="text-lg font-bold tracking-tight">Upload & Manage</h3>
            <p className="text-[12px] text-[#6B6B60] font-medium">Parse resumes into the shared candidate pool</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setIsBulkUploadOpen(true)} className="px-4 py-2.5 bg-[#F6F6F0] hover:bg-[#ECEFE0] text-[#4B4B40] border border-[#E6E6DC] rounded-full text-[12px] font-extrabold">Bulk Upload</button>
            <span className="px-4 py-2.5 bg-[#ECEFE0] text-[#4A6B1A] rounded-full text-[12px] font-extrabold">View All {candidates.length}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <SectionCard className="lg:col-span-2 p-7">
            <h3 className="text-lg font-bold tracking-tight">New Candidate Profile</h3>
            <p className="text-[12px] text-[#6B6B60] font-medium mb-5">Parse a single resume into the pool</p>
            <CandidateProfileForm
              form={adminCandidateForm}
              setForm={setAdminCandidateForm}
              requirementOptions={requirementOptions}
              onSubmit={() => addCandidate(adminCandidateForm, 'admin', () => setAdminCandidateForm(blankCandidateForm))}
              submitLabel="Parse & Upload Profile"
            />
          </SectionCard>

          <SectionCard className="lg:col-span-3 p-6">
            <h3 className="text-lg font-bold tracking-tight mb-4 px-1">Candidate pool</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                  <tr>
                    <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Candidate</th>
                    <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Requirement</th>
                    <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Source</th>
                    <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEFE6]">
                  {candidates.map((c: Candidate) => (
                    <tr key={c.id}>
                      <td className="py-3 px-3 font-bold whitespace-nowrap">{c.firstName} {c.lastName}</td>
                      <td className="py-3 px-3 text-[#6B6B60] font-medium max-w-[160px] truncate">{c.requirement}</td>
                      <td className="py-3 px-3 text-[#6B6B60] font-medium capitalize">{c.addedBy}</td>
                      <td className="py-3 px-3"><StatusPill status={c.stage} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>

        {isBulkUploadOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setIsBulkUploadOpen(false)}>
            <div className="bg-white rounded-[28px] p-8 max-w-xl w-full shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold">Bulk upload candidates</h3>
                  <p className="text-[12px] text-[#6B6B60] font-medium">One per line: First Last, email, phone</p>
                </div>
                <button onClick={() => setIsBulkUploadOpen(false)} className="w-8 h-8 rounded-full bg-[#F6F6F0] hover:bg-[#E6E6DC] flex items-center justify-center font-bold">✕</button>
              </div>
              <textarea rows={6} value={bulkUploadText} onChange={(e) => setBulkUploadText(e.target.value)} placeholder={`Example:\nAmit Joshi, amit.joshi@mail.com, 98450 12345\nRhea Sen, rhea.sen@mail.com, 98450 67890`} className="w-full p-4 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl font-mono text-[12px] resize-none" />
              <button
                onClick={() => {
const lines: string[] = bulkUploadText
  .split('\n')
  .filter((line: string) => Boolean(line.trim()));

const newOnes: Candidate[] = lines.map((line: string, idx: number) => {
  const [name, email, phone] = line
    .split(',')
    .map((s: string) => s.trim());
                    const [first, ...rest] = (name || 'New Candidate').split(' ');
                    return { id: `c-bulk-${Date.now()}-${idx}`, firstName: first, lastName: rest.join(' '), email: email || '—', phone: phone || '—', experienceStatus: 'Fresher', noticePeriod: 'Immediate', expectedSalary: '—', aadhar: '—', pan: '—', requirement: 'General pool', screeningNotes: 'Added via bulk upload.', resumeFileName: 'No file', stage: 'Screening', addedBy: 'admin', addedOn: '2026-09-07' };
                  });
                  if (newOnes.length) setCandidates((prev: Candidate[]) => [...newOnes, ...prev]);
                  setBulkUploadText(''); setIsBulkUploadOpen(false);
                }}
                className="w-full py-3.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md"
              >
                Import Candidates
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (tab === 'panel-members') {
    return (
      <div className="space-y-6">
        <SectionCard className="p-7">
          <h3 className="text-lg font-bold tracking-tight mb-1">Add Member</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-5">Register a new panelist</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <input value={newMemberName} onChange={(e) => setNewMemberName(e.target.value)} placeholder="Full Name" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input value={newMemberEmail} onChange={(e) => setNewMemberEmail(e.target.value)} placeholder="Email" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            <input value={newMemberPhone} onChange={(e) => setNewMemberPhone(e.target.value)} placeholder="Phone" className="px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
          </div>
          <p className="text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-2">Panel Roles</p>
          <div className="flex flex-wrap gap-2 mb-5">
            {panelRoleOptions.map((role: string) => (
              <button key={role} onClick={() => setNewMemberRoles((prev: string[]) => prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role])} className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold border transition-all ${newMemberRoles.includes(role) ? 'bg-[#4A6B1A] text-white border-transparent' : 'bg-[#F6F6F0] text-[#6B6B60] border-[#E6E6DC]'}`}>{role}</button>
            ))}
          </div>
          <button onClick={handleSaveMember} className="px-8 py-3 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[13px] rounded-xl shadow-md">Save Member</button>
        </SectionCard>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {panelMembers.map((m: PanelMember) => (
            <SectionCard key={m.id} className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <img src={avatarUrl(m.name)} className="w-11 h-11 rounded-full" />
                <div>
                  <p className="font-bold text-[14px]">{m.name}</p>
                  <p className="text-[11px] text-[#8A8A7E] font-medium">{m.email}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {m.roles.map((r) => <span key={r} className="px-2.5 py-1 bg-[#F6F6F0] text-[#4B4B40] rounded-full text-[11px] font-bold">{r}</span>)}
              </div>
            </SectionCard>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'track-stages') {
    const activeStages: CandidateStage[] = ['Screening', 'Interview', 'Offer', 'Joining'];
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stages.map((stage) => {
          const stageCandidates = candidates.filter((c: Candidate) => c.stage === stage);
          const activeIdx = activeStages.indexOf(stage);
          const nextStage = activeIdx >= 0 && activeIdx < activeStages.length - 1 ? activeStages[activeIdx + 1] : undefined;
          const canReject = stage === 'Screening' || stage === 'Interview' || stage === 'Offer';
          return (
            <div key={stage} className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <p className="font-extrabold text-[13px] uppercase tracking-wide text-[#4B4B40]">{stage}</p>
                <span className="px-2.5 py-0.5 bg-[#ECEFE0] text-[#4A6B1A] rounded-full text-[11px] font-black">{stageCandidates.length}</span>
              </div>
              <div className="space-y-3 min-h-[80px]">
                {stageCandidates.length === 0 ? (
                  <div className="border-2 border-dashed border-[#E6E6DC] rounded-2xl p-5 text-center text-[11px] font-semibold text-[#8A8A7E]">Empty</div>
                ) : stageCandidates.map((c: Candidate) => (
                  <SectionCard key={c.id} className="p-4">
                    <p className="font-bold text-[13px] leading-tight">{c.firstName} {c.lastName}</p>
                    <p className="text-[11px] text-[#8A8A7E] font-medium mt-0.5 truncate">{c.requirement}</p>
                    {(nextStage || canReject) && (
                      <div className="mt-3 space-y-1.5">
                        {nextStage && (
                          <button
                            onClick={() => setCandidates((prev: Candidate[]) => prev.map((x) => x.id === c.id ? { ...x, stage: nextStage } : x))}
                            className="w-full py-1.5 bg-[#F6F6F0] hover:bg-[#ECEFE0] text-[#4A6B1A] rounded-lg text-[11px] font-bold"
                          >
                            Move to {nextStage} →
                          </button>
                        )}
                        {canReject && (
                          <button
                            onClick={() => setCandidates((prev: Candidate[]) => prev.map((x) => x.id === c.id ? { ...x, stage: 'Rejected' } : x))}
                            className="w-full py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[10px] font-bold"
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    )}
                  </SectionCard>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (tab === 'interviews') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <SectionCard className="lg:col-span-2 p-7">
          <h3 className="text-lg font-bold tracking-tight mb-5">Book an evaluation slot</h3>
          <div className="space-y-4">
            <select value={ivCandidate} onChange={(e) => setIvCandidate(e.target.value)} className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              <option value="">Select candidate…</option>
              {candidates.filter((c: Candidate) => c.stage !== 'Rejected' && c.stage !== 'Joining').map((c: Candidate) => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
            </select>
            <select value={ivPanel} onChange={(e) => setIvPanel(e.target.value)} className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold">
              <option value="">Route to panel member…</option>
              {panelMembers.map((m: PanelMember) => <option key={m.id} value={m.name}>{m.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input type="date" value={ivDate} onChange={(e) => setIvDate(e.target.value)} className="px-3 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold" />
              <input type="time" value={ivTime} onChange={(e) => setIvTime(e.target.value)} className="px-3 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-semibold" />
            </div>
            <button onClick={handleScheduleInterview} className="w-full py-3.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[14px] rounded-xl shadow-md">Schedule Interview</button>
          </div>
        </SectionCard>

        <SectionCard className="lg:col-span-3 p-6">
          <h3 className="text-lg font-bold tracking-tight mb-4 px-1">Upcoming & past sessions</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Candidate</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Panel</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">When</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {interviews.map((i: InterviewSlot) => (
                  <tr key={i.id}>
                    <td className="py-3 px-3 font-bold whitespace-nowrap">{i.candidateName}</td>
                    <td className="py-3 px-3 text-[#6B6B60] font-medium">{i.panelMember}</td>
                    <td className="py-3 px-3 text-[#6B6B60] font-medium whitespace-nowrap">{i.date} · {i.time}</td>
                    <td className="py-3 px-3">
                      <select
                        value={i.status}
                        onChange={(e) => setInterviews((prev: InterviewSlot[]) => prev.map((slot) => slot.id === i.id ? { ...slot, status: e.target.value as InterviewSlot['status'] } : slot))}
                        className="px-2.5 py-1 bg-[#F6F6F0] border border-[#E6E6DC] rounded-full text-[11px] font-bold text-[#1C2111] focus:outline-none focus:border-[#4A6B1A]"
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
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

  if (tab === 'credentials') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <SectionCard className="lg:col-span-2 p-7">
          <h3 className="text-lg font-bold tracking-tight mb-1">Provision Registry</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-5">Generate fresh access credentials</p>
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-1.5">Target Account ID (Email or Username)</label>
              <input value={credAccountId} onChange={(e) => setCredAccountId(e.target.value)} placeholder="name@rakvih.in" className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-1.5">Access Token Password</label>
              <input type="password" value={credPassword} onChange={(e) => setCredPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-3 bg-[#F6F6F0] border border-[#E6E6DC] rounded-xl text-[13px] font-medium" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#8A8A7E] uppercase tracking-wide mb-2">Clearance Tier Designation</label>
              <div className="flex gap-2">
                {(['INTERNAL', 'EXTERNAL'] as const).map((t) => (
                  <button key={t} onClick={() => setCredTier(t)} className={`flex-1 py-3 rounded-xl text-[11px] font-bold border transition-all ${credTier === t ? 'bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white border-transparent shadow-sm' : 'bg-[#F6F6F0] text-[#4B4B40] border-[#E6E6DC]'}`}>
                    {t === 'INTERNAL' ? 'INTERNAL (Full System Override)' : 'EXTERNAL (Outsourced Partner Agency)'}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={handleGenerateCredential} className="w-full py-3.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[14px] rounded-xl shadow-md">Generate Access Account</button>
          </div>
        </SectionCard>

        <SectionCard className="lg:col-span-3 p-6">
          <h3 className="text-lg font-bold tracking-tight mb-4 px-1">Provisioned accounts</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Account</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Tier</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Generated</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Status</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {credentialAccounts.map((c: CredentialAccount) => (
                  <tr key={c.id}>
                    <td className="py-3 px-3 font-bold whitespace-nowrap">{c.accountId}</td>
                    <td className="py-3 px-3"><StatusPill status={c.tier} /></td>
                    <td className="py-3 px-3 text-[#6B6B60] font-medium">{c.generatedOn}</td>
                    <td className="py-3 px-3"><StatusPill status={c.status} /></td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => setCredentialAccounts((prev: CredentialAccount[]) => prev.map((acc) => acc.id === c.id ? { ...acc, status: acc.status === 'Active' ? 'Revoked' : 'Active' } : acc))}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${c.status === 'Active' ? 'bg-rose-50 hover:bg-rose-100 text-rose-700' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'}`}
                      >
                        {c.status === 'Active' ? 'Revoke' : 'Restore'}
                      </button>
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

// =============================================================================
// VENDOR — Application Journey content
// =============================================================================
function VendorContent(props: any) {
  const { tab, vendorCandidates, requirements, vendorCandidateForm, setVendorCandidateForm, addCandidate, interviews, setCandidates } = props;
  const [vendorFormError, setVendorFormError] = useState('');
  const requirementOptions = requirements.map((r: JobRequirement) => `${r.jobTitle} (${r.organization})`).filter((r: string) => r.includes('Web Full Stack'));
  const poolCap = 20;

  if (tab === 'dashboard') {
    const stats = [
      { label: 'Your Pool', value: `${vendorCandidates.length} / ${poolCap}`, sub: 'Candidates submitted', icon: '🧑‍💼' },
      { label: 'In Interview', value: vendorCandidates.filter((c: Candidate) => c.stage === 'Interview').length.toString(), sub: 'Currently under review', icon: '🗓️' },
      { label: 'Offers Made', value: vendorCandidates.filter((c: Candidate) => c.stage === 'Offer').length.toString(), sub: 'Awaiting acceptance', icon: '🤝' },
      { label: 'Joined', value: vendorCandidates.filter((c: Candidate) => c.stage === 'Joining').length.toString(), sub: 'Successful placements', icon: '✅' },
    ];
    const stages: CandidateStage[] = ['Screening', 'Interview', 'Offer', 'Joining', 'Rejected'];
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
          <h3 className="text-lg font-bold tracking-tight mb-1">Your candidates by stage</h3>
          <p className="text-[12px] text-[#6B6B60] font-medium mb-6">Progress of everyone you've submitted</p>
          <div className="h-44 flex items-end justify-between gap-4 px-2">
            {stages.map((s) => {
              const count = vendorCandidates.filter((c: Candidate) => c.stage === s).length;
              const max = Math.max(...stages.map((st) => vendorCandidates.filter((c: Candidate) => c.stage === st).length), 1);
              return (
                <div key={s} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[13px] font-extrabold">{count}</span>
                  <div className="w-full bg-[#F6F6F0] rounded-t-lg relative flex items-end" style={{ height: '75%' }}>
                    <div className="w-full bg-gradient-to-t from-[#4A6B1A] to-[#7A9A2E] rounded-t-lg opacity-85" style={{ height: `${(count / max) * 100}%` }} />
                  </div>
                  <span className="text-[10px] font-bold text-[#8A8A7E] uppercase tracking-wide text-center">{s}</span>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>
    );
  }

  if (tab === 'profile') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-5 rounded-[24px] border border-[#E6E6DC]">
          <div>
            <h3 className="text-lg font-bold tracking-tight">Manage Your Candidates</h3>
            <p className="text-[12px] text-[#6B6B60] font-medium">Add candidates one at a time, or browse everything you've uploaded so far.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-4 py-2.5 bg-[#ECEFE0] text-[#4A6B1A] rounded-full text-[12px] font-extrabold">{vendorCandidates.length} / {poolCap} Candidates</span>
            <button
              type="button"
              onClick={() => document.getElementById('vendor-submitted-candidates')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-4 py-2.5 bg-[#F6F6F0] hover:bg-[#ECEFE0] text-[#4B4B40] hover:text-[#4A6B1A] border border-[#E6E6DC] rounded-full text-[12px] font-extrabold transition-all"
            >
              View All {vendorCandidates.length}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <SectionCard className="lg:col-span-2 p-7">
            <h3 className="text-lg font-bold tracking-tight">New Candidate Profile</h3>
            <p className="text-[12px] text-[#6B6B60] font-medium mb-1">Parse a single resume into your pipeline</p>
            <p className="text-[11px] font-bold text-[#4A6B1A] mb-5">{poolCap - vendorCandidates.length} slots left</p>
            {vendorFormError && <p className="mb-4 text-rose-600 text-[12px] font-semibold bg-rose-50 border border-rose-200 px-3.5 py-2.5 rounded-xl">{vendorFormError}</p>}
            <CandidateProfileForm
              form={vendorCandidateForm}
              setForm={setVendorCandidateForm}
              requirementOptions={requirementOptions}
              restrictedPipeline
              onSubmit={() => {
                if (vendorCandidates.length >= poolCap) { setVendorFormError('Your candidate pool is full.'); return; }
                if (!vendorCandidateForm.firstName.trim() || !vendorCandidateForm.email.trim()) { setVendorFormError('Please enter the candidate\'s first name and contact email.'); return; }
                if (!vendorCandidateForm.requirement) { setVendorFormError('Please select a pipeline requirement before submitting.'); return; }
                setVendorFormError('');
                addCandidate(vendorCandidateForm, 'vendor', () => setVendorCandidateForm(blankCandidateForm));
              }}
              submitLabel="Parse & Upload Profile"
            />
          </SectionCard>

          <SectionCard className="lg:col-span-3 p-7">
            <h3 className="text-lg font-bold tracking-tight mb-5">Ingestion Preview</h3>
            <div className="space-y-3.5 text-[13px]">
              <div className="flex justify-between border-b border-[#EFEFE6] pb-2.5">
                <span className="text-[#8A8A7E] font-semibold">Candidate</span>
                <span className="font-bold">{vendorCandidateForm.firstName || vendorCandidateForm.lastName ? `${vendorCandidateForm.firstName} ${vendorCandidateForm.lastName}`.trim() : '—'}</span>
              </div>
              <div className="flex justify-between border-b border-[#EFEFE6] pb-2.5">
                <span className="text-[#8A8A7E] font-semibold">Contact</span>
                <span className="font-bold">{vendorCandidateForm.email || '—'}</span>
              </div>
              <div className="flex justify-between border-b border-[#EFEFE6] pb-2.5">
                <span className="text-[#8A8A7E] font-semibold">Experience</span>
                <span className="font-bold">{vendorCandidateForm.experienceStatus}</span>
              </div>
              <div className="flex justify-between border-b border-[#EFEFE6] pb-2.5">
                <span className="text-[#8A8A7E] font-semibold">Notice Period</span>
                <span className="font-bold">{vendorCandidateForm.noticePeriod}</span>
              </div>
              <div className="flex justify-between border-b border-[#EFEFE6] pb-2.5">
                <span className="text-[#8A8A7E] font-semibold">Expected Salary</span>
                <span className="font-bold">{vendorCandidateForm.expectedSalary || '—'}</span>
              </div>
              <div className="flex justify-between border-b border-[#EFEFE6] pb-2.5">
                <span className="text-[#8A8A7E] font-semibold">File</span>
                <span className="font-bold">{vendorCandidateForm.resumeFileName || 'No file'}</span>
              </div>
              <div className="flex justify-between border-b border-[#EFEFE6] pb-2.5">
                <span className="text-[#8A8A7E] font-semibold">Mapped Requirement</span>
                <span className="font-bold">{vendorCandidateForm.requirement || 'General pool'}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-[#8A8A7E] font-semibold">Stage on upload</span>
                <StatusPill status="Screening" />
              </div>
            </div>

            <div id="vendor-submitted-candidates" className="mt-7 pt-6 border-t border-[#E6E6DC]">
              <h4 className="font-bold text-[14px] mb-3">Your submitted candidates</h4>
              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {vendorCandidates.length === 0 ? <EmptyState icon="🗂️" title="No candidates yet" note="Submit your first profile using the form." /> : vendorCandidates.map((c: Candidate) => (
                  <div key={c.id} className="p-3.5 bg-[#F6F6F0] rounded-xl flex justify-between items-center">
                    <div>
                      <p className="font-bold text-[13px]">{c.firstName} {c.lastName}</p>
                      <p className="text-[11px] text-[#8A8A7E] font-medium">{c.requirement}</p>
                    </div>
                    <StatusPill status={c.stage} />
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    );
  }

  if (tab === 'interview-details') {
    return (
      <SectionCard className="p-6">
        <div className="mb-4 px-1">
          <p className="text-[13px] text-[#6B6B60] font-medium">Track the evaluation status and review stages of candidates submitted through your account.</p>
        </div>
        {vendorCandidates.length === 0 ? (
          <EmptyState icon="🗓️" title="No candidates in evaluation" note="Interview status will appear here once you submit candidates." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="text-[#8A8A7E] border-b border-[#E6E6DC]">
                <tr>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Candidate</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Requirement</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Interview Slot</th>
                  <th className="pb-3 px-3 font-bold uppercase text-[10px] tracking-wide">Current Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE6]">
                {vendorCandidates.map((c: Candidate) => {
                  const iv = interviews.find((i: InterviewSlot) => i.candidateName === `${c.firstName} ${c.lastName}`);
                  return (
                    <tr key={c.id}>
                      <td className="py-3 px-3 font-bold whitespace-nowrap">{c.firstName} {c.lastName}</td>
                      <td className="py-3 px-3 text-[#6B6B60] font-medium max-w-[180px] truncate">{c.requirement}</td>
                      <td className="py-3 px-3 text-[#6B6B60] font-medium whitespace-nowrap">{iv ? `${iv.date} · ${iv.time}` : 'Not scheduled'}</td>
                      <td className="py-3 px-3"><StatusPill status={c.stage} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    );
  }

  if (tab === 'onboarding') {
    const offerCandidates = vendorCandidates.filter((c: Candidate) => c.stage === 'Offer');
    return (
      <div className="space-y-4">
        <SectionCard className="p-6">
          <p className="text-[13px] text-[#6B6B60] font-medium">Candidates currently sitting in the Offer stage. Once an offer is accepted, the record moves on to Joining and drops off this list.</p>
        </SectionCard>

        {offerCandidates.length === 0 ? (
          <SectionCard className="p-6"><EmptyState icon="🤝" title="No pending offers" note="Candidates who reach the offer stage will appear here." /></SectionCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {offerCandidates.map((c: Candidate) => (
              <SectionCard key={c.id} className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <img src={avatarUrl(`${c.firstName} ${c.lastName}`)} className="w-10 h-10 rounded-full" />
                    <div>
                      <p className="font-bold text-[14px]">{c.firstName} {c.lastName}</p>
                      <p className="text-[11px] text-[#8A8A7E] font-medium">{c.requirement}</p>
                    </div>
                  </div>
                  <StatusPill status="Offer" />
                </div>
                <p className="text-[12px] text-[#6B6B60] font-medium mb-4">Expected CTC: {c.expectedSalary}</p>
                <button
                  onClick={() => setCandidates((prev: Candidate[]) => prev.map((x) => x.id === c.id ? { ...x, stage: 'Joining' } : x))}
                  className="w-full py-2.5 bg-gradient-to-r from-[#4A6B1A] to-[#7A9A2E] text-white font-bold text-[12px] rounded-xl shadow-sm"
                >
                  Mark Offer Accepted → Move to Joining
                </button>
              </SectionCard>
            ))}
          </div>
        )}
      </div>
    );
  }

  return null;
}
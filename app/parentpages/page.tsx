'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  SchoolPortalShell,
  SurfaceCard,
  KpiCard,
  ProgressRing,
  ModalShell,
  NavGroup,
  StatusChip,
  useSchoolTheme,
  useSchoolToasts,
  fieldClass,
  primaryButtonClass,
  secondaryButtonClass,
  filterPillClass,
  tableHeaderClass,
  tableRowClass,
  resolvePalette,
} from '@/components/school/SchoolShell';
import { SchoolIcon } from '@/components/school/SchoolIcons';

interface HomeworkTask {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
  status: 'Pending' | 'Submitted';
}

interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image: string;
  date: string;
}

const TAB_META: Record<string, string> = {
  Dashboard: 'Student Overview',
  'Student Profile': 'Student Profile',
  Homework: 'Homework',
  Attendance: 'Attendance',
  'School Gallery': 'School Gallery',
  'Class Time Table': 'Class Timetable',
  'Exam Time Table': 'Exam Datesheet',
  'Exam Syllabus': 'Exam Syllabus',
  'Report Card': 'Report Card',
  'Annual Calendar': 'Annual Calendar',
  'Fee Details': 'Fees & Payments',
  Transport: 'School Transport',
  Notice: 'School Notices',
  'Contact School': 'Contact School',
};

export default function StudentPortal() {
  const router = useRouter();
  const { theme, toggleTheme, isDark } = useSchoolTheme('dark');
  const { toasts, pushToast, dismissToast } = useSchoolToasts();
  const accent = 'chancellery' as const;
  const pal = resolvePalette(accent);

  const [activeTab, setActiveTab] = useState('Dashboard');

  const [studentProfile] = useState({
    name: 'Aarav Sharma',
    admissionNo: 'PRAS-2026-1042',
    grade: '10th Grade',
    section: 'Section A',
    rollNo: '101',
    parentName: 'Mr. Rajesh Sharma',
    email: 'aarav.sharma@school.com',
    phone: '+91 98765 12345',
    address: '#12, Green Valley Layout, Bengaluru - 560100',
  });

  const [homeworkList, setHomeworkList] = useState<HomeworkTask[]>([
    { id: '1', subject: 'Mathematics', title: 'Quadratic Equations Exercise 4.2', dueDate: '2026-08-18', status: 'Pending' },
    { id: '2', subject: 'Physics', title: 'Light Reflection Numericals Q1-Q10', dueDate: '2026-08-19', status: 'Submitted' },
    { id: '3', subject: 'English', title: 'Letter to Editor Practice Assignment', dueDate: '2026-08-21', status: 'Pending' },
  ]);
  const [hwFilter, setHwFilter] = useState<'All' | 'Pending' | 'Submitted'>('All');

  const [attendanceRecords] = useState([
    { date: '2026-08-12', day: 'Wednesday', status: 'Present', remarks: 'On Time (08:12 AM)' },
    { date: '2026-08-11', day: 'Tuesday', status: 'Present', remarks: 'On Time (08:15 AM)' },
    { date: '2026-08-10', day: 'Monday', status: 'Present', remarks: 'On Time (08:09 AM)' },
    { date: '2026-08-07', day: 'Friday', status: 'Present', remarks: 'On Time (08:14 AM)' },
  ]);

  const [timetable] = useState([
    { day: 'Monday', p1: 'Mathematics', p2: 'Physics', p3: 'English', p4: 'Chemistry', p5: 'Computer Science' },
    { day: 'Tuesday', p1: 'Biology', p2: 'Mathematics', p3: 'Social Science', p4: 'Hindi', p5: 'Physical Education' },
    { day: 'Wednesday', p1: 'English', p2: 'Chemistry', p3: 'Physics', p4: 'Mathematics', p5: 'Library' },
    { day: 'Thursday', p1: 'Mathematics', p2: 'Social Science', p3: 'Biology', p4: 'English', p5: 'Art & Craft' },
    { day: 'Friday', p1: 'Physics', p2: 'Mathematics', p3: 'Hindi', p4: 'Computer Science', p5: 'Sports' },
  ]);

  const [examTimetable] = useState([
    { date: '01 Sept 2026', subject: 'Mathematics', time: '09:00 AM - 12:00 PM', room: 'Block A • Hall 1' },
    { date: '03 Sept 2026', subject: 'Science (Physics, Chem, Bio)', time: '09:00 AM - 12:00 PM', room: 'Block A • Hall 2' },
    { date: '05 Sept 2026', subject: 'Social Science', time: '09:00 AM - 12:00 PM', room: 'Block A • Hall 1' },
    { date: '07 Sept 2026', subject: 'English Language & Lit', time: '09:00 AM - 12:00 PM', room: 'Block B • Hall 3' },
    { date: '08 Sept 2026', subject: 'Second Language (Hindi/Kannada)', time: '09:00 AM - 12:00 PM', room: 'Block B • Hall 3' },
  ]);

  const [feeDetails, setFeeDetails] = useState({
    totalFee: 35000,
    paidAmount: 25000,
    dueAmount: 10000,
    dueDate: '30 Sept 2026',
    status: 'Partially Paid',
  });
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payMethod, setPayMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');

  const [notices] = useState([
    { id: '1', title: 'Mid-Term Examination Schedule Released', date: 'August 10, 2026', tag: 'Exams', desc: 'Examinations commence from September 1st, 2026. Hall tickets will be issued by class teachers.' },
    { id: '2', title: 'Independence Day Celebrations', date: 'August 13, 2026', tag: 'Cultural', desc: 'All students must report to school by 08:00 AM in formal white uniform on August 15.' },
  ]);

  const [galleryItems] = useState<GalleryItem[]>([
    { id: 'g1', title: 'Annual Sports Meet 2026', category: 'Sports', date: 'Jan 2026', image: 'https://images.unsplash.com/photo-1576267423445-b2e0074d68a4?auto=format&fit=crop&q=80&w=600' },
    { id: 'g2', title: 'Science Exhibition', category: 'Academics', date: 'Mar 2026', image: 'https://images.unsplash.com/photo-1567168544813-cc03465b4fa8?auto=format&fit=crop&q=80&w=600' },
    { id: 'g3', title: 'Independence Day Practice', category: 'Cultural', date: 'Aug 2026', image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=600' },
    { id: 'g4', title: 'Cultural Fest', category: 'Cultural', date: 'Apr 2026', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=600' },
    { id: 'g5', title: 'Library & Computer Lab', category: 'Campus', date: 'Jun 2026', image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=600' },
    { id: 'g6', title: 'School Athletics Track', category: 'Sports', date: 'Jul 2026', image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&q=80&w=600' },
  ]);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);

  const [revisionChecked, setRevisionChecked] = useState<Record<string, boolean>>({
    m1: true,
    m2: true,
    m3: false,
    m4: false,
    s1: true,
    s2: false,
    s3: false,
  });

  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [sentMessages, setSentMessages] = useState<{ id: string; subject: string; date: string; status: string }[]>([
    { id: 'm1', subject: 'Request for Bus Route Pickup Verification', date: 'Aug 05, 2026', status: 'Replied' },
  ]);

  const pendingHomeworkCount = homeworkList.filter((h) => h.status === 'Pending').length;
  const feePaidPct = Math.round((feeDetails.paidAmount / feeDetails.totalFee) * 100);

  const reportScores = [
    { subject: 'Mathematics', max: 50, obtained: 45, grade: 'A+' },
    { subject: 'Science', max: 50, obtained: 42, grade: 'A' },
    { subject: 'Social Science', max: 50, obtained: 40, grade: 'A' },
    { subject: 'English', max: 50, obtained: 46, grade: 'A+' },
  ];
  const overallReportPct = Math.round(
    (reportScores.reduce((a, b) => a + b.obtained, 0) / reportScores.reduce((a, b) => a + b.max, 0)) * 100
  );

  const navGroups: NavGroup[] = [
    {
      title: 'Overview',
      items: [
        { id: 'Dashboard', label: 'Dashboard', icon: 'dashboard' },
        { id: 'Student Profile', label: 'Student Profile', icon: 'profile' },
      ],
    },
    {
      title: 'Academics',
      items: [
        { id: 'Homework', label: 'Homework', icon: 'homework', badge: pendingHomeworkCount || undefined },
        { id: 'Attendance', label: 'Attendance', icon: 'attendance' },
        { id: 'Class Time Table', label: 'Class Time Table', icon: 'timetable' },
        { id: 'Exam Time Table', label: 'Exam Time Table', icon: 'examTimetable' },
        { id: 'Exam Syllabus', label: 'Exam Syllabus', icon: 'syllabus' },
        { id: 'Report Card', label: 'Report Card', icon: 'reportCard' },
      ],
    },
    {
      title: 'Campus & Services',
      items: [
        { id: 'Fee Details', label: 'Fee Details', icon: 'feeManagement' },
        { id: 'Transport', label: 'Transport', icon: 'transport' },
        { id: 'School Gallery', label: 'School Gallery', icon: 'gallery' },
        { id: 'Annual Calendar', label: 'Annual Calendar', icon: 'calendar' },
      ],
    },
    {
      title: 'Communication',
      items: [
        { id: 'Notice', label: 'Notices', icon: 'notices', badge: notices.length },
        { id: 'Contact School', label: 'Contact School', icon: 'contact' },
      ],
    },
  ];

  const pageTitle = TAB_META[activeTab] || activeTab;
  const primaryBtn = primaryButtonClass(accent);
  const secondaryBtn = secondaryButtonClass(isDark);
  const linkColor = isDark ? pal.primaryTextDark : pal.primaryTextLight;

  const submitHomework = (hw: HomeworkTask) => {
    setHomeworkList(homeworkList.map((item) => (item.id === hw.id ? { ...item, status: 'Submitted' } : item)));
    pushToast('Homework submitted', `${hw.subject}: ${hw.title}`);
  };

  return (
    <SchoolPortalShell
      portalName="Family Horizon"
      schoolTitle="Rakvih Academy"
      subtitle="Student & Parent"
      roleBadge={`Roll #${studentProfile.rollNo}`}
      userName={studentProfile.name}
      userMeta={`${studentProfile.grade} • ${studentProfile.section}`}
      userInitials="AS"
      accent={accent}
      theme={theme}
      onToggleTheme={toggleTheme}
      navGroups={navGroups}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      activeTitle={pageTitle}
      onLogout={() => router.push('/')}
      toasts={toasts}
      onDismissToast={dismissToast}
      notifications={notices.map((n) => ({ id: n.id, title: n.title, time: n.date, tag: n.tag }))}
      headerRight={
        <span className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${isDark ? pal.pillDark : pal.pillLight}`}>
          <SchoolIcon name="award" className="w-3.5 h-3.5" />
          {studentProfile.admissionNo}
        </span>
      }
    >
      {/* 1. DASHBOARD */}
      {activeTab === 'Dashboard' && (
        <div className="space-y-6">
          <div className={`rounded-[26px] border p-6 sm:p-8 relative overflow-hidden shadow-xs ${isDark ? pal.heroDark : pal.heroLight}`}>
            <div className={`pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full blur-3xl ${pal.heroOrbA}`} />
            <div className={`pointer-events-none absolute right-24 -bottom-20 w-56 h-56 rounded-full blur-3xl ${pal.heroOrbB}`} />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-2xl">
                <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold border ${isDark ? pal.pillDark : pal.pillLight}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6D28D9] animate-pulse" />
                  {studentProfile.grade} — {studentProfile.section} • Guardian: {studentProfile.parentName}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Welcome, {studentProfile.name}</h2>
                <p className="text-sm opacity-70 leading-relaxed">
                  {pendingHomeworkCount > 0
                    ? `You have ${pendingHomeworkCount} pending homework tasks and mid-term exams starting September 1st.`
                    : 'All homework tasks are submitted! Keep up the great momentum.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border ${isDark ? 'bg-white/[0.05] border-white/10' : 'bg-white/85 border-black/[0.06]'}`}>
                  <ProgressRing percentage={overallReportPct} size={56} stroke={6} color={pal.ringHex} isDark={isDark} />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider opacity-55">Academic Avg</p>
                    <p className="text-sm font-bold">Grade A+</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {feeDetails.dueAmount > 0 && (
                    <button type="button" onClick={() => setIsPayModalOpen(true)} className={primaryBtn}>
                      <SchoolIcon name="feeManagement" className="w-4 h-4" />
                      Pay Fee Due (₹{feeDetails.dueAmount.toLocaleString()})
                    </button>
                  )}
                  <button type="button" onClick={() => setActiveTab('Report Card')} className={secondaryBtn}>
                    <SchoolIcon name="reportCard" className="w-4 h-4" />
                    Report Card
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard isDark={isDark} label="Attendance Rate" value="96.5%" subtext="4 consecutive days on time" trend="Excellent" icon="attendance" tone="violet" spark={[92, 94, 95, 96, 97, 96, 97]} />
            <KpiCard isDark={isDark} label="Pending Homework" value={`${pendingHomeworkCount} Tasks`} subtext={`${homeworkList.length} total assigned`} trend={pendingHomeworkCount === 0 ? 'Clear' : 'Action'} icon="homework" tone="rose" spark={[60, 50, 70, 40, 60, 40, 35]} />
            <KpiCard isDark={isDark} label="Fee Balance Due" value={`₹${feeDetails.dueAmount.toLocaleString()}`} subtext={`Due by ${feeDetails.dueDate}`} trend={feeDetails.dueAmount === 0 ? 'Settled' : 'Partial'} icon="feeManagement" tone="blue" spark={[30, 50, 65, 71, 71, 71, feePaidPct]} />
            <KpiCard isDark={isDark} label="Term Avg Score" value={`${overallReportPct}%`} subtext="Across 4 core subjects" trend="Grade A+" icon="award" tone="emerald" spark={[78, 82, 84, 85, 86, 87, overallReportPct]} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <SurfaceCard isDark={isDark} accent={accent} className="lg:col-span-2 overflow-hidden">
              <div className={`px-6 py-4 border-b flex items-center justify-between ${isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
                <div>
                  <h3 className="text-base font-bold">Homework Action Queue</h3>
                  <p className="text-xs opacity-60 mt-0.5">Submit pending tasks directly or open Homework tab</p>
                </div>
                <button type="button" onClick={() => setActiveTab('Homework')} className={`text-xs font-semibold hover:underline cursor-pointer ${linkColor}`}>
                  All Tasks →
                </button>
              </div>
              <div className="p-5 space-y-3">
                {homeworkList.map((hw) => (
                  <div
                    key={hw.id}
                    className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isDark ? 'bg-black/20 border-white/10' : 'bg-black/[0.02] border-black/[0.06]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <StatusChip label={hw.subject} tone="info" isDark={isDark} />
                        <span className="text-[11px] font-mono opacity-55">Due {hw.dueDate}</span>
                      </div>
                      <p className="text-sm font-bold">{hw.title}</p>
                    </div>
                    {hw.status === 'Pending' ? (
                      <button type="button" onClick={() => submitHomework(hw)} className={primaryBtn}>
                        <SchoolIcon name="check" className="w-3.5 h-3.5" />
                        Mark Submitted
                      </button>
                    ) : (
                      <StatusChip label="Submitted ✓" tone="success" isDark={isDark} />
                    )}
                  </div>
                ))}
              </div>
            </SurfaceCard>

            <div className="space-y-5">
              <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider opacity-55">Academic Standing</p>
                  <h3 className="text-lg font-bold">{overallReportPct}% Overall</h3>
                  <button type="button" onClick={() => setActiveTab('Report Card')} className={`text-xs font-semibold hover:underline cursor-pointer ${linkColor}`}>
                    Inspect Transcript →
                  </button>
                </div>
                <ProgressRing percentage={overallReportPct} size={86} stroke={8} color={pal.ringHex} label="GPA" isDark={isDark} />
              </SurfaceCard>

              <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider opacity-55">Upcoming Exams</h3>
                  <button type="button" onClick={() => setActiveTab('Exam Time Table')} className={`text-xs font-semibold hover:underline cursor-pointer ${linkColor}`}>
                    Datesheet
                  </button>
                </div>
                {examTimetable.slice(0, 3).map((ex) => (
                  <div key={ex.subject} className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-xs ${isDark ? 'bg-black/20 border-white/10' : 'bg-black/[0.02] border-black/[0.06]'}`}>
                    <div className="min-w-0">
                      <p className="font-bold truncate">{ex.subject}</p>
                      <p className="text-[11px] opacity-55">{ex.time}</p>
                    </div>
                    <span className={`font-mono text-[11px] font-bold shrink-0 ${isDark ? 'text-[#C4B5FD]' : 'text-[#6D28D9]'}`}>{ex.date}</span>
                  </div>
                ))}
              </SurfaceCard>
            </div>
          </div>
        </div>
      )}

      {/* 2. STUDENT PROFILE */}
      {activeTab === 'Student Profile' && (
        <SurfaceCard isDark={isDark} accent={accent} className="p-6 sm:p-8 max-w-3xl space-y-6">
          <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b ${isDark ? 'border-white/10' : 'border-black/[0.07]'}`}>
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-2xl ${pal.brandEmblem} text-xl font-extrabold flex items-center justify-center shadow-lg`}>
                AS
              </div>
              <div>
                <h3 className="text-xl font-bold">{studentProfile.name}</h3>
                <p className="text-xs opacity-60 mt-0.5">{studentProfile.grade} — {studentProfile.section} • Roll #{studentProfile.rollNo}</p>
              </div>
            </div>
            <StatusChip label={studentProfile.admissionNo} tone="success" isDark={isDark} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {[
              { label: 'Full Name', value: studentProfile.name },
              { label: 'Admission Number', value: studentProfile.admissionNo, mono: true },
              { label: 'Grade & Section', value: `${studentProfile.grade} — ${studentProfile.section}` },
              { label: 'Roll Number', value: studentProfile.rollNo },
              { label: 'Parent / Guardian', value: studentProfile.parentName },
              { label: 'Contact Phone', value: studentProfile.phone },
            ].map((item) => (
              <div key={item.label} className={`p-4 rounded-2xl border ${isDark ? 'bg-black/20 border-white/10' : 'bg-black/[0.02] border-black/[0.06]'}`}>
                <span className="text-[11px] uppercase tracking-wider font-bold opacity-50 block">{item.label}</span>
                <span className={`font-semibold mt-1 block ${item.mono ? 'font-mono text-xs' : ''}`}>{item.value}</span>
              </div>
            ))}
            <div className={`sm:col-span-2 p-4 rounded-2xl border ${isDark ? 'bg-black/20 border-white/10' : 'bg-black/[0.02] border-black/[0.06]'}`}>
              <span className="text-[11px] uppercase tracking-wider font-bold opacity-50 block">Residential Address</span>
              <span className="font-semibold mt-1 block">{studentProfile.address}</span>
            </div>
          </div>
        </SurfaceCard>
      )}

      {/* 3. HOMEWORK */}
      {activeTab === 'Homework' && (
        <div className="space-y-5">
          <SurfaceCard isDark={isDark} accent={accent} className="p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {(['All', 'Pending', 'Submitted'] as const).map((f) => (
                <button key={f} type="button" onClick={() => setHwFilter(f)} className={filterPillClass(hwFilter === f, isDark, accent)}>
                  {f}
                </button>
              ))}
            </div>
            <span className="text-xs opacity-60 font-semibold">
              {pendingHomeworkCount} Pending • {homeworkList.length - pendingHomeworkCount} Submitted
            </span>
          </SurfaceCard>

          <div className="space-y-3">
            {homeworkList
              .filter((h) => (hwFilter === 'All' ? true : h.status === hwFilter))
              .map((hw) => (
                <SurfaceCard key={hw.id} isDark={isDark} accent={accent} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <StatusChip label={hw.subject} tone="info" isDark={isDark} />
                      <span className="text-xs font-mono opacity-55">Due: {hw.dueDate}</span>
                    </div>
                    <h4 className="font-bold text-base">{hw.title}</h4>
                  </div>
                  {hw.status === 'Submitted' ? (
                    <StatusChip label="Completed ✓" tone="success" isDark={isDark} />
                  ) : (
                    <button type="button" onClick={() => submitHomework(hw)} className={primaryBtn}>
                      <SchoolIcon name="check" className="w-4 h-4" />
                      Mark as Submitted
                    </button>
                  )}
                </SurfaceCard>
              ))}
          </div>
        </div>
      )}

      {/* 4. ATTENDANCE */}
      {activeTab === 'Attendance' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col items-center justify-center text-center space-y-4">
            <ProgressRing percentage={96.5} size={132} stroke={10} color={pal.ringHex} label="PRESENT" isDark={isDark} />
            <div>
              <h3 className="text-lg font-bold">96.5% Attendance</h3>
              <p className="text-xs opacity-60 mt-1">No unexcused absences recorded this month.</p>
            </div>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="lg:col-span-2 p-6 space-y-4">
            <h3 className="text-base font-bold">Recent Check-In Log</h3>
            <div className="space-y-3">
              {attendanceRecords.map((att) => (
                <div key={att.date} className={`p-4 rounded-2xl border flex items-center justify-between ${isDark ? 'bg-black/20 border-white/10' : 'bg-black/[0.02] border-black/[0.06]'}`}>
                  <div>
                    <p className="font-bold text-sm">{att.date}</p>
                    <p className="text-xs opacity-55">{att.day}</p>
                  </div>
                  <StatusChip label={`${att.status} • ${att.remarks}`} tone="success" isDark={isDark} />
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* 5. SCHOOL GALLERY */}
      {activeTab === 'School Gallery' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {galleryItems.map((item) => (
              <SurfaceCard key={item.id} isDark={isDark} accent={accent} className="overflow-hidden group">
                <button type="button" onClick={() => setSelectedPhoto(item)} className="w-full text-left cursor-pointer">
                  <div className="relative h-48 overflow-hidden bg-violet-950/20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-[11px] font-semibold">
                      {item.category}
                    </span>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <p className="text-[11px] text-violet-200 font-mono">{item.date}</p>
                      <h4 className="font-bold text-sm">{item.title}</h4>
                    </div>
                  </div>
                </button>
              </SurfaceCard>
            ))}
          </div>

          <ModalShell
            open={Boolean(selectedPhoto)}
            onClose={() => setSelectedPhoto(null)}
            title={selectedPhoto?.title || ''}
            subtitle={`${selectedPhoto?.category || ''} • ${selectedPhoto?.date || ''}`}
            isDark={isDark}
            accent={accent}
          >
            {selectedPhoto && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={selectedPhoto.image} alt={selectedPhoto.title} className="w-full h-72 object-cover rounded-2xl" />
            )}
          </ModalShell>
        </div>
      )}

      {/* 6. CLASS TIME TABLE */}
      {activeTab === 'Class Time Table' && (
        <SurfaceCard isDark={isDark} accent={accent} className="overflow-hidden">
          <div className={`px-6 py-4 border-b ${isDark ? 'border-white/10' : 'border-black/[0.06]'}`}>
            <h3 className="text-base font-bold">Weekly Class Timetable (10th A)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className={tableHeaderClass(isDark)}>
                <tr>
                  <th className="px-6 py-3.5 font-bold">Day</th>
                  <th className="px-6 py-3.5 font-bold">Period 1</th>
                  <th className="px-6 py-3.5 font-bold">Period 2</th>
                  <th className="px-6 py-3.5 font-bold">Period 3</th>
                  <th className="px-6 py-3.5 font-bold">Period 4</th>
                  <th className="px-6 py-3.5 font-bold">Period 5</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
                {timetable.map((t) => (
                  <tr key={t.day} className={tableRowClass(isDark)}>
                    <td className="px-6 py-4 font-bold">{t.day}</td>
                    {[t.p1, t.p2, t.p3, t.p4, t.p5].map((sub, i) => (
                      <td key={i} className="px-6 py-4">
                        <StatusChip label={sub} tone={i < 2 ? 'success' : 'neutral'} isDark={isDark} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SurfaceCard>
      )}

      {/* 7. EXAM TIME TABLE */}
      {activeTab === 'Exam Time Table' && (
        <div className="space-y-3 max-w-3xl">
          {examTimetable.map((e) => (
            <SurfaceCard key={e.subject} isDark={isDark} accent={accent} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-base">{e.subject}</h4>
                <p className="text-xs opacity-60 mt-0.5">{e.time} • {e.room}</p>
              </div>
              <StatusChip label={e.date} tone="info" isDark={isDark} />
            </SurfaceCard>
          ))}
        </div>
      )}

      {/* 8. EXAM SYLLABUS */}
      {activeTab === 'Exam Syllabus' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              subject: 'Mathematics',
              chapters: [
                { id: 'm1', text: 'Real Numbers (Chapter 1)' },
                { id: 'm2', text: 'Polynomials & Linear Equations (Chapters 2 & 3)' },
                { id: 'm3', text: 'Quadratic Equations (Chapter 4)' },
                { id: 'm4', text: 'Arithmetic Progressions (Chapter 5)' },
              ],
            },
            {
              subject: 'Science',
              chapters: [
                { id: 's1', text: 'Light: Reflection and Refraction' },
                { id: 's2', text: 'Chemical Reactions and Equations' },
                { id: 's3', text: 'Life Processes (Biology)' },
              ],
            },
          ].map((sec) => {
            const done = sec.chapters.filter((c) => revisionChecked[c.id]).length;
            const pct = Math.round((done / sec.chapters.length) * 100);
            return (
              <SurfaceCard key={sec.subject} isDark={isDark} accent={accent} className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className={`text-base font-bold ${linkColor}`}>{sec.subject}</h3>
                  <span className="text-xs font-bold opacity-60">{pct}% Revised</span>
                </div>
                <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-black/[0.06]'}`}>
                  <div className="h-full rounded-full bg-[#6D28D9] transition-all duration-300" style={{ width: `${pct}%` }} />
                </div>
                <div className="space-y-2.5">
                  {sec.chapters.map((ch) => {
                    const checked = Boolean(revisionChecked[ch.id]);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setRevisionChecked({ ...revisionChecked, [ch.id]: !checked })}
                        className={`w-full p-3.5 rounded-2xl border flex items-center justify-between text-xs font-semibold text-left cursor-pointer transition-all ${
                          checked
                            ? isDark
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : isDark
                              ? 'bg-black/20 border-white/10'
                              : 'bg-black/[0.02] border-black/[0.07]'
                        }`}
                      >
                        <span>{ch.text}</span>
                        <span className={`w-5 h-5 rounded-md flex items-center justify-center border ${checked ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-current/30 text-transparent'}`}>
                          <SchoolIcon name="check" className="w-3 h-3" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}

      {/* 9. REPORT CARD */}
      {activeTab === 'Report Card' && (
        <div className="space-y-6 max-w-3xl">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${linkColor}`}>Term 1 Evaluation</span>
              <h3 className="text-xl font-bold">{studentProfile.name} — Term Report Card</h3>
              <p className="text-xs opacity-60">Aggregate Score: {reportScores.reduce((a, b) => a + b.obtained, 0)} / 200 ({overallReportPct}%)</p>
            </div>
            <div className="flex items-center gap-4">
              <ProgressRing percentage={overallReportPct} size={84} stroke={8} color={pal.ringHex} label="SCORE" isDark={isDark} />
              <button
                type="button"
                onClick={() => pushToast('Transcript downloaded', 'Term 1 Report Card saved as PDF.')}
                className={secondaryBtn}
              >
                <SchoolIcon name="download" className="w-4 h-4" />
                Export
              </button>
            </div>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-4">
            {reportScores.map((r) => {
              const pct = Math.round((r.obtained / r.max) * 100);
              return (
                <div key={r.subject} className={`p-4 rounded-2xl border space-y-2.5 ${isDark ? 'bg-black/20 border-white/10' : 'bg-black/[0.02] border-black/[0.06]'}`}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold">{r.subject}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold">{r.obtained} / {r.max}</span>
                      <StatusChip label={r.grade} tone="success" isDark={isDark} />
                    </div>
                  </div>
                  <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-black/[0.07]'}`}>
                    <div className="h-full rounded-full bg-[#6D28D9]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </SurfaceCard>
        </div>
      )}

      {/* 10. ANNUAL CALENDAR */}
      {activeTab === 'Annual Calendar' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl">
          {[
            { title: 'Mid-Term Examinations', date: 'Sept 01 - Sept 08, 2026', badge: 'Exam', tone: 'warning' as const },
            { title: 'Dussehra Vacation', date: 'Oct 12 - Oct 20, 2026', badge: 'Holiday', tone: 'success' as const },
            { title: 'Annual Sports Meet', date: 'Nov 14, 2026', badge: 'Sports', tone: 'info' as const },
            { title: 'Final Examinations', date: 'March 10 - March 25, 2027', badge: 'Exam', tone: 'danger' as const },
          ].map((item) => (
            <SurfaceCard key={item.title} isDark={isDark} accent={accent} className="p-6 space-y-3">
              <StatusChip label={item.badge} tone={item.tone} isDark={isDark} />
              <h4 className="text-base font-bold">{item.title}</h4>
              <p className="text-xs font-mono opacity-60">{item.date}</p>
            </SurfaceCard>
          ))}
        </div>
      )}

      {/* 11. FEE DETAILS */}
      {activeTab === 'Fee Details' && (
        <div className="space-y-6 max-w-3xl">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold">Annual Tuition Ledger</h3>
                <p className="text-xs opacity-60">Due Date: {feeDetails.dueDate}</p>
              </div>
              <StatusChip label={feeDetails.status} tone={feeDetails.dueAmount === 0 ? 'success' : 'warning'} isDark={isDark} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="opacity-60">Payment Progress</span>
                <span className={linkColor}>{feePaidPct}% Paid</span>
              </div>
              <div className={`h-3 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-black/[0.06]'}`}>
                <div className="h-full rounded-full bg-[#6D28D9] transition-all duration-500" style={{ width: `${feePaidPct}%` }} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-black/20 border-white/10' : 'bg-black/[0.02] border-black/[0.06]'}`}>
                <span className="opacity-60 block">Total Annual Fee</span>
                <span className="text-xl font-bold mt-1 block">₹{feeDetails.totalFee.toLocaleString()}</span>
              </div>
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-black/20 border-white/10' : 'bg-black/[0.02] border-black/[0.06]'}`}>
                <span className="opacity-60 block">Amount Paid</span>
                <span className={`text-xl font-bold mt-1 block ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>₹{feeDetails.paidAmount.toLocaleString()}</span>
              </div>
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-black/20 border-white/10' : 'bg-black/[0.02] border-black/[0.06]'}`}>
                <span className="opacity-60 block">Balance Due</span>
                <span className={`text-xl font-bold mt-1 block ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>₹{feeDetails.dueAmount.toLocaleString()}</span>
              </div>
            </div>

            {feeDetails.dueAmount > 0 ? (
              <button type="button" onClick={() => setIsPayModalOpen(true)} className={`${primaryBtn} w-full py-3`}>
                <SchoolIcon name="feeManagement" className="w-4 h-4" />
                Pay Balance ₹{feeDetails.dueAmount.toLocaleString()} Online
              </button>
            ) : (
              <div className={`p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-center ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                All annual fees are settled in full. Thank you!
              </div>
            )}
          </SurfaceCard>
        </div>
      )}

      {/* Fee Payment Modal */}
      <ModalShell
        open={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title="Secure Fee Checkout"
        subtitle={`Student: ${studentProfile.name} (${studentProfile.admissionNo})`}
        isDark={isDark}
        accent={accent}
      >
        <div className="space-y-5">
          <div className={`p-4 rounded-2xl border flex items-center justify-between ${isDark ? 'bg-black/25 border-white/10' : 'bg-black/[0.025] border-black/[0.07]'}`}>
            <span className="text-xs font-semibold opacity-65">Payable Balance</span>
            <span className={`text-2xl font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>₹{feeDetails.dueAmount.toLocaleString()}</span>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-semibold opacity-65">Payment Method</label>
            <div className="grid grid-cols-3 gap-2.5">
              {(['UPI', 'Card', 'NetBanking'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPayMethod(m)}
                  className={filterPillClass(payMethod === m, isDark, accent)}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setIsPayModalOpen(false)} className={secondaryBtn}>Cancel</button>
            <button
              type="button"
              onClick={() => {
                const paidNow = feeDetails.dueAmount;
                setFeeDetails({ ...feeDetails, paidAmount: feeDetails.totalFee, dueAmount: 0, status: 'Paid in Full' });
                setIsPayModalOpen(false);
                pushToast('Payment successful', `₹${paidNow.toLocaleString()} paid via ${payMethod}. Receipt generated.`);
              }}
              className={primaryBtn}
            >
              Confirm &amp; Pay
            </button>
          </div>
        </div>
      </ModalShell>

      {/* 12. TRANSPORT */}
      {activeTab === 'Transport' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <StatusChip label="Active Bus Pass" tone="success" isDark={isDark} />
              <span className="font-mono text-xs font-bold opacity-60">KA 01 F 4589</span>
            </div>
            <h3 className="text-lg font-bold">Route #102 — North Zone</h3>
            <div className="space-y-3 text-xs pt-2">
              {[
                { label: 'Assigned Driver', value: 'Mr. Munirathnam (+91 94480 12345)' },
                { label: 'Morning Pickup Stop', value: 'Green Valley Circle (07:45 AM)' },
                { label: 'Afternoon Drop Time', value: '03:55 PM' },
              ].map((row) => (
                <div key={row.label} className={`p-3.5 rounded-xl border flex justify-between gap-3 ${isDark ? 'bg-black/20 border-white/10' : 'bg-black/[0.02] border-black/[0.06]'}`}>
                  <span className="opacity-60">{row.label}</span>
                  <span className="font-semibold text-right">{row.value}</span>
                </div>
              ))}
            </div>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-4">
            <h3 className="text-base font-bold">Morning Route Milestones</h3>
            <div className="space-y-4 pl-2">
              {[
                { stop: 'Depot Departure', time: '07:15 AM', done: true },
                { stop: 'Hebbal Flyover Junction', time: '07:30 AM', done: true },
                { stop: 'Green Valley Circle (Your Stop)', time: '07:45 AM', active: true },
                { stop: 'Rakvih Academy Campus Gate', time: '08:10 AM', done: false },
              ].map((st) => (
                <div key={st.stop} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-3 h-3 rounded-full shrink-0 ${
                        st.active
                          ? 'bg-[#7C3AED] ring-4 ring-[#7C3AED]/20'
                          : st.done
                            ? 'bg-emerald-500'
                            : 'bg-gray-400/50'
                      }`}
                    />
                    <span className={st.active ? `font-bold ${isDark ? 'text-[#C4B5FD]' : 'text-[#6D28D9]'}` : 'font-medium'}>{st.stop}</span>
                  </div>
                  <span className="font-mono opacity-60">{st.time}</span>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* 13. NOTICE */}
      {activeTab === 'Notice' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl">
          {notices.map((n) => (
            <SurfaceCard key={n.id} isDark={isDark} accent={accent} className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <StatusChip label={n.tag} tone="success" isDark={isDark} />
                <span className="text-xs font-mono opacity-60">{n.date}</span>
              </div>
              <h4 className="text-base font-bold">{n.title}</h4>
              <p className="text-xs opacity-70 leading-relaxed">{n.desc}</p>
            </SurfaceCard>
          ))}
        </div>
      )}

      {/* 14. CONTACT SCHOOL */}
      {activeTab === 'Contact School' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold">Send Inquiry or Leave Application</h3>
              <p className="text-xs opacity-60 mt-0.5">Direct channel to class teacher and school administration.</p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!contactSubject || !contactMessage) return;
                setSentMessages([
                  { id: Date.now().toString(), subject: contactSubject, date: 'Just now', status: 'Delivered' },
                  ...sentMessages,
                ]);
                pushToast('Message sent', 'School office will respond within 1 working day.');
                setContactSubject('');
                setContactMessage('');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Subject</label>
                <input
                  type="text"
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  placeholder="e.g. Leave application for Aarav Sharma"
                  className={fieldClass(isDark, accent)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Message</label>
                <textarea
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Type your message..."
                  className={`${fieldClass(isDark, accent)} resize-none`}
                  required
                />
              </div>
              <button type="submit" className={primaryBtn}>
                <SchoolIcon name="send" className="w-4 h-4" />
                Send Message
              </button>
            </form>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-4">
            <h3 className="text-base font-bold">Recent Messages</h3>
            <div className="space-y-3">
              {sentMessages.map((msg) => (
                <div key={msg.id} className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${isDark ? 'bg-black/20 border-white/10' : 'bg-black/[0.02] border-black/[0.06]'}`}>
                  <div>
                    <p className="text-sm font-semibold">{msg.subject}</p>
                    <p className="text-[11px] opacity-55 mt-0.5">{msg.date}</p>
                  </div>
                  <StatusChip label={msg.status} tone="success" isDark={isDark} />
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      )}
    </SchoolPortalShell>
  );
}

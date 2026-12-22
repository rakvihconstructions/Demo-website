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

interface HomeworkItem {
  id: string;
  class: string;
  subject: string;
  title: string;
  dueDate: string;
  status: 'Active' | 'Closed';
}

interface MarksItem {
  id: string;
  studentName: string;
  class: string;
  subject: string;
  score: number;
  max: number;
  grade: string;
}

const TAB_META: Record<string, string> = {
  dashboard: 'Faculty Overview',
  'my-profile': 'My Profile',
  'contact-school': 'Admin Desk',
  timetable: 'Teaching Timetable',
  'academic-calendar': 'Academic Calendar',
  attendance: 'Class Attendance',
  notices: 'Faculty Circulars',
  homework: 'Homework',
  'student-profiles': 'Student Roster',
  'exam-syllabus': 'Syllabus Tracker',
  'exam-timetable': 'Exam Datesheet',
  'marks-entry': 'Marks Entry',
};

function computeGrade(score: number, max: number) {
  const pct = (score / max) * 100;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C';
  return 'F';
}

export default function TeacherPortal() {
  const router = useRouter();
  const { theme, toggleTheme, isDark } = useSchoolTheme('dark');
  const { toasts, pushToast, dismissToast } = useSchoolToasts();
  const accent = 'chancellery' as const;
  const pal = resolvePalette(accent);

  const [activeTab, setActiveTab] = useState('dashboard');

  const [teacherProfile] = useState({
    name: 'Mr. Ramesh Kumar',
    email: 'teacher@school.com',
    subject: 'Mathematics',
    gradeAssigned: '10th Grade (Section A & B)',
    phone: '+91 98765 43210',
    experience: '8 Years',
    teacherId: 'TR-2026-042',
  });

  const [timetables] = useState([
    { day: 'Monday', period1: '10th A - Math', period2: '10th B - Math', period3: 'Free Period', period4: '9th A - Math' },
    { day: 'Tuesday', period1: '9th A - Math', period2: '10th A - Math', period3: '10th B - Math', period4: 'Staff Meeting' },
    { day: 'Wednesday', period1: '10th B - Math', period2: 'Free Period', period3: '10th A - Math', period4: '9th A - Math' },
    { day: 'Thursday', period1: '10th A - Math', period2: '9th A - Math', period3: '10th B - Math', period4: 'Remedial Class' },
    { day: 'Friday', period1: '9th A - Math', period2: '10th B - Math', period3: 'Free Period', period4: '10th A - Math' },
  ]);

  const [homeworkList, setHomeworkList] = useState<HomeworkItem[]>([
    { id: '1', class: '10th A', subject: 'Mathematics', title: 'Quadratic Equations Exercise 4.2', dueDate: '2026-08-18', status: 'Active' },
    { id: '2', class: '10th B', subject: 'Mathematics', title: 'Polynomials Worksheet Q1-Q15', dueDate: '2026-08-20', status: 'Active' },
  ]);

  const [marksList, setMarksList] = useState<MarksItem[]>([
    { id: '1', studentName: 'Aarav Sharma', class: '10th A', subject: 'Mathematics', score: 45, max: 50, grade: 'A+' },
    { id: '2', studentName: 'Ananya Patel', class: '10th A', subject: 'Mathematics', score: 48, max: 50, grade: 'A+' },
    { id: '3', studentName: 'Rohan Verma', class: '10th B', subject: 'Mathematics', score: 38, max: 50, grade: 'B+' },
  ]);

  // Interactive Attendance
  const [attSection, setAttSection] = useState('10th A');
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'Present' | 'Late' | 'Absent'>>({
    '101': 'Present',
    '102': 'Present',
    '103': 'Present',
    '104': 'Absent',
  });
  const sectionStudents = [
    { roll: '101', name: 'Aarav Sharma', section: '10th A' },
    { roll: '102', name: 'Ananya Patel', section: '10th A' },
    { roll: '103', name: 'Rohan Verma', section: '10th B' },
    { roll: '104', name: 'Diya Reddy', section: '10th A' },
  ].filter((s) => s.section === attSection);

  // Interactive Homework form
  const [newHwTitle, setNewHwTitle] = useState('');
  const [newHwClass, setNewHwClass] = useState('10th A');
  const [newHwDate, setNewHwDate] = useState('');

  // Interactive Syllabus Checkboxes
  const [syllabusChapters, setSyllabusChapters] = useState([
    { id: 'c1', title: 'Chapter 1: Real Numbers', completed: true },
    { id: 'c2', title: 'Chapter 2: Polynomials', completed: true },
    { id: 'c3', title: 'Chapter 3: Pair of Linear Equations in Two Variables', completed: true },
    { id: 'c4', title: 'Chapter 4: Quadratic Equations', completed: false },
    { id: 'c5', title: 'Chapter 5: Arithmetic Progressions', completed: false },
  ]);

  // Interactive Marks Edit Modal
  const [editingMark, setEditingMark] = useState<MarksItem | null>(null);
  const [editScore, setEditScore] = useState('');

  // Interactive Contact School log
  const [inquirySubject, setInquirySubject] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [sentInquiries, setSentInquiries] = useState<{ id: string; subject: string; date: string; status: string }[]>([
    { id: 'inq1', subject: 'Smartboard calibration request for Room 204', date: 'Aug 10, 2026', status: 'Resolved' },
  ]);

  // Student search
  const [studentFilter, setStudentFilter] = useState('');

  const completedChapters = syllabusChapters.filter((c) => c.completed).length;
  const syllabusPct = Math.round((completedChapters / syllabusChapters.length) * 100);
  const presentCount = sectionStudents.filter((s) => (attendanceMap[s.roll] || 'Present') === 'Present').length;

  const navGroups: NavGroup[] = [
    {
      title: 'Overview',
      items: [{ id: 'dashboard', label: 'Dashboard', icon: 'dashboard' }],
    },
    {
      title: 'Personal',
      items: [
        { id: 'my-profile', label: 'My Profile', icon: 'profile' },
        { id: 'contact-school', label: 'Contact School', icon: 'contact' },
      ],
    },
    {
      title: 'Workspace',
      items: [
        { id: 'timetable', label: 'Timetable', icon: 'timetable' },
        { id: 'academic-calendar', label: 'Academic Calendar', icon: 'calendar' },
        { id: 'attendance', label: 'Attendance', icon: 'attendance' },
        { id: 'notices', label: 'Notices', icon: 'notices', badge: 2 },
      ],
    },
    {
      title: 'Classroom',
      items: [
        { id: 'homework', label: 'Homework', icon: 'homework', badge: homeworkList.length },
        { id: 'student-profiles', label: 'Student Profiles', icon: 'students' },
      ],
    },
    {
      title: 'Evaluation',
      items: [
        { id: 'exam-syllabus', label: 'Exam Syllabus', icon: 'syllabus' },
        { id: 'exam-timetable', label: 'Exam Timetable', icon: 'examTimetable' },
        { id: 'marks-entry', label: 'Marks Entry', icon: 'marks' },
      ],
    },
  ];

  const pageTitle = TAB_META[activeTab] || 'Faculty Overview';
  const primaryBtn = primaryButtonClass(accent);
  const secondaryBtn = secondaryButtonClass(isDark);
  const linkColor = isDark ? pal.primaryTextDark : pal.primaryTextLight;

  return (
    <SchoolPortalShell
      portalName="Faculty Atelier"
      schoolTitle="Rakvih Academy"
      subtitle="Educator"
      roleBadge={teacherProfile.teacherId}
      userName={teacherProfile.name}
      userMeta={`${teacherProfile.subject} • ${teacherProfile.experience}`}
      userInitials="RK"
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
      notifications={[
        { id: 'tn1', title: 'Mid-Term paper submission due Aug 20', time: 'Circular #402', tag: 'Exams' },
        { id: 'tn2', title: '10th Grade PTM scheduled Saturday', time: 'Circular #398', tag: 'PTM' },
      ]}
      headerRight={
        <span className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${isDark ? pal.pillDark : pal.pillLight}`}>
          <SchoolIcon name="subjects" className="w-3.5 h-3.5" />
          {teacherProfile.subject} Dept.
        </span>
      }
    >
      {/* 1. DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Sculptural Hero Card */}
          <div className={`rounded-[26px] border p-6 sm:p-8 relative overflow-hidden shadow-xs ${isDark ? pal.heroDark : pal.heroLight}`}>
            <div className={`pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full blur-3xl ${pal.heroOrbA}`} />
            <div className={`pointer-events-none absolute right-24 -bottom-20 w-56 h-56 rounded-full blur-3xl ${pal.heroOrbB}`} />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-2xl">
                <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold border ${isDark ? pal.pillDark : pal.pillLight}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6D28D9] animate-pulse" />
                  {teacherProfile.gradeAssigned}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Good afternoon, {teacherProfile.name}</h2>
                <p className="text-sm opacity-70 leading-relaxed">
                  You have 3 teaching periods today, {homeworkList.length} active homework tasks, and {syllabusPct}% of your Mid-Term syllabus completed.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border ${isDark ? 'bg-white/[0.05] border-white/10' : 'bg-white/85 border-black/[0.06]'}`}>
                  <ProgressRing percentage={syllabusPct} size={56} stroke={6} color={pal.ringHex} isDark={isDark} />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider opacity-55">Syllabus Done</p>
                    <p className="text-sm font-bold">{completedChapters}/{syllabusChapters.length} Units</p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <button type="button" onClick={() => setActiveTab('attendance')} className={primaryBtn}>
                    <SchoolIcon name="attendance" className="w-4 h-4" />
                    Mark Attendance
                  </button>
                  <button type="button" onClick={() => setActiveTab('marks-entry')} className={secondaryBtn}>
                    <SchoolIcon name="marks" className="w-4 h-4" />
                    Enter Marks
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard isDark={isDark} label="Classes Assigned" value="4 Sections" subtext="9th A, 10th A & 10th B" trend="Active" icon="classes" tone="violet" spark={[70, 80, 75, 90, 85, 95, 100]} />
            <KpiCard isDark={isDark} label="Active Homework" value={homeworkList.length} subtext="Assigned to sections" trend="Live" icon="homework" tone="rose" spark={[40, 60, 55, 70, 80, 75, 90]} />
            <KpiCard isDark={isDark} label="Syllabus Progress" value={`${syllabusPct}%`} subtext={`${completedChapters}/${syllabusChapters.length} chapters`} trend="On Pace" icon="syllabus" tone="blue" spark={[30, 45, 50, 60, 65, 75, syllabusPct]} />
            <KpiCard isDark={isDark} label="Attendance Marked" value="100%" subtext="Today's register synced" trend="Verified" icon="checkCircle" tone="emerald" spark={[92, 95, 94, 98, 96, 100, 100]} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <SurfaceCard isDark={isDark} accent={accent} className="lg:col-span-2 overflow-hidden">
              <div className={`px-6 py-4 border-b flex items-center justify-between ${isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
                <div>
                  <h3 className="text-sm font-bold">Today&apos;s Teaching Schedule</h3>
                  <p className="text-xs opacity-55 mt-0.5">Classroom timeline for Monday</p>
                </div>
                <button type="button" onClick={() => setActiveTab('timetable')} className={`text-xs font-semibold hover:underline cursor-pointer ${linkColor}`}>
                  Full Week →
                </button>
              </div>
              <div className={`divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
                {[
                  { period: 'Period 1', time: '09:00 AM - 09:45 AM', cls: '10th A — Mathematics', room: 'Room 104', state: 'Completed' },
                  { period: 'Period 2', time: '09:45 AM - 10:30 AM', cls: '10th B — Mathematics', room: 'Room 106', state: 'Live Now' },
                  { period: 'Period 3', time: '10:45 AM - 11:30 AM', cls: 'Free Prep Period', room: 'Faculty Lounge', state: 'Upcoming' },
                  { period: 'Period 4', time: '11:30 AM - 12:15 PM', cls: '9th A — Mathematics', room: 'Room 201', state: 'Upcoming' },
                ].map((slot) => (
                  <div key={slot.period} className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${tableRowClass(isDark)}`}>
                    <div className="flex items-center gap-3.5">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-xs shrink-0 ${isDark ? 'bg-[#7C3AED]/15 text-[#C4B5FD] border border-[#7C3AED]/25' : 'bg-[#EFE8FD] text-[#5B21B6]'}`}>
                        {slot.period.replace('Period ', 'P')}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{slot.cls}</p>
                        <p className="text-xs font-mono opacity-55 mt-0.5">{slot.time} • {slot.room}</p>
                      </div>
                    </div>
                    <StatusChip
                      label={slot.state}
                      tone={slot.state === 'Completed' ? 'success' : slot.state === 'Live Now' ? 'warning' : 'neutral'}
                      isDark={isDark}
                    />
                  </div>
                ))}
              </div>
            </SurfaceCard>

            <div className="space-y-5">
              <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider opacity-55">Syllabus Pace</p>
                  <h3 className="text-lg font-bold">{completedChapters} of {syllabusChapters.length} Units</h3>
                  <button type="button" onClick={() => setActiveTab('exam-syllabus')} className={`text-xs font-semibold hover:underline cursor-pointer ${linkColor}`}>
                    Update Chapters →
                  </button>
                </div>
                <ProgressRing percentage={syllabusPct} size={86} stroke={8} color={pal.ringHex} label="DONE" isDark={isDark} />
              </SurfaceCard>

              <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider opacity-55">Quick Faculty Actions</h3>
                <div className="space-y-2">
                  {[
                    { id: 'attendance', label: 'Mark Class Attendance', icon: 'attendance' as const },
                    { id: 'homework', label: 'Assign New Homework', icon: 'homework' as const },
                    { id: 'marks-entry', label: 'Update Exam Marks', icon: 'marks' as const },
                    { id: 'contact-school', label: 'Message Principal / HR', icon: 'contact' as const },
                  ].map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => setActiveTab(act.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${
                        isDark ? 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10' : 'bg-black/[0.025] hover:bg-black/[0.05] border-black/[0.06]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <SchoolIcon name={act.icon} className={`w-4 h-4 ${linkColor}`} />
                        {act.label}
                      </span>
                      <SchoolIcon name="chevronRight" className="w-3.5 h-3.5 opacity-45" />
                    </button>
                  ))}
                </div>
              </SurfaceCard>
            </div>
          </div>
        </div>
      )}

      {/* 2. MY PROFILE */}
      {activeTab === 'my-profile' && (
        <SurfaceCard isDark={isDark} accent={accent} className="p-6 sm:p-8 max-w-3xl space-y-6">
          <div className={`flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b ${isDark ? 'border-white/10' : 'border-black/[0.07]'}`}>
            <div className={`w-16 h-16 rounded-2xl ${pal.brandEmblem} text-lg font-extrabold flex items-center justify-center shadow-lg shrink-0`}>
              RK
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-xl font-bold tracking-tight">{teacherProfile.name}</h3>
                <StatusChip label={teacherProfile.teacherId} tone="warning" isDark={isDark} />
              </div>
              <p className="text-xs opacity-60 mt-1">{teacherProfile.subject} Faculty • {teacherProfile.gradeAssigned}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {[
              { label: 'Full Name', value: teacherProfile.name },
              { label: 'Official Email', value: teacherProfile.email, mono: true },
              { label: 'Department / Subject', value: teacherProfile.subject },
              { label: 'Assigned Grades', value: teacherProfile.gradeAssigned },
              { label: 'Phone Number', value: teacherProfile.phone },
              { label: 'Teaching Experience', value: teacherProfile.experience },
            ].map((item) => (
              <div key={item.label} className={`p-4 rounded-2xl border ${isDark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.02] border-black/[0.06]'}`}>
                <span className="text-[11px] uppercase tracking-wider font-bold opacity-50 block">{item.label}</span>
                <span className={`font-semibold mt-1 block ${item.mono ? 'font-mono text-xs' : 'text-sm'}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </SurfaceCard>
      )}

      {/* 3. CONTACT SCHOOL */}
      {activeTab === 'contact-school' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-5">
            <div>
              <h3 className="text-base font-bold">Contact School Administration</h3>
              <p className="text-xs opacity-60 mt-0.5">Send leave applications or timetable requests directly to Principal & HR.</p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!inquirySubject || !inquiryMessage) return;
                setSentInquiries([
                  { id: Date.now().toString(), subject: inquirySubject, date: 'Just now', status: 'Pending Review' },
                  ...sentInquiries,
                ]);
                pushToast('Inquiry dispatched', 'Your message was sent to School Administration.');
                setInquirySubject('');
                setInquiryMessage('');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Subject / Inquiry Type</label>
                <input
                  type="text"
                  value={inquirySubject}
                  onChange={(e) => setInquirySubject(e.target.value)}
                  placeholder="e.g. Leave application for Sep 1st"
                  className={fieldClass(isDark, accent)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Message Details</label>
                <textarea
                  rows={4}
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  placeholder="Write your request clearly..."
                  className={`${fieldClass(isDark, accent)} resize-none`}
                  required
                />
              </div>
              <button type="submit" className={primaryBtn}>
                <SchoolIcon name="send" className="w-4 h-4" />
                Send to Administration
              </button>
            </form>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="overflow-hidden">
            <div className={`px-6 py-4 border-b ${isDark ? 'border-white/10' : 'border-black/[0.06]'}`}>
              <h3 className="text-base font-bold">Submitted Requests Log</h3>
            </div>
            <div className={`divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
              {sentInquiries.map((inq) => (
                <div key={inq.id} className="px-6 py-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{inq.subject}</p>
                    <p className="text-xs opacity-55 mt-0.5">{inq.date}</p>
                  </div>
                  <StatusChip label={inq.status} tone={inq.status === 'Resolved' ? 'success' : 'warning'} isDark={isDark} />
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* 4. TIMETABLE */}
      {activeTab === 'timetable' && (
        <SurfaceCard isDark={isDark} accent={accent} className="overflow-hidden">
          <div className={`px-6 py-4 border-b ${isDark ? 'border-white/10' : 'border-black/[0.06]'}`}>
            <h3 className="text-base font-bold">Weekly Teaching Matrix</h3>
            <p className="text-xs opacity-60 mt-0.5">Assigned teaching periods across Monday to Friday.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className={tableHeaderClass(isDark)}>
                <tr>
                  <th className="px-6 py-3.5 font-bold">Day</th>
                  <th className="px-6 py-3.5 font-bold">Period 1 (09:00)</th>
                  <th className="px-6 py-3.5 font-bold">Period 2 (09:45)</th>
                  <th className="px-6 py-3.5 font-bold">Period 3 (10:45)</th>
                  <th className="px-6 py-3.5 font-bold">Period 4 (11:30)</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
                {timetables.map((t) => (
                  <tr key={t.day} className={tableRowClass(isDark)}>
                    <td className="px-6 py-4 font-bold">{t.day}</td>
                    {[t.period1, t.period2, t.period3, t.period4].map((cell, idx) => {
                      const isFree = cell.includes('Free');
                      const isMeeting = cell.includes('Meeting') || cell.includes('Remedial');
                      return (
                        <td key={idx} className="px-6 py-4">
                          <StatusChip label={cell} tone={isFree ? 'neutral' : isMeeting ? 'info' : 'warning'} isDark={isDark} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SurfaceCard>
      )}

      {/* 5. ACADEMIC CALENDAR */}
      {activeTab === 'academic-calendar' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl">
          {[
            { title: 'Mid-Term Examination Week', date: 'Sept 01 - Sept 08, 2026', tag: 'Exam', tone: 'warning' as const },
            { title: 'Dussehra Vacation', date: 'Oct 12 - Oct 20, 2026', tag: 'Holiday', tone: 'success' as const },
            { title: 'Annual Sports Meet', date: 'Nov 14, 2026', tag: 'Sports', tone: 'info' as const },
            { title: 'Final Examinations', date: 'March 10 - March 25, 2027', tag: 'Exam', tone: 'danger' as const },
          ].map((ev) => (
            <SurfaceCard key={ev.title} isDark={isDark} accent={accent} className="p-6 space-y-2.5">
              <StatusChip label={ev.tag} tone={ev.tone} isDark={isDark} />
              <h4 className="text-base font-bold pt-1">{ev.title}</h4>
              <p className="text-xs font-mono opacity-60">{ev.date}</p>
            </SurfaceCard>
          ))}
        </div>
      )}

      {/* 6. ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div className="space-y-5">
          <SurfaceCard isDark={isDark} accent={accent} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider opacity-55 mr-1">Section:</span>
              {['10th A', '10th B'].map((sec) => (
                <button key={sec} type="button" onClick={() => setAttSection(sec)} className={filterPillClass(attSection === sec, isDark, accent)}>
                  {sec}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <StatusChip label={`Present: ${presentCount}/${sectionStudents.length}`} tone="success" isDark={isDark} />
              <button
                type="button"
                onClick={() => {
                  const next = { ...attendanceMap };
                  sectionStudents.forEach((s) => {
                    next[s.roll] = 'Present';
                  });
                  setAttendanceMap(next);
                  pushToast('Register updated', `All students in ${attSection} marked Present.`);
                }}
                className={primaryBtn}
              >
                <SchoolIcon name="check" className="w-4 h-4" />
                Save Section Register
              </button>
            </div>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className={`divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
            {sectionStudents.map((student) => {
              const st = attendanceMap[student.roll] || 'Present';
              return (
                <div key={student.roll} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded-xl font-mono text-xs font-bold border ${isDark ? pal.pillDark : pal.pillLight}`}>
                      #{student.roll}
                    </span>
                    <span className="font-semibold text-sm">{student.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {(['Present', 'Late', 'Absent'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setAttendanceMap({ ...attendanceMap, [student.roll]: opt });
                          pushToast(`${student.name} marked ${opt}`, `Roll #${student.roll} (${attSection})`, opt === 'Absent' ? 'warning' : 'success');
                        }}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          st === opt
                            ? opt === 'Present'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : opt === 'Late'
                                ? 'bg-orange-500 text-white border-orange-500'
                                : 'bg-rose-600 text-white border-rose-600'
                            : isDark
                              ? 'bg-white/[0.04] border-white/10 text-white/65 hover:text-white'
                              : 'bg-black/[0.03] border-black/10 text-black/65 hover:bg-black/[0.06]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </SurfaceCard>
        </div>
      )}

      {/* 7. NOTICES */}
      {activeTab === 'notices' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl">
          {[
            {
              code: 'Circular #402',
              date: 'August 10, 2026',
              title: 'Submission of Mid-Term Question Papers',
              desc: 'All subject teachers are requested to submit hard copies of their mid-term exam question papers to the examination cell by August 20.',
            },
            {
              code: 'Circular #398',
              date: 'August 02, 2026',
              title: 'Parent-Teacher Meeting (PTM) Schedule',
              desc: 'PTM for 10th Grade will be held on Saturday following the conclusion of evaluation tests.',
            },
          ].map((c) => (
            <SurfaceCard key={c.code} isDark={isDark} accent={accent} className="p-6 space-y-3">
              <StatusChip label={`${c.code} • ${c.date}`} tone="warning" isDark={isDark} />
              <h4 className="text-base font-bold">{c.title}</h4>
              <p className="text-xs opacity-70 leading-relaxed">{c.desc}</p>
            </SurfaceCard>
          ))}
        </div>
      )}

      {/* 8. HOMEWORK */}
      {activeTab === 'homework' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-4">
            <h3 className="text-base font-bold">Assign New Homework Task</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Task Title / Exercise"
                value={newHwTitle}
                onChange={(e) => setNewHwTitle(e.target.value)}
                className={`${fieldClass(isDark, accent)} md:col-span-2`}
              />
              <select value={newHwClass} onChange={(e) => setNewHwClass(e.target.value)} className={fieldClass(isDark, accent)}>
                <option value="10th A">10th A</option>
                <option value="10th B">10th B</option>
                <option value="9th A">9th A</option>
              </select>
              <input type="date" value={newHwDate} onChange={(e) => setNewHwDate(e.target.value)} className={fieldClass(isDark, accent)} />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!newHwTitle) return;
                setHomeworkList([
                  { id: Date.now().toString(), class: newHwClass, subject: 'Mathematics', title: newHwTitle, dueDate: newHwDate || '2026-08-30', status: 'Active' },
                  ...homeworkList,
                ]);
                pushToast('Homework published', `${newHwTitle} assigned to ${newHwClass}.`);
                setNewHwTitle('');
              }}
              className={primaryBtn}
            >
              <SchoolIcon name="plus" className="w-4 h-4" />
              Publish Homework
            </button>
          </SurfaceCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {homeworkList.map((hw) => (
              <SurfaceCard key={hw.id} isDark={isDark} accent={accent} className="p-5 flex items-start justify-between gap-4">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusChip label={hw.class} tone="warning" isDark={isDark} />
                    <button
                      type="button"
                      onClick={() => {
                        const nextStatus: 'Active' | 'Closed' = hw.status === 'Active' ? 'Closed' : 'Active';
                        setHomeworkList(homeworkList.map((item) => (item.id === hw.id ? { ...item, status: nextStatus } : item)));
                        pushToast('Status updated', `${hw.title} marked ${nextStatus}.`, 'info');
                      }}
                      className="cursor-pointer"
                    >
                      <StatusChip label={hw.status} tone={hw.status === 'Active' ? 'success' : 'neutral'} isDark={isDark} />
                    </button>
                    <span className="text-xs font-mono opacity-55">Due {hw.dueDate}</span>
                  </div>
                  <h4 className="font-bold text-sm">{hw.title}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHomeworkList(homeworkList.filter((h) => h.id !== hw.id));
                    pushToast('Homework removed', hw.title, 'info');
                  }}
                  className={`text-xs hover:underline font-semibold cursor-pointer shrink-0 ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                >
                  Delete
                </button>
              </SurfaceCard>
            ))}
          </div>
        </div>
      )}

      {/* 9. STUDENT PROFILES */}
      {activeTab === 'student-profiles' && (
        <div className="space-y-5">
          <SurfaceCard isDark={isDark} accent={accent} className="p-5">
            <div className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border w-full sm:w-80 ${isDark ? 'bg-white/[0.045] border-white/10' : 'bg-black/[0.025] border-black/10'}`}>
              <SchoolIcon name="search" className="w-4 h-4 opacity-50 shrink-0" />
              <input
                type="text"
                value={studentFilter}
                onChange={(e) => setStudentFilter(e.target.value)}
                placeholder="Filter assigned students..."
                className="bg-transparent outline-none text-sm w-full placeholder:opacity-50"
              />
            </div>
          </SurfaceCard>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { name: 'Aarav Sharma', grade: '10th A', attendance: 96, parent: 'Mr. Rajesh Sharma' },
              { name: 'Ananya Patel', grade: '10th A', attendance: 98, parent: 'Mrs. Sunita Patel' },
              { name: 'Rohan Verma', grade: '10th B', attendance: 91, parent: 'Mr. Anil Verma' },
            ]
              .filter((s) => s.name.toLowerCase().includes(studentFilter.toLowerCase()))
              .map((s) => (
                <SurfaceCard key={s.name} isDark={isDark} accent={accent} className="p-6 flex items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <StatusChip label={s.grade} tone="warning" isDark={isDark} />
                    <h4 className="text-base font-bold pt-1">{s.name}</h4>
                    <p className="text-xs opacity-60">Parent: {s.parent}</p>
                  </div>
                  <ProgressRing percentage={s.attendance} size={74} stroke={6} color="#059669" label="ATT" isDark={isDark} />
                </SurfaceCard>
              ))}
          </div>
        </div>
      )}

      {/* 10. EXAM SYLLABUS */}
      {activeTab === 'exam-syllabus' && (
        <SurfaceCard isDark={isDark} accent={accent} className="p-6 sm:p-8 max-w-3xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold">Mathematics — 10th Grade Mid-Term Syllabus</h3>
              <p className="text-xs opacity-60 mt-0.5">Click chapters to update teaching completion status.</p>
            </div>
            <StatusChip label={`${syllabusPct}% Completed`} tone="warning" isDark={isDark} />
          </div>

          <div className={`h-2.5 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-black/[0.06]'}`}>
            <div className="h-full rounded-full bg-[#6D28D9] transition-all duration-300" style={{ width: `${syllabusPct}%` }} />
          </div>

          <div className="space-y-2.5">
            {syllabusChapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() =>
                  setSyllabusChapters(syllabusChapters.map((c) => (c.id === ch.id ? { ...c, completed: !c.completed } : c)))
                }
                className={`w-full px-4 py-3.5 rounded-2xl border flex items-center justify-between text-left transition-all cursor-pointer ${
                  ch.completed
                    ? isDark
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : isDark
                      ? 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                      : 'bg-black/[0.02] border-black/[0.07] hover:bg-black/[0.04]'
                }`}
              >
                <span className="text-sm font-semibold">{ch.title}</span>
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-colors ${
                    ch.completed
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : isDark
                        ? 'border-white/25 text-transparent'
                        : 'border-black/20 text-transparent'
                  }`}
                >
                  <SchoolIcon name="check" className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </SurfaceCard>
      )}

      {/* 11. EXAM TIMETABLE */}
      {activeTab === 'exam-timetable' && (
        <div className="space-y-4 max-w-3xl">
          {[
            { date: 'Sept 01, 2026', time: '09:00 AM - 12:00 PM', subject: 'Mathematics', hall: 'Hall A' },
            { date: 'Sept 03, 2026', time: '09:00 AM - 12:00 PM', subject: 'Science (Physics, Chemistry, Biology)', hall: 'Hall B' },
            { date: 'Sept 05, 2026', time: '09:00 AM - 12:00 PM', subject: 'Social Science', hall: 'Hall A' },
          ].map((ex) => (
            <SurfaceCard key={ex.subject} isDark={isDark} accent={accent} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className={`text-xs font-mono font-bold ${linkColor}`}>{ex.date} • {ex.time}</span>
                <h4 className="text-base font-bold mt-1">{ex.subject}</h4>
              </div>
              <StatusChip label={ex.hall} tone="neutral" isDark={isDark} />
            </SurfaceCard>
          ))}
        </div>
      )}

      {/* 12. MARKS ENTRY */}
      {activeTab === 'marks-entry' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="overflow-hidden">
            <div className={`px-6 py-4 border-b flex items-center justify-between ${isDark ? 'border-white/10' : 'border-black/[0.06]'}`}>
              <div>
                <h3 className="text-base font-bold">Student Marks Entry Ledger</h3>
                <p className="text-xs opacity-60 mt-0.5">Click Edit on any row to update mid-term scores with live grade calculation.</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className={tableHeaderClass(isDark)}>
                  <tr>
                    <th className="px-6 py-3.5 font-bold">Student</th>
                    <th className="px-6 py-3.5 font-bold">Class</th>
                    <th className="px-6 py-3.5 font-bold">Subject</th>
                    <th className="px-6 py-3.5 font-bold">Mid-Term Score</th>
                    <th className="px-6 py-3.5 font-bold">Grade</th>
                    <th className="px-6 py-3.5 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
                  {marksList.map((m) => (
                    <tr key={m.id} className={tableRowClass(isDark)}>
                      <td className="px-6 py-4 font-semibold">{m.studentName}</td>
                      <td className="px-6 py-4 text-xs opacity-60">{m.class}</td>
                      <td className={`px-6 py-4 font-semibold ${linkColor}`}>{m.subject}</td>
                      <td className="px-6 py-4 font-mono font-bold">
                        {m.score} <span className="opacity-45 font-normal">/ {m.max}</span>
                      </td>
                      <td className="px-6 py-4">
                        <StatusChip label={m.grade} tone="success" isDark={isDark} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMark(m);
                            setEditScore(String(m.score));
                          }}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold hover:underline cursor-pointer ${linkColor}`}
                        >
                          <SchoolIcon name="edit" className="w-3.5 h-3.5" />
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SurfaceCard>

          <ModalShell
            open={Boolean(editingMark)}
            onClose={() => setEditingMark(null)}
            title={`Update Score — ${editingMark?.studentName || ''}`}
            subtitle={`${editingMark?.class || ''} • ${editingMark?.subject || ''}`}
            isDark={isDark}
            accent={accent}
          >
            {editingMark && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const num = Math.max(0, Math.min(editingMark.max, Number(editScore) || 0));
                  const nextGrade = computeGrade(num, editingMark.max);
                  setMarksList(
                    marksList.map((item) => (item.id === editingMark.id ? { ...item, score: num, grade: nextGrade } : item))
                  );
                  pushToast('Score updated', `${editingMark.studentName}: ${num}/${editingMark.max} (${nextGrade})`);
                  setEditingMark(null);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Marks Obtained (out of {editingMark.max})</label>
                  <input
                    type="number"
                    min={0}
                    max={editingMark.max}
                    value={editScore}
                    onChange={(e) => setEditScore(e.target.value)}
                    className={fieldClass(isDark, accent)}
                    required
                  />
                </div>
                <div className={`p-3.5 rounded-xl border flex justify-between items-center ${isDark ? 'bg-white/[0.045] border-white/10' : 'bg-black/[0.025] border-black/[0.07]'}`}>
                  <span className="text-xs font-semibold opacity-60">Auto-Calculated Grade</span>
                  <span className={`text-base font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                    {computeGrade(Math.max(0, Math.min(editingMark.max, Number(editScore) || 0)), editingMark.max)}
                  </span>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setEditingMark(null)} className={secondaryBtn}>Cancel</button>
                  <button type="submit" className={primaryBtn}>Save Marks</button>
                </div>
              </form>
            )}
          </ModalShell>
        </div>
      )}
    </SchoolPortalShell>
  );
}

'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useState, Suspense } from 'react';
import {
  initialStudents,
  initialTeachers,
  initialAnnouncements,
  Student,
  Teacher,
  Announcement,
} from '@/data/mockData';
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

interface SubjectItem {
  id: string;
  name: string;
  code: string;
  grade: string;
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Sub-Admin' | 'Accounts Admin' | 'Transport Admin';
  status: 'Active' | 'Inactive';
  lastLogin: string;
}

interface PhotoAlbum {
  id: string;
  title: string;
  category: string;
  photoCount: number;
  coverImage: string;
  dateAdded: string;
}

interface MarksRecord {
  id: string;
  studentName: string;
  grade: string;
  examName: string;
  subject: string;
  marksObtained: number;
  maxMarks: number;
}

interface ExamTimeTableSlot {
  id: string;
  examName: string;
  grade: string;
  subject: string;
  date: string;
  timeSlot: string;
}

interface StudentFeeRecord {
  id: string;
  studentName: string;
  grade: string;
  totalFee: number;
  paidAmount: number;
  dueDate: string;
}

interface FeeStructureItem {
  id: string;
  grade: string;
  tuitionFee: number;
  libraryFee: number;
  busFee: number;
  otherFee: number;
  total: number;
}

interface TimeTableSlot {
  id: string;
  grade: string;
  day: string;
  period: string;
  subject: string;
  teacher: string;
}

interface ExamItem {
  id: string;
  name: string;
  maxMarks: string;
  passingMarks: string;
  date: string;
}

interface TransportAllocation {
  id: string;
  studentName: string;
  grade: string;
  routeNumber: string;
  busNumber: string;
  pickupPoint: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  category: 'Holiday' | 'Exam' | 'Sports' | 'Cultural';
  date: string;
  description: string;
}

const TAB_META: Record<string, string> = {
  dashboard: 'Campus Overview',
  teachers: 'Faculty Directory',
  students: 'Student Registry',
  classes: 'Classes & Sections',
  subjects: 'Curriculum & Subjects',
  timetable: 'Master Time Table',
  attendance: 'Daily Attendance',
  'exam-setup': 'Exam Setup',
  'exam-timetable': 'Exam Datesheet',
  'fee-setup': 'Fee Structure',
  'marks-ledger': 'Marks & Transcripts',
  'fee-management': 'Fee Collection',
  transport: 'Transport & Routes',
  notices: 'Notices & Circulars',
  calendar: 'Academic Calendar',
  'photo-gallery': 'Campus Gallery',
  'admin-management': 'Roles & Access',
  settings: 'School Settings',
};

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const role = searchParams.get('role') || 'admin';
  const { theme, toggleTheme, isDark } = useSchoolTheme('light');
  const { toasts, pushToast, dismissToast } = useSchoolToasts();
  const accent = 'chancellery' as const;
  const pal = resolvePalette(accent);

  const [activeTab, setActiveTab] = useState('dashboard');

  // Search & Filter states
  const [teacherQuery, setTeacherQuery] = useState('');
  const [studentQuery, setStudentQuery] = useState('');
  const [studentGradeFilter, setStudentGradeFilter] = useState('All');
  const [ttFilterGrade, setTtFilterGrade] = useState('All');
  const [feeFilterStatus, setFeeFilterStatus] = useState<'All' | 'Paid' | 'Partial' | 'Pending'>('All');
  const [calendarFilter, setCalendarFilter] = useState<'All' | CalendarEvent['category']>('All');
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [previewAlbum, setPreviewAlbum] = useState<PhotoAlbum | null>(null);

  // Core Data States
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [teachers, setTeachers] = useState<Teacher[]>(initialTeachers);
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);

  // Add Student / Teacher / Notice modals
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [newStuName, setNewStuName] = useState('');
  const [newStuGrade, setNewStuGrade] = useState('10th A');
  const [newStuFee, setNewStuFee] = useState<'Paid' | 'Pending'>('Paid');

  const [isAddTeacherOpen, setIsAddTeacherOpen] = useState(false);
  const [newTeaName, setNewTeaName] = useState('');
  const [newTeaSubject, setNewTeaSubject] = useState('');
  const [newTeaEmail, setNewTeaEmail] = useState('');

  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [newNoticeTitle, setNewNoticeTitle] = useState('');
  const [newNoticeContent, setNewNoticeContent] = useState('');

  // Exams
  const [exams, setExams] = useState<ExamItem[]>([
    { id: '1', name: 'Mid-Term Examination 2026', maxMarks: '100', passingMarks: '35', date: '2026-09-15' },
    { id: '2', name: 'Unit Test 1', maxMarks: '50', passingMarks: '18', date: '2026-07-10' },
  ]);
  const [newExamName, setNewExamName] = useState('');
  const [newExamMax, setNewExamMax] = useState('100');
  const [newExamPass, setNewExamPass] = useState('35');
  const [newExamDate, setNewExamDate] = useState('');
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);

  // Exam Timetables
  const [examTimetables, setExamTimetables] = useState<ExamTimeTableSlot[]>([
    { id: '1', examName: 'Mid-Term Examination 2026', grade: '10th A', subject: 'Mathematics', date: '2026-09-15', timeSlot: '09:00 AM - 12:00 PM' },
    { id: '2', examName: 'Mid-Term Examination 2026', grade: '10th A', subject: 'Advanced Physics', date: '2026-09-17', timeSlot: '09:00 AM - 12:00 PM' },
  ]);
  const [ettExamName, setEttExamName] = useState('Mid-Term Examination 2026');
  const [ettGrade, setEttGrade] = useState('10th A');
  const [ettSubject, setEttSubject] = useState('Mathematics');
  const [ettDate, setEttDate] = useState('');
  const [ettTimeSlot, setEttTimeSlot] = useState('09:00 AM - 12:00 PM');
  const [isExamTtModalOpen, setIsExamTtModalOpen] = useState(false);

  // Photo Albums
  const [photoAlbums, setPhotoAlbums] = useState<PhotoAlbum[]>([
    { id: '1', title: 'Annual Day Celebration', category: 'Cultural', photoCount: 42, coverImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=600', dateAdded: '2026-04-12' },
    { id: '2', title: 'Science Expo & Exhibits', category: 'Academics', photoCount: 28, coverImage: 'https://images.unsplash.com/photo-1567168544813-cc03465b4fa8?auto=format&fit=crop&q=80&w=600', dateAdded: '2026-03-20' },
    { id: '3', title: 'Annual Sports Meet', category: 'Sports', photoCount: 56, coverImage: 'https://images.unsplash.com/photo-1576267423445-b2e0074d68a4?auto=format&fit=crop&q=80&w=600', dateAdded: '2026-01-15' },
  ]);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [albumTitle, setAlbumTitle] = useState('');
  const [albumCategory, setAlbumCategory] = useState('Cultural');
  const [albumCount, setAlbumCount] = useState('15');
  const [albumImage, setAlbumImage] = useState('https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=600');

  // Calendar
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([
    { id: '1', title: 'Independence Day Celebration', category: 'Cultural', date: '2026-08-15', description: 'Flag hoisting ceremony and cultural programs in the auditorium.' },
    { id: '2', title: 'Mid-Term Examinations Begin', category: 'Exam', date: '2026-09-15', description: 'Start of term 1 centralized exams for classes 9th to 12th.' },
    { id: '3', title: 'Diwali Holiday Break', category: 'Holiday', date: '2026-11-08', description: 'School closed for Deepavali festival holidays.' },
  ]);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCategory, setEvtCategory] = useState<'Holiday' | 'Exam' | 'Sports' | 'Cultural'>('Cultural');
  const [evtDate, setEvtDate] = useState('');
  const [evtDesc, setEvtDesc] = useState('');

  // Transport
  const [transportAllocations, setTransportAllocations] = useState<TransportAllocation[]>([
    { id: '1', studentName: 'Aarav Sharma', grade: '10th A', routeNumber: 'Route 101', busNumber: 'KA-01-F-9821', pickupPoint: 'MG Road Metro Station' },
    { id: '2', studentName: 'Ananya Patel', grade: '10th A', routeNumber: 'Route 102', busNumber: 'KA-01-F-4432', pickupPoint: 'Indiranagar 12th Main' },
    { id: '3', studentName: 'Rohan Verma', grade: '9th B', routeNumber: 'Route 101', busNumber: 'KA-01-F-9821', pickupPoint: 'Brigade Road Signal' },
  ]);
  const [isTransportModalOpen, setIsTransportModalOpen] = useState(false);
  const [tStudentName, setTStudentName] = useState('');
  const [tGrade, setTGrade] = useState('10th A');
  const [tRouteNumber, setTRouteNumber] = useState('Route 101');
  const [tBusNumber, setTBusNumber] = useState('KA-01-F-9821');
  const [tPickupPoint, setTPickupPoint] = useState('');

  // Admin Users
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([
    { id: '1', name: 'Vyshnavi V Gowda', email: 'vyshnavi@rakvih.com', role: 'Super Admin', status: 'Active', lastLogin: '2026-08-13 10:30 AM' },
    { id: '2', name: 'Rajesh Kumar', email: 'rajesh.admin@school.edu', role: 'Accounts Admin', status: 'Active', lastLogin: '2026-08-12 04:15 PM' },
    { id: '3', name: 'Priya Sharma', email: 'priya.transport@school.edu', role: 'Transport Admin', status: 'Inactive', lastLogin: '2026-07-28 09:00 AM' },
  ]);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [admName, setAdmName] = useState('');
  const [admEmail, setAdmEmail] = useState('');
  const [admRole, setAdmRole] = useState<'Super Admin' | 'Sub-Admin' | 'Accounts Admin' | 'Transport Admin'>('Sub-Admin');
  const [admStatus, setAdmStatus] = useState<'Active' | 'Inactive'>('Active');

  // Settings
  const [schoolName, setSchoolName] = useState('Rakvih Academy');
  const [academicYear, setAcademicYear] = useState('2026-2027');
  const [schoolAddress, setSchoolAddress] = useState('#45, Knowledge Park, Outer Ring Road, Bengaluru - 560103');
  const [contactEmail, setContactEmail] = useState('info@prashanthischool.edu');
  const [contactPhone, setContactPhone] = useState('+91 80 2345 6789');
  const [socialFacebook, setSocialFacebook] = useState('https://facebook.com/prashanthischool');
  const [socialInstagram, setSocialInstagram] = useState('https://instagram.com/prashanthi_edu');
  const [socialTwitter, setSocialTwitter] = useState('https://twitter.com/prashanthi_sch');
  const [socialYoutube, setSocialYoutube] = useState('https://youtube.com/@prashanthischool');
  const [isSettingsSaved, setIsSettingsSaved] = useState(false);

  // Fee Structures
  const [feeStructures, setFeeStructures] = useState<FeeStructureItem[]>([
    { id: '1', grade: '10th A', tuitionFee: 25000, libraryFee: 2000, busFee: 5000, otherFee: 1500, total: 33500 },
    { id: '2', grade: '9th B', tuitionFee: 22000, libraryFee: 2000, busFee: 5000, otherFee: 1500, total: 30500 },
  ]);
  const [feeGrade, setFeeGrade] = useState('11th Science');
  const [tuitionAmount, setTuitionAmount] = useState('30000');
  const [libraryAmount, setLibraryAmount] = useState('2500');
  const [busAmount, setBusAmount] = useState('5000');
  const [otherAmount, setOtherAmount] = useState('2000');
  const [isFeeModalOpen, setIsFeeModalOpen] = useState(false);

  // Marks Ledger
  const [marksLedger, setMarksLedger] = useState<MarksRecord[]>([
    { id: '1', studentName: 'Aarav Sharma', grade: '10th A', examName: 'Mid-Term Examination 2026', subject: 'Mathematics', marksObtained: 88, maxMarks: 100 },
    { id: '2', studentName: 'Ananya Patel', grade: '10th A', examName: 'Mid-Term Examination 2026', subject: 'Advanced Physics', marksObtained: 92, maxMarks: 100 },
    { id: '3', studentName: 'Rohan Verma', grade: '9th B', examName: 'Unit Test 1', subject: 'Science', marksObtained: 42, maxMarks: 50 },
  ]);
  const [isMarksModalOpen, setIsMarksModalOpen] = useState(false);
  const [mStudentName, setMStudentName] = useState('');
  const [mGrade, setMGrade] = useState('10th A');
  const [mExamName, setMExamName] = useState('Mid-Term Examination 2026');
  const [mSubject, setMSubject] = useState('Mathematics');
  const [mObtained, setMObtained] = useState('');
  const [mMax, setMMax] = useState('100');

  // Fee Records
  const [feeRecords, setFeeRecords] = useState<StudentFeeRecord[]>([
    { id: '1', studentName: 'Aarav Sharma', grade: '10th A', totalFee: 33500, paidAmount: 25000, dueDate: '2026-06-30' },
    { id: '2', studentName: 'Ananya Patel', grade: '10th A', totalFee: 33500, paidAmount: 33500, dueDate: '2026-06-30' },
    { id: '3', studentName: 'Rohan Verma', grade: '9th B', totalFee: 30500, paidAmount: 10000, dueDate: '2026-07-15' },
  ]);
  const [isFeePaymentModalOpen, setIsFeePaymentModalOpen] = useState(false);
  const [recordStudentName, setRecordStudentName] = useState('');
  const [recordGrade, setRecordGrade] = useState('10th A');
  const [recordTotalFee, setRecordTotalFee] = useState('33500');
  const [recordPaidAmount, setRecordPaidAmount] = useState('');
  const [recordDueDate, setRecordDueDate] = useState('');

  // Subjects
  const [subjects, setSubjects] = useState<SubjectItem[]>([
    { id: '1', name: 'Mathematics', code: 'MATH101', grade: '10th A' },
    { id: '2', name: 'Advanced Physics', code: 'PHY202', grade: '10th A' },
    { id: '3', name: 'Organic Chemistry', code: 'CHEM301', grade: '9th B' },
  ]);
  const [newSubName, setNewSubName] = useState('');
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubGrade, setNewSubGrade] = useState('10th A');
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);

  // Time Table
  const [timetables, setTimetables] = useState<TimeTableSlot[]>([
    { id: '1', grade: '10th A', day: 'Monday', period: 'Period 1 (09:00 AM)', subject: 'Mathematics', teacher: 'Mr. Rajesh Kumar' },
    { id: '2', grade: '10th A', day: 'Monday', period: 'Period 2 (10:00 AM)', subject: 'Advanced Physics', teacher: 'Ms. Priya Singh' },
    { id: '3', grade: '9th B', day: 'Monday', period: 'Period 1 (09:00 AM)', subject: 'Organic Chemistry', teacher: 'Ms. Priya Singh' },
  ]);
  const [ttGrade, setTtGrade] = useState('10th A');
  const [ttDay, setTtDay] = useState('Monday');
  const [ttPeriod, setTtPeriod] = useState('Period 1 (09:00 AM)');
  const [ttSubject, setTtSubject] = useState('Mathematics');
  const [ttTeacher, setTtTeacher] = useState('Mr. Rajesh Kumar');

  // Attendance
  const [attendanceClass, setAttendanceClass] = useState('10th A');
  const [studentAttendanceStatus, setStudentAttendanceStatus] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({
    '1': 'Present',
    '2': 'Present',
    '3': 'Absent',
  });

  // Computed KPIs
  const totalFeeExpected = feeRecords.reduce((a, r) => a + r.totalFee, 0);
  const totalFeeCollected = feeRecords.reduce((a, r) => a + r.paidAmount, 0);
  const feeCollectionRate = totalFeeExpected > 0 ? Math.round((totalFeeCollected / totalFeeExpected) * 100) : 86;

  const attendanceStudents = students.filter((s) => s.grade === attendanceClass);
  const presentCount = attendanceStudents.filter((s) => (studentAttendanceStatus[s.id] || 'Present') === 'Present').length;

  const navGroups: NavGroup[] = [
    {
      title: 'Overview',
      items: [{ id: 'dashboard', label: 'Dashboard', icon: 'dashboard' }],
    },
    {
      title: 'Academics',
      items: [
        { id: 'teachers', label: 'Teachers', icon: 'teachers', badge: teachers.length },
        { id: 'students', label: 'Students', icon: 'students', badge: students.length },
        { id: 'classes', label: 'Classes & Sections', icon: 'classes' },
        { id: 'subjects', label: 'Subjects', icon: 'subjects', badge: subjects.length },
        { id: 'timetable', label: 'Time Table', icon: 'timetable' },
      ],
    },
    {
      title: 'Operations',
      items: [
        { id: 'attendance', label: 'Attendance', icon: 'attendance' },
        { id: 'exam-setup', label: 'Exam Setup', icon: 'exam' },
        { id: 'exam-timetable', label: 'Exam Time Table', icon: 'examTimetable' },
        { id: 'fee-setup', label: 'Fee Setup', icon: 'feeSetup' },
      ],
    },
    {
      title: 'Data Center',
      items: [
        { id: 'marks-ledger', label: 'Marks Ledger', icon: 'marks' },
        { id: 'fee-management', label: 'Fee Management', icon: 'feeManagement' },
      ],
    },
    {
      title: 'Logistics',
      items: [{ id: 'transport', label: 'Transport', icon: 'transport', badge: transportAllocations.length }],
    },
    {
      title: 'Communication',
      items: [
        { id: 'notices', label: 'Notices', icon: 'notices', badge: announcements.length },
        { id: 'calendar', label: 'Calendar', icon: 'calendar' },
        { id: 'photo-gallery', label: 'Photo Gallery', icon: 'gallery' },
      ],
    },
    {
      title: 'System',
      items: [
        { id: 'admin-management', label: 'Admin Management', icon: 'admin' },
        { id: 'settings', label: 'Settings', icon: 'settings' },
      ],
    },
  ];

  const pageTitle = TAB_META[activeTab] || 'Campus Overview';
  const primaryBtn = primaryButtonClass(accent);
  const secondaryBtn = secondaryButtonClass(isDark);
  const linkColor = isDark ? pal.primaryTextDark : pal.primaryTextLight;

  const weeklyAttendanceData = [
    { day: 'Mon', val: 94 },
    { day: 'Tue', val: 96 },
    { day: 'Wed', val: 92 },
    { day: 'Thu', val: 95 },
    { day: 'Fri', val: 97 },
    { day: 'Sat', val: 89 },
  ];

  return (
    <SchoolPortalShell
      portalName="Chancellery Suite"
      schoolTitle={schoolName}
      subtitle="Administration"
      roleBadge={`Role: ${role.toUpperCase()}`}
      userName="Vyshnavi V Gowda"
      userMeta="Super Administrator"
      userInitials="VG"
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
        { id: 'n1', title: 'Fee ledger synced with finance', time: 'Just now', tag: 'Finance' },
        { id: 'n2', title: `${announcements.length} campus notices active`, time: 'Today', tag: 'Broadcast' },
        { id: 'n3', title: 'Mid-Term Exam schedule published', time: '2h ago', tag: 'Exams' },
      ]}
      headerRight={
        <span className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${isDark ? pal.pillDark : pal.pillLight}`}>
          <SchoolIcon name="calendar" className="w-3.5 h-3.5" />
          Session {academicYear}
        </span>
      }
    >
      {/* 1. DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Executive Hero Spotlight */}
          <div className={`rounded-[26px] border p-6 sm:p-8 relative overflow-hidden shadow-xs ${isDark ? pal.heroDark : pal.heroLight}`}>
            <div className={`pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full blur-3xl ${pal.heroOrbA}`} />
            <div className={`pointer-events-none absolute right-24 -bottom-24 w-64 h-64 rounded-full blur-3xl ${pal.heroOrbB}`} />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-2xl">
                <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold border ${isDark ? pal.pillDark : pal.pillLight}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Campus Systems Operational • {academicYear}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Welcome back to {schoolName}</h2>
                <p className="text-sm opacity-70 leading-relaxed">
                  Monitor daily student attendance, fee collection progress, faculty schedules, and exam readiness in one place.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border ${isDark ? 'bg-white/[0.05] border-white/10' : 'bg-white/85 border-black/[0.06]'}`}>
                  <ProgressRing percentage={feeCollectionRate} size={56} stroke={6} color={pal.ringHex} isDark={isDark} />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider opacity-55">Fee Recovery</p>
                    <p className="text-sm font-bold">₹{totalFeeCollected.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setActiveTab('fee-management')} className={primaryBtn}>
                    <SchoolIcon name="feeManagement" className="w-4 h-4" />
                    Record Payment
                  </button>
                  <button type="button" onClick={() => setActiveTab('notices')} className={secondaryBtn}>
                    <SchoolIcon name="notices" className="w-4 h-4" />
                    Broadcast Notice
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bento KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard isDark={isDark} label="Active Students" value={students.length} subtext="Enrolled across active grades" trend="+12% term" icon="students" tone="violet" spark={[62, 74, 70, 82, 88, 95, 100]} />
            <KpiCard isDark={isDark} label="Verified Faculty" value={teachers.length} subtext="100% timetable coverage" trend="Verified" icon="teachers" tone="indigo" spark={[80, 80, 85, 90, 90, 95, 100]} />
            <KpiCard isDark={isDark} label="Fee Collection" value={`${feeCollectionRate}%`} subtext={`₹${totalFeeCollected.toLocaleString()} of ₹${totalFeeExpected.toLocaleString()}`} trend="On Track" icon="feeManagement" tone="emerald" spark={[45, 58, 63, 71, 79, 84, feeCollectionRate]} />
            <KpiCard isDark={isDark} label="Live Circulars" value={announcements.length} subtext="Broadcasted to campus" trend="Active" icon="notices" tone="amber" spark={[30, 50, 40, 70, 60, 85, 90]} />
          </div>

          {/* Analytics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <SurfaceCard isDark={isDark} accent={accent} className="lg:col-span-2 p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold">Campus Performance &amp; Attendance Pulse</h3>
                  <p className="text-xs opacity-60 mt-0.5">Weekly attendance trend and operational utilization metrics</p>
                </div>
                <StatusChip label="94.2% Weekly Avg" tone="success" isDark={isDark} />
              </div>

              <div className="grid grid-cols-6 gap-3 items-end h-40 pt-4 px-2">
                {weeklyAttendanceData.map((d) => (
                  <div key={d.day} className="flex flex-col items-center gap-2 h-full justify-end group">
                    <span className="text-[11px] font-mono font-bold opacity-60 group-hover:opacity-100">{d.val}%</span>
                    <div className={`w-full max-w-[42px] h-28 rounded-2xl p-1 flex items-end ${isDark ? 'bg-white/[0.05]' : 'bg-black/[0.04]'}`}>
                      <div
                        className="w-full rounded-xl bg-gradient-to-t from-[#5B21B6] via-[#7C3AED] to-[#F59E0B] transition-all duration-500 group-hover:brightness-110"
                        style={{ height: `${d.val}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold opacity-60">{d.day}</span>
                  </div>
                ))}
              </div>

              <div className={`grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t ${isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
                {[
                  { label: 'Overall Attendance', pct: 94.2, color: 'bg-emerald-500' },
                  { label: 'Fee Collection', pct: feeCollectionRate, color: 'bg-[#6D28D9]' },
                  { label: 'Fleet Utilization', pct: 78.0, color: 'bg-[#D97706]' },
                ].map((m) => (
                  <div key={m.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="opacity-65">{m.label}</span>
                      <span>{m.pct}%</span>
                    </div>
                    <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-black/[0.06]'}`}>
                      <div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </SurfaceCard>

            <div className="space-y-5">
              <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider opacity-55">Fee Health</p>
                  <h3 className="text-lg font-bold">₹{totalFeeCollected.toLocaleString()}</h3>
                  <p className="text-xs opacity-65">
                    Pending: <span className={`font-semibold ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>₹{(totalFeeExpected - totalFeeCollected).toLocaleString()}</span>
                  </p>
                </div>
                <ProgressRing percentage={feeCollectionRate} size={88} stroke={8} color="#059669" label="PAID" isDark={isDark} />
              </SurfaceCard>

              <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider opacity-55">Quick Actions</h3>
                {[
                  { tab: 'marks-ledger', label: 'Add Grade Transcript', icon: 'marks' as const },
                  { tab: 'transport', label: 'Allocate Student Bus', icon: 'transport' as const },
                  { tab: 'attendance', label: 'Take Section Attendance', icon: 'attendance' as const },
                  { tab: 'exam-setup', label: 'Configure New Exam', icon: 'exam' as const },
                ].map((action) => (
                  <button
                    key={action.tab}
                    type="button"
                    onClick={() => setActiveTab(action.tab)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${
                      isDark ? 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10' : 'bg-black/[0.025] hover:bg-black/[0.05] border-black/[0.06]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <SchoolIcon name={action.icon} className={`w-4 h-4 ${linkColor}`} />
                      {action.label}
                    </span>
                    <SchoolIcon name="chevronRight" className="w-3.5 h-3.5 opacity-45" />
                  </button>
                ))}
              </SurfaceCard>
            </div>
          </div>
        </div>
      )}

      {/* 2. TEACHERS */}
      {activeTab === 'teachers' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border w-full sm:w-80 ${isDark ? 'bg-black/25 border-white/10' : 'bg-black/[0.025] border-black/10'}`}>
              <SchoolIcon name="search" className="w-4 h-4 opacity-50" />
              <input
                type="text"
                value={teacherQuery}
                onChange={(e) => setTeacherQuery(e.target.value)}
                placeholder="Search faculty by name or subject..."
                className="bg-transparent outline-none text-xs w-full"
              />
            </div>
            <button type="button" onClick={() => setIsAddTeacherOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Add Faculty Member
            </button>
          </SurfaceCard>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {teachers
              .filter(
                (t) =>
                  t.name.toLowerCase().includes(teacherQuery.toLowerCase()) ||
                  t.subject.toLowerCase().includes(teacherQuery.toLowerCase())
              )
              .map((t) => (
                <SurfaceCard key={t.id} isDark={isDark} accent={accent} className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-2xl ${pal.brandEmblem} font-bold text-sm flex items-center justify-center shadow-sm`}>
                        {initials(t.name)}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm">{t.name}</h3>
                        <p className={`text-xs font-semibold ${linkColor}`}>{t.subject}</p>
                      </div>
                    </div>
                    <StatusChip label="Active" tone="success" isDark={isDark} />
                  </div>
                  <div className={`pt-3 border-t flex items-center justify-between text-xs opacity-65 ${isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
                    <span className="flex items-center gap-1.5 font-mono truncate">
                      <SchoolIcon name="mail" className="w-3.5 h-3.5" />
                      {t.email}
                    </span>
                  </div>
                </SurfaceCard>
              ))}
          </div>

          <ModalShell open={isAddTeacherOpen} onClose={() => setIsAddTeacherOpen(false)} title="Add Faculty Member" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTeaName || !newTeaSubject || !newTeaEmail) return;
                setTeachers([...teachers, { id: Date.now().toString(), name: newTeaName, subject: newTeaSubject, email: newTeaEmail }]);
                pushToast('Faculty member added', `${newTeaName} assigned to ${newTeaSubject}.`);
                setNewTeaName('');
                setNewTeaSubject('');
                setNewTeaEmail('');
                setIsAddTeacherOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Full Name</label>
                <input type="text" value={newTeaName} onChange={(e) => setNewTeaName(e.target.value)} placeholder="e.g. Dr. Meera Nair" className={fieldClass(isDark, accent)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Subject Specialization</label>
                <input type="text" value={newTeaSubject} onChange={(e) => setNewTeaSubject(e.target.value)} placeholder="e.g. Physics" className={fieldClass(isDark, accent)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Official Email</label>
                <input type="email" value={newTeaEmail} onChange={(e) => setNewTeaEmail(e.target.value)} placeholder="meera@school.edu" className={fieldClass(isDark, accent)} required />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsAddTeacherOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Save Faculty</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 3. STUDENTS */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border w-full sm:w-72 ${isDark ? 'bg-black/25 border-white/10' : 'bg-black/[0.025] border-black/10'}`}>
                <SchoolIcon name="search" className="w-4 h-4 opacity-50" />
                <input
                  type="text"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  placeholder="Search student name..."
                  className="bg-transparent outline-none text-xs w-full"
                />
              </div>
              <div className="flex items-center gap-1.5">
                {['All', '10th A', '9th B'].map((g) => (
                  <button key={g} type="button" onClick={() => setStudentGradeFilter(g)} className={filterPillClass(studentGradeFilter === g, isDark, accent)}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <button type="button" onClick={() => setIsAddStudentOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Enroll Student
            </button>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className={tableHeaderClass(isDark)}>
                  <tr>
                    <th className="px-6 py-3.5 font-bold">Student</th>
                    <th className="px-6 py-3.5 font-bold">Grade</th>
                    <th className="px-6 py-3.5 font-bold">Attendance</th>
                    <th className="px-6 py-3.5 font-bold">Performance</th>
                    <th className="px-6 py-3.5 font-bold">Fee Status</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
                  {students
                    .filter((s) => (studentGradeFilter === 'All' ? true : s.grade === studentGradeFilter))
                    .filter((s) => s.name.toLowerCase().includes(studentQuery.toLowerCase()))
                    .map((s) => (
                      <tr key={s.id} className={tableRowClass(isDark)}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-xl ${pal.navIconActive} text-xs font-bold flex items-center justify-center`}>
                              {initials(s.name)}
                            </div>
                            <span className="font-semibold text-sm">{s.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4"><StatusChip label={s.grade} tone="neutral" isDark={isDark} /></td>
                        <td className={`px-6 py-4 font-mono text-xs font-bold ${linkColor}`}>{s.attendance}</td>
                        <td className="px-6 py-4"><StatusChip label={`Grade ${s.performance}`} tone="info" isDark={isDark} /></td>
                        <td className="px-6 py-4"><StatusChip label={s.feesStatus} tone={s.feesStatus === 'Paid' ? 'success' : 'warning'} isDark={isDark} /></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </SurfaceCard>

          <ModalShell open={isAddStudentOpen} onClose={() => setIsAddStudentOpen(false)} title="Enroll New Student" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newStuName) return;
                setStudents([
                  ...students,
                  { id: Date.now().toString(), name: newStuName, grade: newStuGrade, attendance: '100%', performance: 'A', feesStatus: newStuFee },
                ]);
                pushToast('Student enrolled', `${newStuName} added to ${newStuGrade}.`);
                setNewStuName('');
                setIsAddStudentOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Student Full Name</label>
                <input type="text" value={newStuName} onChange={(e) => setNewStuName(e.target.value)} placeholder="e.g. Kavya Menon" className={fieldClass(isDark, accent)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Grade</label>
                  <select value={newStuGrade} onChange={(e) => setNewStuGrade(e.target.value)} className={fieldClass(isDark, accent)}>
                    <option value="10th A">10th A</option>
                    <option value="9th B">9th B</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Fee Status</label>
                  <select value={newStuFee} onChange={(e) => setNewStuFee(e.target.value as 'Paid' | 'Pending')} className={fieldClass(isDark, accent)}>
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsAddStudentOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Confirm Enrollment</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 4. CLASSES & SECTIONS */}
      {activeTab === 'classes' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { name: 'Grade 9 (Sections A & B)', mentor: 'Ms. Priya Singh', capacity: '64 / 70', pct: 91, room: 'Block B • Floor 2' },
            { name: 'Grade 10 (Sections A & B)', mentor: 'Mr. Rajesh Kumar', capacity: '68 / 70', pct: 97, room: 'Block A • Floor 1' },
            { name: 'Grade 11 (Science & Commerce)', mentor: 'Dr. Anand Rao', capacity: '54 / 65', pct: 83, room: 'Block C • Wing 3' },
          ].map((cls) => (
            <SurfaceCard key={cls.name} isDark={isDark} accent={accent} className="p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <StatusChip label="Active Section" tone="success" isDark={isDark} />
                  <h3 className="text-lg font-bold mt-3">{cls.name}</h3>
                  <p className="text-xs opacity-60 mt-1">{cls.room}</p>
                </div>
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isDark ? pal.navIconIdleDark : pal.navIconIdleLight}`}>
                  <SchoolIcon name="classes" className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="opacity-60">Seat Occupancy</span>
                  <span>{cls.capacity}</span>
                </div>
                <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-black/[0.06]'}`}>
                  <div className="h-full rounded-full bg-gradient-to-r from-[#5B21B6] to-[#D97706]" style={{ width: `${cls.pct}%` }} />
                </div>
              </div>

              <div className={`pt-4 border-t flex items-center justify-between text-xs ${isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
                <span className="opacity-65">Lead: <strong>{cls.mentor}</strong></span>
                <button type="button" onClick={() => setActiveTab('timetable')} className={`font-semibold hover:underline cursor-pointer ${linkColor}`}>
                  Timetable →
                </button>
              </div>
            </SurfaceCard>
          ))}
        </div>
      )}

      {/* 5. SUBJECTS */}
      {activeTab === 'subjects' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold">Configured Curriculum Subjects</h3>
              <p className="text-xs opacity-60 mt-0.5">Organize subject codes and grade-level assignments.</p>
            </div>
            <button type="button" onClick={() => setIsSubjectModalOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Add Subject
            </button>
          </SurfaceCard>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {subjects.map((sub) => (
              <SurfaceCard key={sub.id} isDark={isDark} accent={accent} className="p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <StatusChip label={sub.code} tone="info" isDark={isDark} />
                    <h4 className="text-base font-bold mt-3">{sub.name}</h4>
                    <p className="text-xs opacity-60 mt-0.5">Assigned Class: {sub.grade}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubjects(subjects.filter((s) => s.id !== sub.id));
                      pushToast('Subject removed', `${sub.name} was deleted from curriculum.`, 'info');
                    }}
                    className={`p-2 rounded-xl hover:bg-rose-500/10 transition-colors cursor-pointer ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                    aria-label={`Remove ${sub.name}`}
                  >
                    <SchoolIcon name="trash" className="w-4 h-4" />
                  </button>
                </div>
              </SurfaceCard>
            ))}
          </div>

          <ModalShell open={isSubjectModalOpen} onClose={() => setIsSubjectModalOpen(false)} title="Add New Subject" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newSubName || !newSubCode) return;
                setSubjects([...subjects, { id: Date.now().toString(), name: newSubName, code: newSubCode, grade: newSubGrade }]);
                pushToast('Subject created', `${newSubName} (${newSubCode}) assigned to ${newSubGrade}.`);
                setNewSubName('');
                setNewSubCode('');
                setIsSubjectModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Subject Name</label>
                <input type="text" placeholder="e.g. Biology" value={newSubName} onChange={(e) => setNewSubName(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Subject Code</label>
                <input type="text" placeholder="e.g. BIO101" value={newSubCode} onChange={(e) => setNewSubCode(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Assign Class / Grade</label>
                <select value={newSubGrade} onChange={(e) => setNewSubGrade(e.target.value)} className={fieldClass(isDark, accent)}>
                  <option value="9th B">9th B</option>
                  <option value="10th A">10th A</option>
                  <option value="11th Science">11th Science</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsSubjectModalOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Save Subject</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 6. TIME TABLE */}
      {activeTab === 'timetable' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-5">
            <h3 className="text-base font-bold">Add Time Table Schedule Slot</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setTimetables([
                  ...timetables,
                  { id: Date.now().toString(), grade: ttGrade, day: ttDay, period: ttPeriod, subject: ttSubject, teacher: ttTeacher },
                ]);
                pushToast('Schedule slot added', `${ttGrade} • ${ttDay} — ${ttSubject}`);
              }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Class / Grade</label>
                <select value={ttGrade} onChange={(e) => setTtGrade(e.target.value)} className={fieldClass(isDark, accent)}>
                  <option value="9th B">9th B</option>
                  <option value="10th A">10th A</option>
                  <option value="11th Science">11th Science</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Day of Week</label>
                <select value={ttDay} onChange={(e) => setTtDay(e.target.value)} className={fieldClass(isDark, accent)}>
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Time Slot / Period</label>
                <input type="text" value={ttPeriod} onChange={(e) => setTtPeriod(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Subject Name</label>
                <input type="text" value={ttSubject} onChange={(e) => setTtSubject(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Assigned Teacher</label>
                <input type="text" value={ttTeacher} onChange={(e) => setTtTeacher(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div className="flex items-end">
                <button type="submit" className={`${primaryBtn} w-full`}>
                  <SchoolIcon name="plus" className="w-4 h-4" />
                  Add Time Table Slot
                </button>
              </div>
            </form>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-bold">Master Time Table Grid</h3>
              <div className="flex items-center gap-1.5">
                {['All', '10th A', '9th B', '11th Science'].map((g) => (
                  <button key={g} type="button" onClick={() => setTtFilterGrade(g)} className={filterPillClass(ttFilterGrade === g, isDark, accent)}>
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {timetables
                .filter((slot) => (ttFilterGrade === 'All' ? true : slot.grade === ttFilterGrade))
                .map((slot) => (
                  <div
                    key={slot.id}
                    className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isDark ? 'bg-black/20 border-white/10' : 'bg-black/[0.02] border-black/[0.06]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <StatusChip label={slot.grade} tone="info" isDark={isDark} />
                      <StatusChip label={slot.day} tone="warning" isDark={isDark} />
                      <span className="text-xs font-mono opacity-60">{slot.period}</span>
                      <span className="font-bold text-sm">{slot.subject}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs opacity-65">{slot.teacher}</span>
                      <button
                        type="button"
                        onClick={() => setTimetables(timetables.filter((t) => t.id !== slot.id))}
                        className={`text-xs hover:underline font-semibold cursor-pointer ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* 7. ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider opacity-55 mr-1">Class Filter:</span>
              {['10th A', '9th B'].map((cls) => (
                <button key={cls} type="button" onClick={() => setAttendanceClass(cls)} className={filterPillClass(attendanceClass === cls, isDark, accent)}>
                  {cls}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <StatusChip label={`Present: ${presentCount}/${attendanceStudents.length}`} tone="success" isDark={isDark} />
              <button
                type="button"
                onClick={() => {
                  const updated = { ...studentAttendanceStatus };
                  attendanceStudents.forEach((s) => {
                    updated[s.id] = 'Present';
                  });
                  setStudentAttendanceStatus(updated);
                  pushToast('Attendance updated', `Marked all ${attendanceClass} students Present.`);
                }}
                className={primaryBtn}
              >
                <SchoolIcon name="check" className="w-4 h-4" />
                Mark All Present
              </button>
            </div>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className={tableHeaderClass(isDark)}>
                <tr>
                  <th className="px-6 py-3.5 font-bold">Student</th>
                  <th className="px-6 py-3.5 font-bold">Grade</th>
                  <th className="px-6 py-3.5 font-bold text-right">Attendance Status</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
                {attendanceStudents.map((s) => {
                  const status = studentAttendanceStatus[s.id] || 'Present';
                  return (
                    <tr key={s.id} className={tableRowClass(isDark)}>
                      <td className="px-6 py-4 font-semibold">{s.name}</td>
                      <td className="px-6 py-4 text-xs opacity-60">{s.grade}</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {(['Present', 'Late', 'Absent'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setStudentAttendanceStatus({ ...studentAttendanceStatus, [s.id]: opt })}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                              status === opt
                                ? opt === 'Present'
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : opt === 'Late'
                                    ? 'bg-amber-500 text-white border-amber-500'
                                    : 'bg-rose-600 text-white border-rose-600'
                                : isDark
                                  ? 'bg-white/[0.04] border-white/10 text-white/65'
                                  : 'bg-black/[0.03] border-black/10 text-black/65'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </SurfaceCard>
        </div>
      )}

      {/* 8. EXAM SETUP */}
      {activeTab === 'exam-setup' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold">Configured Examinations</h3>
              <p className="text-xs opacity-60 mt-0.5">Define examination series, max marks, and passing criteria.</p>
            </div>
            <button type="button" onClick={() => setIsExamModalOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Add Exam
            </button>
          </SurfaceCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {exams.map((exam) => (
              <SurfaceCard key={exam.id} isDark={isDark} accent={accent} className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <StatusChip label={exam.date} tone="info" isDark={isDark} />
                    <h4 className="text-base font-bold mt-3">{exam.name}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setExams(exams.filter((e) => e.id !== exam.id));
                      pushToast('Exam removed', exam.name, 'info');
                    }}
                    className={`text-xs hover:underline font-semibold cursor-pointer ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                  >
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className={`p-3 rounded-xl ${isDark ? 'bg-black/20' : 'bg-black/[0.03]'}`}>
                    <span className="opacity-60 block">Maximum Marks</span>
                    <span className="text-base font-bold mt-0.5 block">{exam.maxMarks}</span>
                  </div>
                  <div className={`p-3 rounded-xl ${isDark ? 'bg-black/20' : 'bg-black/[0.03]'}`}>
                    <span className="opacity-60 block">Passing Threshold</span>
                    <span className={`text-base font-bold mt-0.5 block ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>{exam.passingMarks}</span>
                  </div>
                </div>
              </SurfaceCard>
            ))}
          </div>

          <ModalShell open={isExamModalOpen} onClose={() => setIsExamModalOpen(false)} title="Add New Examination" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newExamName) return;
                setExams([
                  ...exams,
                  { id: Date.now().toString(), name: newExamName, maxMarks: newExamMax, passingMarks: newExamPass, date: newExamDate || '2026-10-01' },
                ]);
                pushToast('Examination created', newExamName);
                setNewExamName('');
                setIsExamModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Exam Name</label>
                <input type="text" placeholder="e.g. Final Term Examination" value={newExamName} onChange={(e) => setNewExamName(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Max Marks</label>
                  <input type="text" value={newExamMax} onChange={(e) => setNewExamMax(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Passing Marks</label>
                  <input type="text" value={newExamPass} onChange={(e) => setNewExamPass(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Exam Date</label>
                <input type="date" value={newExamDate} onChange={(e) => setNewExamDate(e.target.value)} className={fieldClass(isDark, accent)} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsExamModalOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Save Exam</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 9. EXAM TIME TABLE */}
      {activeTab === 'exam-timetable' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold">Master Examination Datesheet</h3>
              <p className="text-xs opacity-60 mt-0.5">Coordinate exam dates, subject slots, and timings.</p>
            </div>
            <button type="button" onClick={() => setIsExamTtModalOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Add Exam Schedule
            </button>
          </SurfaceCard>

          <div className="space-y-3">
            {examTimetables.map((slot) => (
              <SurfaceCard key={slot.id} isDark={isDark} accent={accent} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusChip label={slot.grade} tone="info" isDark={isDark} />
                    <StatusChip label={slot.examName} tone="warning" isDark={isDark} />
                  </div>
                  <p className="text-base font-bold">{slot.subject}</p>
                  <p className="text-xs opacity-60 font-mono">{slot.date} • {slot.timeSlot}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setExamTimetables(examTimetables.filter((s) => s.id !== slot.id))}
                  className={`text-xs hover:underline font-semibold self-start sm:self-center cursor-pointer ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                >
                  Remove
                </button>
              </SurfaceCard>
            ))}
          </div>

          <ModalShell open={isExamTtModalOpen} onClose={() => setIsExamTtModalOpen(false)} title="Add Exam Schedule Slot" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!ettSubject) return;
                setExamTimetables([
                  ...examTimetables,
                  { id: Date.now().toString(), examName: ettExamName, grade: ettGrade, subject: ettSubject, date: ettDate || '2026-09-20', timeSlot: ettTimeSlot },
                ]);
                pushToast('Exam slot scheduled', `${ettSubject} (${ettGrade})`);
                setIsExamTtModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Select Examination</label>
                <select value={ettExamName} onChange={(e) => setEttExamName(e.target.value)} className={fieldClass(isDark, accent)}>
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.name}>{ex.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Class / Grade</label>
                <select value={ettGrade} onChange={(e) => setEttGrade(e.target.value)} className={fieldClass(isDark, accent)}>
                  <option value="9th B">9th B</option>
                  <option value="10th A">10th A</option>
                  <option value="11th Science">11th Science</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Subject Name</label>
                <input type="text" value={ettSubject} onChange={(e) => setEttSubject(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Exam Date</label>
                  <input type="date" value={ettDate} onChange={(e) => setEttDate(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Time Slot</label>
                  <input type="text" value={ettTimeSlot} onChange={(e) => setEttTimeSlot(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsExamTtModalOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Save Schedule Slot</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 10. FEE SETUP */}
      {activeTab === 'fee-setup' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold">Class-wise Fee Distribution</h3>
              <p className="text-xs opacity-60 mt-0.5">Configure tuition, library, transport, and laboratory heads.</p>
            </div>
            <button type="button" onClick={() => setIsFeeModalOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Add Fee Structure
            </button>
          </SurfaceCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {feeStructures.map((item) => (
              <SurfaceCard key={item.id} isDark={isDark} accent={accent} className="p-6 space-y-4">
                <div className={`flex justify-between items-center pb-3 border-b ${isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
                  <StatusChip label={item.grade} tone="info" isDark={isDark} />
                  <button
                    type="button"
                    onClick={() => setFeeStructures(feeStructures.filter((f) => f.id !== item.id))}
                    className={`text-xs hover:underline font-semibold cursor-pointer ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                  >
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {[
                    { label: 'Tuition Fee', val: item.tuitionFee },
                    { label: 'Library Fee', val: item.libraryFee },
                    { label: 'Bus / Transport', val: item.busFee },
                    { label: 'Lab & Activities', val: item.otherFee },
                  ].map((h) => (
                    <div key={h.label} className={`p-3 rounded-xl ${isDark ? 'bg-black/20' : 'bg-black/[0.025]'}`}>
                      <span className="opacity-60 block">{h.label}</span>
                      <span className="text-sm font-bold mt-0.5 block">₹{h.val.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div className={`pt-3 border-t flex items-center justify-between ${isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
                  <span className="text-xs font-bold uppercase tracking-wider opacity-60">Total Annual Fee</span>
                  <span className={`text-lg font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>₹{item.total.toLocaleString()}</span>
                </div>
              </SurfaceCard>
            ))}
          </div>

          <ModalShell open={isFeeModalOpen} onClose={() => setIsFeeModalOpen(false)} title="Configure Class Fee" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const t = Number(tuitionAmount) || 0;
                const l = Number(libraryAmount) || 0;
                const b = Number(busAmount) || 0;
                const o = Number(otherAmount) || 0;
                setFeeStructures([
                  ...feeStructures,
                  { id: Date.now().toString(), grade: feeGrade, tuitionFee: t, libraryFee: l, busFee: b, otherFee: o, total: t + l + b + o },
                ]);
                pushToast('Fee structure saved', `${feeGrade} • ₹${(t + l + b + o).toLocaleString()}`);
                setIsFeeModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Class / Grade</label>
                <select value={feeGrade} onChange={(e) => setFeeGrade(e.target.value)} className={fieldClass(isDark, accent)}>
                  <option value="9th B">9th B</option>
                  <option value="10th A">10th A</option>
                  <option value="11th Science">11th Science</option>
                  <option value="12th Commerce">12th Commerce</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Tuition (₹)</label>
                  <input type="number" value={tuitionAmount} onChange={(e) => setTuitionAmount(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Library (₹)</label>
                  <input type="number" value={libraryAmount} onChange={(e) => setLibraryAmount(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Transport (₹)</label>
                  <input type="number" value={busAmount} onChange={(e) => setBusAmount(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Other / Lab (₹)</label>
                  <input type="number" value={otherAmount} onChange={(e) => setOtherAmount(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
              </div>
              <div className={`p-3.5 rounded-xl flex justify-between items-center ${isDark ? 'bg-black/25' : 'bg-black/[0.03]'}`}>
                <span className="text-xs font-semibold opacity-60">Calculated Total</span>
                <span className={`text-base font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                  ₹{((Number(tuitionAmount) || 0) + (Number(libraryAmount) || 0) + (Number(busAmount) || 0) + (Number(otherAmount) || 0)).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsFeeModalOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Save Fee Structure</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 11. MARKS LEDGER */}
      {activeTab === 'marks-ledger' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold">Student Grade Transcripts</h3>
              <p className="text-xs opacity-60 mt-0.5">Consolidated examination marks and automated percentage grading.</p>
            </div>
            <button type="button" onClick={() => setIsMarksModalOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Add Marks Entry
            </button>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className={tableHeaderClass(isDark)}>
                  <tr>
                    <th className="px-6 py-3.5 font-bold">Student</th>
                    <th className="px-6 py-3.5 font-bold">Grade</th>
                    <th className="px-6 py-3.5 font-bold">Examination</th>
                    <th className="px-6 py-3.5 font-bold">Subject</th>
                    <th className="px-6 py-3.5 font-bold">Score</th>
                    <th className="px-6 py-3.5 font-bold">Result</th>
                    <th className="px-6 py-3.5 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
                  {marksLedger.map((record) => {
                    const pct = Math.round((record.marksObtained / record.maxMarks) * 100);
                    const letter = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 50 ? 'C' : 'F';
                    return (
                      <tr key={record.id} className={tableRowClass(isDark)}>
                        <td className="px-6 py-4 font-semibold">{record.studentName}</td>
                        <td className="px-6 py-4 text-xs opacity-60">{record.grade}</td>
                        <td className="px-6 py-4 text-xs opacity-60">{record.examName}</td>
                        <td className="px-6 py-4 font-medium">{record.subject}</td>
                        <td className={`px-6 py-4 font-mono font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                          {record.marksObtained} <span className="opacity-45 font-normal">/ {record.maxMarks}</span>
                        </td>
                        <td className="px-6 py-4">
                          <StatusChip label={`${pct}% (${letter})`} tone={pct >= 75 ? 'success' : pct >= 50 ? 'warning' : 'danger'} isDark={isDark} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setMarksLedger(marksLedger.filter((m) => m.id !== record.id))}
                            className={`text-xs hover:underline font-semibold cursor-pointer ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SurfaceCard>

          <ModalShell open={isMarksModalOpen} onClose={() => setIsMarksModalOpen(false)} title="Add Student Marks Entry" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!mStudentName || !mObtained) return;
                setMarksLedger([
                  ...marksLedger,
                  {
                    id: Date.now().toString(),
                    studentName: mStudentName,
                    grade: mGrade,
                    examName: mExamName,
                    subject: mSubject,
                    marksObtained: Number(mObtained) || 0,
                    maxMarks: Number(mMax) || 100,
                  },
                ]);
                pushToast('Marks recorded', `${mStudentName} • ${mSubject}: ${mObtained}/${mMax}`);
                setMStudentName('');
                setMObtained('');
                setIsMarksModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Student Name</label>
                <input type="text" placeholder="e.g. Rahul Kumar" value={mStudentName} onChange={(e) => setMStudentName(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Class / Grade</label>
                  <select value={mGrade} onChange={(e) => setMGrade(e.target.value)} className={fieldClass(isDark, accent)}>
                    <option value="9th B">9th B</option>
                    <option value="10th A">10th A</option>
                    <option value="11th Science">11th Science</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Examination</label>
                  <select value={mExamName} onChange={(e) => setMExamName(e.target.value)} className={fieldClass(isDark, accent)}>
                    <option value="Mid-Term Examination 2026">Mid-Term Examination 2026</option>
                    <option value="Unit Test 1">Unit Test 1</option>
                    <option value="Final Term Examination">Final Term Examination</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Subject Name</label>
                <input type="text" value={mSubject} onChange={(e) => setMSubject(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Marks Obtained</label>
                  <input type="number" placeholder="85" value={mObtained} onChange={(e) => setMObtained(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Max Marks</label>
                  <input type="number" value={mMax} onChange={(e) => setMMax(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsMarksModalOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Save Transcript Entry</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 12. FEE MANAGEMENT */}
      {activeTab === 'fee-management' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard isDark={isDark} label="Expected Revenue" value={`₹${totalFeeExpected.toLocaleString()}`} subtext="Total billed tuition" icon="feeSetup" tone="violet" />
            <KpiCard isDark={isDark} label="Collected Amount" value={`₹${totalFeeCollected.toLocaleString()}`} subtext={`${feeCollectionRate}% recovered`} icon="checkCircle" tone="emerald" />
            <KpiCard isDark={isDark} label="Outstanding Balance" value={`₹${(totalFeeExpected - totalFeeCollected).toLocaleString()}`} subtext="Pending installments" icon="clock" tone="amber" />
          </div>

          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-1.5">
              {(['All', 'Paid', 'Partial', 'Pending'] as const).map((st) => (
                <button key={st} type="button" onClick={() => setFeeFilterStatus(st)} className={filterPillClass(feeFilterStatus === st, isDark, accent)}>
                  {st}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setIsFeePaymentModalOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Record Payment
            </button>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className={tableHeaderClass(isDark)}>
                  <tr>
                    <th className="px-6 py-3.5 font-bold">Student</th>
                    <th className="px-6 py-3.5 font-bold">Grade</th>
                    <th className="px-6 py-3.5 font-bold">Total Fee</th>
                    <th className="px-6 py-3.5 font-bold">Paid</th>
                    <th className="px-6 py-3.5 font-bold">Balance</th>
                    <th className="px-6 py-3.5 font-bold">Status</th>
                    <th className="px-6 py-3.5 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
                  {feeRecords
                    .filter((record) => {
                      const bal = record.totalFee - record.paidAmount;
                      const st = bal <= 0 ? 'Paid' : record.paidAmount > 0 ? 'Partial' : 'Pending';
                      return feeFilterStatus === 'All' ? true : st === feeFilterStatus;
                    })
                    .map((record) => {
                      const balance = record.totalFee - record.paidAmount;
                      const status = balance <= 0 ? 'Paid' : record.paidAmount > 0 ? 'Partial' : 'Pending';
                      return (
                        <tr key={record.id} className={tableRowClass(isDark)}>
                          <td className="px-6 py-4 font-semibold">{record.studentName}</td>
                          <td className="px-6 py-4 text-xs opacity-60">{record.grade}</td>
                          <td className="px-6 py-4 font-mono text-xs">₹{record.totalFee.toLocaleString()}</td>
                          <td className={`px-6 py-4 font-mono text-xs font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>₹{record.paidAmount.toLocaleString()}</td>
                          <td className={`px-6 py-4 font-mono text-xs font-bold ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>₹{balance > 0 ? balance.toLocaleString() : '0'}</td>
                          <td className="px-6 py-4">
                            <StatusChip label={status} tone={status === 'Paid' ? 'success' : status === 'Partial' ? 'warning' : 'danger'} isDark={isDark} />
                          </td>
                          <td className="px-6 py-4 text-right space-x-3">
                            {balance > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setFeeRecords(feeRecords.map((r) => (r.id === record.id ? { ...r, paidAmount: r.totalFee } : r)));
                                  pushToast('Payment settled', `${record.studentName} marked fully paid.`);
                                }}
                                className={`text-xs hover:underline font-semibold cursor-pointer ${linkColor}`}
                              >
                                Mark Paid
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setFeeRecords(feeRecords.filter((r) => r.id !== record.id))}
                              className={`text-xs hover:underline font-semibold cursor-pointer ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </SurfaceCard>

          <ModalShell open={isFeePaymentModalOpen} onClose={() => setIsFeePaymentModalOpen(false)} title="Record Fee Payment" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!recordStudentName || !recordPaidAmount) return;
                setFeeRecords([
                  ...feeRecords,
                  {
                    id: Date.now().toString(),
                    studentName: recordStudentName,
                    grade: recordGrade,
                    totalFee: Number(recordTotalFee) || 33500,
                    paidAmount: Number(recordPaidAmount) || 0,
                    dueDate: recordDueDate || '2026-08-30',
                  },
                ]);
                pushToast('Payment recorded', `₹${Number(recordPaidAmount).toLocaleString()} received from ${recordStudentName}.`);
                setRecordStudentName('');
                setRecordPaidAmount('');
                setIsFeePaymentModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Student Name</label>
                <input type="text" placeholder="e.g. Rahul Kumar" value={recordStudentName} onChange={(e) => setRecordStudentName(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Class / Grade</label>
                <select value={recordGrade} onChange={(e) => setRecordGrade(e.target.value)} className={fieldClass(isDark, accent)}>
                  <option value="9th B">9th B</option>
                  <option value="10th A">10th A</option>
                  <option value="11th Science">11th Science</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Total Fee (₹)</label>
                  <input type="number" value={recordTotalFee} onChange={(e) => setRecordTotalFee(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Amount Paid (₹)</label>
                  <input type="number" placeholder="15000" value={recordPaidAmount} onChange={(e) => setRecordPaidAmount(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Due Date</label>
                <input type="date" value={recordDueDate} onChange={(e) => setRecordDueDate(e.target.value)} className={fieldClass(isDark, accent)} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsFeePaymentModalOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Save Payment Record</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 13. TRANSPORT */}
      {activeTab === 'transport' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold">Active Student Route Allocations</h3>
              <p className="text-xs opacity-60 mt-0.5">Manage school buses, GPS vehicle tags, and pickup points.</p>
            </div>
            <button type="button" onClick={() => setIsTransportModalOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Allocate Student Route
            </button>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className={tableHeaderClass(isDark)}>
                  <tr>
                    <th className="px-6 py-3.5 font-bold">Student</th>
                    <th className="px-6 py-3.5 font-bold">Grade</th>
                    <th className="px-6 py-3.5 font-bold">Route</th>
                    <th className="px-6 py-3.5 font-bold">Vehicle</th>
                    <th className="px-6 py-3.5 font-bold">Pickup Point</th>
                    <th className="px-6 py-3.5 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
                  {transportAllocations.map((item) => (
                    <tr key={item.id} className={tableRowClass(isDark)}>
                      <td className="px-6 py-4 font-semibold">{item.studentName}</td>
                      <td className="px-6 py-4 text-xs opacity-60">{item.grade}</td>
                      <td className="px-6 py-4"><StatusChip label={item.routeNumber} tone="info" isDark={isDark} /></td>
                      <td className="px-6 py-4 font-mono text-xs">{item.busNumber}</td>
                      <td className="px-6 py-4 text-xs opacity-65">{item.pickupPoint}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setTransportAllocations(transportAllocations.filter((t) => t.id !== item.id))}
                          className={`text-xs hover:underline font-semibold cursor-pointer ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                        >
                          Unassign
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SurfaceCard>

          <ModalShell open={isTransportModalOpen} onClose={() => setIsTransportModalOpen(false)} title="Allocate Student Route" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!tStudentName || !tPickupPoint) return;
                setTransportAllocations([
                  ...transportAllocations,
                  { id: Date.now().toString(), studentName: tStudentName, grade: tGrade, routeNumber: tRouteNumber, busNumber: tBusNumber, pickupPoint: tPickupPoint },
                ]);
                pushToast('Route allocated', `${tStudentName} assigned to ${tRouteNumber}.`);
                setTStudentName('');
                setTPickupPoint('');
                setIsTransportModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Student Name</label>
                <input type="text" placeholder="e.g. Rahul Kumar" value={tStudentName} onChange={(e) => setTStudentName(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Class / Grade</label>
                  <select value={tGrade} onChange={(e) => setTGrade(e.target.value)} className={fieldClass(isDark, accent)}>
                    <option value="9th B">9th B</option>
                    <option value="10th A">10th A</option>
                    <option value="11th Science">11th Science</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Bus Route</label>
                  <select
                    value={tRouteNumber}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTRouteNumber(val);
                      if (val.includes('101')) setTBusNumber('KA-01-F-9821');
                      else if (val.includes('102')) setTBusNumber('KA-01-F-4432');
                      else setTBusNumber('KA-01-F-1109');
                    }}
                    className={fieldClass(isDark, accent)}
                  >
                    <option value="Route 101">Route 101 (North Zone)</option>
                    <option value="Route 102">Route 102 (East Zone)</option>
                    <option value="Route 103">Route 103 (South Zone)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Vehicle No.</label>
                  <input type="text" value={tBusNumber} onChange={(e) => setTBusNumber(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Pickup Stop</label>
                  <input type="text" placeholder="Central Avenue" value={tPickupPoint} onChange={(e) => setTPickupPoint(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsTransportModalOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Confirm Allocation</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 14. NOTICES */}
      {activeTab === 'notices' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold">Campus Notices &amp; Circulars</h3>
              <p className="text-xs opacity-60 mt-0.5">Publish official announcements visible across parent and teacher portals.</p>
            </div>
            <button type="button" onClick={() => setIsNoticeModalOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Broadcast Notice
            </button>
          </SurfaceCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {announcements.map((ann) => (
              <SurfaceCard key={ann.id} isDark={isDark} accent={accent} className="p-6 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <StatusChip label={`Circular • ${ann.date}`} tone="warning" isDark={isDark} />
                    <button
                      type="button"
                      onClick={() => setAnnouncements(announcements.filter((a) => a.id !== ann.id))}
                      className={`text-xs hover:underline font-semibold cursor-pointer ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                    >
                      Delete
                    </button>
                  </div>
                  <h4 className="text-base font-bold">{ann.title}</h4>
                  <p className="text-xs opacity-70 leading-relaxed">{ann.content}</p>
                </div>
              </SurfaceCard>
            ))}
          </div>

          <ModalShell open={isNoticeModalOpen} onClose={() => setIsNoticeModalOpen(false)} title="Broadcast New Notice" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newNoticeTitle || !newNoticeContent) return;
                setAnnouncements([
                  { id: Date.now().toString(), title: newNoticeTitle, date: new Date().toISOString().split('T')[0], content: newNoticeContent },
                  ...announcements,
                ]);
                pushToast('Notice broadcasted', newNoticeTitle);
                setNewNoticeTitle('');
                setNewNoticeContent('');
                setIsNoticeModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Circular Title</label>
                <input type="text" value={newNoticeTitle} onChange={(e) => setNewNoticeTitle(e.target.value)} placeholder="e.g. Science Exhibition Registration" className={fieldClass(isDark, accent)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Announcement Body</label>
                <textarea rows={4} value={newNoticeContent} onChange={(e) => setNewNoticeContent(e.target.value)} placeholder="Write the full circular message..." className={`${fieldClass(isDark, accent)} resize-none`} required />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNoticeModalOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Publish Notice</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 15. CALENDAR */}
      {activeTab === 'calendar' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Cultural', 'Exam', 'Holiday', 'Sports'] as const).map((cat) => (
                <button key={cat} type="button" onClick={() => setCalendarFilter(cat)} className={filterPillClass(calendarFilter === cat, isDark, accent)}>
                  {cat}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setIsCalendarModalOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Add Calendar Event
            </button>
          </SurfaceCard>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {calendarEvents
              .filter((e) => (calendarFilter === 'All' ? true : e.category === calendarFilter))
              .map((evt) => (
                <SurfaceCard key={evt.id} isDark={isDark} accent={accent} className="p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <StatusChip
                        label={evt.category}
                        tone={evt.category === 'Holiday' ? 'danger' : evt.category === 'Exam' ? 'warning' : evt.category === 'Sports' ? 'success' : 'info'}
                        isDark={isDark}
                      />
                      <span className="text-xs font-mono opacity-60">{evt.date}</span>
                    </div>
                    <h4 className="text-base font-bold">{evt.title}</h4>
                    <p className="text-xs opacity-70 leading-relaxed">{evt.description}</p>
                  </div>
                  <div className={`pt-3 border-t flex justify-end ${isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
                    <button
                      type="button"
                      onClick={() => setCalendarEvents(calendarEvents.filter((e) => e.id !== evt.id))}
                      className={`text-xs hover:underline font-semibold cursor-pointer ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                    >
                      Delete Event
                    </button>
                  </div>
                </SurfaceCard>
              ))}
          </div>

          <ModalShell open={isCalendarModalOpen} onClose={() => setIsCalendarModalOpen(false)} title="Add Academic Event" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!evtTitle || !evtDate) return;
                setCalendarEvents([
                  ...calendarEvents,
                  { id: Date.now().toString(), title: evtTitle, category: evtCategory, date: evtDate, description: evtDesc || 'Scheduled school event.' },
                ]);
                pushToast('Calendar event added', `${evtTitle} on ${evtDate}`);
                setEvtTitle('');
                setEvtDesc('');
                setIsCalendarModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Event Title</label>
                <input type="text" placeholder="e.g. Annual Sports Day" value={evtTitle} onChange={(e) => setEvtTitle(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Category</label>
                  <select value={evtCategory} onChange={(e) => setEvtCategory(e.target.value as CalendarEvent['category'])} className={fieldClass(isDark, accent)}>
                    <option value="Holiday">Holiday</option>
                    <option value="Exam">Exam</option>
                    <option value="Sports">Sports</option>
                    <option value="Cultural">Cultural</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Event Date</label>
                  <input type="date" value={evtDate} onChange={(e) => setEvtDate(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Description</label>
                <textarea rows={3} value={evtDesc} onChange={(e) => setEvtDesc(e.target.value)} placeholder="Event details..." className={`${fieldClass(isDark, accent)} resize-none`} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsCalendarModalOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Save Event</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 16. PHOTO GALLERY */}
      {activeTab === 'photo-gallery' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', 'Cultural', 'Academics', 'Sports', 'Infrastructure'].map((cat) => (
                <button key={cat} type="button" onClick={() => setGalleryFilter(cat)} className={filterPillClass(galleryFilter === cat, isDark, accent)}>
                  {cat}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setIsPhotoModalOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Create Album
            </button>
          </SurfaceCard>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {photoAlbums
              .filter((a) => (galleryFilter === 'All' ? true : a.category === galleryFilter))
              .map((album) => (
                <SurfaceCard key={album.id} isDark={isDark} accent={accent} className="overflow-hidden group flex flex-col justify-between">
                  <div className="relative h-48 overflow-hidden bg-black/20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={album.coverImage} alt={album.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-xs font-semibold">
                      {album.category}
                    </span>
                    <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[#5B21B6] text-white text-[11px] font-bold">
                      {album.photoCount} Photos
                    </span>
                  </div>
                  <div className="p-5 space-y-3">
                    <div>
                      <h4 className="font-bold text-sm">{album.title}</h4>
                      <p className="text-[11px] opacity-55 mt-0.5">Added {album.dateAdded}</p>
                    </div>
                    <div className={`pt-3 border-t flex items-center justify-between ${isDark ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
                      <button
                        type="button"
                        onClick={() => setPreviewAlbum(album)}
                        className={`text-xs font-semibold hover:underline cursor-pointer ${linkColor}`}
                      >
                        Preview Album →
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhotoAlbums(photoAlbums.filter((a) => a.id !== album.id))}
                        className={`text-xs hover:underline font-semibold cursor-pointer ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </SurfaceCard>
              ))}
          </div>

          <ModalShell
            open={Boolean(previewAlbum)}
            onClose={() => setPreviewAlbum(null)}
            title={previewAlbum?.title || ''}
            subtitle={`${previewAlbum?.category} • ${previewAlbum?.photoCount} Photos`}
            isDark={isDark}
            accent={accent}
          >
            {previewAlbum && (
              <div className="space-y-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewAlbum.coverImage} alt={previewAlbum.title} className="w-full h-64 object-cover rounded-2xl" />
                <p className="text-xs opacity-65">Published on {previewAlbum.dateAdded}. All campus event highlights are visible to verified parents and staff.</p>
              </div>
            )}
          </ModalShell>

          <ModalShell open={isPhotoModalOpen} onClose={() => setIsPhotoModalOpen(false)} title="Create Photo Album" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!albumTitle) return;
                setPhotoAlbums([
                  ...photoAlbums,
                  {
                    id: Date.now().toString(),
                    title: albumTitle,
                    category: albumCategory,
                    photoCount: Number(albumCount) || 10,
                    coverImage: albumImage,
                    dateAdded: new Date().toISOString().split('T')[0],
                  },
                ]);
                pushToast('Album created', albumTitle);
                setAlbumTitle('');
                setIsPhotoModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Album Title</label>
                <input type="text" placeholder="e.g. Annual Day 2026" value={albumTitle} onChange={(e) => setAlbumTitle(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Category</label>
                  <select value={albumCategory} onChange={(e) => setAlbumCategory(e.target.value)} className={fieldClass(isDark, accent)}>
                    <option value="Cultural">Cultural</option>
                    <option value="Academics">Academics</option>
                    <option value="Sports">Sports</option>
                    <option value="Infrastructure">Infrastructure</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Photo Count</label>
                  <input type="number" value={albumCount} onChange={(e) => setAlbumCount(e.target.value)} className={fieldClass(isDark, accent)} required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Cover Image URL</label>
                <input type="url" value={albumImage} onChange={(e) => setAlbumImage(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsPhotoModalOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Create Album</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 17. ADMIN MANAGEMENT */}
      {activeTab === 'admin-management' && (
        <div className="space-y-6">
          <SurfaceCard isDark={isDark} accent={accent} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold">Authorized Administrators</h3>
              <p className="text-xs opacity-60 mt-0.5">Control Super Admin, Accounts, and Transport role permissions.</p>
            </div>
            <button type="button" onClick={() => setIsAdminModalOpen(true)} className={primaryBtn}>
              <SchoolIcon name="plus" className="w-4 h-4" />
              Add Admin User
            </button>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className={tableHeaderClass(isDark)}>
                  <tr>
                    <th className="px-6 py-3.5 font-bold">Administrator</th>
                    <th className="px-6 py-3.5 font-bold">Email</th>
                    <th className="px-6 py-3.5 font-bold">Role</th>
                    <th className="px-6 py-3.5 font-bold">Status</th>
                    <th className="px-6 py-3.5 font-bold">Last Login</th>
                    <th className="px-6 py-3.5 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
                  {adminUsers.map((admin) => (
                    <tr key={admin.id} className={tableRowClass(isDark)}>
                      <td className="px-6 py-4 font-semibold">{admin.name}</td>
                      <td className="px-6 py-4 font-mono text-xs opacity-60">{admin.email}</td>
                      <td className="px-6 py-4"><StatusChip label={admin.role} tone="info" isDark={isDark} /></td>
                      <td className="px-6 py-4"><StatusChip label={admin.status} tone={admin.status === 'Active' ? 'success' : 'danger'} isDark={isDark} /></td>
                      <td className="px-6 py-4 font-mono text-xs opacity-60">{admin.lastLogin}</td>
                      <td className="px-6 py-4 text-right space-x-3">
                        <button
                          type="button"
                          onClick={() =>
                            setAdminUsers(
                              adminUsers.map((a) => (a.id === admin.id ? { ...a, status: a.status === 'Active' ? 'Inactive' : 'Active' } : a))
                            )
                          }
                          className={`text-xs hover:underline font-semibold cursor-pointer ${linkColor}`}
                        >
                          Toggle Status
                        </button>
                        {admin.role !== 'Super Admin' && (
                          <button
                            type="button"
                            onClick={() => setAdminUsers(adminUsers.filter((a) => a.id !== admin.id))}
                            className={`text-xs hover:underline font-semibold cursor-pointer ${isDark ? 'text-rose-400' : 'text-rose-600'}`}
                          >
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SurfaceCard>

          <ModalShell open={isAdminModalOpen} onClose={() => setIsAdminModalOpen(false)} title="Add Administrator Account" isDark={isDark} accent={accent}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!admName || !admEmail) return;
                setAdminUsers([
                  ...adminUsers,
                  { id: Date.now().toString(), name: admName, email: admEmail, role: admRole, status: admStatus, lastLogin: 'Never' },
                ]);
                pushToast('Admin account created', `${admName} (${admRole})`);
                setAdmName('');
                setAdmEmail('');
                setIsAdminModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Administrator Name</label>
                <input type="text" placeholder="e.g. Suresh Kumar" value={admName} onChange={(e) => setAdmName(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Email Address</label>
                <input type="email" placeholder="suresh@school.edu" value={admEmail} onChange={(e) => setAdmEmail(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Role</label>
                  <select value={admRole} onChange={(e) => setAdmRole(e.target.value as AdminUser['role'])} className={fieldClass(isDark, accent)}>
                    <option value="Super Admin">Super Admin</option>
                    <option value="Sub-Admin">Sub-Admin</option>
                    <option value="Accounts Admin">Accounts Admin</option>
                    <option value="Transport Admin">Transport Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold opacity-65 mb-1.5">Status</label>
                  <select value={admStatus} onChange={(e) => setAdmStatus(e.target.value as AdminUser['status'])} className={fieldClass(isDark, accent)}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsAdminModalOpen(false)} className={secondaryBtn}>Cancel</button>
                <button type="submit" className={primaryBtn}>Create Account</button>
              </div>
            </form>
          </ModalShell>
        </div>
      )}

      {/* 18. SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setIsSettingsSaved(true);
            pushToast('Portal settings saved', `${schoolName} (${academicYear})`);
            setTimeout(() => setIsSettingsSaved(false), 3500);
          }}
          className="space-y-6 max-w-4xl"
        >
          {isSettingsSaved && (
            <div className={`p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold flex items-center justify-between ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
              <span>Portal settings successfully updated and persisted!</span>
              <button type="button" onClick={() => setIsSettingsSaved(false)} className="cursor-pointer">✕</button>
            </div>
          )}

          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-4">
            <h3 className="text-base font-bold">General &amp; Academic Session</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">School Name</label>
                <input type="text" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Academic Year</label>
                <select value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className={fieldClass(isDark, accent)}>
                  <option value="2025-2026">2025-2026</option>
                  <option value="2026-2027">2026-2027</option>
                  <option value="2027-2028">2027-2028</option>
                </select>
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-4">
            <h3 className="text-base font-bold">Campus Address &amp; Contact</h3>
            <div>
              <label className="block text-xs font-semibold opacity-65 mb-1.5">Full Address</label>
              <textarea rows={2} value={schoolAddress} onChange={(e) => setSchoolAddress(e.target.value)} className={`${fieldClass(isDark, accent)} resize-none`} required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Official Email</label>
                <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Contact Phone</label>
                <input type="text" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className={fieldClass(isDark, accent)} required />
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard isDark={isDark} accent={accent} className="p-6 space-y-4">
            <h3 className="text-base font-bold">Official Social Channels</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Facebook</label>
                <input type="url" value={socialFacebook} onChange={(e) => setSocialFacebook(e.target.value)} className={fieldClass(isDark, accent)} />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Instagram</label>
                <input type="url" value={socialInstagram} onChange={(e) => setSocialInstagram(e.target.value)} className={fieldClass(isDark, accent)} />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">Twitter / X</label>
                <input type="url" value={socialTwitter} onChange={(e) => setSocialTwitter(e.target.value)} className={fieldClass(isDark, accent)} />
              </div>
              <div>
                <label className="block text-xs font-semibold opacity-65 mb-1.5">YouTube</label>
                <input type="url" value={socialYoutube} onChange={(e) => setSocialYoutube(e.target.value)} className={fieldClass(isDark, accent)} />
              </div>
            </div>
          </SurfaceCard>

          <div className="flex justify-end">
            <button type="submit" className={primaryBtn}>
              <SchoolIcon name="check" className="w-4 h-4" />
              Save Portal Settings
            </button>
          </div>
        </form>
      )}
    </SchoolPortalShell>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F2EA]" />}>
      <DashboardContent />
    </Suspense>
  );
}

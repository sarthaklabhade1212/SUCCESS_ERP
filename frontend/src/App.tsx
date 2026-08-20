import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { PrintableReceiptModal } from './components/PrintableReceiptModal';
import { FeePayment } from './types';

// Pages
import { Login } from './pages/Login';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { StudentList } from './pages/admin/StudentList';
import { CourseList } from './pages/admin/CourseList';
import { BatchList } from './pages/admin/BatchList';
import { AttendanceManager } from './pages/admin/AttendanceManager';
import { FeeManager } from './pages/admin/FeeManager';
import { ExamManager } from './pages/admin/ExamManager';
import { StudyMaterialsManager } from './pages/admin/StudyMaterialsManager';
import { AnnouncementsManager } from './pages/admin/AnnouncementsManager';
import { ReportsManager } from './pages/admin/ReportsManager';
import { SettingsPage } from './pages/admin/SettingsPage';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentProfile } from './pages/student/StudentProfile';
import { StudentCourse } from './pages/student/StudentCourse';
import { StudentAttendance } from './pages/student/StudentAttendance';
import { StudentFees } from './pages/student/StudentFees';
import { StudentExams } from './pages/student/StudentExams';
import { StudentMaterials } from './pages/student/StudentMaterials';
import { StudentAnnouncements } from './pages/student/StudentAnnouncements';
import { StudentChangePassword } from './pages/student/StudentChangePassword';

export const App: React.FC = () => {
  const { user, token, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [printableReceipt, setPrintableReceipt] = useState<FeePayment | null>(null);
  const [selectedStudentProfileId, setSelectedStudentProfileId] = useState<number | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
        Initializing Success Career Academy ERP...
      </div>
    );
  }

  if (!token || !user) {
    return <Login />;
  }

  const isAdmin = user.role === 'admin';

  const handleSelectGlobalStudentProfile = (studentId: number) => {
    setCurrentTab('students');
    setSelectedStudentProfileId(studentId);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Navbar */}
        <Navbar
          setMobileOpen={setMobileOpen}
          onSelectStudentProfile={handleSelectGlobalStudentProfile}
        />

        {/* Content View Router */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {isAdmin ? (
            <>
              {currentTab === 'dashboard' && <AdminDashboard onNavigate={setCurrentTab} />}
              {currentTab === 'students' && (
                <StudentList
                  selectedStudentIdForProfile={selectedStudentProfileId}
                  onClearSelectedStudentProfile={() => setSelectedStudentProfileId(null)}
                  onPrintReceipt={(receipt) => setPrintableReceipt(receipt)}
                />
              )}
              {currentTab === 'courses' && <CourseList />}
              {currentTab === 'batches' && <BatchList />}
              {currentTab === 'attendance' && <AttendanceManager />}
              {currentTab === 'fees' && (
                <FeeManager onPrintReceipt={(receipt) => setPrintableReceipt(receipt)} />
              )}
              {currentTab === 'exams' && <ExamManager />}
              {currentTab === 'materials' && <StudyMaterialsManager />}
              {currentTab === 'announcements' && <AnnouncementsManager />}
              {currentTab === 'reports' && <ReportsManager />}
              {currentTab === 'settings' && <SettingsPage />}
            </>
          ) : (
            <>
              {currentTab === 'dashboard' && (
                <StudentDashboard
                  onNavigate={setCurrentTab}
                  onPrintReceipt={(receipt) => setPrintableReceipt(receipt)}
                />
              )}
              {currentTab === 'profile' && <StudentProfile />}
              {currentTab === 'course' && <StudentCourse />}
              {currentTab === 'attendance' && <StudentAttendance />}
              {currentTab === 'fees' && (
                <StudentFees onPrintReceipt={(receipt) => setPrintableReceipt(receipt)} />
              )}
              {currentTab === 'exams' && <StudentExams />}
              {currentTab === 'materials' && <StudentMaterials />}
              {currentTab === 'announcements' && <StudentAnnouncements />}
              {currentTab === 'password' && <StudentChangePassword />}
            </>
          )}
        </main>
      </div>

      {/* Printable Receipt Modal */}
      {printableReceipt && (
        <PrintableReceiptModal
          receipt={printableReceipt}
          onClose={() => setPrintableReceipt(null)}
        />
      )}
    </div>
  );
};

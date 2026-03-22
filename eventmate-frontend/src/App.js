import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import RegisterPage         from './pages/RegisterPage';
import LoginPage            from './pages/LoginPage';
import AppShell             from './components/layout/AppShell';
import DashboardPage        from './pages/DashboardPage';
import EventsPage           from './pages/EventsPage';
import EventDetailPage      from './pages/EventDetailPage';
import BookingPage          from './pages/BookingPage';
import PaymentPage          from './pages/PaymentPage';
import MyBookingsPage       from './pages/MyBookingsPage';
import RemindersPage        from './pages/RemindersPage';
import ReviewsPage          from './pages/ReviewsPage';
import FeedbackPage         from './pages/FeedbackPage';
import QRPage               from './pages/QRPage';
import ProfilePage          from './pages/ProfilePage';
import CreateEventPage      from './pages/CreateEventPage';
import AIAssistantPage      from './pages/AIAssistantPage';
import AdminDashboard       from './pages/AdminDashboard';
import AdminEventsPage      from './pages/AdminEventsPage';
import AdminUsersPage       from './pages/AdminUsersPage';
import AdminOrganizersPage  from './pages/AdminOrganizersPage';
import OrganizerDashboard   from './pages/OrganizerDashboard';
import OrganizerEventsPage  from './pages/OrganizerEventsPage';
import AttendeesPage        from './pages/AttendeesPage';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) {
    if (user.role === 'ADMIN')          return <Navigate to="/admin" replace />;
    if (user.role === 'ORGANIZER')      return <Navigate to="/organizer/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

function RoleHome() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'ADMIN')          return <Navigate to="/admin" replace />;
  if (user.role === 'ORGANIZER')      return <Navigate to="/organizer/dashboard" replace />;
  return <Navigate to="/dashboard" replace />;
}

function AppRoutes() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ style:{ background:'#1e2538', color:'#f1f5f9', border:'1px solid #2d3748' } }}/>
      <Routes>
        {/* Home = Login */}
        <Route path="/"         element={<Navigate to="/login" replace />} />
        <Route path="*"         element={<Navigate to="/login" replace />} />
        <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route path="/home"     element={<PrivateRoute><RoleHome /></PrivateRoute>} />

        <Route element={<PrivateRoute><AppShell /></PrivateRoute>}>
          {/* USER routes */}
          <Route path="/dashboard"          element={<PrivateRoute roles={['USER']}><DashboardPage /></PrivateRoute>} />
          <Route path="/events"             element={<EventsPage />} />
          <Route path="/events/:id"         element={<EventDetailPage />} />
          <Route path="/book/:eventId"      element={<PrivateRoute roles={['USER']}><BookingPage /></PrivateRoute>} />
          <Route path="/payment/:bookingId" element={<PrivateRoute roles={['USER']}><PaymentPage /></PrivateRoute>} />
          <Route path="/my-bookings"        element={<PrivateRoute roles={['USER']}><MyBookingsPage /></PrivateRoute>} />
          <Route path="/reviews"            element={<ReviewsPage />} />
          <Route path="/feedback"           element={<PrivateRoute roles={['USER']}><FeedbackPage /></PrivateRoute>} />
          <Route path="/qr"                 element={<PrivateRoute roles={['USER']}><QRPage /></PrivateRoute>} />
          <Route path="/reminders"          element={<RemindersPage />} />
          <Route path="/assistant"          element={<PrivateRoute roles={['USER']}><AIAssistantPage /></PrivateRoute>} />

          {/* Profile — all roles */}
          <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

          {/* ORGANIZER routes */}
          <Route path="/organizer/dashboard" element={<PrivateRoute roles={['ORGANIZER']}><OrganizerDashboard /></PrivateRoute>} />
          <Route path="/organizer/events"    element={<PrivateRoute roles={['ORGANIZER']}><OrganizerEventsPage /></PrivateRoute>} />
          <Route path="/organizer/attendees" element={<PrivateRoute roles={['ORGANIZER']}><AttendeesPage /></PrivateRoute>} />
          <Route path="/create-event"        element={<PrivateRoute roles={['ORGANIZER']}><CreateEventPage /></PrivateRoute>} />

          {/* ADMIN routes */}
          <Route path="/admin"             element={<PrivateRoute roles={['ADMIN']}><AdminDashboard /></PrivateRoute>} />
          <Route path="/admin/users"       element={<PrivateRoute roles={['ADMIN']}><AdminUsersPage /></PrivateRoute>} />
          <Route path="/admin/organizers"  element={<PrivateRoute roles={['ADMIN']}><AdminOrganizersPage /></PrivateRoute>} />
          <Route path="/admin/events"      element={<PrivateRoute roles={['ADMIN']}><AdminEventsPage /></PrivateRoute>} />
        </Route>
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

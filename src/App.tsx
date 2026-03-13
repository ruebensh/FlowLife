/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AppLayout } from './components/layout/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { Habits } from './pages/Habits';
import { Routines } from './pages/Routines';
import { Analytics } from './pages/Analytics';
import { AICoach } from './pages/AICoach';
import { Achievements } from './pages/Achievements';
import { Journal } from './pages/Journal';
import { PrayerTimes } from './pages/PrayerTimes';
import { Nutrition } from './pages/Nutrition';
import { Settings } from './pages/Settings';
import './lib/i18n';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="habits" element={<Habits />} />
          <Route path="routines" element={<Routines />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="ai-coach" element={<AICoach />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="journal" element={<Journal />} />
          <Route path="prayer-times" element={<PrayerTimes />} />
          <Route path="nutrition" element={<Nutrition />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

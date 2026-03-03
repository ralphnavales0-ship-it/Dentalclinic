import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Calendar as CalendarIcon, 
  User, 
  Stethoscope, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  XCircle,
  Filter,
  LayoutDashboard,
  ClipboardList,
  Users,
  Phone,
  Mail,
  History,
  ChevronRight,
  ChevronLeft,
  CalendarDays
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { format, isSameDay, parseISO } from 'date-fns';
import { 
  DentalLog, 
  NewDentalLog, 
  Patient, 
  Appointment, 
  Treatment, 
  NewPatient, 
  NewAppointment, 
  NewTreatment 
} from './types';

type Tab = 'dashboard' | 'appointments' | 'patients' | 'treatments';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isAddingPatient, setIsAddingPatient] = useState(false);
  const [isAddingAppointment, setIsAddingAppointment] = useState(false);
  const [isAddingTreatment, setIsAddingTreatment] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patientHistory, setPatientHistory] = useState<{appointments: Appointment[], treatments: Treatment[]} | null>(null);

  // Forms
  const [newPatient, setNewPatient] = useState<NewPatient>({ name: '', phone: '', email: '' });
  const [newAppointment, setNewAppointment] = useState<NewAppointment>({ 
    patient_id: 0, 
    patient_name: '', 
    appointment_date: new Date().toISOString().slice(0, 16), 
    status: 'Scheduled', 
    notes: '' 
  });
  const [newTreatment, setNewTreatment] = useState<NewTreatment>({ 
    patient_id: 0, 
    procedure: '', 
    treatment_date: new Date().toISOString().slice(0, 10), 
    notes: '' 
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [pRes, aRes, tRes] = await Promise.all([
        fetch('/api/patients'),
        fetch('/api/appointments'),
        fetch('/api/treatments')
      ]);
      const [pData, aData, tData] = await Promise.all([
        pRes.json(),
        aRes.json(),
        tRes.json()
      ]);
      setPatients(pData);
      setAppointments(aData);
      setTreatments(tData);
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPatient)
      });
      if (res.ok) {
        setIsAddingPatient(false);
        setNewPatient({ name: '', phone: '', email: '' });
        fetchAllData();
      }
    } catch (err) {
      console.error('Failed to add patient', err);
    }
  };

  const handleAddAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === Number(newAppointment.patient_id));
    const payload = { ...newAppointment, patient_name: patient?.name || 'Unknown' };
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setIsAddingAppointment(false);
        setNewAppointment({ 
          patient_id: 0, 
          patient_name: '', 
          appointment_date: new Date().toISOString().slice(0, 16), 
          status: 'Scheduled', 
          notes: '' 
        });
        fetchAllData();
      }
    } catch (err) {
      console.error('Failed to add appointment', err);
    }
  };

  const handleAddTreatment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/treatments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTreatment)
      });
      if (res.ok) {
        setIsAddingTreatment(false);
        setNewTreatment({ 
          patient_id: 0, 
          procedure: '', 
          treatment_date: new Date().toISOString().slice(0, 10), 
          notes: '' 
        });
        fetchAllData();
      }
    } catch (err) {
      console.error('Failed to add treatment', err);
    }
  };

  const viewPatientHistory = async (patient: Patient) => {
    setSelectedPatient(patient);
    try {
      const res = await fetch(`/api/patients/${patient.id}/history`);
      const data = await res.json();
      setPatientHistory(data);
    } catch (err) {
      console.error('Failed to fetch history', err);
    }
  };

  const stats = {
    totalPatients: patients.length,
    todayAppointments: appointments.filter(a => isSameDay(parseISO(a.appointment_date), new Date())).length,
    pendingAppointments: appointments.filter(a => a.status === 'Scheduled').length,
    totalTreatments: treatments.length
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 hidden md:flex flex-col p-6 z-20">
        <div className="flex items-center gap-2 mb-10 px-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Stethoscope className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-indigo-950">DentaLog Pro</span>
        </div>

        <nav className="space-y-1">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors ${activeTab === 'dashboard' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('appointments')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors ${activeTab === 'appointments' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <CalendarDays size={20} />
            Appointments
          </button>
          <button 
            onClick={() => setActiveTab('patients')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors ${activeTab === 'patients' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <Users size={20} />
            Patients
          </button>
          <button 
            onClick={() => setActiveTab('treatments')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors ${activeTab === 'treatments' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <ClipboardList size={20} />
            Treatments
          </button>
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
              <img src="https://picsum.photos/seed/dentist/100/100" alt="Avatar" referrerPolicy="no-referrer" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Dr. Smith</p>
              <p className="text-xs text-slate-500">Clinic Admin</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8">
        {activeTab === 'dashboard' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <header className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900">Clinic Overview</h1>
              <p className="text-slate-500">Welcome back, Dr. Smith. Here's what's happening today.</p>
            </header>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Patients', value: stats.totalPatients, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: 'Today\'s Appts', value: stats.todayAppointments, icon: CalendarIcon, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                { label: 'Pending Appts', value: stats.pendingAppointments, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                { label: 'Total Treatments', value: stats.totalTreatments, icon: ClipboardList, color: 'text-emerald-600', bg: 'bg-emerald-50' },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
                    <stat.icon className={stat.color} size={20} />
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <CalendarIcon size={20} className="text-indigo-600" />
                  Upcoming Appointments
                </h2>
                <div className="space-y-4">
                  {appointments.filter(a => a.status === 'Scheduled').slice(0, 5).map(appt => (
                    <div key={appt.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                          {appt.patient_name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{appt.patient_name}</p>
                          <p className="text-xs text-slate-500">{format(parseISO(appt.appointment_date), 'MMM d, h:mm a')}</p>
                        </div>
                      </div>
                      <span className="text-xs font-medium px-2 py-1 bg-amber-100 text-amber-700 rounded-full">Scheduled</span>
                    </div>
                  ))}
                  {appointments.filter(a => a.status === 'Scheduled').length === 0 && (
                    <p className="text-center text-slate-400 py-4">No upcoming appointments.</p>
                  )}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <ClipboardList size={20} className="text-emerald-600" />
                  Recent Treatments
                </h2>
                <div className="space-y-4">
                  {treatments.slice(0, 5).map(treatment => (
                    <div key={treatment.id} className="p-3 bg-slate-50 rounded-lg">
                      <div className="flex justify-between items-start mb-1">
                        <p className="text-sm font-semibold">{(treatment as any).patient_name}</p>
                        <p className="text-xs text-slate-400">{format(parseISO(treatment.treatment_date), 'MMM d, yyyy')}</p>
                      </div>
                      <p className="text-xs text-slate-600">{treatment.procedure}</p>
                    </div>
                  ))}
                  {treatments.length === 0 && (
                    <p className="text-center text-slate-400 py-4">No treatments logged yet.</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'appointments' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <header className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Appointment Scheduling</h1>
                <p className="text-slate-500">Manage your clinic schedule and bookings.</p>
              </div>
              <button 
                onClick={() => setIsAddingAppointment(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm active:scale-95"
              >
                <Plus size={20} />
                Schedule Appointment
              </button>
            </header>

            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <Calendar 
                  className="w-full border-none font-sans"
                  tileContent={({ date, view }) => {
                    if (view === 'month') {
                      const isToday = isSameDay(date, new Date());
                      const dayAppts = appointments.filter(a => isSameDay(parseISO(a.appointment_date), date));
                      return (
                        <div className="flex flex-col items-center gap-0.5 mt-1">
                          {isToday && (
                            <span className="text-[8px] font-bold uppercase text-indigo-600 leading-none">Today</span>
                          )}
                          {dayAppts.length > 0 && (
                            <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></div>
                          )}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-bold mb-4">Appointments List</h2>
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                  {appointments.sort((a, b) => parseISO(a.appointment_date).getTime() - parseISO(b.appointment_date).getTime()).map(appt => (
                    <div key={appt.id} className="p-3 border border-slate-100 rounded-lg hover:border-indigo-200 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-semibold text-sm">{appt.patient_name}</p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          appt.status === 'Scheduled' ? 'bg-amber-100 text-amber-700' :
                          appt.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-rose-100 text-rose-700'
                        }`}>
                          {appt.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <CalendarIcon size={12} />
                        {format(parseISO(appt.appointment_date), 'MMM d, yyyy')}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                        <Clock size={12} />
                        {format(parseISO(appt.appointment_date), 'h:mm a')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'patients' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <header className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Patient Records</h1>
                <p className="text-slate-500">Maintain detailed information and history for every patient.</p>
              </div>
              <button 
                onClick={() => setIsAddingPatient(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm active:scale-95"
              >
                <Plus size={20} />
                Add New Patient
              </button>
            </header>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {patients.map(patient => (
                <div key={patient.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg">
                      {patient.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{patient.name}</h3>
                      <p className="text-xs text-slate-400">ID: #{patient.id}</p>
                    </div>
                  </div>
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Phone size={14} className="text-slate-400" />
                      {patient.phone || 'No phone'}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Mail size={14} className="text-slate-400" />
                      {patient.email || 'No email'}
                    </div>
                  </div>
                  <button 
                    onClick={() => viewPatientHistory(patient)}
                    className="w-full py-2 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                  >
                    <History size={16} />
                    View History
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'treatments' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <header className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Treatment Logs</h1>
                <p className="text-slate-500">Record and review clinical procedures performed.</p>
              </div>
              <button 
                onClick={() => setIsAddingTreatment(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all shadow-sm active:scale-95"
              >
                <Plus size={20} />
                Log Treatment
              </button>
            </header>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Patient</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Procedure</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Date</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {treatments.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium">{(t as any).patient_name}</td>
                      <td className="px-6 py-4 text-slate-600">{t.procedure}</td>
                      <td className="px-6 py-4 text-slate-500 text-sm">{format(parseISO(t.treatment_date), 'MMM d, yyyy')}</td>
                      <td className="px-6 py-4 text-slate-500 text-sm italic">{t.notes || '-'}</td>
                    </tr>
                  ))}
                  {treatments.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-400">No treatment records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </main>

      {/* Modals */}
      <AnimatePresence>
        {/* Add Patient Modal */}
        {isAddingPatient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsAddingPatient(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
              <h2 className="text-xl font-bold mb-6">New Patient Record</h2>
              <form onSubmit={handleAddPatient} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input required type="text" value={newPatient.name} onChange={e => setNewPatient({...newPatient, name: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                  <input type="tel" value={newPatient.phone} onChange={e => setNewPatient({...newPatient, phone: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                  <input type="email" value={newPatient.email} onChange={e => setNewPatient({...newPatient, email: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setIsAddingPatient(false)} className="flex-1 py-2 border border-slate-200 rounded-lg font-medium">Cancel</button>
                  <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-medium">Save Patient</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Add Appointment Modal */}
        {isAddingAppointment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsAddingAppointment(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
              <h2 className="text-xl font-bold mb-6">Schedule Appointment</h2>
              <form onSubmit={handleAddAppointment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Select Patient</label>
                  <select required value={newAppointment.patient_id} onChange={e => setNewAppointment({...newAppointment, patient_id: Number(e.target.value)})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500">
                    <option value="">Choose a patient...</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date & Time</label>
                  <input required type="datetime-local" value={newAppointment.appointment_date} onChange={e => setNewAppointment({...newAppointment, appointment_date: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                  <textarea value={newAppointment.notes} onChange={e => setNewAppointment({...newAppointment, notes: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 min-h-[80px]" />
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setIsAddingAppointment(false)} className="flex-1 py-2 border border-slate-200 rounded-lg font-medium">Cancel</button>
                  <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-medium">Schedule</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Add Treatment Modal */}
        {isAddingTreatment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsAddingTreatment(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
              <h2 className="text-xl font-bold mb-6 text-emerald-700">Log Treatment Details</h2>
              <form onSubmit={handleAddTreatment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Patient</label>
                  <select required value={newTreatment.patient_id} onChange={e => setNewTreatment({...newTreatment, patient_id: Number(e.target.value)})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500">
                    <option value="">Select patient...</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Treatment Performed</label>
                  <input required type="text" value={newTreatment.procedure} onChange={e => setNewTreatment({...newTreatment, procedure: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" placeholder="e.g. Tooth Extraction" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date of Treatment</label>
                  <input required type="date" value={newTreatment.treatment_date} onChange={e => setNewTreatment({...newTreatment, treatment_date: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Notes & Observations</label>
                  <textarea value={newTreatment.notes} onChange={e => setNewTreatment({...newTreatment, notes: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-h-[100px]" placeholder="Observations, follow-up advice..." />
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setIsAddingTreatment(false)} className="flex-1 py-2 border border-slate-200 rounded-lg font-medium">Cancel</button>
                  <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded-lg font-medium">Log Treatment</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Patient History Modal */}
        {selectedPatient && patientHistory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => { setSelectedPatient(null); setPatientHistory(null); }} />
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-8 max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{selectedPatient.name}</h2>
                  <p className="text-slate-500">Patient History & Records</p>
                </div>
                <button onClick={() => { setSelectedPatient(null); setPatientHistory(null); }} className="p-2 hover:bg-slate-100 rounded-full"><XCircle size={24} className="text-slate-400" /></button>
              </div>

              <div className="space-y-8">
                <section>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <CalendarIcon size={16} />
                    Appointment History
                  </h3>
                  <div className="space-y-3">
                    {patientHistory.appointments.map(a => (
                      <div key={a.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <div>
                          <p className="font-semibold text-sm">{format(parseISO(a.appointment_date), 'MMM d, yyyy')}</p>
                          <p className="text-xs text-slate-500">{format(parseISO(a.appointment_date), 'h:mm a')}</p>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${a.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{a.status}</span>
                      </div>
                    ))}
                    {patientHistory.appointments.length === 0 && <p className="text-sm text-slate-400">No appointments found.</p>}
                  </div>
                </section>

                <section>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <ClipboardList size={16} />
                    Treatment History
                  </h3>
                  <div className="space-y-3">
                    {patientHistory.treatments.map(t => (
                      <div key={t.id} className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                        <div className="flex justify-between items-start mb-2">
                          <p className="font-bold text-slate-900">{t.procedure}</p>
                          <p className="text-xs text-slate-400">{format(parseISO(t.treatment_date), 'MMM d, yyyy')}</p>
                        </div>
                        <p className="text-sm text-slate-600 italic">{t.notes || 'No notes recorded.'}</p>
                      </div>
                    ))}
                    {patientHistory.treatments.length === 0 && <p className="text-sm text-slate-400">No treatments recorded.</p>}
                  </div>
                </section>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

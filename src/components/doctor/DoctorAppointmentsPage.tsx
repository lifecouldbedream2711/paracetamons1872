import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { mockAppointments, mockPatients, doctors } from '../../lib/mock-data';
import { Appointment, AppointmentStatus } from '../../types';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner@2.0.3';
import { User, Calendar, Clock, FileText, AlertCircle } from 'lucide-react';

interface DoctorAppointmentsPageProps {
  onStartExamination: (appointmentId: string) => void;
}

export function DoctorAppointmentsPage({ onStartExamination }: DoctorAppointmentsPageProps) {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    loadAppointments();
  }, [user]);

  const loadAppointments = () => {
    const stored = localStorage.getItem('clinic_appointments');
    const storedAppts = stored ? JSON.parse(stored) : [];
    const allAppts = [...mockAppointments, ...storedAppts];
    
    // Get doctor's specialty and match it
    const doctor = doctors.find(d => d.email === user?.email);
    const doctorId = doctor?.id || user?.id;
    
    const doctorAppts = allAppts.filter(apt => 
      apt.doctor_id === doctorId
    ).sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());
    
    setAppointments(doctorAppts);
  };

  const filteredAppts = appointments.filter(apt => {
    const aptDate = apt.start_at.split('T')[0];
    const matchesDate = aptDate === selectedDate;
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'upcoming' && ['APPROVED', 'CHECKED_IN'].includes(apt.status)) ||
      apt.status === statusFilter.toUpperCase();
    return matchesDate && matchesStatus;
  });

  const handleMarkNoShow = (id: string) => {
    const stored = localStorage.getItem('clinic_appointments');
    const storedAppts = stored ? JSON.parse(stored) : [];
    
    const updated = storedAppts.map((apt: Appointment) =>
      apt.id === id ? { ...apt, status: 'NO_SHOW' as AppointmentStatus } : apt
    );
    
    localStorage.setItem('clinic_appointments', JSON.stringify(updated));
    loadAppointments();
    toast.success('Marked as no-show');
  };

  const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
      case 'APPROVED': return 'bg-blue-100 text-blue-800';
      case 'CHECKED_IN': return 'bg-purple-100 text-purple-800';
      case 'DONE': return 'bg-green-100 text-green-800';
      case 'NO_SHOW': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-gray-900">My Appointments</h1>
        <p className="text-gray-600 mt-1">View and manage patient appointments</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Select Date</label>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Filter by Status</label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Appointments</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="checked_in">Checked In</SelectItem>
              <SelectItem value="done">Done</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        {filteredAppts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              <Calendar className="size-12 text-gray-400 mx-auto mb-4" />
              <p>No appointments for this date and filter</p>
            </CardContent>
          </Card>
        ) : (
          filteredAppts.map(apt => {
            const patient = mockPatients.find(p => p.id === apt.patient_id);
            
            return (
              <Card key={apt.id}>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <Badge className={getStatusColor(apt.status)}>{apt.status}</Badge>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Clock className="size-4" />
                        <span>
                          {new Date(apt.start_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="text-sm text-gray-500">Patient</div>
                        <div className="flex items-center space-x-2">
                          <User className="size-4 text-gray-400" />
                          <span className="font-medium">{patient?.full_name}</span>
                        </div>
                        <div className="text-sm text-gray-600">{patient?.phone}</div>
                        <div className="text-sm text-gray-600">{patient?.email}</div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-sm text-gray-500">Service</div>
                        <div className="font-medium">{apt.service?.name}</div>
                        <div className="text-sm text-gray-600">
                          ${apt.service?.price.toFixed(2)} • {apt.service?.duration_min} min
                        </div>
                      </div>
                    </div>

                    {apt.reason && (
                      <div className="pt-3 border-t">
                        <div className="flex items-center space-x-2 text-sm text-gray-500 mb-1">
                          <AlertCircle className="size-4" />
                          <span>Reason for visit:</span>
                        </div>
                        <div className="text-sm">{apt.reason}</div>
                      </div>
                    )}

                    <div className="flex space-x-2 pt-2">
                      {apt.status === 'CHECKED_IN' && (
                        <Button onClick={() => onStartExamination(apt.id)}>
                          <FileText className="size-4 mr-2" />
                          Start Examination
                        </Button>
                      )}
                      {['APPROVED', 'CHECKED_IN'].includes(apt.status) && (
                        <Button
                          variant="outline"
                          onClick={() => handleMarkNoShow(apt.id)}
                        >
                          Mark No-Show
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Appointment, AppointmentStatus } from '../types';
import { mockAppointments } from '../lib/mock-data';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { toast } from 'sonner@2.0.3';
import { Calendar, Clock, User, Stethoscope, DollarSign, XCircle } from 'lucide-react';

export function AppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [cancelingId, setCancelingId] = useState<string | null>(null);

  useEffect(() => {
    loadAppointments();
  }, [user]);

  const loadAppointments = () => {
    const stored = localStorage.getItem('clinic_appointments');
    const storedAppointments = stored ? JSON.parse(stored) : [];
    
    // Combine with mock appointments
    const allAppointments = [...mockAppointments, ...storedAppointments];
    
    // Filter for current user and upcoming/pending appointments
    const userAppointments = allAppointments
      .filter(apt => apt.patient_id === user?.id)
      .filter(apt => ['PENDING', 'APPROVED', 'CHECKED_IN'].includes(apt.status))
      .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());
    
    setAppointments(userAppointments);
  };

  const handleCancelAppointment = (appointmentId: string) => {
    const stored = localStorage.getItem('clinic_appointments');
    const storedAppointments = stored ? JSON.parse(stored) : [];
    
    const updated = storedAppointments.map((apt: Appointment) =>
      apt.id === appointmentId ? { ...apt, status: 'CANCELED' as AppointmentStatus } : apt
    );
    
    localStorage.setItem('clinic_appointments', JSON.stringify(updated));
    loadAppointments();
    setCancelingId(null);
    toast.success('Appointment canceled successfully');
  };

  const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED':
        return 'bg-blue-100 text-blue-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      case 'CHECKED_IN':
        return 'bg-purple-100 text-purple-800';
      case 'DONE':
        return 'bg-green-100 text-green-800';
      case 'CANCELED':
        return 'bg-red-100 text-red-800';
      case 'NO_SHOW':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const canCancelAppointment = (appointment: Appointment) => {
    const appointmentDate = new Date(appointment.start_at);
    const now = new Date();
    const hoursDifference = (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    return hoursDifference > 24 && ['PENDING', 'APPROVED'].includes(appointment.status);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-gray-900">My Appointments</h1>
        <p className="text-gray-600 mt-1">View and manage your upcoming appointments</p>
      </div>

      {appointments.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Calendar className="size-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No upcoming appointments</p>
            <p className="text-sm text-gray-500 mt-1">
              Book an appointment from the Search page
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {appointments.map((appointment) => (
            <Card key={appointment.id}>
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="space-y-4 flex-1">
                    {/* Status Badge */}
                    <div>
                      <Badge className={getStatusColor(appointment.status)}>
                        {appointment.status}
                      </Badge>
                    </div>

                    {/* Doctor Info */}
                    <div className="flex items-start space-x-3">
                      <div className="bg-gradient-to-br from-blue-500 to-purple-600 size-12 rounded-full flex items-center justify-center text-white flex-shrink-0">
                        {appointment.doctor?.full_name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <User className="size-4 text-gray-400" />
                          <span className="font-medium">{appointment.doctor?.full_name}</span>
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          <Stethoscope className="size-4 text-gray-400" />
                          <span className="text-sm text-gray-600">
                            {appointment.doctor?.specialty.name}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Service */}
                    <div className="flex items-start space-x-3">
                      <DollarSign className="size-4 text-gray-400 mt-0.5" />
                      <div>
                        <div className="font-medium">{appointment.service?.name}</div>
                        <div className="text-sm text-gray-600">
                          ${appointment.service?.price.toFixed(2)} • {appointment.service?.duration_min} min
                        </div>
                      </div>
                    </div>

                    {/* Date & Time */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="flex items-center space-x-2">
                        <Calendar className="size-4 text-gray-400" />
                        <span className="text-sm">
                          {new Date(appointment.start_at).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="size-4 text-gray-400" />
                        <span className="text-sm">
                          {new Date(appointment.start_at).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Reason */}
                    {appointment.reason && (
                      <div className="pt-3 border-t">
                        <div className="text-sm text-gray-500">Reason:</div>
                        <div className="text-sm mt-1">{appointment.reason}</div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  {canCancelAppointment(appointment) && (
                    <div className="flex md:flex-col gap-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setCancelingId(appointment.id)}
                      >
                        <XCircle className="size-4 mr-2" />
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      <AlertDialog open={!!cancelingId} onOpenChange={() => setCancelingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Appointment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this appointment? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No, keep it</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => cancelingId && handleCancelAppointment(cancelingId)}
              className="bg-red-600 hover:bg-red-700"
            >
              Yes, cancel appointment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
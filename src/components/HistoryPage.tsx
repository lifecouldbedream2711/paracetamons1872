import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Appointment, AppointmentStatus } from '../types';
import { mockAppointments } from '../lib/mock-data';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar, Clock, User, Stethoscope, DollarSign, FileText } from 'lucide-react';

export function HistoryPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    loadAppointments();
  }, [user]);

  const loadAppointments = () => {
    const stored = localStorage.getItem('clinic_appointments');
    const storedAppointments = stored ? JSON.parse(stored) : [];
    
    // Combine with mock appointments
    const allAppointments = [...mockAppointments, ...storedAppointments];
    
    // Filter for current user
    const userAppointments = allAppointments
      .filter(apt => apt.patient_id === user?.id)
      .sort((a, b) => new Date(b.start_at).getTime() - new Date(a.start_at).getTime());
    
    setAppointments(userAppointments);
  };

  const completedAppointments = appointments.filter(apt => apt.status === 'DONE');
  const canceledAppointments = appointments.filter(apt => 
    ['CANCELED', 'NO_SHOW'].includes(apt.status)
  );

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

  const AppointmentCard = ({ appointment }: { appointment: Appointment }) => (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <Badge className={getStatusColor(appointment.status)}>
              {appointment.status}
            </Badge>
            <span className="text-sm text-gray-500">
              {new Date(appointment.created_at).toLocaleDateString()}
            </span>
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
              <div className="flex items-center space-x-2 text-sm text-gray-500 mb-1">
                <FileText className="size-4" />
                <span>Reason:</span>
              </div>
              <div className="text-sm">{appointment.reason}</div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-gray-900">Appointment History</h1>
        <p className="text-gray-600 mt-1">View your past appointments and medical records</p>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">
            All ({appointments.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="canceled">
            Canceled ({canceledAppointments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {appointments.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Calendar className="size-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No appointment history</p>
              </CardContent>
            </Card>
          ) : (
            appointments.map(appointment => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedAppointments.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Calendar className="size-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No completed appointments</p>
              </CardContent>
            </Card>
          ) : (
            completedAppointments.map(appointment => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          )}
        </TabsContent>

        <TabsContent value="canceled" className="space-y-4">
          {canceledAppointments.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Calendar className="size-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No canceled appointments</p>
              </CardContent>
            </Card>
          ) : (
            canceledAppointments.map(appointment => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Summary Statistics */}
      {appointments.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Total Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{appointments.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold text-green-600">
                {completedAppointments.length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Canceled</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold text-red-600">
                {canceledAppointments.length}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
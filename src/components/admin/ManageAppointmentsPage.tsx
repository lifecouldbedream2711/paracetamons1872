import React, { useState, useEffect } from 'react';
import { mockAppointments, mockPatients } from '../../lib/mock-data';
import { Appointment, AppointmentStatus } from '../../types';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { toast } from 'sonner@2.0.3';
import { CheckCircle, XCircle, User, Calendar, Clock, Search } from 'lucide-react';

export function ManageAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = () => {
    const stored = localStorage.getItem('clinic_appointments');
    const storedAppts = stored ? JSON.parse(stored) : [];
    const allAppts = [...mockAppointments, ...storedAppts];
    setAppointments(allAppts);
  };

  const saveAppointments = (updated: Appointment[]) => {
    const toStore = updated.filter(apt => !mockAppointments.find(m => m.id === apt.id));
    localStorage.setItem('clinic_appointments', JSON.stringify(toStore));
    setAppointments(updated);
  };

  const handleApprove = (id: string) => {
    const updated = appointments.map(apt =>
      apt.id === id ? { ...apt, status: 'APPROVED' as AppointmentStatus } : apt
    );
    saveAppointments(updated);
    toast.success('Appointment approved');
  };

  const handleReject = (id: string) => {
    const updated = appointments.map(apt =>
      apt.id === id ? { ...apt, status: 'REJECTED' as AppointmentStatus, reason: rejectReason } : apt
    );
    saveAppointments(updated);
    toast.success('Appointment rejected');
    setRejectingId(null);
    setRejectReason('');
  };

  const handleCheckIn = (id: string) => {
    const updated = appointments.map(apt =>
      apt.id === id ? { ...apt, status: 'CHECKED_IN' as AppointmentStatus } : apt
    );
    saveAppointments(updated);
    toast.success('Patient checked in');
  };

  const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-blue-100 text-blue-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'CHECKED_IN': return 'bg-purple-100 text-purple-800';
      case 'DONE': return 'bg-green-100 text-green-800';
      case 'CANCELED': return 'bg-gray-100 text-gray-800';
      case 'NO_SHOW': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredAppts = appointments.filter(apt => {
    if (!searchQuery) return true;
    const patient = mockPatients.find(p => p.id === apt.patient_id);
    return (
      patient?.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient?.phone?.includes(searchQuery) ||
      apt.doctor?.full_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const pendingAppts = filteredAppts.filter(a => a.status === 'PENDING');
  const approvedAppts = filteredAppts.filter(a => a.status === 'APPROVED');
  const checkedInAppts = filteredAppts.filter(a => a.status === 'CHECKED_IN');

  const AppointmentCard = ({ apt }: { apt: Appointment }) => {
    const patient = mockPatients.find(p => p.id === apt.patient_id);
    
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-3">
            <div className="flex items-start justify-between">
              <Badge className={getStatusColor(apt.status)}>{apt.status}</Badge>
              <span className="text-sm text-gray-500">{new Date(apt.created_at).toLocaleDateString()}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-sm text-gray-500">Patient</div>
                <div className="flex items-center space-x-2">
                  <User className="size-4 text-gray-400" />
                  <span className="font-medium">{patient?.full_name}</span>
                </div>
                <div className="text-sm text-gray-600">{patient?.phone}</div>
              </div>

              <div className="space-y-2">
                <div className="text-sm text-gray-500">Doctor</div>
                <div className="font-medium">{apt.doctor?.full_name}</div>
                <div className="text-sm text-gray-600">{apt.service?.name}</div>
              </div>
            </div>

            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Calendar className="size-4" />
                <span>{new Date(apt.start_at).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="size-4" />
                <span>{new Date(apt.start_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>

            {apt.reason && (
              <div className="pt-2 border-t">
                <div className="text-sm text-gray-500">Reason:</div>
                <div className="text-sm">{apt.reason}</div>
              </div>
            )}

            <div className="flex space-x-2 pt-2">
              {apt.status === 'PENDING' && (
                <>
                  <Button size="sm" onClick={() => handleApprove(apt.id)}>
                    <CheckCircle className="size-4 mr-2" />
                    Approve
                  </Button>
                  <Dialog open={rejectingId === apt.id} onOpenChange={(open) => !open && setRejectingId(null)}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="destructive" onClick={() => setRejectingId(apt.id)}>
                        <XCircle className="size-4 mr-2" />
                        Reject
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Reject Appointment</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Reason for rejection</Label>
                          <Textarea
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Explain why this appointment is being rejected..."
                            rows={3}
                          />
                        </div>
                        <div className="flex justify-end space-x-2">
                          <Button variant="outline" onClick={() => setRejectingId(null)}>Cancel</Button>
                          <Button variant="destructive" onClick={() => handleReject(apt.id)}>Reject</Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </>
              )}
              {apt.status === 'APPROVED' && (
                <Button size="sm" onClick={() => handleCheckIn(apt.id)}>
                  <CheckCircle className="size-4 mr-2" />
                  Check In
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-gray-900">Manage Appointments</h1>
        <p className="text-gray-600 mt-1">Approve, reject, and check in patients</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-5 text-gray-400" />
        <Input
          placeholder="Search by patient name or phone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Pending ({pendingAppts.length})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({approvedAppts.length})</TabsTrigger>
          <TabsTrigger value="checkedin">Checked In ({checkedInAppts.length})</TabsTrigger>
          <TabsTrigger value="all">All ({filteredAppts.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4 mt-6">
          {pendingAppts.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-gray-500">No pending appointments</CardContent></Card>
          ) : (
            pendingAppts.map(apt => <AppointmentCard key={apt.id} apt={apt} />)
          )}
        </TabsContent>

        <TabsContent value="approved" className="space-y-4 mt-6">
          {approvedAppts.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-gray-500">No approved appointments</CardContent></Card>
          ) : (
            approvedAppts.map(apt => <AppointmentCard key={apt.id} apt={apt} />)
          )}
        </TabsContent>

        <TabsContent value="checkedin" className="space-y-4 mt-6">
          {checkedInAppts.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-gray-500">No checked-in appointments</CardContent></Card>
          ) : (
            checkedInAppts.map(apt => <AppointmentCard key={apt.id} apt={apt} />)
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4 mt-6">
          {filteredAppts.map(apt => <AppointmentCard key={apt.id} apt={apt} />)}
        </TabsContent>
      </Tabs>
    </div>
  );
}

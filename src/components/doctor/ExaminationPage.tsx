import React, { useState, useEffect } from 'react';
import { mockAppointments, mockPatients } from '../../lib/mock-data';
import { Appointment, AppointmentStatus, MedicalRecord, Prescription } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { toast } from 'sonner@2.0.3';
import { ArrowLeft, Save, FileText, User, Calendar, Clock } from 'lucide-react';

interface ExaminationPageProps {
  appointmentId: string;
  onComplete: () => void;
  onBack: () => void;
}

export function ExaminationPage({ appointmentId, onComplete, onBack }: ExaminationPageProps) {
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [medicalRecord, setMedicalRecord] = useState({
    symptoms: '',
    diagnosis: '',
    notes: ''
  });
  const [prescriptions, setPrescriptions] = useState<Array<{
    medicine: string;
    dosage: string;
    quantity: string;
    instructions: string;
    days: string;
  }>>([]);

  useEffect(() => {
    loadAppointment();
  }, [appointmentId]);

  const loadAppointment = () => {
    const stored = localStorage.getItem('clinic_appointments');
    const storedAppts = stored ? JSON.parse(stored) : [];
    const allAppts = [...mockAppointments, ...storedAppts];
    
    const apt = allAppts.find(a => a.id === appointmentId);
    if (apt) {
      setAppointment(apt);
      
      // Load existing medical record if any
      const records = JSON.parse(localStorage.getItem('clinic_medical_records') || '[]');
      const existingRecord = records.find((r: MedicalRecord) => r.appointment_id === appointmentId);
      if (existingRecord) {
        setMedicalRecord({
          symptoms: existingRecord.symptoms || '',
          diagnosis: existingRecord.diagnosis || '',
          notes: existingRecord.notes || ''
        });
      }

      // Load existing prescriptions if any
      const presc = JSON.parse(localStorage.getItem('clinic_prescriptions') || '[]');
      const existingPresc = presc.find((p: Prescription) => p.appointment_id === appointmentId);
      if (existingPresc && existingPresc.content_text) {
        try {
          const parsed = JSON.parse(existingPresc.content_text);
          setPrescriptions(Array.isArray(parsed) ? parsed : []);
        } catch (e) {
          // ignore
        }
      }
    }
  };

  const handleAddPrescription = () => {
    setPrescriptions([...prescriptions, {
      medicine: '',
      dosage: '',
      quantity: '',
      instructions: '',
      days: ''
    }]);
  };

  const handleUpdatePrescription = (index: number, field: string, value: string) => {
    const updated = [...prescriptions];
    updated[index] = { ...updated[index], [field]: value };
    setPrescriptions(updated);
  };

  const handleRemovePrescription = (index: number) => {
    setPrescriptions(prescriptions.filter((_, i) => i !== index));
  };

  const handleSaveMedicalRecord = () => {
    if (!medicalRecord.symptoms || !medicalRecord.diagnosis) {
      toast.error('Please fill in symptoms and diagnosis');
      return;
    }

    const records = JSON.parse(localStorage.getItem('clinic_medical_records') || '[]');
    const newRecord: MedicalRecord = {
      id: `rec-${Date.now()}`,
      appointment_id: appointmentId,
      symptoms: medicalRecord.symptoms,
      diagnosis: medicalRecord.diagnosis,
      notes: medicalRecord.notes,
      created_at: new Date().toISOString()
    };

    const updated = records.filter((r: MedicalRecord) => r.appointment_id !== appointmentId);
    localStorage.setItem('clinic_medical_records', JSON.stringify([...updated, newRecord]));
    
    toast.success('Medical record saved');
  };

  const handleSavePrescription = () => {
    if (prescriptions.length === 0) {
      toast.error('Please add at least one prescription');
      return;
    }

    const allFilled = prescriptions.every(p => p.medicine && p.dosage);
    if (!allFilled) {
      toast.error('Please fill in medicine name and dosage for all prescriptions');
      return;
    }

    const presc = JSON.parse(localStorage.getItem('clinic_prescriptions') || '[]');
    const newPresc: Prescription = {
      id: `presc-${Date.now()}`,
      appointment_id: appointmentId,
      content_text: JSON.stringify(prescriptions),
      created_at: new Date().toISOString()
    };

    const updated = presc.filter((p: Prescription) => p.appointment_id !== appointmentId);
    localStorage.setItem('clinic_prescriptions', JSON.stringify([...updated, newPresc]));
    
    toast.success('Prescription saved');
  };

  const handleComplete = () => {
    const records = JSON.parse(localStorage.getItem('clinic_medical_records') || '[]');
    const hasRecord = records.some((r: MedicalRecord) => r.appointment_id === appointmentId);

    if (!hasRecord) {
      toast.error('Please save medical record before completing');
      return;
    }

    const stored = localStorage.getItem('clinic_appointments');
    const storedAppts = stored ? JSON.parse(stored) : [];
    const updated = storedAppts.map((apt: Appointment) =>
      apt.id === appointmentId ? { ...apt, status: 'DONE' as AppointmentStatus } : apt
    );
    
    localStorage.setItem('clinic_appointments', JSON.stringify(updated));
    toast.success('Examination completed');
    onComplete();
  };

  if (!appointment) {
    return <div>Loading...</div>;
  }

  const patient = mockPatients.find(p => p.id === appointment.patient_id);

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Patient Examination</h1>
          <p className="text-gray-600 mt-1">Record medical information</p>
        </div>
      </div>

      {/* Patient Info */}
      <Card>
        <CardHeader>
          <CardTitle>Patient Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <User className="size-4 text-gray-400" />
              <span className="font-medium">{patient?.full_name}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="size-4 text-gray-400" />
              <span>{new Date(appointment.start_at).toLocaleDateString()}</span>
            </div>
            <div className="text-sm text-gray-600">{patient?.phone}</div>
            <div className="flex items-center space-x-2">
              <Clock className="size-4 text-gray-400" />
              <span>{new Date(appointment.start_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
          <div className="pt-2">
            <Badge>{appointment.service?.name}</Badge>
          </div>
          {appointment.reason && (
            <div className="pt-2 border-t">
              <div className="text-sm text-gray-500">Patient's reason for visit:</div>
              <div className="text-sm mt-1">{appointment.reason}</div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Medical Record */}
      <Card>
        <CardHeader>
          <CardTitle>Medical Record</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="symptoms">Symptoms <span className="text-red-500">*</span></Label>
            <Textarea
              id="symptoms"
              value={medicalRecord.symptoms}
              onChange={(e) => setMedicalRecord({ ...medicalRecord, symptoms: e.target.value })}
              placeholder="Describe the patient's symptoms..."
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="diagnosis">Diagnosis <span className="text-red-500">*</span></Label>
            <Textarea
              id="diagnosis"
              value={medicalRecord.diagnosis}
              onChange={(e) => setMedicalRecord({ ...medicalRecord, diagnosis: e.target.value })}
              placeholder="Enter diagnosis..."
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              value={medicalRecord.notes}
              onChange={(e) => setMedicalRecord({ ...medicalRecord, notes: e.target.value })}
              placeholder="Any additional notes..."
              rows={2}
            />
          </div>
          <Button onClick={handleSaveMedicalRecord}>
            <Save className="size-4 mr-2" />
            Save Medical Record
          </Button>
        </CardContent>
      </Card>

      {/* Prescription */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Prescription</CardTitle>
          <Button variant="outline" size="sm" onClick={handleAddPrescription}>
            Add Medicine
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {prescriptions.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">No prescriptions added yet</p>
          ) : (
            prescriptions.map((presc, index) => (
              <Card key={index}>
                <CardContent className="pt-6 space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Medicine Name <span className="text-red-500">*</span></Label>
                      <Input
                        value={presc.medicine}
                        onChange={(e) => handleUpdatePrescription(index, 'medicine', e.target.value)}
                        placeholder="Medicine name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Dosage <span className="text-red-500">*</span></Label>
                      <Input
                        value={presc.dosage}
                        onChange={(e) => handleUpdatePrescription(index, 'dosage', e.target.value)}
                        placeholder="e.g., 500mg"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Quantity</Label>
                      <Input
                        value={presc.quantity}
                        onChange={(e) => handleUpdatePrescription(index, 'quantity', e.target.value)}
                        placeholder="e.g., 30 tablets"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Duration (days)</Label>
                      <Input
                        type="number"
                        value={presc.days}
                        onChange={(e) => handleUpdatePrescription(index, 'days', e.target.value)}
                        placeholder="7"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Instructions</Label>
                    <Textarea
                      value={presc.instructions}
                      onChange={(e) => handleUpdatePrescription(index, 'instructions', e.target.value)}
                      placeholder="e.g., Take twice daily after meals"
                      rows={2}
                    />
                  </div>
                  <Button variant="destructive" size="sm" onClick={() => handleRemovePrescription(index)}>
                    Remove
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
          {prescriptions.length > 0 && (
            <Button onClick={handleSavePrescription}>
              <Save className="size-4 mr-2" />
              Save Prescription
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Complete Examination */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Complete Examination</p>
              <p className="text-sm text-gray-600">Mark this appointment as done</p>
            </div>
            <Button onClick={handleComplete} size="lg">
              <FileText className="size-4 mr-2" />
              Complete
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { doctors as initialDoctors, specialties } from '../../lib/mock-data';
import { Doctor, Specialty } from '../../types';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { toast } from 'sonner@2.0.3';
import { UserPlus, Edit, Lock, Unlock, Mail, Phone, User } from 'lucide-react';

export function ManageDoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);

  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = () => {
    const stored = localStorage.getItem('clinic_doctors');
    if (stored) {
      setDoctors(JSON.parse(stored));
    } else {
      setDoctors(initialDoctors);
      localStorage.setItem('clinic_doctors', JSON.stringify(initialDoctors));
    }
  };

  const saveDoctors = (updatedDoctors: Doctor[]) => {
    localStorage.setItem('clinic_doctors', JSON.stringify(updatedDoctors));
    setDoctors(updatedDoctors);
  };

  const handleAddDoctor = (formData: any) => {
    const newDoctor: Doctor = {
      id: `doc-${Date.now()}`,
      full_name: formData.full_name,
      email: formData.email,
      phone: formData.phone,
      role: 'DOCTOR',
      is_active: true,
      created_at: new Date().toISOString(),
      profile: {
        user_id: `doc-${Date.now()}`,
        specialty_id: formData.specialty_id,
        license_no: formData.license_no,
        bio: formData.bio
      },
      specialty: specialties.find(s => s.id === formData.specialty_id)!
    };

    const updated = [...doctors, newDoctor];
    saveDoctors(updated);
    toast.success(`Doctor ${formData.full_name} created successfully. Temporary password: doctor123`);
    setIsAddDialogOpen(false);
  };

  const handleUpdateDoctor = (doctorId: string, updates: Partial<Doctor>) => {
    const updated = doctors.map(doc =>
      doc.id === doctorId
        ? { ...doc, ...updates, specialty: specialties.find(s => s.id === updates.profile?.specialty_id) || doc.specialty }
        : doc
    );
    saveDoctors(updated);
    toast.success('Doctor updated successfully');
    setEditingDoctor(null);
  };

  const handleToggleActive = (doctorId: string) => {
    const doctor = doctors.find(d => d.id === doctorId);
    if (!doctor) return;

    const updated = doctors.map(doc =>
      doc.id === doctorId ? { ...doc, is_active: !doc.is_active } : doc
    );
    saveDoctors(updated);
    toast.success(`Doctor ${doctor.is_active ? 'deactivated' : 'activated'} successfully`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Manage Doctors</h1>
          <p className="text-gray-600 mt-1">Create and manage doctor accounts</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="size-4 mr-2" />
              Add Doctor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Doctor</DialogTitle>
            </DialogHeader>
            <DoctorForm
              onSubmit={handleAddDoctor}
              onCancel={() => setIsAddDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {doctors.map(doctor => (
          <Card key={doctor.id}>
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="space-y-3 flex-1">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="bg-gradient-to-br from-purple-500 to-blue-600 size-16 rounded-full flex items-center justify-center text-white text-xl flex-shrink-0">
                        {doctor.full_name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-lg">{doctor.full_name}</h3>
                          <Badge variant={doctor.is_active ? 'default' : 'secondary'}>
                            {doctor.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <Badge variant="outline" className="mt-1">
                          {doctor.specialty.name}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Mail className="size-4" />
                      <span>{doctor.email}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Phone className="size-4" />
                      <span>{doctor.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <User className="size-4" />
                      <span>License: {doctor.profile.license_no || 'N/A'}</span>
                    </div>
                  </div>

                  {doctor.profile.bio && (
                    <p className="text-sm text-gray-600">{doctor.profile.bio}</p>
                  )}
                </div>

                <div className="flex md:flex-col gap-2">
                  <Dialog open={editingDoctor?.id === doctor.id} onOpenChange={(open) => !open && setEditingDoctor(null)}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingDoctor(doctor)}
                      >
                        <Edit className="size-4 mr-2" />
                        Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Edit Doctor</DialogTitle>
                      </DialogHeader>
                      <DoctorForm
                        doctor={editingDoctor}
                        onSubmit={(data) => handleUpdateDoctor(doctor.id, {
                          full_name: data.full_name,
                          email: data.email,
                          phone: data.phone,
                          profile: {
                            ...doctor.profile,
                            specialty_id: data.specialty_id,
                            license_no: data.license_no,
                            bio: data.bio
                          }
                        })}
                        onCancel={() => setEditingDoctor(null)}
                      />
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant={doctor.is_active ? 'destructive' : 'default'}
                    size="sm"
                    onClick={() => handleToggleActive(doctor.id)}
                  >
                    {doctor.is_active ? (
                      <>
                        <Lock className="size-4 mr-2" />
                        Deactivate
                      </>
                    ) : (
                      <>
                        <Unlock className="size-4 mr-2" />
                        Activate
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function DoctorForm({
  doctor,
  onSubmit,
  onCancel
}: {
  doctor?: Doctor | null;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    full_name: doctor?.full_name || '',
    email: doctor?.email || '',
    phone: doctor?.phone || '',
    specialty_id: doctor?.profile.specialty_id || '',
    license_no: doctor?.profile.license_no || '',
    bio: doctor?.profile.bio || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.full_name || !formData.email || !formData.specialty_id) {
      toast.error('Please fill in all required fields');
      return;
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="full_name">
            Full Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="full_name"
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            placeholder="Dr. John Doe"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">
            Email <span className="text-red-500">*</span>
          </Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="doctor@clinic.com"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="555-0100"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="specialty">
            Specialty <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.specialty_id}
            onValueChange={(value) => setFormData({ ...formData, specialty_id: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select specialty" />
            </SelectTrigger>
            <SelectContent>
              {specialties.map(spec => (
                <SelectItem key={spec.id} value={spec.id}>
                  {spec.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="license_no">License Number</Label>
        <Input
          id="license_no"
          value={formData.license_no}
          onChange={(e) => setFormData({ ...formData, license_no: e.target.value })}
          placeholder="MD-12345"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio</Label>
        <Textarea
          id="bio"
          value={formData.bio}
          onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
          placeholder="Doctor's experience and specialization..."
          rows={4}
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {doctor ? 'Update' : 'Create'} Doctor
        </Button>
      </div>
    </form>
  );
}

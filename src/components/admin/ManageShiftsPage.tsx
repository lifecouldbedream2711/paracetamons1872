import React, { useState, useEffect } from 'react';
import { generateDoctorShifts, doctors } from '../../lib/mock-data';
import { DoctorShift } from '../../types';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { toast } from 'sonner@2.0.3';
import { Plus, Calendar, Clock } from 'lucide-react';

export function ManageShiftsPage() {
  const [shifts, setShifts] = useState<DoctorShift[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  useEffect(() => {
    loadShifts();
  }, []);

  const loadShifts = () => {
    const stored = localStorage.getItem('clinic_shifts');
    setShifts(stored ? JSON.parse(stored) : generateDoctorShifts());
  };

  const saveShifts = (updated: DoctorShift[]) => {
    localStorage.setItem('clinic_shifts', JSON.stringify(updated));
    setShifts(updated);
  };

  const filteredShifts = shifts.filter(s => s.shift_date === selectedDate);

  const handleAddShift = (data: any) => {
    const newShift: DoctorShift = {
      id: `shift-${Date.now()}`,
      doctor_id: data.doctor_id,
      shift_date: data.shift_date,
      start_time: data.start_time,
      end_time: data.end_time,
      slot_min: parseInt(data.slot_min),
      max_patients: parseInt(data.max_patients),
      note: data.note,
      status: 'OPEN'
    };
    
    // Check for overlapping shifts
    const hasOverlap = shifts.some(s =>
      s.doctor_id === data.doctor_id &&
      s.shift_date === data.shift_date &&
      s.start_time < data.end_time &&
      s.end_time > data.start_time
    );

    if (hasOverlap) {
      toast.error('This shift overlaps with an existing shift');
      return;
    }

    saveShifts([...shifts, newShift]);
    toast.success('Shift created successfully');
    setIsAddDialogOpen(false);
  };

  const handleToggleStatus = (shiftId: string) => {
    const updated = shifts.map(s =>
      s.id === shiftId ? { ...s, status: s.status === 'OPEN' ? 'CLOSED' as const : 'OPEN' as const } : s
    );
    saveShifts(updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Manage Doctor Shifts</h1>
          <p className="text-gray-600 mt-1">Create and manage doctor working schedules</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4 mr-2" />
              Add Shift
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Shift</DialogTitle>
            </DialogHeader>
            <ShiftForm onSubmit={handleAddShift} onCancel={() => setIsAddDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Label htmlFor="date">Select Date</Label>
          <Input
            id="date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="mt-2"
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4">
        {filteredShifts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              No shifts scheduled for this date
            </CardContent>
          </Card>
        ) : (
          filteredShifts.map(shift => {
            const doctor = doctors.find(d => d.id === shift.doctor_id);
            return (
              <Card key={shift.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold">{doctor?.full_name}</h3>
                        <Badge variant="outline">{doctor?.specialty.name}</Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Calendar className="size-4" />
                          <span>{new Date(shift.shift_date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="size-4" />
                          <span>{shift.start_time.substring(0, 5)} - {shift.end_time.substring(0, 5)}</span>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600">
                        Slot: {shift.slot_min} min | Max patients: {shift.max_patients}
                      </div>
                      {shift.note && <p className="text-sm text-gray-600">{shift.note}</p>}
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <Badge variant={shift.status === 'OPEN' ? 'default' : 'secondary'}>
                        {shift.status}
                      </Badge>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">
                          {shift.status === 'OPEN' ? 'Close' : 'Open'}
                        </span>
                        <Switch
                          checked={shift.status === 'OPEN'}
                          onCheckedChange={() => handleToggleStatus(shift.id)}
                        />
                      </div>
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

function ShiftForm({ onSubmit, onCancel }: any) {
  const today = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    doctor_id: '',
    shift_date: today,
    start_time: '08:00',
    end_time: '12:00',
    slot_min: '30',
    max_patients: '1',
    note: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.doctor_id || !formData.shift_date) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (formData.start_time >= formData.end_time) {
      toast.error('End time must be after start time');
      return;
    }
    if (parseInt(formData.max_patients) <= 0) {
      toast.error('Max patients must be greater than 0');
      return;
    }
    onSubmit({ ...formData, start_time: formData.start_time + ':00', end_time: formData.end_time + ':00' });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="doctor">Doctor <span className="text-red-500">*</span></Label>
        <Select value={formData.doctor_id} onValueChange={(value) => setFormData({ ...formData, doctor_id: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select doctor" />
          </SelectTrigger>
          <SelectContent>
            {doctors.map(doc => (
              <SelectItem key={doc.id} value={doc.id}>{doc.full_name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="date">Date <span className="text-red-500">*</span></Label>
        <Input
          id="date"
          type="date"
          min={today}
          value={formData.shift_date}
          onChange={(e) => setFormData({ ...formData, shift_date: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start">Start Time <span className="text-red-500">*</span></Label>
          <Input
            id="start"
            type="time"
            value={formData.start_time}
            onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="end">End Time <span className="text-red-500">*</span></Label>
          <Input
            id="end"
            type="time"
            value={formData.end_time}
            onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="slot">Slot Duration (min)</Label>
          <Input
            id="slot"
            type="number"
            min="15"
            value={formData.slot_min}
            onChange={(e) => setFormData({ ...formData, slot_min: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="max">Max Patients</Label>
          <Input
            id="max"
            type="number"
            min="1"
            value={formData.max_patients}
            onChange={(e) => setFormData({ ...formData, max_patients: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="note">Note</Label>
        <Input
          id="note"
          value={formData.note}
          onChange={(e) => setFormData({ ...formData, note: e.target.value })}
          placeholder="Optional note..."
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Create Shift</Button>
      </div>
    </form>
  );
}

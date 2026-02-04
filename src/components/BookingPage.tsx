import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { doctors, services, generateDoctorShifts } from '../lib/mock-data';
import { Doctor, Service, DoctorShift, TimeSlot } from '../types';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Calendar } from './ui/calendar';
import { Badge } from './ui/badge';
import { toast } from 'sonner@2.0.3';
import { ArrowLeft, Calendar as CalendarIcon, Clock, DollarSign, User } from 'lucide-react';

interface BookingPageProps {
  preSelectedDoctorId?: string;
  preSelectedServiceId?: string;
  onBack: () => void;
  onBookingComplete: () => void;
}

export function BookingPage({ 
  preSelectedDoctorId, 
  preSelectedServiceId, 
  onBack,
  onBookingComplete 
}: BookingPageProps) {
  const { user } = useAuth();
  const [selectedDoctorId, setSelectedDoctorId] = useState(preSelectedDoctorId || '');
  const [selectedServiceId, setSelectedServiceId] = useState(preSelectedServiceId || '');
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const doctorShifts = generateDoctorShifts();
  const selectedDoctor = doctors.find(d => d.id === selectedDoctorId);
  const selectedService = services.find(s => s.id === selectedServiceId);

  // Filter services based on selected doctor's specialty
  const availableServices = selectedDoctorId
    ? services.filter(s => s.specialty_id === selectedDoctor?.specialty_id)
    : services;

  // Get available dates for the selected doctor
  const availableDates = selectedDoctorId
    ? doctorShifts
        .filter(shift => shift.doctor_id === selectedDoctorId)
        .map(shift => new Date(shift.shift_date))
    : [];

  // Get shifts for selected date
  const shiftsForDate = selectedDate && selectedDoctorId
    ? doctorShifts.filter(
        shift =>
          shift.doctor_id === selectedDoctorId &&
          shift.shift_date === selectedDate.toISOString().split('T')[0]
      )
    : [];

  // Generate time slots for available shifts
  const generateTimeSlots = (): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    
    shiftsForDate.forEach(shift => {
      const [startHour, startMin] = shift.start_time.split(':').map(Number);
      const [endHour, endMin] = shift.end_time.split(':').map(Number);
      
      let currentHour = startHour;
      let currentMin = startMin;
      
      while (currentHour < endHour || (currentHour === endHour && currentMin < endMin)) {
        const timeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`;
        
        // Randomly mark some slots as unavailable for demo purposes
        const isAvailable = Math.random() > 0.3;
        
        slots.push({
          time: timeStr,
          available: isAvailable
        });
        
        // Increment by slot duration
        currentMin += shift.slot_min;
        if (currentMin >= 60) {
          currentHour += 1;
          currentMin -= 60;
        }
      }
    });
    
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedDoctorId || !selectedServiceId || !selectedDate || !selectedTimeSlot) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Get appointments from localStorage
    const existingAppointments = JSON.parse(localStorage.getItem('clinic_appointments') || '[]');
    
    const newAppointment = {
      id: `apt-${Date.now()}`,
      patient_id: user?.id,
      doctor_id: selectedDoctorId,
      service_id: selectedServiceId,
      start_at: new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        parseInt(selectedTimeSlot.split(':')[0]),
        parseInt(selectedTimeSlot.split(':')[1])
      ).toISOString(),
      end_at: new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        parseInt(selectedTimeSlot.split(':')[0]),
        parseInt(selectedTimeSlot.split(':')[1]) + (selectedService?.duration_min || 30)
      ).toISOString(),
      status: 'PENDING',
      reason: reason || null,
      created_at: new Date().toISOString(),
      doctor: selectedDoctor,
      service: selectedService
    };

    localStorage.setItem(
      'clinic_appointments',
      JSON.stringify([...existingAppointments, newAppointment])
    );

    setIsSubmitting(false);
    toast.success('Appointment booked successfully!');
    onBookingComplete();
  };

  const disabledDates = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (date < today) return true;
    
    if (!selectedDoctorId) return true;
    
    const dateStr = date.toISOString().split('T')[0];
    return !availableDates.some(d => d.toISOString().split('T')[0] === dateStr);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Book Appointment</h1>
          <p className="text-gray-600 mt-1">Select doctor, service, and time</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Doctor Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="size-5" />
                  <span>Select Doctor</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={selectedDoctorId} onValueChange={setSelectedDoctorId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.map(doctor => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        {doctor.full_name} - {doctor.specialty.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedDoctor && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-gray-700">{selectedDoctor.profile.bio}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Service Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Select Service</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={selectedServiceId} onValueChange={setSelectedServiceId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a service" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableServices.map(service => (
                      <SelectItem key={service.id} value={service.id}>
                        {service.name} - ${service.price}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedService && (
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Duration:</span>
                      <div className="flex items-center space-x-1">
                        <Clock className="size-4 text-gray-400" />
                        <span>{selectedService.duration_min} minutes</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Price:</span>
                      <div className="flex items-center space-x-1">
                        <DollarSign className="size-4 text-gray-400" />
                        <span>${selectedService.price.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Reason */}
            <Card>
              <CardHeader>
                <CardTitle>Reason for Visit</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Briefly describe your symptoms or reason for visit..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                />
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Date Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CalendarIcon className="size-5" />
                  <span>Select Date</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!selectedDoctorId ? (
                  <div className="text-center py-8 text-gray-500">
                    Please select a doctor first
                  </div>
                ) : (
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={disabledDates}
                    className="rounded-md border"
                  />
                )}
              </CardContent>
            </Card>

            {/* Time Slot Selection */}
            {selectedDate && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="size-5" />
                    <span>Select Time</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {timeSlots.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      No time slots available for this date
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {timeSlots.map((slot) => (
                        <Button
                          key={slot.time}
                          type="button"
                          variant={selectedTimeSlot === slot.time ? 'default' : 'outline'}
                          disabled={!slot.available}
                          onClick={() => setSelectedTimeSlot(slot.time)}
                          className="w-full"
                          size="sm"
                        >
                          {slot.time}
                        </Button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Summary and Submit */}
        {selectedDoctorId && selectedServiceId && selectedDate && selectedTimeSlot && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Booking Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Doctor:</span>
                <span>{selectedDoctor?.full_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Service:</span>
                <span>{selectedService?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date:</span>
                <span>{selectedDate.toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Time:</span>
                <span>{selectedTimeSlot}</span>
              </div>
              <div className="flex justify-between font-semibold pt-3 border-t">
                <span>Total:</span>
                <span>${selectedService?.price.toFixed(2)}</span>
              </div>
              <Button 
                type="submit" 
                className="w-full mt-4"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Booking...' : 'Confirm Booking'}
              </Button>
            </CardContent>
          </Card>
        )}
      </form>
    </div>
  );
}

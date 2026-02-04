import React, { useState } from 'react';
import { specialties, doctors, services } from '../lib/mock-data';
import { Specialty, Doctor, Service } from '../types';
import { Input } from './ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Search, Stethoscope, UserRound, Briefcase, DollarSign, Clock } from 'lucide-react';

interface SearchPageProps {
  onBookAppointment: (doctorId: string, serviceId: string) => void;
}

export function SearchPage({ onBookAppointment }: SearchPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState('specialties');

  const filteredSpecialties = specialties.filter(spec =>
    spec.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    spec.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDoctors = doctors.filter(doc =>
    doc.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.specialty.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.profile.bio?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredServices = services.filter(srv =>
    srv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    srv.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    srv.specialty?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-gray-900">Search</h1>
        <p className="text-gray-600 mt-1">Find doctors, specialties, and services</p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-5 text-gray-400" />
        <Input
          placeholder="Search by name, specialty, or service..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="specialties">
            Specialties ({filteredSpecialties.length})
          </TabsTrigger>
          <TabsTrigger value="doctors">
            Doctors ({filteredDoctors.length})
          </TabsTrigger>
          <TabsTrigger value="services">
            Services ({filteredServices.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="specialties" className="space-y-4 mt-6">
          {filteredSpecialties.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No specialties found matching your search
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSpecialties.map((specialty) => (
                <SpecialtyCard key={specialty.id} specialty={specialty} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="doctors" className="space-y-4 mt-6">
          {filteredDoctors.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No doctors found matching your search
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredDoctors.map((doctor) => (
                <DoctorCard 
                  key={doctor.id} 
                  doctor={doctor} 
                  onBookAppointment={onBookAppointment}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="services" className="space-y-4 mt-6">
          {filteredServices.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No services found matching your search
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredServices.map((service) => (
                <ServiceCard 
                  key={service.id} 
                  service={service} 
                  onBookAppointment={onBookAppointment}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SpecialtyCard({ specialty }: { specialty: Specialty }) {
  const specialtyDoctors = doctors.filter(d => d.specialty_id === specialty.id);
  const specialtyServices = services.filter(s => s.specialty_id === specialty.id);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Stethoscope className="size-5 text-blue-600" />
            </div>
            <div>
              <CardTitle>{specialty.name}</CardTitle>
              <CardDescription className="mt-1">
                {specialty.description}
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <span>{specialtyDoctors.length} doctors</span>
          <span>•</span>
          <span>{specialtyServices.length} services</span>
        </div>
      </CardContent>
    </Card>
  );
}

function DoctorCard({ 
  doctor, 
  onBookAppointment 
}: { 
  doctor: Doctor;
  onBookAppointment: (doctorId: string, serviceId: string) => void;
}) {
  const doctorServices = services.filter(s => s.specialty_id === doctor.specialty_id);
  const defaultService = doctorServices[0];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 size-16 rounded-full flex items-center justify-center text-white text-xl">
              {doctor.full_name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="flex-1">
              <CardTitle>{doctor.full_name}</CardTitle>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant="secondary">{doctor.specialty.name}</Badge>
              </div>
              {doctor.profile.license_no && (
                <p className="text-sm text-gray-500 mt-1">
                  License: {doctor.profile.license_no}
                </p>
              )}
            </div>
          </div>
          <Button 
            onClick={() => defaultService && onBookAppointment(doctor.id, defaultService.id)}
            size="sm"
          >
            Book Now
          </Button>
        </div>
      </CardHeader>
      {doctor.profile.bio && (
        <CardContent>
          <p className="text-sm text-gray-600">{doctor.profile.bio}</p>
          <div className="mt-3 flex items-center space-x-2">
            <UserRound className="size-4 text-gray-400" />
            <span className="text-sm text-gray-600">
              {doctor.phone || 'Contact via clinic'}
            </span>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

function ServiceCard({ 
  service,
  onBookAppointment 
}: { 
  service: Service;
  onBookAppointment: (doctorId: string, serviceId: string) => void;
}) {
  const serviceDoctors = doctors.filter(d => d.specialty_id === service.specialty_id);
  const defaultDoctor = serviceDoctors[0];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <Briefcase className="size-5 text-green-600" />
            </div>
            <div className="flex-1">
              <CardTitle>{service.name}</CardTitle>
              {service.specialty && (
                <Badge variant="outline" className="mt-2">
                  {service.specialty.name}
                </Badge>
              )}
            </div>
          </div>
          <Button 
            onClick={() => defaultDoctor && onBookAppointment(defaultDoctor.id, service.id)}
            size="sm"
          >
            Book
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {service.description && (
          <p className="text-sm text-gray-600">{service.description}</p>
        )}
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-1 text-gray-600">
            <DollarSign className="size-4" />
            <span>${service.price.toFixed(2)}</span>
          </div>
          <div className="flex items-center space-x-1 text-gray-600">
            <Clock className="size-4" />
            <span>{service.duration_min} min</span>
          </div>
        </div>
        <div className="text-xs text-gray-500">
          {serviceDoctors.length} doctor{serviceDoctors.length !== 1 ? 's' : ''} available
        </div>
      </CardContent>
    </Card>
  );
}

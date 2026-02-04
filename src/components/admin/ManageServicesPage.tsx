import React, { useState, useEffect } from 'react';
import { services as initialServices, specialties } from '../../lib/mock-data';
import { Service } from '../../types';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { toast } from 'sonner@2.0.3';
import { Plus, Edit, DollarSign, Clock } from 'lucide-react';

export function ManageServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('clinic_services');
    setServices(stored ? JSON.parse(stored) : initialServices);
  }, []);

  const saveServices = (updated: Service[]) => {
    localStorage.setItem('clinic_services', JSON.stringify(updated));
    setServices(updated);
  };

  const handleAdd = (data: any) => {
    const specialty = specialties.find(s => s.id === data.specialty_id);
    const newService: Service = {
      id: `srv-${Date.now()}`,
      specialty_id: data.specialty_id,
      name: data.name,
      price: parseFloat(data.price),
      duration_min: parseInt(data.duration_min),
      description: data.description,
      is_active: true,
      specialty
    };
    saveServices([...services, newService]);
    toast.success('Service added successfully');
    setIsAddDialogOpen(false);
  };

  const handleUpdate = (id: string, data: any) => {
    const specialty = specialties.find(s => s.id === data.specialty_id);
    const updated = services.map(s =>
      s.id === id ? {
        ...s,
        specialty_id: data.specialty_id,
        name: data.name,
        price: parseFloat(data.price),
        duration_min: parseInt(data.duration_min),
        description: data.description,
        specialty
      } : s
    );
    saveServices(updated);
    toast.success('Service updated successfully');
    setEditingService(null);
  };

  const handleToggleActive = (id: string) => {
    const updated = services.map(s =>
      s.id === id ? { ...s, is_active: !s.is_active } : s
    );
    saveServices(updated);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Manage Services</h1>
          <p className="text-gray-600 mt-1">Add and manage clinic services</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4 mr-2" />
              Add Service
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Service</DialogTitle>
            </DialogHeader>
            <ServiceForm onSubmit={handleAdd} onCancel={() => setIsAddDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map(service => (
          <Card key={service.id}>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{service.name}</h3>
                    <Badge variant="outline" className="mt-1">{service.specialty?.name}</Badge>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={service.is_active}
                      onCheckedChange={() => handleToggleActive(service.id)}
                    />
                    <Dialog open={editingService?.id === service.id} onOpenChange={(open) => !open && setEditingService(null)}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => setEditingService(service)}>
                          <Edit className="size-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Edit Service</DialogTitle>
                        </DialogHeader>
                        <ServiceForm
                          service={editingService}
                          onSubmit={(data) => handleUpdate(service.id, data)}
                          onCancel={() => setEditingService(null)}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>

                {service.description && (
                  <p className="text-sm text-gray-600">{service.description}</p>
                )}

                <div className="flex items-center space-x-4 text-sm">
                  <div className="flex items-center space-x-1">
                    <DollarSign className="size-4 text-gray-400" />
                    <span>${service.price.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="size-4 text-gray-400" />
                    <span>{service.duration_min} min</span>
                  </div>
                  <Badge variant={service.is_active ? 'default' : 'secondary'}>
                    {service.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ServiceForm({ service, onSubmit, onCancel }: any) {
  const [formData, setFormData] = useState({
    name: service?.name || '',
    specialty_id: service?.specialty_id || '',
    price: service?.price?.toString() || '',
    duration_min: service?.duration_min?.toString() || '',
    description: service?.description || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.specialty_id || !formData.price || !formData.duration_min) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (parseFloat(formData.price) <= 0 || parseInt(formData.duration_min) <= 0) {
      toast.error('Price and duration must be greater than 0');
      return;
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Service Name <span className="text-red-500">*</span></Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="General Checkup"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="specialty">Specialty <span className="text-red-500">*</span></Label>
          <Select value={formData.specialty_id} onValueChange={(value) => setFormData({ ...formData, specialty_id: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select specialty" />
            </SelectTrigger>
            <SelectContent>
              {specialties.map(spec => (
                <SelectItem key={spec.id} value={spec.id}>{spec.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">Price ($) <span className="text-red-500">*</span></Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            placeholder="100.00"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="duration">Duration (minutes) <span className="text-red-500">*</span></Label>
          <Input
            id="duration"
            type="number"
            min="1"
            value={formData.duration_min}
            onChange={(e) => setFormData({ ...formData, duration_min: e.target.value })}
            placeholder="30"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Service description..."
          rows={3}
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{service ? 'Update' : 'Add'}</Button>
      </div>
    </form>
  );
}

import React, { useState, useEffect } from 'react';
import { specialties as initialSpecialties } from '../../lib/mock-data';
import { Specialty } from '../../types';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { toast } from 'sonner@2.0.3';
import { Plus, Edit } from 'lucide-react';

export function ManageSpecialtiesPage() {
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingSpecialty, setEditingSpecialty] = useState<Specialty | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('clinic_specialties');
    setSpecialties(stored ? JSON.parse(stored) : initialSpecialties);
  }, []);

  const saveSpecialties = (updated: Specialty[]) => {
    localStorage.setItem('clinic_specialties', JSON.stringify(updated));
    setSpecialties(updated);
  };

  const handleAdd = (data: any) => {
    const newSpec: Specialty = {
      id: `spec-${Date.now()}`,
      name: data.name,
      description: data.description
    };
    saveSpecialties([...specialties, newSpec]);
    toast.success('Specialty added successfully');
    setIsAddDialogOpen(false);
  };

  const handleUpdate = (id: string, data: any) => {
    const updated = specialties.map(s =>
      s.id === id ? { ...s, name: data.name, description: data.description } : s
    );
    saveSpecialties(updated);
    toast.success('Specialty updated successfully');
    setEditingSpecialty(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Manage Specialties</h1>
          <p className="text-gray-600 mt-1">Add and manage medical specialties</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4 mr-2" />
              Add Specialty
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Specialty</DialogTitle>
            </DialogHeader>
            <SpecialtyForm onSubmit={handleAdd} onCancel={() => setIsAddDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {specialties.map(specialty => (
          <Card key={specialty.id}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{specialty.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{specialty.description}</p>
                </div>
                <Dialog open={editingSpecialty?.id === specialty.id} onOpenChange={(open) => !open && setEditingSpecialty(null)}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm" onClick={() => setEditingSpecialty(specialty)}>
                      <Edit className="size-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit Specialty</DialogTitle>
                    </DialogHeader>
                    <SpecialtyForm
                      specialty={editingSpecialty}
                      onSubmit={(data) => handleUpdate(specialty.id, data)}
                      onCancel={() => setEditingSpecialty(null)}
                    />
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SpecialtyForm({ specialty, onSubmit, onCancel }: any) {
  const [formData, setFormData] = useState({
    name: specialty?.name || '',
    description: specialty?.description || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error('Please enter a specialty name');
      return;
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Specialty Name <span className="text-red-500">*</span></Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Cardiology"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Description of the specialty..."
          rows={3}
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{specialty ? 'Update' : 'Add'}</Button>
      </div>
    </form>
  );
}

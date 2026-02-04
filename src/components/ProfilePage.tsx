import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { toast } from 'sonner@2.0.3';
import { User, Mail, Phone, MapPin, Calendar, Heart } from 'lucide-react';

export function ProfilePage() {
  const { user, patientProfile, updateProfile, isLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    dob: patientProfile?.dob || '',
    gender: patientProfile?.gender || '',
    address: patientProfile?.address || '',
    allergies: patientProfile?.allergies || '',
    medical_history: patientProfile?.medical_history || ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await updateProfile({
        dob: formData.dob || null,
        gender: (formData.gender as 'MALE' | 'FEMALE' | 'OTHER') || null,
        address: formData.address || null,
        allergies: formData.allergies || null,
        medical_history: formData.medical_history || null
      });
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const handleCancel = () => {
    setFormData({
      dob: patientProfile?.dob || '',
      gender: patientProfile?.gender || '',
      address: patientProfile?.address || '',
      allergies: patientProfile?.allergies || '',
      medical_history: patientProfile?.medical_history || ''
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-gray-900">My Profile</h1>
        <p className="text-gray-600 mt-1">Manage your personal information</p>
      </div>

      {/* Account Information */}
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start space-x-3">
              <User className="size-5 text-gray-400 mt-0.5" />
              <div>
                <div className="text-sm text-gray-500">Full Name</div>
                <div className="font-medium">{user?.full_name}</div>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Mail className="size-5 text-gray-400 mt-0.5" />
              <div>
                <div className="text-sm text-gray-500">Email</div>
                <div className="font-medium">{user?.email}</div>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Phone className="size-5 text-gray-400 mt-0.5" />
              <div>
                <div className="text-sm text-gray-500">Phone</div>
                <div className="font-medium">{user?.phone || 'Not provided'}</div>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Calendar className="size-5 text-gray-400 mt-0.5" />
              <div>
                <div className="text-sm text-gray-500">Member Since</div>
                <div className="font-medium">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Medical Information */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Medical Information</CardTitle>
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
              Edit Profile
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth</Label>
                  <Input
                    id="dob"
                    type="date"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select 
                    value={formData.gender} 
                    onValueChange={(value) => setFormData({ ...formData, gender: value })}
                    disabled={isLoading}
                  >
                    <SelectTrigger id="gender">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MALE">Male</SelectItem>
                      <SelectItem value="FEMALE">Female</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  placeholder="123 Main St, City, State"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="allergies">Allergies</Label>
                <Textarea
                  id="allergies"
                  placeholder="List any allergies you have..."
                  value={formData.allergies}
                  onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                  disabled={isLoading}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="medical_history">Medical History</Label>
                <Textarea
                  id="medical_history"
                  placeholder="Previous conditions, surgeries, etc..."
                  value={formData.medical_history}
                  onChange={(e) => setFormData({ ...formData, medical_history: e.target.value })}
                  disabled={isLoading}
                  rows={3}
                />
              </div>

              <div className="flex space-x-2">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleCancel}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start space-x-3">
                  <Calendar className="size-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm text-gray-500">Date of Birth</div>
                    <div className="font-medium">
                      {patientProfile?.dob 
                        ? new Date(patientProfile.dob).toLocaleDateString() 
                        : 'Not provided'}
                    </div>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <User className="size-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm text-gray-500">Gender</div>
                    <div className="font-medium">
                      {patientProfile?.gender || 'Not provided'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <MapPin className="size-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <div className="text-sm text-gray-500">Address</div>
                  <div className="font-medium">
                    {patientProfile?.address || 'Not provided'}
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Heart className="size-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <div className="text-sm text-gray-500">Allergies</div>
                  <div className="font-medium">
                    {patientProfile?.allergies || 'None recorded'}
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Heart className="size-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <div className="text-sm text-gray-500">Medical History</div>
                  <div className="font-medium">
                    {patientProfile?.medical_history || 'None recorded'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

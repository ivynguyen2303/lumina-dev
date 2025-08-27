import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useLocalStore } from '@/store/localStore';
import { X, Plus, Camera, User } from 'lucide-react';
// Using attached asset as default profile image
const defaultProfileImage = '/attached_assets/image_1756253709508.png';

export function ProfileEditor() {
  const { inspectorProfile, updateInspectorProfile } = useLocalStore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    displayName: inspectorProfile.displayName,
    basePrice: inspectorProfile.basePrice.toString(),
    serviceAreas: inspectorProfile.serviceAreas,
    specialties: inspectorProfile.specialties,
    image: inspectorProfile.image || defaultProfileImage
  });

  const [newServiceArea, setNewServiceArea] = useState('');
  const [newSpecialty, setNewSpecialty] = useState('');

  useEffect(() => {
    console.log('📸 [PROFILE PHOTO] useEffect triggered, setting form data');
    console.log('📸 [PROFILE PHOTO] inspectorProfile.image:', inspectorProfile.image);
    console.log('📸 [PROFILE PHOTO] defaultProfileImage:', defaultProfileImage);
    const imageToUse = inspectorProfile.image || defaultProfileImage;
    console.log('📸 [PROFILE PHOTO] Final image value:', imageToUse);
    
    setFormData({
      displayName: inspectorProfile.displayName,
      basePrice: inspectorProfile.basePrice.toString(),
      serviceAreas: inspectorProfile.serviceAreas,
      specialties: inspectorProfile.specialties,
      image: imageToUse
    });
  }, [inspectorProfile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updates = {
      displayName: formData.displayName,
      basePrice: parseInt(formData.basePrice) || 0,
      serviceAreas: formData.serviceAreas,
      specialties: formData.specialties,
      image: formData.image
    };

    updateInspectorProfile(updates);
    
    toast({
      title: "Profile Updated",
      description: "Your inspector profile has been saved successfully.",
    });
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('📸 [PROFILE PHOTO] Upload Photo button clicked');
    const file = event.target.files?.[0];
    console.log('📸 [PROFILE PHOTO] Selected file:', file?.name, file?.size);
    
    if (file) {
      // Check file size (limit to 2MB)
      if (file.size > 2 * 1024 * 1024) {
        console.log('📸 [PROFILE PHOTO] File too large:', file.size);
        toast({
          title: "File too large",
          description: "Please choose an image under 2MB.",
          variant: "destructive"
        });
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        console.log('📸 [PROFILE PHOTO] Invalid file type:', file.type);
        toast({
          title: "Invalid file type",
          description: "Please choose an image file.",
          variant: "destructive"
        });
        return;
      }

      console.log('📸 [PROFILE PHOTO] File validation passed, reading file...');
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        console.log('📸 [PROFILE PHOTO] File read complete, image URL length:', imageUrl?.length);
        setFormData(prev => ({
          ...prev,
          image: imageUrl
        }));
      };
      reader.onerror = (e) => {
        console.error('📸 [PROFILE PHOTO] FileReader error:', e);
      };
      reader.readAsDataURL(file);
    } else {
      console.log('📸 [PROFILE PHOTO] No file selected');
    }
  };

  const resetToDefaultImage = () => {
    console.log('📸 [PROFILE PHOTO] Use Default button clicked');
    console.log('📸 [PROFILE PHOTO] Current image:', formData.image);
    console.log('📸 [PROFILE PHOTO] Default image path:', defaultProfileImage);
    
    setFormData(prev => ({
      ...prev,
      image: defaultProfileImage
    }));
    
    console.log('📸 [PROFILE PHOTO] Image should now be set to default');
    
    // Log the updated state after a short delay to see if it actually changed
    setTimeout(() => {
      console.log('📸 [PROFILE PHOTO] Form data after state update:', formData.image);
    }, 100);
  };

  const addServiceArea = () => {
    if (newServiceArea.trim() && !formData.serviceAreas.includes(newServiceArea.trim())) {
      setFormData(prev => ({
        ...prev,
        serviceAreas: [...prev.serviceAreas, newServiceArea.trim()]
      }));
      setNewServiceArea('');
    }
  };

  const removeServiceArea = (area: string) => {
    setFormData(prev => ({
      ...prev,
      serviceAreas: prev.serviceAreas.filter(a => a !== area)
    }));
  };

  const addSpecialty = () => {
    if (newSpecialty.trim() && !formData.specialties.includes(newSpecialty.trim())) {
      setFormData(prev => ({
        ...prev,
        specialties: [...prev.specialties, newSpecialty.trim()]
      }));
      setNewSpecialty('');
    }
  };

  const removeSpecialty = (specialty: string) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter(s => s !== specialty)
    }));
  };

  return (
    <Card className="bg-white rounded-xl shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-secondary" data-testid="text-profile-title">
          Inspector Profile
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Photo Section */}
          <div className="space-y-4">
            <Label>Profile Photo</Label>
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-gray-200 bg-gray-100">
                  <img
                    src={formData.image}
                    alt="Profile"
                    className="w-full h-full object-cover"
                    onLoad={() => {
                      console.log('📸 [PROFILE PHOTO] Image loaded successfully:', formData.image);
                    }}
                    onError={(e) => {
                      console.log('📸 [PROFILE PHOTO] Image load error, falling back to default');
                      console.log('📸 [PROFILE PHOTO] Failed image src:', e.currentTarget.src);
                      e.currentTarget.src = defaultProfileImage;
                    }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center space-x-2"
                    data-testid="button-upload-photo"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Upload Photo</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetToDefaultImage}
                    className="flex items-center space-x-2"
                    data-testid="button-default-photo"
                  >
                    <User className="w-4 h-4" />
                    <span>Use Default</span>
                  </Button>
                </div>
                <p className="text-sm text-muted">
                  JPG, PNG or GIF. Max size 2MB. Square images work best.
                </p>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              data-testid="input-photo-upload"
            />
          </div>

          <div>
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              type="text"
              value={formData.displayName}
              onChange={(e) => setFormData(prev => ({ ...prev, displayName: e.target.value }))}
              className="mt-1"
              data-testid="input-display-name"
            />
          </div>

          <div>
            <Label htmlFor="basePrice">Base Price ($)</Label>
            <Input
              id="basePrice"
              type="number"
              value={formData.basePrice}
              onChange={(e) => setFormData(prev => ({ ...prev, basePrice: e.target.value }))}
              className="mt-1"
              min="0"
              data-testid="input-base-price"
            />
          </div>

          <div>
            <Label>Service Areas</Label>
            <div className="mt-2 space-y-2">
              <div className="flex flex-wrap gap-2">
                {formData.serviceAreas.map((area, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1" data-testid={`badge-service-area-${index}`}>
                    {area}
                    <button
                      type="button"
                      onClick={() => removeServiceArea(area)}
                      className="ml-1 hover:text-red-500"
                      data-testid={`button-remove-area-${index}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add service area"
                  value={newServiceArea}
                  onChange={(e) => setNewServiceArea(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addServiceArea())}
                  data-testid="input-new-service-area"
                />
                <Button type="button" onClick={addServiceArea} size="sm" data-testid="button-add-service-area">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div>
            <Label>Specialties</Label>
            <div className="mt-2 space-y-2">
              <div className="flex flex-wrap gap-2">
                {formData.specialties.map((specialty, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1" data-testid={`badge-specialty-${index}`}>
                    {specialty}
                    <button
                      type="button"
                      onClick={() => removeSpecialty(specialty)}
                      className="ml-1 hover:text-red-500"
                      data-testid={`button-remove-specialty-${index}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add specialty"
                  value={newSpecialty}
                  onChange={(e) => setNewSpecialty(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialty())}
                  data-testid="input-new-specialty"
                />
                <Button type="button" onClick={addSpecialty} size="sm" data-testid="button-add-specialty">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <Button type="submit" className="w-full" data-testid="button-save-profile">
            Save Profile
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
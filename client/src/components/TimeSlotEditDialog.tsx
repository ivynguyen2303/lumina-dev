import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Trash2, Clock, Calendar } from 'lucide-react';
import { format } from 'date-fns';

interface TimeSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  available: boolean;
  duration?: string;
}

interface TimeSlotEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  timeSlot: TimeSlot | null;
  onUpdate: (slotId: string, updates: Partial<TimeSlot>) => void;
  onDelete: (slotId: string) => void;
}

const TIME_OPTIONS = [
  '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30',
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'
];

const DURATION_OPTIONS = [
  { value: '1', label: '1 hour' },
  { value: '2', label: '2 hours' },
  { value: '3', label: '3 hours' },
  { value: '4', label: '4 hours' },
  { value: '6', label: '6 hours' },
  { value: '8', label: '8 hours' }
];

export function TimeSlotEditDialog({ 
  open, 
  onOpenChange, 
  timeSlot, 
  onUpdate, 
  onDelete 
}: TimeSlotEditDialogProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    date: '',
    startTime: '',
    endTime: '',
    duration: '3',
    available: true
  });

  useEffect(() => {
    if (timeSlot) {
      setFormData({
        date: timeSlot.date,
        startTime: timeSlot.startTime,
        endTime: timeSlot.endTime,
        duration: timeSlot.duration || '3',
        available: timeSlot.available
      });
    }
  }, [timeSlot]);

  const convertTo12Hour = (time: string) => {
    const [hour, minute] = time.split(':');
    const hourNum = parseInt(hour);
    if (hourNum === 0) return '12:00 AM';
    if (hourNum < 12) return `${hourNum}:${minute} AM`;
    if (hourNum === 12) return '12:00 PM';
    return `${hourNum - 12}:${minute} PM`;
  };

  const calculateEndTime = (startTime: string, duration: string) => {
    const [hour, minute] = startTime.split(':').map(Number);
    const totalMinutes = hour * 60 + minute + parseInt(duration) * 60;
    const endHour = Math.floor(totalMinutes / 60);
    const endMinute = totalMinutes % 60;
    return `${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`;
  };

  const handleStartTimeChange = (newStartTime: string) => {
    const newEndTime = calculateEndTime(newStartTime, formData.duration);
    setFormData(prev => ({
      ...prev,
      startTime: newStartTime,
      endTime: newEndTime
    }));
  };

  const handleDurationChange = (newDuration: string) => {
    const newEndTime = calculateEndTime(formData.startTime, newDuration);
    setFormData(prev => ({
      ...prev,
      duration: newDuration,
      endTime: newEndTime
    }));
  };

  const handleSave = () => {
    if (!timeSlot) return;

    // Validation
    if (!formData.startTime || !formData.endTime || !formData.date) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    const updates = {
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      duration: formData.duration,
      available: formData.available
    };

    onUpdate(timeSlot.id, updates);
    
    toast({
      title: "Time Slot Updated",
      description: "Your availability has been successfully updated.",
    });
    
    onOpenChange(false);
  };

  const handleDelete = () => {
    if (!timeSlot) return;
    
    onDelete(timeSlot.id);
    
    toast({
      title: "Time Slot Deleted",
      description: "The time slot has been removed from your availability.",
    });
    
    onOpenChange(false);
  };

  const formatDisplayDate = (dateStr: string) => {
    try {
      return format(new Date(dateStr + 'T00:00:00'), 'EEEE, MMMM d, yyyy');
    } catch {
      return dateStr;
    }
  };

  if (!timeSlot) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]" data-testid="dialog-time-slot-edit">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Edit Time Slot
          </DialogTitle>
          <DialogDescription>
            Modify or delete this availability slot for your schedule.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          {/* Date Display */}
          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
            <Calendar className="h-4 w-4 text-muted" />
            <span className="text-sm font-medium">{formatDisplayDate(formData.date)}</span>
          </div>

          {/* Start Time */}
          <div className="grid gap-2">
            <Label htmlFor="start-time">Start Time</Label>
            <Select value={formData.startTime} onValueChange={handleStartTimeChange}>
              <SelectTrigger data-testid="select-start-time">
                <SelectValue placeholder="Select start time" />
              </SelectTrigger>
              <SelectContent>
                {TIME_OPTIONS.map((time) => (
                  <SelectItem key={time} value={time}>
                    {convertTo12Hour(time)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Duration */}
          <div className="grid gap-2">
            <Label htmlFor="duration">Duration</Label>
            <Select value={formData.duration} onValueChange={handleDurationChange}>
              <SelectTrigger data-testid="select-duration">
                <SelectValue placeholder="Select duration" />
              </SelectTrigger>
              <SelectContent>
                {DURATION_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* End Time Display */}
          <div className="grid gap-2">
            <Label>End Time</Label>
            <div className="p-2 bg-gray-50 rounded-md text-sm">
              {convertTo12Hour(formData.endTime)}
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="flex items-center space-x-2">
            <input
              id="available"
              type="checkbox"
              checked={formData.available}
              onChange={(e) => setFormData(prev => ({ ...prev, available: e.target.checked }))}
              className="rounded"
              data-testid="checkbox-available"
            />
            <Label htmlFor="available" className="text-sm">
              Available for booking
            </Label>
          </div>
        </div>

        <DialogFooter className="flex justify-between">
          <Button 
            variant="destructive" 
            onClick={handleDelete}
            className="flex items-center gap-2"
            data-testid="button-delete-slot"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              data-testid="button-save-slot"
            >
              Save Changes
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
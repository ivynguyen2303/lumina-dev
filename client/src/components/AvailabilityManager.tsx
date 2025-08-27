import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { useLocalStore } from '@/store/localStore';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarIcon, Clock, Plus, Trash2, Edit } from 'lucide-react';
import { format } from 'date-fns';

const timeSlotSchema = z.object({
  date: z.date({
    required_error: "Please select a date.",
  }),
  slotType: z.enum(['3hour', 'custom'], {
    required_error: "Please select slot type."
  }),
  // For 3-hour slots
  timeBlock: z.string().optional(),
  // For custom slots
  startHour: z.string().optional(),
  startPeriod: z.enum(['AM', 'PM']).optional(),
  endHour: z.string().optional(),
  endPeriod: z.enum(['AM', 'PM']).optional(),
  repeat: z.enum(['none', 'daily', 'weekly', 'biweekly', 'monthly']),
  endDate: z.date().optional()
}).refine((data) => {
  if (data.slotType === '3hour') {
    return data.timeBlock !== undefined && data.timeBlock !== '';
  }
  if (data.slotType === 'custom') {
    return data.startHour && data.startPeriod && data.endHour && data.endPeriod;
  }
  return false;
}, {
  message: "Please fill in all required fields for the selected slot type",
  path: ["slotType"]
});

type TimeSlotFormData = z.infer<typeof timeSlotSchema>;

export function AvailabilityManager() {
  const { inspectorProfile, updateInspectorProfile } = useLocalStore();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<string | null>(null);
  const [clearAllDialogOpen, setClearAllDialogOpen] = useState(false);

  const form = useForm<TimeSlotFormData>({
    resolver: zodResolver(timeSlotSchema),
    defaultValues: {
      date: undefined,
      slotType: '3hour',
      timeBlock: '',
      startHour: '',
      startPeriod: 'AM',
      endHour: '',
      endPeriod: 'AM',
      repeat: 'none',
      endDate: undefined
    }
  });

  const timeSlots = inspectorProfile.availability?.timeSlots || [];

  // 3-hour time block options
  const threeHourBlocks = [
    { value: '06:00-09:00', label: '6:00 AM - 9:00 AM (Early Morning)' },
    { value: '08:00-11:00', label: '8:00 AM - 11:00 AM (Morning)' },
    { value: '10:00-13:00', label: '10:00 AM - 1:00 PM (Late Morning)' },
    { value: '12:00-15:00', label: '12:00 PM - 3:00 PM (Afternoon)' },
    { value: '14:00-17:00', label: '2:00 PM - 5:00 PM (Late Afternoon)' },
    { value: '16:00-19:00', label: '4:00 PM - 7:00 PM (Evening)' }
  ];

  const watchSlotType = form.watch('slotType');

  const convertTo24Hour = (hour: string, period: 'AM' | 'PM') => {
    const hourNum = parseInt(hour);
    if (period === 'AM') {
      return hourNum === 12 ? '00:00' : `${hourNum.toString().padStart(2, '0')}:00`;
    } else {
      return hourNum === 12 ? '12:00' : `${(hourNum + 12).toString().padStart(2, '0')}:00`;
    }
  };

  const convertTo12Hour = (time: string) => {
    const [hour, minute] = time.split(':');
    const hourNum = parseInt(hour);
    if (hourNum === 0) return { hour: '12', period: 'AM' };
    if (hourNum < 12) return { hour: hourNum.toString(), period: 'AM' };
    if (hourNum === 12) return { hour: '12', period: 'PM' };
    return { hour: (hourNum - 12).toString(), period: 'PM' };
  };

  const generateRecurringSlots = (data: TimeSlotFormData) => {
    let startTime: string, endTime: string;
    
    if (data.slotType === '3hour' && data.timeBlock) {
      const [start, end] = data.timeBlock.split('-');
      startTime = start;
      endTime = end;
    } else if (data.slotType === 'custom' && data.startHour && data.startPeriod && data.endHour && data.endPeriod) {
      startTime = convertTo24Hour(data.startHour, data.startPeriod);
      endTime = convertTo24Hour(data.endHour, data.endPeriod);
    } else {
      throw new Error('Invalid slot configuration');
    }

    const slots = [];
    let currentDate = new Date(data.date);
    const endDate = data.endDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // Default 3 months
    
    while (currentDate <= endDate) {
      slots.push({
        id: `slot_${Date.now()}_${currentDate.getTime()}_${Math.random().toString(36).substr(2, 5)}`,
        date: format(currentDate, 'yyyy-MM-dd'),
        startTime,
        endTime,
        available: true,
        duration: data.slotType === '3hour' ? '3 hours' : 'custom'
      });
      
      // Calculate next occurrence based on repeat type
      switch (data.repeat) {
        case 'daily':
          currentDate.setDate(currentDate.getDate() + 1);
          break;
        case 'weekly':
          currentDate.setDate(currentDate.getDate() + 7);
          break;
        case 'biweekly':
          currentDate.setDate(currentDate.getDate() + 14);
          break;
        case 'monthly':
          currentDate.setMonth(currentDate.getMonth() + 1);
          break;
        default:
          // 'none' - only create one slot
          break;
      }
      
      // Prevent infinite loop for 'none' repeat
      if (data.repeat === 'none') break;
    }
    
    return slots;
  };

  const addTimeSlot = (data: TimeSlotFormData) => {
    const newSlots = generateRecurringSlots(data);
    const updatedTimeSlots = [...timeSlots, ...newSlots];
    
    updateInspectorProfile({
      availability: {
        ...inspectorProfile.availability,
        nextAvailable: inspectorProfile.availability?.nextAvailable || 'This week',
        responseTime: inspectorProfile.availability?.responseTime || 'Within 4 hours',
        timeSlots: updatedTimeSlots
      }
    });

    const slotCount = newSlots.length;
    const timeDisplay = data.slotType === '3hour' && data.timeBlock 
      ? data.timeBlock.split('-').map(t => {
          const [hour, min] = t.split(':');
          const h = parseInt(hour);
          return h === 0 ? '12:00 AM' : h < 12 ? `${h}:${min} AM` : h === 12 ? '12:00 PM' : `${h - 12}:${min} PM`;
        }).join(' - ')
      : `${data.startHour}:00 ${data.startPeriod}-${data.endHour}:00 ${data.endPeriod}`;

    toast({
      title: slotCount > 1 ? "Recurring Time Slots Added" : "Time Slot Added",
      description: slotCount > 1 
        ? `Added ${slotCount} ${data.repeat} slots starting ${format(data.date, 'MMM dd, yyyy')}`
        : `Added ${format(data.date, 'MMM dd, yyyy')} ${timeDisplay}${data.slotType === '3hour' ? ' (3-hour block)' : ''}`,
    });

    form.reset({
      date: undefined,
      slotType: '3hour',
      timeBlock: '',
      startHour: '',
      startPeriod: 'AM',
      endHour: '',
      endPeriod: 'AM',
      repeat: 'none',
      endDate: undefined
    });
    setDialogOpen(false);
  };

  const removeTimeSlot = (slotId: string) => {
    const updatedTimeSlots = timeSlots.filter(slot => slot.id !== slotId);
    
    updateInspectorProfile({
      availability: {
        ...inspectorProfile.availability,
        nextAvailable: inspectorProfile.availability?.nextAvailable || 'This week',
        responseTime: inspectorProfile.availability?.responseTime || 'Within 4 hours',
        timeSlots: updatedTimeSlots
      }
    });

    toast({
      title: "Time Slot Removed",
      description: "Time slot has been deleted from your availability",
    });
  };

  const toggleSlotAvailability = (slotId: string) => {
    const updatedTimeSlots = timeSlots.map(slot => 
      slot.id === slotId ? { ...slot, available: !slot.available } : slot
    );
    
    updateInspectorProfile({
      availability: {
        ...inspectorProfile.availability,
        nextAvailable: inspectorProfile.availability?.nextAvailable || 'This week',
        responseTime: inspectorProfile.availability?.responseTime || 'Within 4 hours',
        timeSlots: updatedTimeSlots
      }
    });

    const slot = timeSlots.find(s => s.id === slotId);
    toast({
      title: slot?.available ? "Slot Made Unavailable" : "Slot Made Available",
      description: `${slot?.date} ${slot?.startTime}-${slot?.endTime} is now ${slot?.available ? 'unavailable' : 'available'}`,
    });
  };

  const clearAllTimeSlots = () => {
    updateInspectorProfile({
      availability: {
        ...inspectorProfile.availability,
        nextAvailable: inspectorProfile.availability?.nextAvailable || 'This week',
        responseTime: inspectorProfile.availability?.responseTime || 'Within 4 hours',
        timeSlots: []
      }
    });

    toast({
      title: "All Time Slots Cleared",
      description: "All available time slots have been removed.",
    });

    setClearAllDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Quick Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="mr-2 h-5 w-5" />
            Availability Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="nextAvailable">Next Available</Label>
              <Input
                id="nextAvailable"
                value={inspectorProfile.availability?.nextAvailable || 'This week'}
                onChange={(e) => updateInspectorProfile({
                  availability: {
                    ...inspectorProfile.availability,
                    nextAvailable: e.target.value,
                    responseTime: inspectorProfile.availability?.responseTime || 'Within 4 hours',
                    timeSlots: timeSlots
                  }
                })}
                placeholder="e.g., This week, Tomorrow"
                data-testid="input-next-available"
              />
            </div>
            <div>
              <Label htmlFor="responseTime">Response Time</Label>
              <Input
                id="responseTime"
                value={inspectorProfile.availability?.responseTime || 'Within 4 hours'}
                onChange={(e) => updateInspectorProfile({
                  availability: {
                    ...inspectorProfile.availability,
                    nextAvailable: inspectorProfile.availability?.nextAvailable || 'This week',
                    responseTime: e.target.value,
                    timeSlots: timeSlots
                  }
                })}
                placeholder="e.g., Within 4 hours, Same day"
                data-testid="input-response-time"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Time Slots Management */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center">
              <CalendarIcon className="mr-2 h-5 w-5" />
              Available Time Slots
            </CardTitle>
            <div className="flex space-x-2">
              {timeSlots.length > 0 && (
                <AlertDialog open={clearAllDialogOpen} onOpenChange={setClearAllDialogOpen}>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      className="text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50"
                      data-testid="button-clear-all-slots"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Clear All
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear All Time Slots</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete all {timeSlots.length} time slots from your availability. 
                        This action cannot be undone. Are you sure you want to continue?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel data-testid="button-cancel-clear-all">
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={clearAllTimeSlots}
                        className="bg-red-600 hover:bg-red-700"
                        data-testid="button-confirm-clear-all"
                      >
                        Clear All Slots
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-time-slot">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Time Slot
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Time Slot</DialogTitle>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(addTimeSlot)} className="space-y-4">
                      {/* Date Selection */}
                      <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Date</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant={"outline"}
                                    className={`w-full pl-3 text-left font-normal ${!field.value && "text-muted-foreground"}`}
                                    data-testid="button-slot-date"
                                  >
                                    {field.value ? (
                                      format(field.value, "PPP")
                                    ) : (
                                      <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(date) =>
                                    date < new Date(new Date().setHours(0, 0, 0, 0))
                                  }
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Slot Type Selection */}
                      <FormField
                        control={form.control}
                        name="slotType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Slot Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-slot-type">
                                  <SelectValue placeholder="Choose slot type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="3hour">3-Hour Block (Recommended)</SelectItem>
                                <SelectItem value="custom">Custom Duration</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* 3-Hour Time Block Selection */}
                      {watchSlotType === '3hour' && (
                        <FormField
                          control={form.control}
                          name="timeBlock"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>3-Hour Time Block</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-time-block">
                                    <SelectValue placeholder="Choose a 3-hour time block" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {threeHourBlocks.map((block) => (
                                    <SelectItem key={block.value} value={block.value}>
                                      {block.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}

                      {/* Custom Time Selection */}
                      {watchSlotType === 'custom' && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-2">
                            <FormField
                              control={form.control}
                              name="startHour"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Start Hour</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-start-hour">
                                        <SelectValue placeholder="Hour" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      {Array.from({ length: 12 }, (_, i) => i + 1).map((hour) => (
                                        <SelectItem key={hour} value={hour.toString()}>
                                          {hour}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="startPeriod"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Period</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-start-period">
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="AM">AM</SelectItem>
                                      <SelectItem value="PM">PM</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <FormField
                              control={form.control}
                              name="endHour"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>End Hour</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-end-hour">
                                        <SelectValue placeholder="Hour" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      {Array.from({ length: 12 }, (_, i) => i + 1).map((hour) => (
                                        <SelectItem key={hour} value={hour.toString()}>
                                          {hour}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="endPeriod"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Period</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-end-period">
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="AM">AM</SelectItem>
                                      <SelectItem value="PM">PM</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      )}

                      {/* Repeat Options */}
                      <div className="space-y-4">
                        <FormField
                          control={form.control}
                          name="repeat"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Repeat</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-repeat">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="none">One time only</SelectItem>
                                  <SelectItem value="daily">Daily</SelectItem>
                                  <SelectItem value="weekly">Weekly</SelectItem>
                                  <SelectItem value="biweekly">Bi-weekly</SelectItem>
                                  <SelectItem value="monthly">Monthly</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {form.watch('repeat') !== 'none' && (
                          <FormField
                            control={form.control}
                            name="endDate"
                            render={({ field }) => (
                              <FormItem className="flex flex-col">
                                <FormLabel>Repeat Until (Optional)</FormLabel>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <FormControl>
                                      <Button
                                        variant={"outline"}
                                        className={`w-full pl-3 text-left font-normal ${!field.value && "text-muted-foreground"}`}
                                        data-testid="button-end-date"
                                      >
                                        {field.value ? (
                                          format(field.value, "PPP")
                                        ) : (
                                          <span>Select end date (default: 3 months)</span>
                                        )}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                      </Button>
                                    </FormControl>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                      mode="single"
                                      selected={field.value}
                                      onSelect={field.onChange}
                                      disabled={(date) =>
                                        date < new Date(new Date().setHours(0, 0, 0, 0))
                                      }
                                      initialFocus
                                    />
                                  </PopoverContent>
                                </Popover>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}
                      </div>
                      
                      <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel-slot">
                          Cancel
                        </Button>
                        <Button type="submit" data-testid="button-save-slot">Add Time Slot</Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {timeSlots.length === 0 ? (
            <div className="text-center py-8">
              <CalendarIcon className="mx-auto h-12 w-12 text-muted mb-4" />
              <h3 className="text-lg font-medium text-secondary mb-2">No time slots available</h3>
              <p className="text-muted mb-4">Add your available time slots so clients can book directly with you.</p>
              <Button onClick={() => setDialogOpen(true)} data-testid="button-add-first-slot">
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Time Slot
              </Button>
            </div>
          ) : (
            <div className="grid gap-3">
              {timeSlots.map((slot) => (
                <div
                  key={slot.id}
                  className={`flex items-center justify-between p-4 border rounded-lg ${
                    slot.available 
                      ? 'border-green-200 bg-green-50' 
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center">
                    <CalendarIcon className="h-4 w-4 text-muted mr-3" />
                    <div>
                      <div className="font-medium text-secondary">
                        {new Date(slot.date).toLocaleDateString('en-US', { 
                          weekday: 'short', 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </div>
                      <div className="text-sm text-muted">
                        {(() => {
                          const start = convertTo12Hour(slot.startTime);
                          const end = convertTo12Hour(slot.endTime);
                          return `${start.hour}:00 ${start.period} - ${end.hour}:00 ${end.period}`;
                        })()}
                        {(slot as any).duration === '3 hours' && (
                          <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">3hr</span>
                        )}
                      </div>
                    </div>
                    <Badge 
                      variant={slot.available ? "default" : "secondary"}
                      className={`ml-3 ${slot.available ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}
                    >
                      {slot.available ? 'Available' : 'Booked'}
                    </Badge>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleSlotAvailability(slot.id)}
                      className={`${slot.available ? 'hover:bg-orange-50' : 'hover:bg-green-50'}`}
                      data-testid={`button-toggle-${slot.id}`}
                    >
                      {slot.available ? 'Mark Unavailable' : 'Mark Available'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeTimeSlot(slot.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      data-testid={`button-delete-${slot.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
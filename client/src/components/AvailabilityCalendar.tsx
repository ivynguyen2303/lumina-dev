import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, addDays, addWeeks, addMonths, subDays, subWeeks, subMonths, isSameDay, isSameMonth, isToday } from 'date-fns';
import { TimeSlotEditDialog } from './TimeSlotEditDialog';

interface TimeSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  available: boolean;
  duration?: string;
}

interface AvailabilityCalendarProps {
  timeSlots: TimeSlot[];
  onSlotSelect?: (slotId: string) => void;
  onSlotToggle?: (slotId: string) => void;
  onSlotDelete?: (slotId: string) => void;
  onSlotUpdate?: (slotId: string, updates: Partial<TimeSlot>) => void;
  isInspector?: boolean;
  className?: string;
}

type ViewType = 'daily' | 'weekly' | 'monthly';

export function AvailabilityCalendar({ 
  timeSlots, 
  onSlotSelect, 
  onSlotToggle, 
  onSlotDelete,
  onSlotUpdate,
  isInspector = false,
  className = '' 
}: AvailabilityCalendarProps) {
  const [viewType, setViewType] = useState<ViewType>('weekly');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const convertTo12Hour = (time: string) => {
    const [hour, minute] = time.split(':');
    const hourNum = parseInt(hour);
    if (hourNum === 0) return '12:00 AM';
    if (hourNum < 12) return `${hourNum}:${minute} AM`;
    if (hourNum === 12) return '12:00 PM';
    return `${hourNum - 12}:${minute} PM`;
  };

  const getDateRange = useMemo(() => {
    switch (viewType) {
      case 'daily':
        return { start: currentDate, end: currentDate };
      case 'weekly':
        return { 
          start: startOfWeek(currentDate, { weekStartsOn: 0 }), 
          end: endOfWeek(currentDate, { weekStartsOn: 0 }) 
        };
      case 'monthly':
        return { 
          start: startOfMonth(currentDate), 
          end: endOfMonth(currentDate) 
        };
      default:
        return { start: currentDate, end: currentDate };
    }
  }, [currentDate, viewType]);

  const daysInView = useMemo(() => {
    return eachDayOfInterval(getDateRange);
  }, [getDateRange]);

  const getSlotsForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return timeSlots.filter(slot => slot.date === dateStr);
  };

  const handleSlotUpdate = (slotId: string, updates: Partial<TimeSlot>) => {
    onSlotUpdate?.(slotId, updates);
  };

  const handleSlotDelete = (slotId: string) => {
    onSlotDelete?.(slotId);
  };

  const navigatePrevious = () => {
    switch (viewType) {
      case 'daily':
        setCurrentDate(prev => subDays(prev, 1));
        break;
      case 'weekly':
        setCurrentDate(prev => subWeeks(prev, 1));
        break;
      case 'monthly':
        setCurrentDate(prev => subMonths(prev, 1));
        break;
    }
  };

  const navigateNext = () => {
    switch (viewType) {
      case 'daily':
        setCurrentDate(prev => addDays(prev, 1));
        break;
      case 'weekly':
        setCurrentDate(prev => addWeeks(prev, 1));
        break;
      case 'monthly':
        setCurrentDate(prev => addMonths(prev, 1));
        break;
    }
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getViewTitle = () => {
    switch (viewType) {
      case 'daily':
        return format(currentDate, 'EEEE, MMMM d, yyyy');
      case 'weekly':
        return `${format(getDateRange.start, 'MMM d')} - ${format(getDateRange.end, 'MMM d, yyyy')}`;
      case 'monthly':
        return format(currentDate, 'MMMM yyyy');
    }
  };

  const renderDayView = () => {
    const daySlots = getSlotsForDate(currentDate);
    
    return (
      <div className="space-y-4">
        <div className="text-center py-4">
          <h3 className="text-lg font-medium text-secondary mb-2">
            {format(currentDate, 'EEEE, MMMM d, yyyy')}
          </h3>
          {daySlots.length === 0 ? (
            <p className="text-muted">No time slots scheduled for this day</p>
          ) : (
            <p className="text-sm text-muted">{daySlots.length} time slot{daySlots.length !== 1 ? 's' : ''} available</p>
          )}
        </div>
        
        <div className="grid gap-3">
          {daySlots
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
            .map(slot => (
            <div
              key={slot.id}
              className={`flex items-center justify-between p-4 border rounded-lg transition-colors ${
                slot.available 
                  ? 'border-green-200 bg-green-50 hover:border-green-300' 
                  : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex items-center">
                <Clock className="h-4 w-4 text-muted mr-3" />
                <div>
                  <div className="font-medium text-secondary">
                    {convertTo12Hour(slot.startTime)} - {convertTo12Hour(slot.endTime)}
                  </div>
                  <div className="text-sm text-muted flex items-center">
                    {slot.duration === '3 hours' && (
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded font-medium mr-2">3hr Block</span>
                    )}
                    <Badge variant={slot.available ? "default" : "secondary"}>
                      {slot.available ? 'Available' : 'Booked'}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-2">
                {isInspector ? (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedSlot(slot);
                        setShowEditDialog(true);
                      }}
                      className="hover:bg-blue-50"
                      data-testid={`button-edit-${slot.id}`}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSlotToggle?.(slot.id)}
                      className={`${slot.available ? 'hover:bg-orange-50' : 'hover:bg-green-50'}`}
                      data-testid={`button-toggle-${slot.id}`}
                    >
                      {slot.available ? 'Mark Unavailable' : 'Mark Available'}
                    </Button>
                  </>
                ) : (
                  slot.available && (
                    <Button
                      size="sm"
                      onClick={() => onSlotSelect?.(slot.id)}
                      className="bg-primary hover:bg-blue-700 text-white"
                      data-testid={`button-book-${slot.id}`}
                    >
                      Request this time
                    </Button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
    const weekDays = daysInView;
    
    return (
      <div className="grid grid-cols-7 gap-4">
        {weekDays.map(day => {
          const daySlots = getSlotsForDate(day);
          const availableSlots = daySlots.filter(slot => slot.available);
          
          return (
            <div key={day.toISOString()} className="min-h-[200px]">
              <div className={`text-center p-2 mb-2 rounded ${
                isToday(day) ? 'bg-primary text-white' : 'bg-gray-50'
              }`}>
                <div className="text-sm font-medium">{format(day, 'EEE')}</div>
                <div className="text-lg">{format(day, 'd')}</div>
              </div>
              
              <div className="space-y-1">
                {daySlots.slice(0, 3).map(slot => (
                  <div
                    key={slot.id}
                    className={`text-xs p-2 rounded cursor-pointer transition-colors ${
                      slot.available 
                        ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                        : 'bg-gray-100 text-gray-600'
                    }`}
                    onClick={() => {
                      if (isInspector) {
                        setSelectedSlot(slot);
                        setShowEditDialog(true);
                      } else if (slot.available) {
                        onSlotSelect?.(slot.id);
                      }
                    }}
                    data-testid={`slot-${slot.id}`}
                  >
                    <div className="font-medium">
                      {convertTo12Hour(slot.startTime)}
                    </div>
                    {slot.duration === '3 hours' && (
                      <div className="text-xs">3hr</div>
                    )}
                  </div>
                ))}
                
                {daySlots.length > 3 && (
                  <div className="text-xs text-muted text-center p-1">
                    +{daySlots.length - 3} more
                  </div>
                )}
                
                {daySlots.length === 0 && (
                  <div className="text-xs text-muted text-center p-2">
                    No slots
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

    return (
      <div>
        {/* Week header */}
        <div className="grid grid-cols-7 gap-4 mb-4">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-sm font-medium text-muted p-2">
              {day}
            </div>
          ))}
        </div>
        
        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-4">
          {calendarDays.map(day => {
            const daySlots = getSlotsForDate(day);
            const availableSlots = daySlots.filter(slot => slot.available);
            const isCurrentMonth = isSameMonth(day, currentDate);
            
            return (
              <div 
                key={day.toISOString()} 
                className={`min-h-[100px] p-2 border rounded-lg ${
                  !isCurrentMonth ? 'bg-gray-50 text-gray-400' : 'bg-white'
                } ${isToday(day) ? 'ring-2 ring-primary' : ''}`}
              >
                <div className={`text-sm mb-1 ${
                  isToday(day) ? 'font-bold text-primary' : 'text-secondary'
                }`}>
                  {format(day, 'd')}
                </div>
                
                {isCurrentMonth && (
                  <div className="space-y-1">
                    {availableSlots.slice(0, 2).map(slot => (
                      <div
                        key={slot.id}
                        className="text-xs p-1 bg-green-100 text-green-800 rounded cursor-pointer hover:bg-green-200"
                        onClick={() => {
                          setCurrentDate(day);
                          setViewType('daily');
                          if (isInspector) {
                            setSelectedSlot(slot);
                            setShowEditDialog(true);
                          } else if (slot.available) {
                            onSlotSelect?.(slot.id);
                          }
                        }}
                        data-testid={`slot-${slot.id}`}
                      >
                        {convertTo12Hour(slot.startTime)}
                      </div>
                    ))}
                    
                    {daySlots.length > 2 && (
                      <div className="text-xs text-muted">
                        +{daySlots.length - 2}
                      </div>
                    )}
                    
                    {daySlots.length > 0 && daySlots.length <= 2 && (
                      <div className="text-xs text-center">
                        <span className="inline-block w-2 h-2 bg-green-400 rounded-full"></span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center">
            <CalendarIcon className="mr-2 h-5 w-5" />
            Availability Calendar
          </CardTitle>
          
          <div className="flex items-center space-x-2">
            <Select value={viewType} onValueChange={(value: ViewType) => setViewType(value)}>
              <SelectTrigger className="w-32" data-testid="select-view-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" onClick={goToToday} data-testid="button-today">
              Today
            </Button>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={navigatePrevious}
              data-testid="button-previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-lg font-medium text-secondary min-w-[200px] text-center">
              {getViewTitle()}
            </h2>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={navigateNext}
              data-testid="button-next"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="text-sm text-muted">
            {timeSlots.filter(slot => slot.available).length} available slots
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {viewType === 'daily' && renderDayView()}
        {viewType === 'weekly' && renderWeekView()}
        {viewType === 'monthly' && renderMonthView()}
      </CardContent>
      
      {isInspector && (
        <TimeSlotEditDialog
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          timeSlot={selectedSlot}
          onUpdate={handleSlotUpdate}
          onDelete={handleSlotDelete}
        />
      )}
    </Card>
  );
}
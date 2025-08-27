import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/auth/AuthProvider";
import { useToast } from "@/hooks/use-toast";
import { 
  Star, 
  Briefcase, 
  Tag, 
  Shield, 
  CheckCircle, 
  Mail, 
  Phone, 
  Clock,
  ExternalLink,
  Calendar,
  FileText,
  MapPin,
  Home,
  User,
  Key,
  Calculator
} from "lucide-react";
import { useLocalStore, type InspectorProfile } from "@/store/localStore";
import { AvailabilityCalendar } from '@/components/AvailabilityCalendar';
import { format } from 'date-fns';


const bookingSchema = z.object({
  // Client Information
  clientName: z.string().min(1, 'Name is required'),
  clientEmail: z.string().email('Valid email is required'),
  clientPhone: z.string().min(1, 'Phone number is required'),
  mailingAddress: z.string().min(1, 'Mailing address is required'),
  preferredContact: z.enum(['phone', 'email', 'text'], {
    required_error: 'Preferred contact method is required'
  }),
  
  // Property Information
  propertyAddress: z.string().min(1, 'Property address is required'),
  cityZip: z.string().min(1, 'City and ZIP code are required'),
  propertyType: z.enum(['single-family', 'condo', 'townhome', 'multi-unit', 'other'], {
    required_error: 'Property type is required'
  }),
  propertyTypeOther: z.string().optional(),
  multiUnitCount: z.number().optional(),
  sqft: z.number().optional(),
  yearBuilt: z.number().optional(),
  occupancy: z.enum(['vacant', 'occupied'], {
    required_error: 'Occupancy status is required'
  }),
  utilitiesOn: z.enum(['yes', 'no'], {
    required_error: 'Utilities status is required'
  }),
  
  // Transaction Details
  clientRole: z.enum(['buyer', 'seller', 'realtor', 'other'], {
    required_error: 'Client role is required'
  }),
  clientRoleOther: z.string().optional(),
  realEstateAgent: z.string().optional(),
  agentContact: z.string().optional(),
  escrowDeadline: z.string().optional(),
  contingencyEnds: z.string().optional(),
  
  // Services Requested
  generalInspection: z.boolean().default(true),
  termiteInspection: z.boolean().default(false),
  sewerScope: z.boolean().default(false),
  roofInspection: z.boolean().default(false),
  poolInspection: z.boolean().default(false),
  moldTesting: z.boolean().default(false),
  radonTesting: z.boolean().default(false),
  thermalImaging: z.boolean().default(false),
  otherServices: z.string().optional(),
  
  // Access & Logistics
  accessInstructions: z.string().optional(),
  petsOnProperty: z.enum(['yes', 'no'], {
    required_error: 'Pet information is required'
  }),
  petDetails: z.string().optional(),
  specialInstructions: z.string().optional(),
  
  // Legacy fields for compatibility (optional for time slot bookings)
  preferredDate: z.string().optional(),
  altDate: z.string().optional(),
  beds: z.number().min(0, 'Beds must be 0 or greater'),
  baths: z.number().min(0, 'Baths must be 0 or greater'),
  notes: z.string().optional(),
  budget: z.number().optional()
});

type BookingFormData = z.infer<typeof bookingSchema>;

export default function InspectorProfile() {
  const [match, params] = useRoute("/inspectors/:id");
  const [inspector, setInspector] = useState<InspectorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { getInspectorProfileByEmail, createBookingFromTimeSlot } = useLocalStore();
  const { user } = useAuth();
  const { toast } = useToast();

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      // Client Information
      clientName: user?.name || '',
      clientEmail: user?.email || '',
      clientPhone: user?.phone || '',
      mailingAddress: '',
      preferredContact: 'email',
      
      // Property Information
      propertyAddress: '',
      cityZip: '',
      propertyType: 'single-family',
      propertyTypeOther: '',
      multiUnitCount: undefined,
      sqft: undefined,
      yearBuilt: undefined,
      occupancy: 'vacant',
      utilitiesOn: 'yes',
      
      // Transaction Details
      clientRole: 'buyer',
      clientRoleOther: '',
      realEstateAgent: '',
      agentContact: '',
      escrowDeadline: '',
      contingencyEnds: '',
      
      // Services
      generalInspection: true,
      termiteInspection: false,
      sewerScope: false,
      roofInspection: false,
      poolInspection: false,
      moldTesting: false,
      radonTesting: false,
      thermalImaging: false,
      otherServices: '',
      
      // Access & Logistics
      accessInstructions: '',
      petsOnProperty: 'no',
      petDetails: '',
      specialInstructions: '',
      
      // Legacy fields
      preferredDate: '',
      altDate: '',
      beds: 3,
      baths: 2,
      notes: '',
      budget: undefined
    }
  });

  // Update form when user data loads
  useEffect(() => {
    if (user) {
      form.setValue('clientName', user.name || '');
      form.setValue('clientEmail', user.email || '');
      form.setValue('clientPhone', user.phone || '');
    }
  }, [user, form]);

  useEffect(() => {
    if (!match || !params?.id) return;

    // Find real inspector profile by email
    const foundInspector = getInspectorProfileByEmail(decodeURIComponent(params.id || ''));
    
    setInspector(foundInspector || null);
    setLoading(false);
  }, [match, params?.id, getInspectorProfileByEmail]);

  const handleTimeSlotSelect = (timeSlotId: string) => {
    console.log('🎯 [SLOT SELECT] User clicked on time slot:', timeSlotId);
    console.log('🎯 [SLOT SELECT] Current user:', { email: user?.email, role: user?.role });
    console.log('🎯 [SLOT SELECT] Inspector ID from params:', params?.id);
    
    if (!user) {
      console.log('🎯 [SLOT SELECT] No user found, showing login required');
      toast({
        title: "Login Required",
        description: "Please log in to book an inspection",
        variant: "destructive"
      });
      return;
    }
    
    if (user.role !== 'client') {
      console.log('🎯 [SLOT SELECT] User is not a client, role:', user.role);
      toast({
        title: "Client Account Required",
        description: "Only client accounts can book inspections",
        variant: "destructive"
      });
      return;
    }

    console.log('🎯 [SLOT SELECT] Setting selected time slot and opening dialog');
    setSelectedTimeSlot(timeSlotId);
    setDialogOpen(true);
  };

  const onSubmitBooking = async (data: BookingFormData) => {
    if (!selectedTimeSlot || !params?.id) return;

    console.log('🎯 [BOOKING] Starting time slot booking with:', {
      selectedTimeSlot,
      inspectorId: decodeURIComponent(params.id || ''),
      clientData: data.clientName
    });

    try {
      const requestId = createBookingFromTimeSlot(selectedTimeSlot, decodeURIComponent(params.id || ''), {
        name: data.clientName,
        email: data.clientEmail,
        phone: data.clientPhone,
        address: data.propertyAddress,
        cityZip: data.cityZip,
        propertyType: data.propertyType === 'single-family' ? 'House' : 
                     data.propertyType === 'townhome' ? 'Townhome' :
                     data.propertyType === 'condo' ? 'Condo' : 'House' as 'House' | 'Townhome' | 'Condo',
        beds: data.beds,
        baths: data.baths,
        sqft: data.sqft,
        notes: data.notes || ''
      });

      console.log('🎯 [BOOKING] Successfully created time slot booking with ID:', requestId);

      toast({
        title: "Booking Requested!",
        description: "Your inspection request has been sent directly to the inspector for this specific time slot.",
      });

      setDialogOpen(false);
      setSelectedTimeSlot(null);
      form.reset();
      
      // Refresh inspector data to show updated availability
      const updatedInspector = getInspectorProfileByEmail(decodeURIComponent(params.id || ''));
      setInspector(updatedInspector || null);
    } catch (error) {
      console.error('🎯 [BOOKING] Error creating time slot booking:', error);
      toast({
        title: "Booking Failed",
        description: error instanceof Error ? error.message : "Failed to create booking",
        variant: "destructive"
      });
    }
  };

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const stars = [];

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />);
    }

    if (hasHalfStar) {
      stars.push(<Star key="half" className="h-4 w-4 fill-yellow-400/50 text-yellow-400" />);
    }

    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="h-4 w-4 text-gray-300" />);
    }

    return stars;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center" data-testid="text-loading">Loading inspector profile...</div>
        </div>
      </div>
    );
  }

  if (!inspector) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center" data-testid="text-not-found">Inspector not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Profile Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Header */}
            <Card className="bg-white rounded-xl shadow-lg">
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
                  <img 
                    src={inspector.image || "/attached_assets/image_1756253709508.png"} 
                    alt={`${inspector.displayName} Profile Photo`} 
                    className="w-32 h-32 rounded-full object-cover border-4 border-gray-200 bg-gray-100"
                    data-testid="img-inspector-profile"
                    onError={(e) => {
                      e.currentTarget.src = "/attached_assets/image_1756253709508.png";
                    }}
                  />
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold text-secondary mb-2" data-testid="text-inspector-name">
                      {inspector.displayName}
                    </h1>
                    <p className="text-muted mb-2" data-testid="text-inspector-location">
                      {inspector.location || 'San Francisco, CA'}
                    </p>
                    <div className="flex items-center mb-3">
                      <div className="flex mr-2">
                        {renderStars(inspector.rating || 5.0)}
                      </div>
                      <span className="text-secondary font-medium" data-testid="text-inspector-rating">
                        {inspector.rating || 5.0}
                      </span>
                      <span className="text-muted ml-1" data-testid="text-inspector-reviews">
                        ({inspector.reviewCount || 0} reviews)
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center text-muted">
                        <Briefcase className="mr-1 h-4 w-4" />
                        <span data-testid="text-inspector-experience">{inspector.yearsExperience || 1} years</span>
                      </div>
                      <div className="flex items-center text-muted">
                        <Tag className="mr-1 h-4 w-4" />
                        <span data-testid="text-inspector-certification">{inspector.certifications?.[0] || 'State Licensed'}</span>
                      </div>
                      <div className="flex items-center text-accent">
                        <Shield className="mr-1 h-4 w-4" />
                        <span>Insured & Bonded</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bio and Specialties */}
            <Card className="bg-white rounded-xl shadow-lg">
              <CardContent className="p-8">
                <h2 className="text-2xl font-semibold text-secondary mb-4" data-testid="text-about-title">About</h2>
                <p className="text-muted mb-6" data-testid="text-inspector-bio">
                  {inspector.bio || 'Professional home inspector with expertise in residential property assessments.'}
                </p>
                
                <h3 className="text-lg font-semibold text-secondary mb-3" data-testid="text-service-areas-title">Service Areas</h3>
                <div className="flex flex-wrap gap-2 mb-6">
                  {inspector.serviceAreas.map((area, index) => (
                    <Badge key={index} variant="secondary" className="bg-gray-100 text-secondary" data-testid={`badge-service-area-${index}`}>
                      {area}
                    </Badge>
                  ))}
                </div>
                
                <h3 className="text-lg font-semibold text-secondary mb-3" data-testid="text-specialties-title">Specialties</h3>
                <div className="grid md:grid-cols-2 gap-3">
                  {inspector.specialties.map((specialty, index) => (
                    <div key={index} className="flex items-center text-muted" data-testid={`specialty-${index}`}>
                      <CheckCircle className="text-accent mr-2 h-4 w-4" />
                      {specialty}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Availability Info */}
            <Card className="bg-white rounded-xl shadow-lg">
              <CardContent className="p-8">
                <h2 className="text-2xl font-semibold text-secondary mb-6" data-testid="text-availability-title">Availability</h2>
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="text-center p-6 bg-green-50 border border-green-200 rounded-lg">
                    <div className="text-2xl font-bold text-green-700 mb-2">{inspector.availability?.nextAvailable || 'This week'}</div>
                    <div className="text-green-600">Next Available</div>
                  </div>
                  <div className="text-center p-6 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="text-2xl font-bold text-blue-700 mb-2">{inspector.availability?.responseTime || 'Within 4 hours'}</div>
                    <div className="text-blue-600">Response Time</div>
                  </div>
                </div>

                {/* Time Slots Calendar */}
                {inspector.availability?.timeSlots && inspector.availability.timeSlots.length > 0 ? (
                  <div className="mt-6">
                    <AvailabilityCalendar
                      timeSlots={inspector.availability.timeSlots.filter(slot => slot.available)}
                      onSlotSelect={handleTimeSlotSelect}
                      isInspector={false}
                    />
                  </div>
                ) : (
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-muted text-center">
                      <Clock className="inline mr-1 h-4 w-4" />
                      Schedule an inspection by contacting {inspector.displayName} directly
                    </p>
                  </div>
                )}

                {/* Booking Dialog */}
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Request Inspection</DialogTitle>
                      {selectedTimeSlot && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                          <div className="flex items-center space-x-2 text-green-800">
                            <Calendar className="h-5 w-5" />
                            <div>
                              <p className="font-semibold">Selected Time Slot</p>
                              {(() => {
                                const slot = inspector?.availability?.timeSlots?.find(s => s.id === selectedTimeSlot);
                                if (slot) {
                                  const convertTo12Hour = (time: string) => {
                                    const [hour, minute] = time.split(':');
                                    const hourNum = parseInt(hour);
                                    if (hourNum === 0) return '12:00 AM';
                                    if (hourNum < 12) return `${hourNum}:${minute} AM`;
                                    if (hourNum === 12) return '12:00 PM';
                                    return `${hourNum - 12}:${minute} PM`;
                                  };
                                  const formatDate = (dateStr: string) => {
                                    try {
                                      return format(new Date(dateStr + 'T00:00:00'), 'EEEE, MMMM d, yyyy');
                                    } catch {
                                      return dateStr;
                                    }
                                  };
                                  return (
                                    <p className="text-sm">
                                      {formatDate(slot.date)} at {convertTo12Hour(slot.startTime)} - {convertTo12Hour(slot.endTime)}
                                      {slot.duration === '3 hours' && (
                                        <span className="ml-2 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">3hr Block</span>
                                      )}
                                    </p>
                                  );
                                }
                                return <p className="text-sm">Time slot selected</p>;
                              })()}
                            </div>
                          </div>
                        </div>
                      )}
                    </DialogHeader>
                    <Form {...form}>
                      <form onSubmit={(e) => {
                        console.log('🎯 [FORM] Form submit event triggered');
                        console.log('🎯 [FORM] Form errors:', form.formState.errors);
                        console.log('🎯 [FORM] Form valid:', form.formState.isValid);
                        const handler = form.handleSubmit(
                          (data) => {
                            console.log('🎯 [FORM] Form validation passed, calling onSubmitBooking');
                            onSubmitBooking(data);
                          },
                          (errors) => {
                            console.log('🎯 [FORM] Form validation failed:', errors);
                          }
                        );
                        return handler(e);
                      }} className="space-y-8">
                        
                        {/* Client Information Section */}
                        <div className="space-y-4">
                          <div className="flex items-center space-x-2 mb-4">
                            <User className="h-5 w-5 text-primary" />
                            <h3 className="text-lg font-semibold text-primary">Client Information</h3>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="clientName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Full Name</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="clientEmail"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Email Address</FormLabel>
                                  <FormControl>
                                    <Input type="email" {...field} readOnly className="bg-gray-50" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="clientPhone"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Phone Number</FormLabel>
                                  <FormControl>
                                    <Input {...field} placeholder="(555) 123-4567" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="preferredContact"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Preferred Contact Method</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="phone">Phone</SelectItem>
                                      <SelectItem value="email">Email</SelectItem>
                                      <SelectItem value="text">Text</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={form.control}
                            name="mailingAddress"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Mailing Address</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="456 Oak Street, San Francisco, CA 94102" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        {/* Property Information Section */}
                        <div className="space-y-4">
                          <div className="flex items-center space-x-2 mb-4">
                            <Home className="h-5 w-5 text-primary" />
                            <h3 className="text-lg font-semibold text-primary">Property Information</h3>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="propertyAddress"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Property Address</FormLabel>
                                  <FormControl>
                                    <Input {...field} placeholder="123 Main Street" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="cityZip"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>City & ZIP Code</FormLabel>
                                  <FormControl>
                                    <Input {...field} placeholder="San Francisco, CA 94101" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-3 gap-4">
                            <FormField
                              control={form.control}
                              name="propertyType"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Property Type</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="single-family">Single Family</SelectItem>
                                      <SelectItem value="condo">Condo</SelectItem>
                                      <SelectItem value="townhome">Townhome</SelectItem>
                                      <SelectItem value="multi-unit">Multi-Unit</SelectItem>
                                      <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="beds"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Bedrooms</FormLabel>
                                  <FormControl>
                                    <Input type="number" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="baths"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Bathrooms</FormLabel>
                                  <FormControl>
                                    <Input type="number" step="0.5" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-3 gap-4">
                            <FormField
                              control={form.control}
                              name="sqft"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Square Feet (optional)</FormLabel>
                                  <FormControl>
                                    <Input type="number" {...field} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="yearBuilt"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Year Built (optional)</FormLabel>
                                  <FormControl>
                                    <Input type="number" {...field} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="occupancy"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Occupancy Status</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="vacant">Vacant</SelectItem>
                                      <SelectItem value="occupied">Occupied</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={form.control}
                            name="utilitiesOn"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Utilities On?</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="yes">Yes</SelectItem>
                                    <SelectItem value="no">No</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        {/* Services Requested Section */}
                        <div className="space-y-4">
                          <div className="flex items-center space-x-2 mb-4">
                            <Shield className="h-5 w-5 text-primary" />
                            <h3 className="text-lg font-semibold text-primary">Services Requested</h3>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-3">
                              <FormField
                                control={form.control}
                                name="generalInspection"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                      <FormLabel>General Inspection</FormLabel>
                                    </div>
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name="termiteInspection"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                      <FormLabel>Termite Inspection</FormLabel>
                                    </div>
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name="sewerScope"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                      <FormLabel>Sewer Scope</FormLabel>
                                    </div>
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name="roofInspection"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                      <FormLabel>Roof Inspection</FormLabel>
                                    </div>
                                  </FormItem>
                                )}
                              />
                            </div>
                            <div className="space-y-3">
                              <FormField
                                control={form.control}
                                name="poolInspection"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                      <FormLabel>Pool/Spa Inspection</FormLabel>
                                    </div>
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name="moldTesting"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                      <FormLabel>Mold Testing</FormLabel>
                                    </div>
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name="radonTesting"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                      <FormLabel>Radon Testing</FormLabel>
                                    </div>
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name="thermalImaging"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                    <FormControl>
                                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                      <FormLabel>Thermal Imaging</FormLabel>
                                    </div>
                                  </FormItem>
                                )}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Access & Special Instructions */}
                        <div className="space-y-4">
                          <div className="flex items-center space-x-2 mb-4">
                            <Key className="h-5 w-5 text-primary" />
                            <h3 className="text-lg font-semibold text-primary">Access & Instructions</h3>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="accessInstructions"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Access Instructions (optional)</FormLabel>
                                  <FormControl>
                                    <Textarea {...field} rows={3} placeholder="Lockbox code, key location, etc." />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="specialInstructions"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Special Instructions (optional)</FormLabel>
                                  <FormControl>
                                    <Textarea {...field} rows={3} placeholder="Areas of concern, special requests, etc." />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="petsOnProperty"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Pets on Property?</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="yes">Yes</SelectItem>
                                      <SelectItem value="no">No</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="clientRole"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Your Role</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="buyer">Buyer</SelectItem>
                                      <SelectItem value="seller">Seller</SelectItem>
                                      <SelectItem value="realtor">Realtor</SelectItem>
                                      <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>

                        <div className="flex justify-end space-x-4 pt-6">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDialogOpen(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            className="bg-primary hover:bg-blue-700"
                            onClick={() => {
                              console.log('🎯 [FORM SUBMIT] Request Inspection button clicked');
                              console.log('🎯 [FORM SUBMIT] Selected time slot:', selectedTimeSlot);
                              console.log('🎯 [FORM SUBMIT] Dialog open:', dialogOpen);
                              console.log('🎯 [FORM SUBMIT] Form values:', form.getValues());
                            }}
                          >
                            Request Inspection
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              {/* Contact Card */}
              <Card className="bg-white rounded-xl shadow-lg">
                <CardContent className="p-6">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-semibold text-secondary mb-2">Contact Inspector</h3>
                    <p className="text-muted">Get in touch for a personalized quote</p>
                  </div>
                  
                  <Button 
                    className="w-full bg-primary hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors mb-3"
                    data-testid="button-request-booking"
                    onClick={() => {
                      if (inspector?.email) {
                        window.location.href = `mailto:${inspector.email}?subject=Home Inspection Request&body=Hi ${inspector.displayName || inspector.name},%0D%0A%0D%0AI would like to schedule a home inspection. Please let me know your availability.%0D%0A%0D%0AThank you!`;
                      }
                    }}
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Contact Inspector
                  </Button>
                  <p className="text-xs text-muted text-center">
                    Contact directly via email or phone to schedule your inspection.
                  </p>
                </CardContent>
              </Card>

              {/* Contact Card */}
              <Card className="bg-white rounded-xl shadow-lg">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-secondary mb-4" data-testid="text-contact-title">Contact Information</h3>
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center mr-3">
                        <Mail className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm text-muted">Email</div>
                        <div className="text-secondary font-medium" data-testid="text-inspector-email">
                          {inspector.contact?.email || inspector.email}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-accent text-white rounded-full flex items-center justify-center mr-3">
                        <Phone className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm text-muted">Phone</div>
                        <div className="text-secondary font-medium" data-testid="text-inspector-phone">
                          {inspector.contact?.phone || inspector.phone || '(555) 123-4567'}
                        </div>
                      </div>
                    </div>
                    
                    <Separator className="my-4" />
                    <div className="text-xs text-muted">
                      <p className="mb-2">
                        <Clock className="inline mr-1 h-3 w-3" />
                        Response time: {inspector.availability?.responseTime || 'Within 4 hours'}
                      </p>
                      <p>
                        <Shield className="inline mr-1 h-3 w-3" />
                        {inspector.insurance || '$1M Professional Liability'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

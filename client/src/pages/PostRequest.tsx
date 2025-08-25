import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Header } from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useLocalStore } from '@/store/localStore';
import { useAuth } from '@/auth/AuthProvider';
import { FileText, MapPin, Calendar, Home, User, Briefcase, Shield, Key, Calculator } from 'lucide-react';
import { calculateInspectionPrice, formatPriceBreakdown } from '@/utils/priceCalculator';

const requestSchema = z.object({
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
  
  // Legacy fields for compatibility
  preferredDate: z.string().min(1, 'Preferred date is required'),
  altDate: z.string().optional(),
  beds: z.number().min(0, 'Beds must be 0 or greater'),
  baths: z.number().min(0, 'Baths must be 0 or greater'),
  notes: z.string().optional(),
  budget: z.number().optional()
});

type RequestFormData = z.infer<typeof requestSchema>;

export default function PostRequest() {
  const [, setLocation] = useLocation();
  const { addRequest } = useLocalStore();
  const { toast } = useToast();
  const { user } = useAuth();
  const [liveEstimate, setLiveEstimate] = useState<number>(0);

  const form = useForm<RequestFormData>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      // Client Information - with autofill for testing
      clientName: user?.name || 'John Doe',
      clientEmail: user?.email || 'john.doe@example.com',
      clientPhone: '(555) 123-4567',
      mailingAddress: '456 Oak Street, San Francisco, CA 94102',
      preferredContact: 'email',
      
      // Property Information - with autofill for testing
      propertyAddress: '123 Main Street',
      cityZip: 'San Francisco, CA 94101',
      propertyType: 'single-family',
      propertyTypeOther: '',
      multiUnitCount: undefined,
      sqft: 1850,
      yearBuilt: 1985,
      occupancy: 'vacant',
      utilitiesOn: 'yes',
      
      // Transaction Details - with autofill for testing
      clientRole: 'buyer',
      clientRoleOther: '',
      realEstateAgent: 'Sarah Johnson, ABC Realty',
      agentContact: 'sarah@abcrealty.com, (555) 987-6543',
      escrowDeadline: '2025-09-15',
      contingencyEnds: '2025-09-10',
      
      // Services - with realistic defaults
      generalInspection: true,
      termiteInspection: false,
      sewerScope: false,
      roofInspection: false,
      poolInspection: false,
      moldTesting: false,
      radonTesting: false,
      thermalImaging: false,
      otherServices: '',
      
      // Access & Logistics - with autofill for testing
      accessInstructions: 'Lockbox code: 5678 (on front door)',
      petsOnProperty: 'no',
      petDetails: '',
      specialInstructions: 'Please check electrical panel in basement and HVAC system in attic.',
      
      // Legacy fields
      preferredDate: '2025-09-05',
      altDate: '2025-09-06',
      beds: 3,
      baths: 2,
      notes: '',
      budget: 450
    }
  });

  // Update form when user data loads
  useEffect(() => {
    if (user) {
      form.setValue('clientName', user.name || '');
      form.setValue('clientEmail', user.email || '');
    }
  }, [user, form]);

  // Update live price estimate when form values change
  useEffect(() => {
    const subscription = form.watch((data) => {
      try {
        const estimate = calculateInspectionPrice({
          propertyType: data.propertyType || 'single-family',
          sqft: data.sqft,
          yearBuilt: data.yearBuilt,
          generalInspection: data.generalInspection || false,
          termiteInspection: data.termiteInspection || false,
          sewerScope: data.sewerScope || false,
          roofInspection: data.roofInspection || false,
          poolInspection: data.poolInspection || false,
          moldTesting: data.moldTesting || false,
          radonTesting: data.radonTesting || false,
          thermalImaging: data.thermalImaging || false,
          multiUnitCount: data.multiUnitCount
        });
        setLiveEstimate(estimate.total);
      } catch (error) {
        // Ignore errors during calculation updates
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const onSubmit = (data: RequestFormData) => {
    console.log('📝 [POST REQUEST] Form submitted');
    console.log('📝 [POST REQUEST] Form data:', data);
    
    try {
      // Calculate estimated pricing
      const priceEstimate = calculateInspectionPrice({
        propertyType: data.propertyType,
        sqft: data.sqft,
        yearBuilt: data.yearBuilt,
        generalInspection: data.generalInspection,
        termiteInspection: data.termiteInspection,
        sewerScope: data.sewerScope,
        roofInspection: data.roofInspection,
        poolInspection: data.poolInspection,
        moldTesting: data.moldTesting,
        radonTesting: data.radonTesting,
        thermalImaging: data.thermalImaging,
        multiUnitCount: data.multiUnitCount
      });

      const priceBreakdownText = formatPriceBreakdown(priceEstimate);
      
      console.log('📝 [POST REQUEST] Calling addRequest with data');
      const requestId = addRequest({
        status: 'open',
        type: 'open_request', // This is an open request visible to all inspectors
        client: {
          name: data.clientName,
          email: data.clientEmail,
          phone: data.clientPhone || ''
        },
        property: {
          address: data.propertyAddress,
          cityZip: data.cityZip,
          type: data.propertyType === 'single-family' ? 'House' : 
                data.propertyType === 'townhome' ? 'Townhome' :
                data.propertyType === 'condo' ? 'Condo' :
                data.propertyType === 'multi-unit' ? 'House' : 'House',
          beds: data.beds,
          baths: data.baths,
          sqft: data.sqft
        },
        schedule: {
          preferredDate: data.preferredDate,
          altDate: data.altDate
        },
        budget: data.budget,
        notes: `${data.notes || ''}

${priceBreakdownText}

COMPREHENSIVE DETAILS:
Client Role: ${data.clientRole}
Services: ${[
          data.generalInspection && 'General Inspection',
          data.termiteInspection && 'Termite/WDO',
          data.sewerScope && 'Sewer Scope',
          data.roofInspection && 'Roof Inspection',
          data.poolInspection && 'Pool/Spa',
          data.moldTesting && 'Mold Testing',
          data.radonTesting && 'Radon Testing',
          data.thermalImaging && 'Thermal Imaging',
          data.otherServices && `Other: ${data.otherServices}`
        ].filter(Boolean).join(', ')}
Property Year: ${data.yearBuilt || 'Unknown'}
Occupancy: ${data.occupancy}
Utilities: ${data.utilitiesOn}
Agent: ${data.realEstateAgent || 'None'}
Access: ${data.accessInstructions || 'TBD'}
Special Instructions: ${data.specialInstructions || 'None'}`
      });

      console.log('📝 [POST REQUEST] Request created with ID:', requestId);
      console.log('📝 [POST REQUEST] Checking localStorage after creation...');
      
      // Debug localStorage state
      const sharedRequests = localStorage.getItem('inspect_now_shared_requests');
      console.log('📝 [POST REQUEST] SharedRequests in localStorage:', sharedRequests);
      if (sharedRequests) {
        const parsed = JSON.parse(sharedRequests);
        console.log('📝 [POST REQUEST] Parsed requests count:', parsed.length);
      }

      toast({
        title: "Request Posted Successfully!",
        description: `Your request has been posted. Estimated cost: $${priceEstimate.total}`,
      });

      setLocation('/thanks');
    } catch (error) {
      console.error('📝 [POST REQUEST] Error creating request:', error);
      toast({
        title: "Error",
        description: "Failed to post request. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary mb-2" data-testid="text-post-request-title">
            Request an Inspection
          </h1>
          <p className="text-muted" data-testid="text-post-request-subtitle">
            Fill out the form below and licensed inspectors in your area will be able to see your request.
          </p>
        </div>

        <Card className="bg-white rounded-xl shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="mr-2 h-5 w-5" />
              Inspection Request Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Live Price Estimate */}
            {liveEstimate > 0 && (
              <div className="mb-8 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Calculator className="h-5 w-5 text-green-600 mr-2" />
                    <span className="text-sm font-medium text-green-800">Estimated Price</span>
                  </div>
                  <div className="text-2xl font-bold text-green-700">
                    ${liveEstimate}
                  </div>
                </div>
                <p className="text-xs text-green-600 mt-1">
                  *Price updates as you select services. Final pricing may vary based on property conditions.
                </p>
              </div>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* 1. CLIENT INFORMATION */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-secondary flex items-center">
                    <User className="mr-2 h-5 w-5" />
                    1. Client Information
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="clientName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name(s) *</FormLabel>
                          <FormControl>
                            <Input placeholder="Your full name" {...field} data-testid="input-client-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="clientPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number *</FormLabel>
                          <FormControl>
                            <Input placeholder="(555) 123-4567" {...field} data-testid="input-client-phone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="clientEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address *</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="your@email.com" {...field} data-testid="input-client-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="mailingAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mailing Address *</FormLabel>
                        <FormControl>
                          <Input placeholder="456 Oak Street, San Francisco, CA 94102" {...field} data-testid="input-mailing-address" />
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
                        <FormLabel>Preferred Contact Method *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-preferred-contact">
                              <SelectValue placeholder="Select preferred method" />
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

                {/* 2. PROPERTY INFORMATION */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-secondary flex items-center">
                    <Home className="mr-2 h-5 w-5" />
                    2. Property Information
                  </h3>
                  <FormField
                    control={form.control}
                    name="propertyAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Property Address *</FormLabel>
                        <FormControl>
                          <Input placeholder="123 Main Street" {...field} data-testid="input-property-address" />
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
                        <FormLabel>City / State / ZIP *</FormLabel>
                        <FormControl>
                          <Input placeholder="San Francisco, CA 94101" {...field} data-testid="input-city-zip" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="propertyType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Property Type *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-property-type">
                                <SelectValue placeholder="Select type" />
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
                    {form.watch('propertyType') === 'multi-unit' && (
                      <FormField
                        control={form.control}
                        name="multiUnitCount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Number of Units</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                min="2" 
                                placeholder="e.g., 4"
                                {...field} 
                                onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                                data-testid="input-multi-unit-count"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                    {form.watch('propertyType') === 'other' && (
                      <FormField
                        control={form.control}
                        name="propertyTypeOther"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Specify Other Type</FormLabel>
                            <FormControl>
                              <Input placeholder="Describe property type" {...field} data-testid="input-property-type-other" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  <div className="grid md:grid-cols-4 gap-4">
                    <FormField
                      control={form.control}
                      name="sqft"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Approx. Square Footage</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0" 
                              placeholder="e.g., 1850"
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                              data-testid="input-sqft"
                            />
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
                          <FormLabel>Year Built</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1800" 
                              max="2025" 
                              placeholder="e.g., 1985"
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                              data-testid="input-year-built"
                            />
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
                          <FormLabel>Occupancy *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-occupancy">
                                <SelectValue placeholder="Select" />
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
                    <FormField
                      control={form.control}
                      name="utilitiesOn"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Utilities On *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-utilities">
                                <SelectValue placeholder="Select" />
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
                </div>

                {/* 3. TRANSACTION DETAILS */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-secondary flex items-center">
                    <Briefcase className="mr-2 h-5 w-5" />
                    3. Transaction Details
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="clientRole"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Client Role *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-client-role">
                                <SelectValue placeholder="Select your role" />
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
                    {form.watch('clientRole') === 'other' && (
                      <FormField
                        control={form.control}
                        name="clientRoleOther"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Specify Other Role</FormLabel>
                            <FormControl>
                              <Input placeholder="Describe your role" {...field} data-testid="input-client-role-other" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="realEstateAgent"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Real Estate Agent (if applicable)</FormLabel>
                        <FormControl>
                          <Input placeholder="Sarah Johnson, ABC Realty" {...field} data-testid="input-real-estate-agent" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="agentContact"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Agent Phone/Email</FormLabel>
                        <FormControl>
                          <Input placeholder="sarah@abcrealty.com, (555) 987-6543" {...field} data-testid="input-agent-contact" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="escrowDeadline"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Escrow/Closing Deadline</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} data-testid="input-escrow-deadline" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="contingencyEnds"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Inspection Contingency Period Ends</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} data-testid="input-contingency-ends" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* 4. SERVICES REQUESTED */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-secondary flex items-center">
                    <Shield className="mr-2 h-5 w-5" />
                    4. Services Requested (Check all that apply)
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <FormField
                        control={form.control}
                        name="generalInspection"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-general-inspection"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="font-medium">General Home Inspection (per InterNACHI/ASHI SOP)</FormLabel>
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
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-termite-inspection"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="font-medium">Termite/WDO Inspection</FormLabel>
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
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-sewer-scope"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="font-medium">Sewer Scope</FormLabel>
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
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-roof-inspection"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="font-medium">Roof Inspection</FormLabel>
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
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-pool-inspection"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="font-medium">Pool/Spa Inspection</FormLabel>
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
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-mold-testing"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="font-medium">Mold Testing</FormLabel>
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
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-radon-testing"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="font-medium">Radon Testing</FormLabel>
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
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-thermal-imaging"
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="font-medium">Infrared Thermal Imaging</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="otherServices"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Other Services</FormLabel>
                        <FormControl>
                          <Input placeholder="Specify other services needed..." {...field} data-testid="input-other-services" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* 5. ACCESS & LOGISTICS */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-secondary flex items-center">
                    <Key className="mr-2 h-5 w-5" />
                    5. Access & Logistics
                  </h3>
                  
                  <FormField
                    control={form.control}
                    name="accessInstructions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lockbox Code / Access Instructions</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Lockbox code: 5678 (on front door), Contact tenant at (555) 123-4567, etc..."
                            className="min-h-[80px]"
                            {...field} 
                            data-testid="textarea-access-instructions"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="petsOnProperty"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Pets on Property? *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-pets">
                                <SelectValue placeholder="Select" />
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
                    {form.watch('petsOnProperty') === 'yes' && (
                      <FormField
                        control={form.control}
                        name="petDetails"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Pet Details</FormLabel>
                            <FormControl>
                              <Input placeholder="2 dogs (friendly), 1 cat (stays upstairs)" {...field} data-testid="input-pet-details" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  <FormField
                    control={form.control}
                    name="specialInstructions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Special Instructions / Areas of Concern</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Please check electrical panel in basement, HVAC system in attic, water damage in guest bathroom..."
                            className="min-h-[100px]"
                            {...field} 
                            data-testid="textarea-special-instructions"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* SCHEDULING - keeping for compatibility */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-secondary flex items-center">
                    <Calendar className="mr-2 h-5 w-5" />
                    Preferred Inspection Dates
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="preferredDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preferred Date *</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} data-testid="input-preferred-date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="altDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Alternative Date (optional)</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} data-testid="input-alt-date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="beds"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bedrooms *</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0" 
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              data-testid="input-beds"
                            />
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
                          <FormLabel>Bathrooms *</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0" 
                              step="0.5"
                              {...field} 
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              data-testid="input-baths"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="budget"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Budget (optional)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0" 
                              placeholder="e.g., 450"
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                              data-testid="input-budget"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Additional Notes */}
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Notes or Requirements (optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Any other specific concerns, requirements, or timeline details..."
                            className="min-h-[80px]"
                            {...field} 
                            data-testid="textarea-notes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-primary hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-lg text-lg"
                  data-testid="button-submit-request"
                >
                  Post Comprehensive Inspection Request
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
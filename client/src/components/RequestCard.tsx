import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { InspectorActionButtons } from '@/components/InspectorActionButtons';
import { RequestStatusBadge } from '@/components/RequestStatusBadge';
import { Request, useLocalStore } from '@/store/localStore';
import { useAuth } from '@/auth/AuthProvider';
import { Calendar, Home, DollarSign, User, Edit2, Trash2, Heart, CheckCircle, Mail, Phone, Star, MapPin, Briefcase } from 'lucide-react';

interface RequestCardProps {
  request: Request;
  showControls?: boolean;
  onEdit?: (requestId: string) => void;
  onDelete?: (requestId: string) => void;
}

function obfuscateEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (local.length <= 2) return email;
  return `${local[0]}***@${domain}`;
}

function isNew(createdAt: string, requestId: string): boolean {
  const created = new Date(createdAt);
  const now = new Date();
  const hoursDiff = (now.getTime() - created.getTime()) / (1000 * 60 * 60);
  
  // Check if request has been hovered over
  const hoveredRequests = JSON.parse(localStorage.getItem('hoveredRequests') || '[]');
  const hasBeenHovered = hoveredRequests.includes(requestId);
  
  return hoursDiff <= 48 && !hasBeenHovered;
}

export function RequestCard({ request, showControls = false, onEdit, onDelete }: RequestCardProps) {
  const truncateNotes = (notes: string, maxLength: number = 100) =>
    notes.length > maxLength ? `${notes.substring(0, maxLength)}...` : notes;

  const handleMouseEnter = () => {
    const hoveredRequests = JSON.parse(localStorage.getItem('hoveredRequests') || '[]');
    if (!hoveredRequests.includes(request.id)) {
      hoveredRequests.push(request.id);
      localStorage.setItem('hoveredRequests', JSON.stringify(hoveredRequests));
    }
  };

  const { getAllInspectorProfiles, setInspectorResponse, acceptInspectorOffer } = useLocalStore();
  const { user } = useAuth();
  const allInspectors = getAllInspectorProfiles();

  // Get pending offers for this request (for client view)  
  const getPendingOffersForRequest = () => {
    if (!request.inspectorResponses) return [];
    
    const offers = Object.entries(request.inspectorResponses)
      .filter(([email, response]) => response === 'pending_offer')
      .map(([email]) => {
        const inspector = allInspectors.find(i => i.email === email);
        return { email, inspector };
      })
      .filter(offer => offer.inspector);
    
    // Debug only when offers exist
    if (offers.length > 0 && user?.role === 'client') {
      console.log('✅ CLIENT can see', offers.length, 'pending offers for request', request.id);
    }
    
    return offers;
  };

  const pendingOffers = getPendingOffersForRequest();

  // Get matched inspector for accepted requests (for client view)
  const getMatchedInspector = () => {
    if (!request.inspectorResponses || user?.role !== 'client') return null;
    
    const acceptedInspectorEmail = Object.entries(request.inspectorResponses)
      .find(([email, response]) => response === 'accepted')?.[0];
    
    if (!acceptedInspectorEmail) return null;
    
    return allInspectors.find(inspector => inspector.email === acceptedInspectorEmail);
  };

  const matchedInspector = getMatchedInspector();

  const handleAcceptOffer = (inspectorEmail: string) => {
    acceptInspectorOffer(request.id, inspectorEmail);
  };

  const handleDeclineOffer = (inspectorEmail: string) => {
    setInspectorResponse(request.id, inspectorEmail, 'clear');
  };

  return (
    <Card className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow" data-testid={`card-request-${request.id}`} onMouseEnter={handleMouseEnter}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-lg font-semibold text-secondary" data-testid={`text-request-location-${request.id}`}>
                {request.property.cityZip}
              </h3>
              {isNew(request.createdAt, request.id) && (
                <Badge className="bg-green-100 text-green-800 text-xs" data-testid={`badge-new-${request.id}`}>
                  New
                </Badge>
              )}
              <Badge
                className={`text-xs ${
                  request.type === 'client_request'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-purple-100 text-purple-800'
                }`}
                data-testid={`badge-request-type-${request.id}`}
              >
                {request.type === 'client_request' ? 'Client Request' : 'Open Request'}
              </Badge>
              <RequestStatusBadge requestId={request.id} />
            </div>
            <p className="text-sm text-muted mb-1" data-testid={`text-request-client-${request.id}`}>
              {request.client.name} • {obfuscateEmail(request.client.email)}
            </p>
            {showControls && (
              <p className="text-xs text-muted">
                Created {new Date(request.createdAt).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </p>
            )}
          </div>
          
          {/* Edit and Delete Controls or Budget */}
          <div className="flex items-center space-x-2">
            {showControls && user?.role === 'client' && (
              <>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => onEdit?.(request.id)}
                  data-testid={`button-edit-${request.id}`}
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => onDelete?.(request.id)}
                  data-testid={`button-delete-${request.id}`}
                  className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
            
            
            {request.budget && (
              <div className="text-right">
                <div className="flex items-center text-sm text-accent font-medium">
                  <span data-testid={`text-request-budget-${request.id}`}>${request.budget}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center text-sm text-muted">
            <Calendar className="w-4 h-4 mr-2" />
            <span data-testid={`text-request-date-${request.id}`}>
              Preferred:{' '}
              {new Date(request.schedule.preferredDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
          </div>

          <div className="flex items-center text-sm text-muted">
            <Home className="w-4 h-4 mr-2" />
            <span data-testid={`text-request-property-${request.id}`}>
              {request.property.type} • {request.property.beds}bd/{request.property.baths}ba
              {request.property.sqft && ` • ${request.property.sqft} sqft`}
            </span>
          </div>

          {request.notes && (
            <div className="text-sm text-muted">
              <span className="font-medium">Notes: </span>
              <span data-testid={`text-request-notes-${request.id}`}>{truncateNotes(request.notes)}</span>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center pt-3">
          <div className="flex space-x-2">
            {/* View Details button only for inspectors */}
            {user?.role === 'inspector' && (
              <Link href={`/requests/${request.id}`}>
                <Button variant="outline" size="sm" data-testid={`button-view-details-${request.id}`}>
                  View Details
                </Button>
              </Link>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {/* Inspector Interest Count for Clients */}
            {showControls && user?.role === 'client' && (
              <div className="flex items-center text-sm text-red-500 font-medium">
                <Heart className="w-4 h-4 mr-1 fill-current" />
                <span data-testid={`text-request-interest-${request.id}`}>{request.interestCount || 0}</span>
              </div>
            )}
            
            {/* Inspector action buttons */}
            {user?.role === 'inspector' && <InspectorActionButtons requestId={request.id} />}
          </div>
        </div>

        {/* Show matched inspector information for accepted requests */}
        {user?.role === 'client' && matchedInspector && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center mb-3">
              <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
              <span className="text-sm font-medium text-green-600">Confirmed Inspector</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center space-x-3">
                <img 
                  src={matchedInspector.image || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop&crop=face'} 
                  alt={matchedInspector.displayName} 
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-medium text-gray-900" data-testid={`text-matched-inspector-name-${request.id}`}>
                    {matchedInspector.displayName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {matchedInspector.yearsExperience || 1} years experience • Licensed & Insured
                  </p>
                  <div className="flex items-center mt-1">
                    <Mail className="w-3 h-3 mr-1 text-gray-400" />
                    <span className="text-xs text-gray-500" data-testid={`text-matched-inspector-email-${request.id}`}>
                      {matchedInspector.email}
                    </span>
                    {matchedInspector.phone && (
                      <>
                        <span className="mx-2 text-gray-300">•</span>
                        <Phone className="w-3 h-3 mr-1 text-gray-400" />
                        <span className="text-xs text-gray-500" data-testid={`text-matched-inspector-phone-${request.id}`}>
                          {matchedInspector.phone}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Show pending offers for clients */}
        {user?.role === 'client' && pendingOffers.length > 0 && !matchedInspector && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center mb-3">
              <User className="w-4 h-4 mr-2 text-blue-500" />
              <span className="text-sm font-medium text-blue-600">Offers From Inspectors</span>
            </div>
            <div className="space-y-3">
              {pendingOffers.map(({ email, inspector }) => (
                <div key={email} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <img 
                        src={inspector!.image || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop&crop=face'} 
                        alt={inspector!.displayName} 
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900" data-testid={`text-offer-inspector-name-${email}`}>
                          {inspector!.displayName}
                        </p>
                        <div className="flex items-center mt-1">
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star 
                                key={i} 
                                className={`h-3 w-3 ${
                                  i < Math.floor(inspector!.rating || 5) 
                                    ? 'fill-yellow-400 text-yellow-400' 
                                    : 'text-gray-300'
                                }`} 
                              />
                            ))}
                          </div>
                          <span className="ml-1 text-xs text-gray-500">
                            {inspector!.rating || 5.0} ({inspector!.reviewCount || 0})
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {inspector!.yearsExperience || 1} years experience • Licensed & Insured
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-xs bg-white hover:bg-green-50 border-green-300 text-green-600"
                        onClick={() => handleAcceptOffer(email)}
                        data-testid={`button-accept-offer-${email}`}
                      >
                        Accept
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-xs bg-white hover:bg-red-50 border-red-300 text-red-600"
                        onClick={() => handleDeclineOffer(email)}
                        data-testid={`button-decline-offer-${email}`}
                      >
                        Decline
                      </Button>
                    </div>
                  </div>
                  
                  {/* Inspector Contact & Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-blue-200">
                    <div className="flex items-center text-xs text-gray-600">
                      <Mail className="w-3 h-3 mr-1" />
                      <span data-testid={`text-offer-inspector-email-${email}`}>{inspector!.email}</span>
                    </div>
                    {inspector!.phone && (
                      <div className="flex items-center text-xs text-gray-600">
                        <Phone className="w-3 h-3 mr-1" />
                        <span data-testid={`text-offer-inspector-phone-${email}`}>{inspector!.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center text-xs text-gray-600">
                      <MapPin className="w-3 h-3 mr-1" />
                      <span data-testid={`text-offer-inspector-location-${email}`}>
                        {inspector!.location || 'San Francisco, CA'}
                      </span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600">
                      <Briefcase className="w-3 h-3 mr-1" />
                      <span data-testid={`text-offer-inspector-specialties-${email}`}>
                        {inspector!.specialties.slice(0, 2).join(', ')}
                        {inspector!.specialties.length > 2 && ' +more'}
                      </span>
                    </div>
                  </div>
                  
                  {/* View Full Profile Link */}
                  <div className="mt-3 pt-3 border-t border-blue-200">
                    <Link href={`/inspectors/${encodeURIComponent(inspector!.email)}`}>
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="text-xs text-blue-600 hover:text-blue-700 p-0 h-auto"
                        data-testid={`link-view-profile-${email}`}
                      >
                        View Full Profile →
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useLocalStore } from '@/store/localStore';
import { X, Heart, Check, MessageCircle } from 'lucide-react';
import ChatDialog from './ChatDialog';

interface Props {
  requestId: string;
}

export function InspectorActionButtons({ requestId }: Props) {
  const { inspectorProfile, requests, setInspectorResponse } = useLocalStore();
  const [chatOpen, setChatOpen] = useState(false);

  const { currentResponse, disabled, request } = useMemo(() => {
    const request = requests.find(x => x.id === requestId);
    if (!request) return { currentResponse: null, disabled: true, request: null };
    
    const email = inspectorProfile?.email ?? '';
    const response = request.inspectorResponses?.[email] || null;
    
    return {
      currentResponse: response,
      disabled: !email,
      request
    };
  }, [inspectorProfile?.email, requestId, requests]);

  const handleResponse = (response: 'denied' | 'interested' | 'pending_offer' | 'accepted') => {
    if (disabled) return;
    
    // Allow decline/deny even for accepted requests (so inspectors can cancel confirmed requests)
    if (response === 'denied') {
      setInspectorResponse(requestId, inspectorProfile.email, 'denied');
      return;
    }
    
    // Don't allow other changes to accepted requests (but still allow decline)
    if (currentResponse === 'accepted' && response !== 'denied') {
      return;
    }
    
    // If clicking the same button that's already active, clear it (toggle off)
    if (currentResponse === response) {
      setInspectorResponse(requestId, inspectorProfile.email, 'clear');
    } else {
      // Set the new response
      setInspectorResponse(requestId, inspectorProfile.email, response as any);
    }
  };

  const handleDeny = () => {
    handleResponse('denied');
  };

  if (disabled) return null;

  return (
    <>
      <div className="flex space-x-2" data-testid={`inspector-actions-${requestId}`}>
        {/* Chat Button */}
        <Button
          variant="outline"
          size="sm"
          className="p-2 border-blue-300 text-blue-600 hover:bg-blue-50"
          onClick={() => setChatOpen(true)}
          title="Chat with Client"
          data-testid={`button-chat-client-${requestId}`}
        >
          <MessageCircle className="h-4 w-4" />
        </Button>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant={currentResponse === 'denied' ? 'default' : 'outline'}
            size="sm"
            className={`p-2 ${
              currentResponse === 'denied' 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'border-red-300 text-red-600 hover:bg-red-50'
            }`}
            title="Deny Request"
            data-testid={`button-deny-${requestId}`}
          >
            <X className="h-4 w-4" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Close this request?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to close this request? This action will remove it from your available requests and the client will be notified.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeny} className="bg-red-500 hover:bg-red-600">
              Yes, close request
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      <Button
        variant={currentResponse === 'interested' ? 'default' : 'outline'}
        size="sm"
        onClick={() => handleResponse('interested')}
        className={`p-2 ${
          currentResponse === 'interested' 
            ? 'bg-rose-500 hover:bg-rose-600 text-white' 
            : 'border-rose-300 text-rose-600 hover:bg-rose-50'
        }`}
        title="Express Interest"
        data-testid={`button-interested-${requestId}`}
      >
        <Heart className="h-4 w-4" />
      </Button>
      
      <Button
        variant={currentResponse === 'pending_offer' || currentResponse === 'accepted' ? 'default' : 'outline'}
        size="sm"
        onClick={() => {
          // For client_request, clicking check should directly accept (confirm)
          // For open_request, clicking check should make a pending offer
          if (request?.type === 'client_request') {
            handleResponse('accepted' as any);
          } else {
            handleResponse('pending_offer');
          }
        }}
        className={`p-2 ${
          currentResponse === 'pending_offer' || currentResponse === 'accepted'
            ? 'bg-green-500 hover:bg-green-600 text-white' 
            : 'border-green-300 text-green-600 hover:bg-green-50'
        }`}
        title={
          currentResponse === 'accepted' ? 'Request Confirmed' :
          request?.type === 'client_request' ? 'Confirm Request' : 'Make Offer'
        }
        data-testid={`button-offer-${requestId}`}
      >
        <Check className="h-4 w-4" />
      </Button>
      </div>
      
      {/* Chat Dialog */}
      {chatOpen && request && (
        <ChatDialog
          request={request}
          recipientEmail={request.client.email}
          recipientName={request.client.name}
          recipientRole="client"
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
        />
      )}
    </>
  );
}
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { useLocalStore } from '@/store/localStore';
import { useAuth } from '@/auth/AuthProvider';
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

interface Props {
  requestId: string;
}

export function RequestStatusBadge({ requestId }: Props) {
  const { getRequestStatus } = useLocalStore();
  const { user } = useAuth();
  
  if (!user) return null;
  
  // Only show status to client users
  if (user.role !== 'client') return null;
  
  const status = getRequestStatus(requestId, user.email);
  
  if (status === 'open') return null; // Don't show anything for normal open requests
  
  const getStatusConfig = () => {
    switch (status) {
      case 'accepted':
        return {
          variant: 'default' as const,
          icon: CheckCircle,
          text: 'Accepted',
          className: 'bg-green-100 text-green-800 border-green-300'
        };
      case 'declined':
        return {
          variant: 'outline' as const,
          icon: XCircle,
          text: 'Request Declined',
          className: 'bg-red-50 text-red-700 border-red-300'
        };
      default:
        return {
          variant: 'outline' as const,
          icon: AlertCircle,
          text: 'Unknown',
          className: 'bg-gray-50 text-gray-700'
        };
    }
  };
  
  const config = getStatusConfig();
  const Icon = config.icon;
  
  return (
    <Badge 
      variant={config.variant} 
      className={`${config.className} px-2 py-1 flex items-center gap-1`}
      data-testid={`badge-request-status-${status}`}
    >
      <Icon className="h-3 w-3" />
      {config.text}
    </Badge>
  );
}
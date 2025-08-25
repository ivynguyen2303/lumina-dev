import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, MessageCircle } from 'lucide-react';
import { useLocalStore, ChatMessage, Request } from '@/store/localStore';
import { getSession } from '@/auth/storage';
import { format } from 'date-fns';

interface ChatDialogProps {
  request: Request;
  recipientEmail: string;
  recipientName: string;
  recipientRole: 'client' | 'inspector';
  isOpen: boolean;
  onClose: () => void;
}

export default function ChatDialog({ 
  request, 
  recipientEmail, 
  recipientName, 
  recipientRole,
  isOpen, 
  onClose 
}: ChatDialogProps) {
  const { addMessage, getMessagesForRequest } = useLocalStore();
  const [newMessage, setNewMessage] = useState('');
  const [currentUserEmail, setCurrentUserEmail] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const session = getSession();
    if (session?.userId) {
      // Get current user email from session
      const currentUser = session.userId.includes('@') ? session.userId : '';
      setCurrentUserEmail(currentUser);
    }
  }, []);

  const messages = getMessagesForRequest(request.id, currentUserEmail);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !currentUserEmail) return;
    
    addMessage(request.id, newMessage.trim(), recipientEmail);
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatMessageTime = (timestamp: string) => {
    try {
      return format(new Date(timestamp), 'MMM dd, h:mm a');
    } catch {
      return '';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Chat with {recipientName}
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col h-[400px]">
          {/* Property info */}
          <div className="bg-gray-50 p-3 rounded-lg mb-4">
            <p className="text-sm font-medium text-gray-900">
              {request.property.address}
            </p>
            <p className="text-xs text-gray-600">
              {request.property.type} • {request.property.beds} bed, {request.property.baths} bath
            </p>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-3">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 text-sm py-8">
                  No messages yet. Start the conversation!
                </div>
              ) : (
                messages.map((message: ChatMessage) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.senderEmail === currentUserEmail ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[75%] rounded-lg px-3 py-2 ${
                        message.senderEmail === currentUserEmail
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                      <p
                        className={`text-xs mt-1 ${
                          message.senderEmail === currentUserEmail
                            ? 'text-blue-100'
                            : 'text-gray-500'
                        }`}
                      >
                        {message.senderName} • {formatMessageTime(message.timestamp)}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Message input */}
          <div className="flex gap-2 pt-3 border-t">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              onKeyPress={handleKeyPress}
              className="flex-1"
              data-testid="input-message"
            />
            <Button 
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
              size="icon"
              data-testid="button-send-message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
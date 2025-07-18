import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/simple-context';
import { Send, MessageCircle, User, Bot, Phone, Mail, Clock, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ChatSession {
  id: number;
  userId: number;
  adminId: number | null;
  status: string;
  priority: string;
  category: string;
  createdAt: string;
  closedAt: string | null;
}

interface ChatMessage {
  id: number;
  sessionId: number;
  senderId: number;
  message: string;
  messageType: string;
  isBot: boolean;
  createdAt: string;
}

export function LiveChat() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);
  const [messageText, setMessageText] = useState('');
  const [category, setCategory] = useState('general');
  const [priority, setPriority] = useState('normal');

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Fetch chat sessions
  const { data: sessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ['/api/chat/sessions', user?.id],
    enabled: !!user?.id
  });

  // Fetch messages for current session
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['/api/chat/messages', currentSession?.id],
    enabled: !!currentSession?.id,
    refetchInterval: 2000 // Poll for new messages every 2 seconds
  });

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Create new chat session
  const createSessionMutation = useMutation({
    mutationFn: async ({ userId, category, priority }: { 
      userId: number; 
      category: string; 
      priority: string; 
    }) => {
      const response = await fetch('/api/chat/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, category, priority })
      });
      if (!response.ok) throw new Error('Failed to create chat session');
      return response.json();
    },
    onSuccess: (session) => {
      setCurrentSession(session);
      queryClient.invalidateQueries({ queryKey: ['/api/chat/sessions'] });
      toast({
        title: "Chat Started",
        description: "Connected to AfriRide support. An agent will be with you shortly.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start chat session",
        variant: "destructive",
      });
    }
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ sessionId, senderId, message }: { 
      sessionId: number; 
      senderId: number; 
      message: string; 
    }) => {
      const response = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          sessionId, 
          senderId, 
          message, 
          messageType: 'text',
          isBot: false 
        })
      });
      if (!response.ok) throw new Error('Failed to send message');
      return response.json();
    },
    onSuccess: () => {
      setMessageText('');
      queryClient.invalidateQueries({ queryKey: ['/api/chat/messages'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  });

  const handleStartNewChat = () => {
    if (!user?.id) return;
    
    createSessionMutation.mutate({
      userId: user.id,
      category,
      priority
    });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !currentSession || !user?.id) return;

    sendMessageMutation.mutate({
      sessionId: currentSession.id,
      senderId: user.id,
      message: messageText.trim()
    });
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'normal': return 'bg-blue-100 text-blue-800';
      case 'low': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'technical': return <Phone className="w-4 h-4" />;
      case 'payment': return <Star className="w-4 h-4" />;
      case 'ride_issue': return <MessageCircle className="w-4 h-4" />;
      default: return <Mail className="w-4 h-4" />;
    }
  };

  if (sessionsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p>Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Live Chat Support</h1>
          <p className="text-gray-600">Get instant help from our support team</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Chat Sessions Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Your Chats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {!currentSession && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Category</label>
                        <select 
                          value={category} 
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full p-2 border rounded-lg"
                        >
                          <option value="general">General Support</option>
                          <option value="technical">Technical Issue</option>
                          <option value="payment">Payment Problem</option>
                          <option value="ride_issue">Ride Issue</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Priority</label>
                        <select 
                          value={priority} 
                          onChange={(e) => setPriority(e.target.value)}
                          className="w-full p-2 border rounded-lg"
                        >
                          <option value="low">Low</option>
                          <option value="normal">Normal</option>
                          <option value="high">High</option>
                          <option value="urgent">Urgent</option>
                        </select>
                      </div>
                      
                      <Button 
                        onClick={handleStartNewChat} 
                        className="w-full bg-orange-500 hover:bg-orange-600"
                        disabled={createSessionMutation.isPending}
                      >
                        Start New Chat
                      </Button>
                    </div>
                  )}

                  <div className="space-y-2">
                    {sessions.map((session: ChatSession) => (
                      <div
                        key={session.id}
                        onClick={() => setCurrentSession(session)}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                          currentSession?.id === session.id 
                            ? 'border-orange-500 bg-orange-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            {getCategoryIcon(session.category)}
                            <span className="font-medium text-sm capitalize">
                              {session.category.replace('_', ' ')}
                            </span>
                          </div>
                          <Badge className={`text-xs ${getPriorityColor(session.priority)}`}>
                            {session.priority}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          {formatTime(session.createdAt)}
                          <Badge 
                            variant={session.status === 'open' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {session.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chat Window */}
          <div className="lg:col-span-2">
            {currentSession ? (
              <Card className="h-[600px] flex flex-col">
                <CardHeader className="border-b">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {getCategoryIcon(currentSession.category)}
                        {currentSession.category.replace('_', ' ')} Support
                      </CardTitle>
                      <p className="text-sm text-gray-500">
                        Session started {formatTime(currentSession.createdAt)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={getPriorityColor(currentSession.priority)}>
                        {currentSession.priority}
                      </Badge>
                      <Badge variant={currentSession.status === 'open' ? 'default' : 'secondary'}>
                        {currentSession.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 p-0">
                  <div className="h-[400px] overflow-y-auto p-4 space-y-4">
                    {messagesLoading ? (
                      <div className="flex justify-center items-center h-full">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                      </div>
                    ) : (
                      <>
                        {messages.map((message: ChatMessage) => (
                          <div
                            key={message.id}
                            className={`flex ${message.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                message.senderId === user?.id
                                  ? 'bg-orange-500 text-white'
                                  : message.isBot
                                  ? 'bg-blue-100 text-blue-900'
                                  : 'bg-gray-100 text-gray-900'
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                {message.senderId === user?.id ? (
                                  <User className="w-3 h-3" />
                                ) : message.isBot ? (
                                  <Bot className="w-3 h-3" />
                                ) : (
                                  <User className="w-3 h-3" />
                                )}
                                <span className="text-xs opacity-75">
                                  {formatTime(message.createdAt)}
                                </span>
                              </div>
                              <p className="text-sm">{message.message}</p>
                            </div>
                          </div>
                        ))}
                        <div ref={messagesEndRef} />
                      </>
                    )}
                  </div>

                  {currentSession.status === 'open' && (
                    <div className="border-t p-4">
                      <form onSubmit={handleSendMessage} className="flex gap-2">
                        <Input
                          value={messageText}
                          onChange={(e) => setMessageText(e.target.value)}
                          placeholder="Type your message..."
                          disabled={sendMessageMutation.isPending}
                          className="flex-1"
                        />
                        <Button 
                          type="submit" 
                          disabled={!messageText.trim() || sendMessageMutation.isPending}
                          className="bg-orange-500 hover:bg-orange-600"
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      </form>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="h-[600px] flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-gray-900 mb-2">No chat selected</h3>
                  <p className="text-gray-500 mb-4">Start a new chat or select an existing conversation</p>
                  {sessions.length === 0 && (
                    <p className="text-sm text-gray-400">
                      Our support team is available 24/7 to help you with any questions or issues.
                    </p>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Quick Help Section */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Common Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button 
                variant="outline" 
                className="h-auto p-4 text-left flex-col items-start"
                onClick={() => {
                  setCategory('payment');
                  setPriority('normal');
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Star className="w-4 h-4 text-orange-500" />
                  <span className="font-medium">Payment Issues</span>
                </div>
                <p className="text-xs text-gray-600">Problems with M-Pesa payments or ride charges</p>
              </Button>

              <Button 
                variant="outline" 
                className="h-auto p-4 text-left flex-col items-start"
                onClick={() => {
                  setCategory('ride_issue');
                  setPriority('high');
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <MessageCircle className="w-4 h-4 text-orange-500" />
                  <span className="font-medium">Ride Problems</span>
                </div>
                <p className="text-xs text-gray-600">Driver issues, route problems, or safety concerns</p>
              </Button>

              <Button 
                variant="outline" 
                className="h-auto p-4 text-left flex-col items-start"
                onClick={() => {
                  setCategory('technical');
                  setPriority('normal');
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Phone className="w-4 h-4 text-orange-500" />
                  <span className="font-medium">App Issues</span>
                </div>
                <p className="text-xs text-gray-600">Technical problems with the AfriRide app</p>
              </Button>

              <Button 
                variant="outline" 
                className="h-auto p-4 text-left flex-col items-start"
                onClick={() => {
                  setCategory('general');
                  setPriority('low');
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Mail className="w-4 h-4 text-orange-500" />
                  <span className="font-medium">General Help</span>
                </div>
                <p className="text-xs text-gray-600">Account questions and general inquiries</p>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
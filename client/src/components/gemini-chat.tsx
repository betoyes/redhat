import { useState, useRef, useEffect } from 'react';
import { MessageCircle, SendIcon, TrashIcon, User, Bot } from 'lucide-react';
import { LoadingIndicators } from '@/components/loading-indicators';
import { useGeminiChat } from '@/hooks/use-gemini-chat';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AISpinner } from '@/components/ui/ai-spinner';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface ChatProps {
  email: string;
  className?: string;
  title?: string;
  description?: string; 
  chatId?: string;
  systemPrompt?: string;
  initialMessages?: any[];
  shouldLoadMemory?: boolean;
  onChatIdChange?: (chatId: string) => void;
}

export function GeminiChat({
  email,
  className,
  title = "AI Assistant",
  description = "Ask me anything about your assessment results.",
  chatId,
  systemPrompt,
  initialMessages,
  shouldLoadMemory = true,
  onChatIdChange
}: ChatProps) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const {
    messages,
    isLoading,
    error,
    sendMessage,
    clearConversation,
    chatId: generatedChatId
  } = useGeminiChat({
    email,
    chatId,
    systemPrompt,
    initialMessages,
    shouldLoadMemory
  });
  
  // Notify parent of new chatId if provided
  useEffect(() => {
    if (onChatIdChange && generatedChatId) {
      onChatIdChange(generatedChatId);
    }
  }, [generatedChatId, onChatIdChange]);
  
  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() && !isLoading) {
      sendMessage(inputText);
      setInputText('');
      
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };
  
  // Handle textarea height adjustment
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
  };
  
  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };
  
  return (
    <Card className={cn("flex flex-col h-full", className)}>
      <CardHeader className="px-4 pt-4 pb-2">
        <CardTitle className="flex items-center text-lg font-medium gap-2">
          <MessageCircle size={18} className="text-primary" />
          {title}
        </CardTitle>
        {description && (
          <CardDescription>{description}</CardDescription>
        )}
      </CardHeader>
      
      <CardContent className="flex-1 overflow-auto p-4 pt-0">
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full py-8 text-muted-foreground">
              Start a conversation to get personalized guidance on your AI adoption journey.
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={cn(
                  "flex items-start gap-3 rounded-lg p-3",
                  message.role === 'user' ? "bg-muted/50" : "bg-primary/5"
                )}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {message.role === 'user' ? (
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                      <User size={16} className="text-primary" />
                    </div>
                  ) : (
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary">
                      <Bot size={16} className="text-primary-foreground" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 space-y-1 overflow-hidden">
                  <p className="text-xs font-medium text-muted-foreground">
                    {message.role === 'user' ? 'You' : 'AI Assistant'}
                  </p>
                  <div className="whitespace-pre-wrap text-sm">
                    {message.content}
                  </div>
                </div>
              </div>
            ))
          )}
          
          {isLoading && (
            <div className="flex items-start gap-3 rounded-lg p-3 bg-primary/5">
              <div className="flex-shrink-0 mt-0.5">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary">
                  <Bot size={16} className="text-primary-foreground" />
                </div>
              </div>
              <div className="flex-1">
                <AISpinner type="brain" size="sm" />
              </div>
            </div>
          )}
          
          {error && (
            <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-lg">
              Error: {error}
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-2 border-t flex gap-2">
        <form onSubmit={handleSubmit} className="flex w-full gap-2">
          <Textarea
            ref={textareaRef}
            value={inputText}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="flex-1 resize-none min-h-[2.5rem] max-h-[200px] py-2"
            disabled={isLoading}
          />
          
          <div className="flex flex-col gap-2">
            <Button 
              type="submit" 
              size="icon"
              disabled={!inputText.trim() || isLoading}
              className="h-9 w-9"
            >
              <SendIcon size={16} />
              <span className="sr-only">Send</span>
            </Button>
            
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={clearConversation}
              className="h-9 w-9"
              title="Clear conversation"
            >
              <TrashIcon size={16} />
              <span className="sr-only">Clear</span>
            </Button>
          </div>
        </form>
      </CardFooter>
    </Card>
  );
}
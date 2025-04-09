import { useState, useEffect, useCallback } from 'react';
import { 
  saveGeminiMemory, 
  getGeminiMemory, 
  GeminiMessage 
} from '@/lib/gemini';

// Check if Gemini API key is available
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const GEMINI_AVAILABLE = !!GEMINI_API_KEY;

// This creates a unique ID for each chat conversation
const generateChatId = () => {
  return `chat_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};

interface ChatOptions {
  email: string;
  chatId?: string;
  systemPrompt?: string;
  initialMessages?: GeminiMessage[];
  shouldLoadMemory?: boolean;
}

export function useGeminiChat({
  email,
  chatId = generateChatId(),
  systemPrompt = "You are an AI advisor for businesses implementing AI solutions. Provide clear, practical advice based on industry best practices.",
  initialMessages = [],
  shouldLoadMemory = true
}: ChatOptions) {
  const [messages, setMessages] = useState<GeminiMessage[]>(initialMessages);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Load conversation history from server on initial render
  useEffect(() => {
    if (shouldLoadMemory && email) {
      const loadMessages = async () => {
        setIsLoading(true);
        try {
          const response = await getGeminiMemory(email, chatId);
          if (response.success && response.memory) {
            setMessages(response.memory.messages);
          } else if (initialMessages.length > 0) {
            // If memory not found but we have initial messages, use those
            setMessages(initialMessages);
            // Save initial messages to memory
            await saveGeminiMemory(email, chatId, initialMessages);
          } else if (systemPrompt) {
            // If no messages yet and we have a system prompt, add it
            const systemMessage: GeminiMessage = {
              role: 'model',
              content: systemPrompt,
              timestamp: new Date().toISOString()
            };
            setMessages([systemMessage]);
            await saveGeminiMemory(email, chatId, [systemMessage]);
          }
        } catch (err) {
          console.error('Error loading chat history:', err);
          setError('Failed to load conversation history');
        } finally {
          setIsLoading(false);
        }
      };
      
      loadMessages();
    }
  }, [email, chatId, systemPrompt, shouldLoadMemory]);

  // Function to send a message to the Gemini API
  const sendMessage = useCallback(async (content: string) => {
    if (!GEMINI_AVAILABLE) {
      setError('Gemini API is not configured');
      return;
    }
    
    if (!content.trim()) return;
    
    // Create user message
    const userMessage: GeminiMessage = {
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    };
    
    // Update messages state with user message
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);
    setError(null);
    
    try {
      // Save conversation state including the new user message
      await saveGeminiMemory(email, chatId, updatedMessages);
      
      // Prepare API call to Gemini
      const geminiParts = [];
      
      // Add system prompt if it's the first message
      if (messages.length === 0 && systemPrompt) {
        geminiParts.push({
          text: `${systemPrompt}\n\n`
        });
      }
      
      // Add conversation history (excluding system prompt)
      const historyMessages = messages.filter(msg => msg.role !== 'system');
      for (const msg of historyMessages) {
        geminiParts.push({
          text: `${msg.role === 'user' ? 'Human: ' : 'AI: '}${msg.content}\n\n`
        });
      }
      
      // Add the latest user query
      geminiParts.push({
        text: `Human: ${content}\n\nAI: `
      });
      
      // Make API call to Gemini
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [
            {
              parts: geminiParts
            }
          ],
          generationConfig: {
            temperature: 0.7,
            topP: 0.95,
            topK: 64,
            maxOutputTokens: 8192,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to get response from Gemini');
      }
      
      const data = await response.json();
      
      // Extract AI response
      const aiResponseText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'I apologize, but I couldn\'t generate a response.';
      
      // Create AI message
      const aiMessage: GeminiMessage = {
        role: 'model',
        content: aiResponseText,
        timestamp: new Date().toISOString()
      };
      
      // Update messages with AI response
      const finalMessages = [...updatedMessages, aiMessage];
      setMessages(finalMessages);
      
      // Save the complete conversation including the AI response
      await saveGeminiMemory(email, chatId, finalMessages);
      
    } catch (err: any) {
      console.error('Error sending message to Gemini:', err);
      setError(err.message || 'Failed to get response from Gemini');
      
      // Add error message as AI response
      const errorMessage: GeminiMessage = {
        role: 'model',
        content: `I apologize, but I encountered an error: ${err.message || 'Unknown error'}. Please try again later.`,
        timestamp: new Date().toISOString()
      };
      
      setMessages([...updatedMessages, errorMessage]);
      
    } finally {
      setIsLoading(false);
    }
  }, [messages, email, chatId, systemPrompt]);

  // Function to clear the conversation
  const clearConversation = useCallback(async () => {
    const systemMessage = systemPrompt ? [{
      role: 'model',
      content: systemPrompt,
      timestamp: new Date().toISOString()
    }] : [];
    
    setMessages(systemMessage);
    
    try {
      await saveGeminiMemory(email, chatId, systemMessage);
    } catch (err) {
      console.error('Error clearing conversation:', err);
      setError('Failed to clear conversation');
    }
  }, [email, chatId, systemPrompt]);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearConversation,
    chatId
  };
}
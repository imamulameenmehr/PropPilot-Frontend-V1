'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, 
  Send, 
  Bot, 
  User, 
  FileText, 
  Lightbulb, 
  Settings,
  RefreshCw,
  Download,
  Upload,
  Search,
  Sparkles
} from 'lucide-react';
import { aiServiceAPI } from '@/lib/api';
import { 
  AIConversation, 
  AIMessage, 
  AIAnalysisResult, 
  AIDocumentQuery 
} from '@/types';
import { useToast } from '@/hooks/use-toast';

export default function AIAssistantPage() {
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<AIConversation | null>(null);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [documentQuery, setDocumentQuery] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);
  const { toast } = useToast();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchConversations = useCallback(async () => {
    try {
      const response = await aiServiceAPI.getUserConversations();
      const conversationsData = response.data || [];
      setConversations(conversationsData);
      if (conversationsData.length > 0) {
        setCurrentConversation(conversationsData[0]);
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
      toast({
        title: "Error",
        description: "Failed to load AI conversations.",
        variant: "destructive",
      });
    }
  }, [toast]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    scrollToBottom();
  }, [currentConversation?.messageHistory]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const startNewConversation = async () => {
    setIsLoading(true);
    try {
      const response = await aiServiceAPI.createConversation();
      if (response.data) {
        const newConversation: AIConversation = {
          conversationId: response.data.conversationId,
          userId: response.data.userId || 'current-user',
          context: response.data.context,
          messageHistory: [
            {
              id: '1',
              role: 'assistant',
              content: 'Hello! How can I help you today?',
              timestamp: new Date().toISOString()
            }
          ],
          createdAt: response.data.createdAt || new Date().toISOString(),
          updatedAt: response.data.updatedAt || new Date().toISOString()
        };
        
        setConversations(prev => [newConversation, ...prev]);
        setCurrentConversation(newConversation);
      }
    } catch (error) {
      console.error('Failed to start conversation:', error);
      toast({
        title: "Error",
        description: "Failed to start a new AI conversation.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!message.trim() || !currentConversation) return;

    const userMessage: AIMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    };

    // Add user message to conversation
    const updatedConversation = {
      ...currentConversation,
      messageHistory: [...currentConversation.messageHistory, userMessage],
      updatedAt: new Date().toISOString()
    };

    setCurrentConversation(updatedConversation);
    setConversations(prev => prev.map(conv => 
      conv.conversationId === currentConversation.conversationId ? updatedConversation : conv
    ));

    const messageToSend = message;
    setMessage('');
    setIsLoading(true);

    try {
      const response = await aiServiceAPI.sendMessage(
        currentConversation.conversationId,
        messageToSend
      );

      if (response.data) {
        const assistantMessage: AIMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response.data.content,
          timestamp: response.data.timestamp || new Date().toISOString(),
          metadata: response.data.metadata
        };

        const finalConversation = {
          ...updatedConversation,
          messageHistory: [...updatedConversation.messageHistory, assistantMessage],
          updatedAt: new Date().toISOString()
        };

        setCurrentConversation(finalConversation);
        setConversations(prev => prev.map(conv => 
          conv.conversationId === currentConversation.conversationId ? finalConversation : conv
        ));
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDocumentUpload = async () => {
    if (!documentFile) return;

    try {
      // In a real app, you'd upload the document first
      const documentId = 'temp-doc-id';
      const response = await aiServiceAPI.analyzeDocument(documentId);
      if (response.data) {
        setAnalysisResult(response.data);
      }
    } catch (error) {
      console.error('Failed to analyze document:', error);
      toast({
        title: "Error",
        description: "Failed to analyze document. Please try again.",
        variant: "destructive",
      });
    }
  };

  const queryDocument = async () => {
    if (!documentQuery.trim()) return;

    try {
      // In a real app, you'd have a document ID
      const documentId = 'temp-doc-id';
      const response = await aiServiceAPI.analyzeDocument(documentId, documentQuery);
      if (response.data) {
        setAnalysisResult(response.data);
      }
    } catch (error) {
      console.error('Failed to query document:', error);
      toast({
        title: "Error",
        description: "Failed to query document. Please try again.",
        variant: "destructive",
      });
    }
  };

  const generateSuggestions = async () => {
    if (!currentConversation?.messageHistory.length) return;

    setIsGeneratingSuggestions(true);
    try {
      const lastMessage = currentConversation.messageHistory[currentConversation.messageHistory.length - 1];
      const response = await aiServiceAPI.getSuggestions(lastMessage.content);
      if (response.data) {
        setSuggestions(response.data);
      }
    } catch (error) {
      console.error('Failed to generate suggestions:', error);
      toast({
        title: "Error",
        description: "Failed to generate suggestions. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const tabs = [
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'suggestions', label: 'Suggestions', icon: Lightbulb },
  ];

  const renderChat = () => (
    <div className="flex flex-col h-full">
      {/* Conversation List */}
      <div className="w-80 bg-gray-50 border-r border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Conversations</h3>
          <button
            onClick={startNewConversation}
            disabled={isLoading}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <MessageSquare className="h-5 w-5" />
          </button>
        </div>
        
        <div className="space-y-2">
          {conversations.map((conversation) => (
            <button
              key={conversation.conversationId}
              onClick={() => setCurrentConversation(conversation)}
              className={`w-full text-left p-3 rounded-lg transition-colors ${
                currentConversation?.conversationId === conversation.conversationId
                  ? 'bg-blue-100 text-blue-900'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Bot className="h-4 w-4" />
                <span className="text-sm font-medium">
                  {conversation.messageHistory[0]?.content.substring(0, 30)}...
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(conversation.updatedAt).toLocaleDateString()}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {currentConversation ? (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <AnimatePresence>
                {currentConversation.messageHistory.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <div className="flex items-center space-x-2 mb-2">
                        {msg.role === 'user' ? (
                          <User className="h-4 w-4" />
                        ) : (
                          <Bot className="h-4 w-4" />
                        )}
                        <span className="text-xs opacity-75">
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm">{msg.content}</p>
                      
                      {msg.metadata?.suggestions && (
                        <div className="mt-2 pt-2 border-t border-gray-300">
                          <p className="text-xs font-medium mb-1">Suggestions:</p>
                          <div className="space-y-1">
                            {msg.metadata.suggestions.map((suggestion, index) => (
                              <button
                                key={index}
                                onClick={() => setMessage(suggestion)}
                                className="block text-xs text-blue-600 hover:text-blue-800 text-left"
                              >
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span className="text-sm">AI is thinking...</span>
                    </div>
                  </div>
                </motion.div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="border-t border-gray-200 p-4">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isLoading}
                />
                <button
                  onClick={sendMessage}
                  disabled={!message.trim() || isLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Bot className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Start a Conversation</h3>
              <p className="text-gray-500 mb-4">
                Begin chatting with your AI assistant to get help with property management
              </p>
              <button
                onClick={startNewConversation}
                disabled={isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {isLoading ? (
                  <RefreshCw className="h-5 w-5 animate-spin" />
                ) : (
                  'Start Chat'
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderDocuments = () => (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Document Analysis</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Document
            </label>
            <div className="flex items-center space-x-2">
              <input
                ref={fileInputRef}
                type="file"
                onChange={(e) => setDocumentFile(e.target.files?.[0] || null)}
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Upload className="h-4 w-4 mr-2 inline" />
                Choose File
              </button>
              {documentFile && (
                <span className="text-sm text-gray-600">{documentFile.name}</span>
              )}
            </div>
            {documentFile && (
              <button
                onClick={handleDocumentUpload}
                className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Analyze Document
              </button>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Query Document
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={documentQuery}
                onChange={(e) => setDocumentQuery(e.target.value)}
                placeholder="Ask a question about your document..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={queryDocument}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {analysisResult && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Analysis Result</h4>
            <p className="text-blue-800 text-sm mb-3">{analysisResult.analysis}</p>
            
            {analysisResult.suggestions.length > 0 && (
              <div>
                <p className="font-medium text-blue-900 mb-2">Suggestions:</p>
                <ul className="list-disc list-inside space-y-1">
                  {analysisResult.suggestions.map((suggestion, index) => (
                    <li key={index} className="text-blue-800 text-sm">{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}
            
            <div className="mt-3 text-xs text-blue-700">
              Confidence: {analysisResult.confidence}%
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderSuggestions = () => (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">AI Suggestions</h3>
          <button
            onClick={generateSuggestions}
            disabled={!currentConversation?.messageHistory.length || isGeneratingSuggestions}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
          >
            {isGeneratingSuggestions ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>Generate Suggestions</span>
          </button>
        </div>

        {suggestions.length > 0 ? (
          <div className="space-y-3">
            {suggestions.map((suggestion, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-gray-50 rounded-lg border-l-4 border-blue-500"
              >
                <p className="text-gray-900">{suggestion}</p>
                <button
                  onClick={() => setMessage(suggestion)}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Use this suggestion
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">
              {currentConversation?.messageHistory.length 
                ? "Click 'Generate Suggestions' to get AI-powered recommendations"
                : "Start a conversation to get AI suggestions"
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'chat':
        return renderChat();
      case 'documents':
        return renderDocuments();
      case 'suggestions':
        return renderSuggestions();
      default:
        return renderChat();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Bot className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">AI Assistant</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-600 hover:text-gray-900">
                <Settings className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)]">
        {renderContent()}
      </div>
    </div>
  );
}

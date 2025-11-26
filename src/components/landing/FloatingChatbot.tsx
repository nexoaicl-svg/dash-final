import { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Send, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
}

const FloatingChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "¡Hola! Soy Nexo AI 🤖 ¿En qué puedo ayudarte hoy?",
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const predefinedResponses: Record<string, string> = {
    "hola": "¡Hola! 👋 Estoy aquí para ayudarte a automatizar tu negocio con IA. ¿Te gustaría saber sobre nuestras funciones?",
    "precio": "Nuestros planes comienzan desde $29/mes con 500 conversaciones incluidas. ¡También tenemos una prueba gratis de 7 días! 💰",
    "funciones": "Nexo AI puede: 📅 Agendar citas automáticamente, 💬 Responder preguntas por WhatsApp, 📊 Generar informes, y mucho más. ¿Qué te interesa más?",
    "agendar": "¡Perfecto! Nuestro sistema de agenda 24/7 permite a tus clientes reservar citas en cualquier momento, incluso mientras duermes. 😴✨",
    "whatsapp": "Sí, nos integramos con WhatsApp Business API para responder automáticamente a tus clientes. También soportamos Instagram y email. 📱",
    "prueba": "¡Excelente decisión! Puedes comenzar tu prueba gratis ahora mismo haciendo clic en el botón 'Comenzar Gratis' arriba. 🚀",
    "ayuda": "Estoy aquí para ayudarte. Puedo responder sobre: precios, funciones, agenda, WhatsApp, o comenzar tu prueba gratis. ¿Qué necesitas? 🤔",
    "default": "Interesante pregunta. Para obtener información más detallada, te recomiendo hablar con nuestro equipo. ¿Te gustaría comenzar una prueba gratis? 🎯"
  };

  const quickReplies = [
    { text: "Ver precios", key: "precio" },
    { text: "¿Qué funciones tiene?", key: "funciones" },
    { text: "Probar gratis", key: "prueba" }
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const getBotResponse = (userText: string): string => {
    const lowerText = userText.toLowerCase();
    
    for (const [key, response] of Object.entries(predefinedResponses)) {
      if (key !== "default" && lowerText.includes(key)) {
        return response;
      }
    }
    
    return predefinedResponses.default;
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: text,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText("");
    setIsTyping(true);

    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: getBotResponse(text),
        isBot: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const handleQuickReply = (key: string) => {
    const reply = quickReplies.find(r => r.key === key);
    if (reply) {
      handleSendMessage(reply.text);
    }
  };

  return (
    <>
      {/* Chat Widget Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-2xl z-50 bg-primary hover:bg-primary/90 transition-all duration-300 hover:scale-110"
          size="icon"
        >
          <MessageCircle className="h-8 w-8" />
          <span className="absolute -top-1 -right-1 flex h-5 w-5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
            <span className="relative inline-flex rounded-full h-5 w-5 bg-accent"></span>
          </span>
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-card rounded-2xl shadow-2xl border border-border z-50 flex flex-col overflow-hidden animate-scale-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary to-accent p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Bot className="h-10 w-10 text-primary-foreground" />
                <span className="absolute bottom-0 right-0 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
              </div>
              <div>
                <h3 className="font-bold text-primary-foreground">Nexo AI</h3>
                <p className="text-xs text-primary-foreground/80">En línea</p>
              </div>
            </div>
            <Button
              onClick={() => setIsOpen(false)}
              variant="ghost"
              size="icon"
              className="hover:bg-white/20 text-primary-foreground"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Messages Area */}
          <ScrollArea ref={scrollRef} className="flex-1 p-4 bg-muted/20">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.isBot ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                      message.isBot
                        ? "bg-card border border-border"
                        : "bg-primary text-primary-foreground"
                    }`}
                  >
                    {message.isBot && (
                      <div className="flex items-center gap-2 mb-1">
                        <Bot className="h-4 w-4 text-primary" />
                        <span className="text-xs font-semibold text-primary">Nexo AI</span>
                      </div>
                    )}
                    <p className="text-sm">{message.text}</p>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-card border border-border rounded-2xl px-4 py-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                      <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                      <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Quick Replies */}
          {messages.length < 4 && (
            <div className="px-4 py-2 flex flex-wrap gap-2">
              {quickReplies.map((reply) => (
                <Button
                  key={reply.key}
                  onClick={() => handleQuickReply(reply.key)}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                >
                  {reply.text}
                </Button>
              ))}
            </div>
          )}

          {/* Input Area */}
          <div className="p-4 border-t border-border bg-card">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="flex gap-2"
            >
              <Input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Escribe tu mensaje..."
                className="flex-1"
              />
              <Button type="submit" size="icon" disabled={!inputText.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingChatbot;

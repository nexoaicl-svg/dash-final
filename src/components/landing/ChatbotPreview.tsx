import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, Send, Bot, Sparkles, Check, CheckCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
  seen?: boolean;
}

interface ChatbotPreviewProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChatbotPreview = ({ isOpen, onClose }: ChatbotPreviewProps) => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "¡Hola! Soy el Asistente de Nexo AI 🤖 Este es un preview de cómo funcionaría tu IA personalizada. Puedo ayudarte con:",
      isBot: true,
      timestamp: new Date(),
      seen: true
    },
    {
      id: "2",
      text: "• Responder preguntas sobre tus servicios\n• Agendar citas automáticamente\n• Calificar leads\n• Recuperar clientes perdidos\n\n¿Qué te gustaría probar?",
      isBot: true,
      timestamp: new Date(),
      seen: true
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Sound effects
  const playSound = (type: 'send' | 'receive') => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'send') {
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } else {
      oscillator.frequency.value = 600;
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.15);
    }
  };

  // Auto scroll to bottom
  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Mark bot messages as seen after a delay
  useEffect(() => {
    const unseenMessages = messages.filter(m => m.isBot && !m.seen);
    if (unseenMessages.length > 0) {
      const timer = setTimeout(() => {
        setMessages(prev => prev.map(m => 
          m.isBot && !m.seen ? { ...m, seen: true } : m
        ));
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [messages]);

  const demoResponses: Record<string, string> = {
    "agenda": "¡Perfecto! Para agendar una cita necesito:\n\n1️⃣ Tu nombre completo\n2️⃣ Servicio que te interesa\n3️⃣ Fecha y hora preferida\n\nEn la versión completa, yo buscaría automáticamente los horarios disponibles en tu agenda y confirmaría la cita al instante. 📅",
    "precio": "Claro, te cuento sobre nuestros servicios:\n\n💈 Corte Clásico - $15.000 (30 min)\n✨ Corte + Barba - $25.000 (45 min)\n🌟 Servicio Premium - $35.000 (60 min)\n\n¿Te gustaría agendar alguno? En la versión real, los precios serían los de TU negocio.",
    "horario": "Nuestro horario de atención es:\n\n📅 Lunes a Viernes: 9:00 - 20:00\n📅 Sábados: 10:00 - 18:00\n📅 Domingos: Cerrado\n\nEn la versión completa, consultaría tu calendario real y mostraría disponibilidad exacta.",
    "servicio": "Te puedo ayudar con varios servicios:\n\n💇 Cortes de cabello personalizados\n🧔 Arreglo de barba profesional\n💆 Tratamientos capilares\n\nCada negocio configura sus propios servicios. ¿Cuál te interesa?",
    "cancelar": "Entiendo que necesitas cancelar. En la versión completa:\n\n1. Verificaría tu reserva\n2. Aplicaría tu política de cancelación\n3. Liberaría el horario automáticamente\n4. Te enviaría confirmación por WhatsApp\n\n¿Quieres que te muestre cómo funciona?",
    "promocion": "¡Tenemos una promoción especial! 🎉\n\n👉 20% de descuento en tu primera visita\n👉 Reserva hoy y consigue un tratamiento gratis\n\nEn tu negocio, yo informaría sobre TUS promociones actuales y las aplicaría automáticamente.",
    "info": "Soy tu asistente virtual potenciado por IA. Puedo:\n\n✅ Responder 24/7\n✅ Agendar y gestionar citas\n✅ Informar precios y servicios\n✅ Aplicar promociones\n✅ Recordar citas\n✅ Recuperar clientes inactivos\n\nTodo personalizado para TU negocio.",
    "whatsapp": "¡Sí! Funciono principalmente por WhatsApp 📱\n\nTus clientes me escriben como si fueras tú, y yo:\n• Respondo al instante\n• Agenda automáticamente\n• Los califico como leads\n• Guardo todo en el CRM\n\nTodo mientras duermes o atiendes a otros clientes.",
    "default": "Interesante pregunta. En la versión completa de Nexo AI, me entreno con toda la información de tu negocio para responder exactamente como tú lo harías.\n\nPrueba preguntarme sobre:\n• \"precio\" - Para ver servicios\n• \"agenda\" - Para reservar\n• \"horario\" - Para disponibilidad\n• \"promocion\" - Para ofertas\n\n¿O prefieres que te cuente más sobre \"info\" o \"whatsapp\"?"
  };

  const suggestionsList = [
    "Hola, me gustaría saber los precios de sus servicios",
    "Quisiera agendar una cita, ¿tienen disponibilidad?",
    "¿Cuál es su horario de atención?",
    "¿Tienen alguna promoción disponible?",
    "¿Qué servicios ofrecen?",
    "¿Cómo puedo cancelar una cita?",
    "¿Atienden por WhatsApp?",
    "Necesito más información sobre sus servicios"
  ];

  const updateSuggestions = (value: string) => {
    if (value.length < 2) {
      setSuggestions([]);
      return;
    }
    const filtered = suggestionsList.filter(s => 
      s.toLowerCase().includes(value.toLowerCase())
    ).slice(0, 3);
    setSuggestions(filtered);
  };

  const getBotResponse = (userText: string): string => {
    const lowerText = userText.toLowerCase();
    
    for (const [key, response] of Object.entries(demoResponses)) {
      if (key !== "default" && lowerText.includes(key)) {
        return response;
      }
    }
    
    return demoResponses.default;
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    playSound('send');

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
      playSound('receive');
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: getBotResponse(text),
        isBot: true,
        timestamp: new Date(),
        seen: false
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const quickActions = [
    { text: "precio", emoji: "💰", display: "Ver precios", userMessage: "Hola, me gustaría saber los precios de sus servicios" },
    { text: "agenda", emoji: "📅", display: "Agendar cita", userMessage: "Quisiera agendar una cita, ¿tienen disponibilidad?" },
    { text: "horario", emoji: "🕐", display: "Ver horarios", userMessage: "¿Cuál es su horario de atención?" },
    { text: "promocion", emoji: "🎁", display: "Promociones", userMessage: "¿Tienen alguna promoción disponible?" }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
      <Card className="w-full max-w-6xl h-[700px] flex flex-col animate-scale-in border-2 border-primary/50 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-accent p-6 flex items-center justify-between animate-slide-in-right">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Bot className="h-12 w-12 text-primary-foreground" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500 border-2 border-primary-foreground"></span>
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-primary-foreground flex items-center gap-2">
                Preview de Nexo AI
                <Sparkles className="h-5 w-5 animate-pulse" />
              </h2>
              <p className="text-sm text-primary-foreground/80">
                Simulación en vivo - Respuestas demo
              </p>
            </div>
          </div>
          <Button
            onClick={onClose}
            variant="ghost"
            size="icon"
            className="hover:bg-white/20 text-primary-foreground transition-all duration-200 hover:scale-110 hover:rotate-90"
          >
            <X className="h-6 w-6" />
          </Button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Messages */}
          <div className="flex-1 flex flex-col">
            <ScrollArea className="flex-1 p-6 bg-muted/20">
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div
                    key={message.id}
                    className={`flex flex-col ${message.isBot ? "items-start" : "items-end"} animate-fade-in`}
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 transition-all duration-300 hover:shadow-lg ${
                        message.isBot
                          ? "bg-card border border-border hover:border-primary/50"
                          : "bg-primary text-primary-foreground hover:scale-[1.02]"
                      }`}
                    >
                      {message.isBot && (
                        <div className="flex items-center gap-2 mb-2">
                          <Bot className="h-4 w-4 text-primary" />
                          <span className="text-xs font-semibold text-primary">Asistente IA</span>
                        </div>
                      )}
                      <p className="text-sm whitespace-pre-line">{message.text}</p>
                    </div>
                    <div className={`flex items-center gap-1 mt-1 px-2 text-xs text-muted-foreground ${message.isBot ? "flex-row" : "flex-row-reverse"}`}>
                      <span>
                        {message.timestamp.toLocaleTimeString('es-ES', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                      {!message.isBot && (
                        message.seen ? (
                          <CheckCheck className="h-3 w-3 text-primary" />
                        ) : (
                          <Check className="h-3 w-3" />
                        )
                      )}
                    </div>
                  </div>
                ))}
                <div ref={scrollRef} />

                {isTyping && (
                  <div className="flex justify-start animate-fade-in">
                    <div className="bg-card border border-border rounded-2xl px-4 py-3 animate-pulse">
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

            {/* Quick Actions */}
            <div className="px-6 py-3 border-t border-border bg-card/50">
              <p className="text-xs text-muted-foreground mb-2">Prueba rápida:</p>
              <div className="flex flex-wrap gap-2">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    onClick={() => {
                      handleSendMessage(action.userMessage);
                    }}
                    variant="outline"
                    size="sm"
                    className="text-xs transition-all duration-200 hover:scale-105 hover:bg-primary/10 hover:border-primary"
                    disabled={isTyping}
                  >
                    {action.emoji} {action.display}
                  </Button>
                ))}
              </div>
            </div>

            {/* Input Area */}
            <div className="p-6 border-t border-border bg-card relative">
              {suggestions.length > 0 && (
                <div className="absolute bottom-full left-6 right-6 mb-2 bg-card border border-border rounded-lg shadow-lg overflow-hidden animate-fade-in">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setInputText(suggestion);
                        setSuggestions([]);
                      }}
                      className="w-full px-4 py-3 text-left text-sm hover:bg-primary/10 transition-colors border-b border-border last:border-b-0 flex items-center gap-2"
                    >
                      <Sparkles className="h-3 w-3 text-primary" />
                      <span>{suggestion}</span>
                    </button>
                  ))}
                </div>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage(inputText);
                  setSuggestions([]);
                }}
                className="flex gap-3"
              >
                <Input
                  value={inputText}
                  onChange={(e) => {
                    setInputText(e.target.value);
                    updateSuggestions(e.target.value);
                  }}
                  placeholder="Escribe tu mensaje..."
                  className="flex-1 transition-all duration-200 focus:ring-2 focus:ring-primary"
                  disabled={isTyping}
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  disabled={!inputText.trim() || isTyping}
                  className="transition-all duration-200 hover:scale-110"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </div>

          {/* Info Panel */}
          <div className="w-80 border-l border-border bg-muted/30 p-6 overflow-y-auto">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Sobre este Preview
            </h3>
            
            <div className="space-y-4 text-sm">
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
                <p className="font-semibold text-primary mb-2">💡 Esto es una demo</p>
                <p className="text-muted-foreground">
                  Las respuestas son simuladas. Tu IA real se entrenará con:
                </p>
                <ul className="mt-2 space-y-1 text-muted-foreground">
                  <li>✓ Tus servicios y precios</li>
                  <li>✓ Tu horario de atención</li>
                  <li>✓ Tus políticas</li>
                  <li>✓ Tu estilo de comunicación</li>
                </ul>
              </div>

              <div className="bg-card border border-border rounded-lg p-4">
                <p className="font-semibold mb-2">🚀 En la versión real:</p>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Integración con tu WhatsApp Business</li>
                  <li>• Agenda sincronizada en tiempo real</li>
                  <li>• CRM automático de clientes</li>
                  <li>• Análisis e informes detallados</li>
                  <li>• Recordatorios automáticos</li>
                  <li>• Recuperación de clientes</li>
                </ul>
              </div>

              <Button 
                onClick={() => navigate("/auth?mode=signup")}
                className="w-full"
                size="lg"
              >
                Crear mi IA ahora
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                ⚡ Configuración en 5 minutos
                <br />
                🎁 Prueba gratis 14 días
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ChatbotPreview;

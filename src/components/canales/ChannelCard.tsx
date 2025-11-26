import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";
import { ReactNode } from "react";

interface ChannelCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  isConnected: boolean;
  isPopular?: boolean;
  isBeta?: boolean;
  onConnect: () => void;
  disabled?: boolean;
}

export function ChannelCard({
  title,
  description,
  icon,
  isConnected,
  isPopular,
  isBeta,
  onConnect,
  disabled,
}: ChannelCardProps) {
  return (
    <Card className="relative overflow-hidden hover:border-primary/50 transition-colors">
      {isPopular && (
        <Badge className="absolute top-3 left-3 bg-green-500/10 text-green-500 border-green-500/20">
          Popular
        </Badge>
      )}
      {isBeta && (
        <Badge className="absolute top-3 left-3 bg-blue-500/10 text-blue-500 border-blue-500/20">
          Beta
        </Badge>
      )}
      
      <CardHeader className={`pb-4 ${(isPopular || isBeta) ? 'pt-12' : ''}`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg mb-2">{title}</CardTitle>
            <CardDescription className="text-sm line-clamp-3">
              {description}
            </CardDescription>
          </div>
          <div className="ml-4 flex-shrink-0">
            {icon}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="flex items-center gap-3">
          <Button
            onClick={onConnect}
            variant={isConnected ? "outline" : "default"}
            className="flex-1"
          >
            {isConnected ? "Configurar" : "Conectar"}
          </Button>
          {isConnected && (
            <div className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
              <CheckCircle2 className="h-4 w-4" />
              <span>Conectado</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

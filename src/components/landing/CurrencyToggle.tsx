import { Button } from "@/components/ui/button";
import { DollarSign, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState, useEffect } from "react";

interface CurrencyToggleProps {
  selectedCurrency: string;
  onCurrencyChange: (currency: string) => void;
}

const CurrencyToggle = ({ selectedCurrency, onCurrencyChange }: CurrencyToggleProps) => {
  const [isChanging, setIsChanging] = useState(false);

  const currencies = [
    { code: "USD", symbol: "$", name: "Dólar (USD)" },
    { code: "EUR", symbol: "€", name: "Euro (EUR)" },
    { code: "MXN", symbol: "$", name: "Peso Mexicano (MXN)" },
    { code: "COP", symbol: "$", name: "Peso Colombiano (COP)" },
    { code: "ARS", symbol: "$", name: "Peso Argentino (ARS)" },
    { code: "CLP", symbol: "$", name: "Peso Chileno (CLP)" }
  ];

  const currentCurrency = currencies.find(c => c.code === selectedCurrency);

  const handleCurrencyChange = (currency: string) => {
    if (currency === selectedCurrency) return;
    
    setIsChanging(true);
    localStorage.setItem("preferredCurrency", currency);
    
    // Simulate smooth loading transition
    setTimeout(() => {
      onCurrencyChange(currency);
      setIsChanging(false);
    }, 300);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 min-w-[100px]" disabled={isChanging}>
          {isChanging ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Cambiando...
            </>
          ) : (
            <>
              <DollarSign className="h-4 w-4" />
              {currentCurrency?.code || "USD"}
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="z-[100] bg-card">
        {currencies.map((currency) => (
          <DropdownMenuItem
            key={currency.code}
            onClick={() => handleCurrencyChange(currency.code)}
            className={selectedCurrency === currency.code ? "bg-primary/10" : ""}
          >
            <span className="mr-2">{currency.symbol}</span>
            {currency.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default CurrencyToggle;

import { useState, useEffect } from "react";
import ROICalculator from "@/components/ROICalculator";

const SuscripcionROI = () => {
  const [currency, setCurrency] = useState("USD");

  useEffect(() => {
    const savedCurrency = localStorage.getItem("preferredCurrency");
    if (savedCurrency) {
      setCurrency(savedCurrency);
    }

    const handleCurrencyChange = (e: CustomEvent) => {
      setCurrency(e.detail);
    };

    window.addEventListener("currencyChange" as any, handleCurrencyChange);
    return () => window.removeEventListener("currencyChange" as any, handleCurrencyChange);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Calculadora ROI</h1>
        <p className="text-muted-foreground">Calcula el retorno de inversión con Nexo AI</p>
      </div>

      <ROICalculator currency={currency} />
    </div>
  );
};

export default SuscripcionROI;

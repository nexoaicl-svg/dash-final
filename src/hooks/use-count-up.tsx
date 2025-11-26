import { useEffect, useState } from "react";

export const useCountUp = (end: number, duration: number = 1000, startOnChange: boolean = true) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!startOnChange) return;
    
    setCount(0);
    
    const startTime = Date.now();
    const endTime = startTime + duration;

    const animate = () => {
      const now = Date.now();
      const remaining = endTime - now;
      
      if (remaining <= 0) {
        setCount(end);
        return;
      }

      const progress = 1 - remaining / duration;
      const easeOutQuad = progress * (2 - progress); // Ease out animation
      setCount(Math.floor(end * easeOutQuad));

      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [end, duration, startOnChange]);

  return count;
};

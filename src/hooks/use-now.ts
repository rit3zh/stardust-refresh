import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const useNow = (everyMs: number): number => {
  const [now, setNow] = useState<number>(() => Date.now());

  useFocusEffect(
    useCallback(() => {
      const timer = setInterval(() => setNow(Date.now()), everyMs);
      return () => clearInterval(timer);
    }, [everyMs]),
  );

  return now;
};

export { useNow };

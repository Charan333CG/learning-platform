import { createContext, useContext, useState, ReactNode, useEffect } from "react";

interface AccessibilityContextType {
  highContrast: boolean;
  toggleHighContrast: () => void;
  fontSize: number;
  setFontSize: (size: number) => void;
  speak: (text: string) => void;
  stopSpeaking: () => void;
  isSpeaking: boolean;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [highContrast, setHighContrast] = useState(false);
  const [fontSize, setFontSizeState] = useState(16);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    // Load high contrast preference
    const savedContrast = localStorage.getItem("highContrast");
    if (savedContrast === "true") {
      setHighContrast(true);
      document.body.classList.add("high-contrast");
    }

    // Load font size preference
    const savedFontSize = localStorage.getItem("fontSize");
    if (savedFontSize) {
      const size = parseInt(savedFontSize);
      setFontSizeState(size);
      document.documentElement.style.fontSize = `${size}px`;
    }
  }, []);

  const toggleHighContrast = () => {
    setHighContrast((prev) => {
      const newValue = !prev;
      localStorage.setItem("highContrast", String(newValue));
      if (newValue) {
        document.body.classList.add("high-contrast");
      } else {
        document.body.classList.remove("high-contrast");
      }
      return newValue;
    });
  };

  const setFontSize = (size: number) => {
    setFontSizeState(size);
    localStorage.setItem("fontSize", String(size));
    document.documentElement.style.fontSize = `${size}px`;
  };

  const speak = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel(); // Stop any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  return (
    <AccessibilityContext.Provider
      value={{ highContrast, toggleHighContrast, fontSize, setFontSize, speak, stopSpeaking, isSpeaking }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (context === undefined) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider");
  }
  return context;
}

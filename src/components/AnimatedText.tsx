import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface AnimatedTextProps {
  text: string;
  className?: string;
  delay?: number;
  wordDelay?: number;
  onComplete?: () => void;
}

export const AnimatedText = ({
  text,
  className = "",
  delay = 0,
  wordDelay = 0.15,
  onComplete,
}: AnimatedTextProps) => {
  const words = text.split(" ");
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const totalDuration = delay + words.length * wordDelay * 1000;
    const timer = setTimeout(() => {
      setIsComplete(true);
      onComplete?.();
    }, totalDuration);
    return () => clearTimeout(timer);
  }, [delay, words.length, wordDelay, onComplete]);

  return (
    <span className={className}>
      {words.map((word, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            delay: delay / 1000 + index * wordDelay,
            ease: [0.4, 0, 0.2, 1],
          }}
          className="inline-block mr-[0.3em]"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
};

interface TypewriterTextProps {
  text: string;
  className?: string;
  delay?: number;
  speed?: number;
  onComplete?: () => void;
}

export const TypewriterText = ({
  text,
  className = "",
  delay = 0,
  speed = 50,
  onComplete,
}: TypewriterTextProps) => {
  const [displayedText, setDisplayedText] = useState("");
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    const delayTimer = setTimeout(() => {
      let currentIndex = 0;
      const interval = setInterval(() => {
        if (currentIndex <= text.length) {
          setDisplayedText(text.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            setShowCursor(false);
            onComplete?.();
          }, 500);
        }
      }, speed);

      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(delayTimer);
  }, [text, delay, speed, onComplete]);

  return (
    <span className={className}>
      {displayedText}
      {showCursor && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="inline-block w-[2px] h-[1em] bg-primary ml-1 align-middle"
        />
      )}
    </span>
  );
};

interface FadeInTextProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const FadeInText = ({
  children,
  className = "",
  delay = 0,
}: FadeInTextProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.8,
        delay: delay / 1000,
        ease: [0.4, 0, 0.2, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

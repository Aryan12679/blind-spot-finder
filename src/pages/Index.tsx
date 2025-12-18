import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AnimatedText, FadeInText } from "@/components/AnimatedText";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showFirstLine, setShowFirstLine] = useState(false);
  const [showSecondLine, setShowSecondLine] = useState(false);
  const [showButtons, setShowButtons] = useState(false);

  useEffect(() => {
    const timer1 = setTimeout(() => setShowFirstLine(true), 800);
    const timer2 = setTimeout(() => setShowSecondLine(true), 4000);
    const timer3 = setTimeout(() => setShowButtons(true), 6000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  const handleSignIn = () => {
    if (user) {
      navigate("/domains");
    } else {
      navigate("/auth");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated Background Gradient */}
      <div className="absolute inset-0 opacity-50">
        <motion.div
          animate={{
            background: [
              "radial-gradient(ellipse at 20% 30%, hsl(8 65% 60% / 0.08) 0%, transparent 50%)",
              "radial-gradient(ellipse at 80% 70%, hsl(8 65% 60% / 0.08) 0%, transparent 50%)",
              "radial-gradient(ellipse at 50% 50%, hsl(8 65% 60% / 0.08) 0%, transparent 50%)",
              "radial-gradient(ellipse at 20% 30%, hsl(8 65% 60% / 0.08) 0%, transparent 50%)",
            ],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-4xl">
        {/* First Line */}
        <AnimatePresence>
          {showFirstLine && (
            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="uqe-heading-xl text-foreground mb-8"
            >
              <AnimatedText
                text="Most failures don't come from wrong answers."
                wordDelay={0.12}
              />
            </motion.h1>
          )}
        </AnimatePresence>

        {/* Second Line */}
        <AnimatePresence>
          {showSecondLine && (
            <FadeInText delay={0}>
              <p className="text-xl md:text-2xl text-muted-foreground font-light mb-4">
                They come from questions never asked.
              </p>
            </FadeInText>
          )}
        </AnimatePresence>

        {/* Separator Line */}
        <AnimatePresence>
          {showSecondLine && (
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 1, delay: 1 }}
              className="w-24 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent mx-auto my-12"
            />
          )}
        </AnimatePresence>

        {/* Buttons */}
        <AnimatePresence>
          {showButtons && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <motion.button
                onClick={handleSignIn}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="uqe-button-primary min-w-[200px]"
              >
                {user ? "Go to Dashboard" : "Sign In"}
              </motion.button>
              {!user && (
                <motion.button
                  onClick={() => navigate("/auth")}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-8 py-4 bg-transparent border border-border/50 text-foreground rounded-lg hover:border-border hover:bg-secondary/30 transition-all min-w-[200px]"
                >
                  Sign Up
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 7, duration: 1 }}
        className="absolute bottom-8 left-0 right-0 text-center"
      >
        <p className="text-xs text-muted-foreground/50">
          UQE does not replace human judgment. It protects it from blind spots.
        </p>
      </motion.footer>
    </div>
  );
};

export default Index;

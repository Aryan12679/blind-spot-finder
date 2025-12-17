import { motion } from "framer-motion";
import { Heart, GraduationCap, Wheat } from "lucide-react";
import { DomainCard } from "@/components/DomainCard";
import { FadeInText } from "@/components/AnimatedText";

const DomainSelection = () => {
  const domains = [
    {
      icon: Heart,
      title: "Healthcare",
      description: "Detect diagnostic blind spots and clinical reasoning gaps before they become critical.",
      tagline: "What assumptions decide life or death?",
      path: "/healthcare",
      accentColor: "coral" as const,
    },
    {
      icon: GraduationCap,
      title: "Education",
      description: "Expose conceptual gaps and learning blind spots that prevent true understanding.",
      tagline: "What if learning fails before exams?",
      path: "/education",
      accentColor: "cyan" as const,
    },
    {
      icon: Wheat,
      title: "Agriculture",
      description: "Prevent costly assumptions and unexamined beliefs in farming decisions.",
      tagline: "What if loss starts before sowing?",
      path: "/agriculture",
      accentColor: "amber" as const,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="py-8 px-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="uqe-container"
        >
          <a href="/" className="inline-block">
            <span className="text-2xl font-display font-light text-foreground">UQE</span>
          </a>
        </motion.div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="uqe-container">
          {/* Title */}
          <FadeInText className="text-center mb-16">
            <h1 className="uqe-heading-lg text-foreground mb-4">
              Select your domain
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Each domain applies UQE's reasoning framework to expose the questions that matter most.
            </p>
          </FadeInText>

          {/* Domain Cards */}
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {domains.map((domain, index) => (
              <motion.div
                key={domain.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.2 + index * 0.15,
                  ease: [0.4, 0, 0.2, 1],
                }}
              >
                <DomainCard {...domain} />
              </motion.div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center">
        <p className="text-xs text-muted-foreground/50">
          UQE does not replace human judgment. It protects it from blind spots.
        </p>
      </footer>
    </div>
  );
};

export default DomainSelection;

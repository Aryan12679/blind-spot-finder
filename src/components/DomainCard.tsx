import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface DomainCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  tagline: string;
  path: string;
  accentColor: "coral" | "cyan" | "amber";
}

export const DomainCard = ({
  icon: Icon,
  title,
  description,
  tagline,
  path,
  accentColor,
}: DomainCardProps) => {
  const navigate = useNavigate();

  const glowClass = {
    coral: "uqe-glow-coral",
    cyan: "uqe-glow-cyan",
    amber: "uqe-glow-amber",
  }[accentColor];

  const borderClass = {
    coral: "group-hover:border-primary/50",
    cyan: "group-hover:border-accent/50",
    amber: "group-hover:border-warning/50",
  }[accentColor];

  const iconBgClass = {
    coral: "bg-primary/10 group-hover:bg-primary/20",
    cyan: "bg-accent/10 group-hover:bg-accent/20",
    amber: "bg-warning/10 group-hover:bg-warning/20",
  }[accentColor];

  const iconColorClass = {
    coral: "text-primary",
    cyan: "text-accent",
    amber: "text-warning",
  }[accentColor];

  return (
    <motion.button
      onClick={() => navigate(path)}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="group relative text-left w-full"
    >
      {/* Glow Effect */}
      <div
        className={`absolute inset-0 ${glowClass} rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl`}
      />

      {/* Card */}
      <div
        className={`relative uqe-card p-8 h-full ${borderClass}`}
      >
        {/* Icon */}
        <div
          className={`w-16 h-16 rounded-xl ${iconBgClass} flex items-center justify-center mb-6 transition-colors duration-300`}
        >
          <Icon className={`w-8 h-8 ${iconColorClass}`} />
        </div>

        {/* Content */}
        <h3 className="uqe-heading-lg text-foreground mb-3">{title}</h3>
        <p className="text-muted-foreground mb-6">{description}</p>

        {/* Tagline - appears on hover */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          className={`text-sm ${iconColorClass} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
        >
          {tagline}
        </motion.p>

        {/* Arrow indicator */}
        <div className="absolute bottom-8 right-8 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className={iconColorClass}
          >
            <path
              d="M5 12H19M19 12L12 5M19 12L12 19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </motion.button>
  );
};

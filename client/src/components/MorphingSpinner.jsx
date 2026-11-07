import { Snowflake } from "lucide-react";

export function MorphingSpinner({ size = "lg", className = "" }) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-20 h-20",
  };

  return (
    <div
      className={`snowflake-spinner relative ${sizeClasses[size] || sizeClasses.lg} ${className}`}
      role="status"
      aria-label="Loading"
    >
      <span className="snowflake-spinner__orbit" aria-hidden="true">
        <span className="snowflake-spinner__orbit-dot" />
      </span>
      <Snowflake className="snowflake-spinner__icon" aria-hidden="true" />
    </div>
  );
}

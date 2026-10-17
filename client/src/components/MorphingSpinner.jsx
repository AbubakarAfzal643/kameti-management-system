export function MorphingSpinner({ size = "lg", className = "" }) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-20 h-20",
  };

  return (
    <div className={`relative ${sizeClasses[size] || sizeClasses.lg} ${className}`}>
      {/* Ambient Glow */}
      <div className="absolute -inset-2 bg-emerald-500/25 blur-md animate-smoothMorph" />
      {/* Morphing Tile */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#065F46] via-[#087F5B] to-[#10B981] shadow-xl shadow-emerald-700/30 animate-smoothMorph border border-emerald-300/30" />
    </div>
  );
}

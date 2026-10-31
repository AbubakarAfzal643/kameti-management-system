export function MorphingSpinner({ size = "lg", className = "" }) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-20 h-20",
  };

  return (
    <div className={`relative ${sizeClasses[size] || sizeClasses.lg} ${className}`}>
      {/* Ambient Radial Glow */}
      <div className="absolute -inset-2.5 bg-emerald-500/35 blur-xl animate-smoothMorph" />
      <div className="absolute -inset-1 bg-cyan-400/20 blur-md animate-smoothMorph" />
      {/* Morphing Tile */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#064e3b] via-[#10B981] to-[#34D399] shadow-2xl shadow-emerald-500/40 animate-smoothMorph border border-emerald-300/50 backdrop-blur-md" />
    </div>
  );
}

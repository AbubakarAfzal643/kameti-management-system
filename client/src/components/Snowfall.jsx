const SNOWFLAKES = Array.from({ length: 60 }, (_, index) => ({
  left: `${(index * 37 + 8) % 100}%`,
  duration: `${12 + (index % 6) * 2}s`,
  delay: `${-((index * 3) % 20)}s`,
  size: `${8 + (index % 5) * 2}px`,
  opacity: 0.4 + (index % 4) * 0.12,
}));

export default function Snowfall({ className = "" }) {
  return (
    <div className={`snowfall ${className}`.trim()} aria-hidden="true">
      {SNOWFLAKES.map((snowflake, index) => (
        <span
          key={index}
          className="snowfall__flake"
          style={{
            "--snow-left": snowflake.left,
            "--snow-duration": snowflake.duration,
            "--snow-delay": snowflake.delay,
            "--snow-size": snowflake.size,
            "--snow-opacity": snowflake.opacity,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}

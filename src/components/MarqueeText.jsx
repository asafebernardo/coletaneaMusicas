import { useEffect, useRef, useState } from "react";

const GAP = 48;
const SPEED = 36;

export default function MarqueeText({ text, className = "", repeat = true }) {
  const boxRef = useRef(null);
  const sampleRef = useRef(null);
  const [motion, setMotion] = useState(null);

  useEffect(() => {
    const box = boxRef.current;
    const sample = sampleRef.current;
    if (!box || !sample) return undefined;

    const measure = () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const width = sample.scrollWidth;
      const overflow = !reduce && width > box.clientWidth + 1;
      setMotion(
        overflow
          ? {
              duration: Math.max(repeat ? 8 : 3, (width + GAP) / SPEED),
              distance: width + GAP,
              shift: Math.max(0, width - box.clientWidth) + GAP,
            }
          : null,
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [text, repeat]);

  return (
    <span ref={boxRef} className={`relative block min-w-0 flex-1 overflow-hidden ${className}`}>
      <span ref={sampleRef} className="pointer-events-none absolute whitespace-nowrap opacity-0" aria-hidden>
        {text}
      </span>
      {motion ? (
        <span
          className={repeat ? "marquee-track" : "marquee-track marquee-track-once"}
          style={{
            animationDuration: `${motion.duration}s`,
            ...(repeat ? {} : { "--marquee-distance": `${motion.shift}px` }),
          }}
        >
          <span className="marquee-item">{text}</span>
          {repeat ? (
            <span className="marquee-item" aria-hidden>
              {text}
            </span>
          ) : null}
        </span>
      ) : (
        <span className="block truncate">{text}</span>
      )}
    </span>
  );
}

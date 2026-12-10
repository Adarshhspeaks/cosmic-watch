import React, { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';

interface SpotlightPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hazard?: boolean;
}

/**
 * Optical glass container with JS-tracked cursor spotlight reflection along the surface.
 */
export const SpotlightPanel: React.FC<SpotlightPanelProps> = ({
  children,
  hazard = false,
  className = '',
  onMouseMove,
  ...rest
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }
    onMouseMove?.(e);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`spotlight-surface ${hazard ? 'hud-panel-hazard' : 'hud-panel'} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

/**
 * Smoothly animates numeric telemetry values whenever the target changes.
 */
export const AnimatedCounter: React.FC<{
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}> = ({ value, decimals = 0, suffix = '', className = '' }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValue = useRef(value);

  useEffect(() => {
    const controls = animate(prevValue.current, value, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(latest)
    });
    prevValue.current = value;
    return () => controls.stop();
  }, [value]);

  const formatted = decimals > 0 ? displayValue.toFixed(decimals) : Math.round(displayValue).toString();

  return (
    <span className={className}>
      {formatted}
      {suffix}
    </span>
  );
};

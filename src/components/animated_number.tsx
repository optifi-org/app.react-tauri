import { useEffect } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

interface AnimatedNumberProps {
  value: number;
}

export function AnimatedNumber({ value }: AnimatedNumberProps) {
  const spring = useSpring(value, { mass: 0.5, stiffness: 100, damping: 20 });
  useEffect(() => {
    spring.set(value);
  }, [value, spring]);
  const display = useTransform(spring, (v) => Math.round(v).toLocaleString());
  return <motion.span>{display}</motion.span>;
}

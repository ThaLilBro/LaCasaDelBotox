import { motion } from 'framer-motion';

const GOLD = '#D4AF37';
const GOLD_LIGHT = '#FFE9A8';
const ERROR_CORAL = '#F87171';
const WARN_AMBER = '#FBBF24';

const DIRECTION_ROTATION = {
  right: 0,
  down: 90,
  left: 180,
  up: -90,
};

/**
 * 5 circular biometric feedback animations adapted from reference pack:
 * - 'direction': solid left arc + dashed right arc + directional arrow (up/down/left/right)
 * - 'processing': outer ring + rotating inner semicircle clock
 * - 'approved': smooth circular draw + checkmark stroke
 * - 'error': dashed outer ring + cross mark (failed upload / rejected capture)
 * - 'wrongPose': circle with diagonal slash + subtle shake (wrong expression / pose)
 */
export default function ScanFeedbackIcon({
  type = 'approved',
  direction = 'right',
  size = 56,
  className = '',
}) {
  const strokeWidth = 2.6;

  if (type === 'direction') {
    const rot = DIRECTION_ROTATION[direction] ?? 0;
    return (
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={className}
        style={{ transform: `rotate(${rot}deg)` }}
        aria-hidden="true"
      >
        {/* Solid left semicircle arc */}
        <motion.path
          d="M 24 6 A 18 18 0 0 0 24 42"
          stroke={GOLD_LIGHT}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ pathLength: 0.2, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        />
        {/* Dashed right semicircle segments */}
        <motion.path
          d="M 28 6.5 A 18 18 0 0 1 38.5 13.5"
          stroke={GOLD}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ opacity: 0.2 }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.4, repeat: Infinity, delay: 0 }}
        />
        <motion.path
          d="M 41.8 19.5 A 18 18 0 0 1 41.8 28.5"
          stroke={GOLD}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ opacity: 0.2 }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.4, repeat: Infinity, delay: 0.2 }}
        />
        <motion.path
          d="M 38.5 34.5 A 18 18 0 0 1 28 41.5"
          stroke={GOLD}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ opacity: 0.2 }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.4, repeat: Infinity, delay: 0.4 }}
        />
        {/* Animated directional arrow inside */}
        <motion.g
          animate={{ x: [-1.5, 2.5, -1.5] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <line
            x1="15"
            y1="24"
            x2="31"
            y2="24"
            stroke={GOLD_LIGHT}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <polyline
            points="25,18 31.5,24 25,30"
            stroke={GOLD_LIGHT}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.g>
      </motion.svg>
    );
  }

  if (type === 'processing') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <circle
          cx="24"
          cy="24"
          r="18"
          stroke="rgba(212,175,55,0.28)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx="24"
          cy="24"
          r="18"
          stroke={GOLD_LIGHT}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray="48 70"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '24px 24px' }}
        />
        {/* Inner rotating semicircle clock */}
        <motion.path
          d="M 24 12 A 12 12 0 0 1 24 36 Z"
          fill={GOLD}
          opacity="0.85"
          animate={{ rotate: 360 }}
          transition={{ duration: 2.0, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '24px 24px' }}
        />
      </svg>
    );
  }

  if (type === 'approved') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <motion.circle
          cx="24"
          cy="24"
          r="18"
          stroke={GOLD_LIGHT}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.path
          d="M 16 24.5 L 21.5 30 L 32.5 18.5"
          stroke={GOLD_LIGHT}
          strokeWidth={strokeWidth + 0.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.28, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
    );
  }

  if (type === 'error') {
    return (
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={className}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18 }}
        aria-hidden="true"
      >
        {/* Dashed outer ring (8 segments) */}
        <motion.circle
          cx="24"
          cy="24"
          r="18"
          stroke={ERROR_CORAL}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray="6 8.1"
          animate={{ rotate: [0, 22] }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{ transformOrigin: '24px 24px' }}
        />
        <motion.line
          x1="18"
          y1="18"
          x2="30"
          y2="30"
          stroke={ERROR_CORAL}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.22, delay: 0.08 }}
        />
        <motion.line
          x1="30"
          y1="18"
          x2="18"
          y2="30"
          stroke={ERROR_CORAL}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.22, delay: 0.16 }}
        />
      </motion.svg>
    );
  }

  // 'wrongPose': circle with diagonal slash + subtle shake
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      initial={{ x: 0, scale: 0.85 }}
      animate={{ x: [-4, 4, -3, 3, 0], scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      <circle
        cx="24"
        cy="24"
        r="18"
        stroke={WARN_AMBER}
        strokeWidth={strokeWidth}
      />
      <motion.line
        x1="12"
        y1="12"
        x2="36"
        y2="36"
        stroke={WARN_AMBER}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.28, delay: 0.05 }}
      />
    </motion.svg>
  );
}

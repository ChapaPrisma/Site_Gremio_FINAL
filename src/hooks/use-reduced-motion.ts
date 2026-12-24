import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Se a pessoa pediu menos movimento nos ajustes do aparelho. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => subscription.remove();
  }, []);
  return reduced;
}

import React, { useEffect } from "react";
import Animated, {
  cancelAnimation, ReduceMotion, useAnimatedStyle, useReducedMotion,
  useSharedValue, withDelay, withSequence, withTiming,
} from "react-native-reanimated";

// Brief, opt-in accents. Never used on secret role reveals or phone handoffs.
export default function PortraitMotion({ children, active = true, trigger = 0, variant = "entrance", delay = 0 }) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(scale);
    cancelAnimation(translateY);
    scale.value = 1;
    translateY.value = 0;
    if (!active || reducedMotion) return;

    const timing = (value, duration) => withTiming(value, { duration, reduceMotion: ReduceMotion.System });
    if (variant === "pop") {
      scale.value = withSequence(ReduceMotion.System, timing(1.09, 110), timing(1, 170));
    } else if (variant === "winner") {
      translateY.value = withDelay(delay, withSequence(ReduceMotion.System, timing(-8, 160), timing(0, 220)), ReduceMotion.System);
    } else {
      scale.value = 0.94;
      translateY.value = 8;
      scale.value = withDelay(delay, timing(1, 260), ReduceMotion.System);
      translateY.value = withDelay(delay, timing(0, 260), ReduceMotion.System);
    }
    return () => {
      cancelAnimation(scale);
      cancelAnimation(translateY);
    };
  }, [active, trigger, variant, delay, reducedMotion, scale, translateY]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

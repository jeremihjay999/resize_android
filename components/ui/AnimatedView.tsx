import React, { useEffect, useRef } from 'react';
import { Animated, ViewProps, StyleSheet } from 'react-native';

type AnimationType = 'fadeIn' | 'slideUp' | 'slideIn' | 'scale' | 'bounce';

interface AnimatedViewProps extends ViewProps {
  animation?: AnimationType;
  duration?: number;
  delay?: number;
  initialValue?: number;
  finalValue?: number;
}

export function AnimatedView({
  children,
  animation = 'fadeIn',
  duration = 300,
  delay = 0,
  initialValue = 0,
  finalValue = 1,
  style,
  ...props
}: AnimatedViewProps) {
  // Use useRef to maintain the animated value across renders
  const animatedValue = useRef(new Animated.Value(initialValue)).current;
  
  useEffect(() => {
    // Reset the animated value to initial state
    animatedValue.setValue(initialValue);
    
    // Start the animation
    Animated.timing(animatedValue, {
      toValue: finalValue,
      duration: duration,
      delay: delay,
      useNativeDriver: true,
    }).start();
    
    // Clean up function
    return () => {
      // Optional: you can stop animations here if needed
      // animatedValue.stopAnimation();
    };
  }, [initialValue, finalValue, duration, delay, props.key]); // Add key as a dependency
  
  const getAnimatedStyle = () => {
    switch (animation) {
      case 'fadeIn':
        return {
          opacity: animatedValue,
        };
      case 'slideUp':
        return {
          opacity: animatedValue,
          transform: [
            {
              translateY: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              }),
            },
          ],
        };
      case 'slideIn':
        return {
          opacity: animatedValue,
          transform: [
            {
              translateX: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              }),
            },
          ],
        };
      case 'scale':
        return {
          opacity: animatedValue,
          transform: [
            {
              scale: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 1],
              }),
            },
          ],
        };
      case 'bounce':
        return {
          transform: [
            {
              scale: animatedValue.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [0.8, 1.1, 1],
              }),
            },
          ],
        };
      default:
        return {
          opacity: animatedValue,
        };
    }
  };
  
  return (
    <Animated.View style={[style, getAnimatedStyle()]} {...props}>
      {children}
    </Animated.View>
  );
} 
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';

interface FeedbackOverlayProps {
  type: 'correct' | 'incorrect' | null;
  visible: boolean;
}

const FeedbackOverlay: React.FC<FeedbackOverlayProps> = ({
  type,
  visible,
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (visible && type) {
      opacity.setValue(1);
      scale.setValue(0.5);

      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(1200),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
  }, [visible, type, opacity, scale]);

  if (!type || !visible) return null;

  const isCorrect = type === 'correct';
  const bgColor = isCorrect
    ? 'rgba(76, 175, 80, 0.85)'
    : 'rgba(244, 67, 54, 0.85)';

  return (
    <Animated.View
      style={[styles.overlay, { opacity, backgroundColor: bgColor }]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Animated.Text style={styles.emoji}>
          {isCorrect ? '\u2B50' : '\uD83D\uDD04'}
        </Animated.Text>
        <Animated.Text style={styles.text}>
          {isCorrect ? 'Great Job!' : 'Try Again!'}
        </Animated.Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  emoji: {
    fontSize: 96,
    textAlign: 'center',
  },
  text: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 12,
  },
});

export default FeedbackOverlay;

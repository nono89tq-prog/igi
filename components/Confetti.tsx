import React, { useEffect, useState } from 'react';
import { StyleSheet, Dimensions, View } from 'react-native';
import { MotiView } from 'moti';

const { width, height } = Dimensions.get('window');

const CONFETTI_COLORS = [
  '#FF6B9D', '#FF6B6B', '#FBBF24', '#C4F042', 
  '#10B981', '#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899'
];

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  size: number;
  rotation: number;
  delay: number;
}

interface ConfettiProps {
  active: boolean;
  duration?: number;
}

export const Confetti: React.FC<ConfettiProps> = ({ active, duration = 3000 }) => {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (active) {
      const newPieces: ConfettiPiece[] = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * width,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        size: Math.random() * 10 + 8,
        rotation: Math.random() * 360,
        delay: Math.random() * 500,
      }));
      setPieces(newPieces);
      setVisible(true);

      const timer = setTimeout(() => {
        setVisible(false);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [active, duration]);

  if (!visible || !active) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {pieces.map((piece) => (
        <MotiView
          key={piece.id}
          from={{
            translateX: piece.x,
            translateY: -50,
            rotate: `${piece.rotation}deg`,
            opacity: 1,
          }}
          animate={{
            translateX: piece.x + (Math.random() - 0.5) * 100,
            translateY: height + 50,
            rotate: `${piece.rotation + 720}deg`,
            opacity: 0,
          }}
          transition={{
            type: 'timing',
            duration: 2500 + Math.random() * 1000,
            delay: piece.delay,
          }}
          style={[
            styles.confettiPiece,
            {
              width: piece.size,
              height: piece.size * 0.6,
              backgroundColor: piece.color,
              borderRadius: 2,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    zIndex: 1000,
  },
  confettiPiece: {
    position: 'absolute',
  },
});

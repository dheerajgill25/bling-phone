import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, ViewStyle } from 'react-native';
import { AppColor } from '../theme';

interface Props {
  style?: ViewStyle | ViewStyle[];
}

const ShimmerBlock: React.FC<Props> = ({ style }) => {
  const translateX = useRef(new Animated.Value(-100)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (loopRef.current) {
      loopRef.current.stop();
    }
    loopRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, {
          toValue: 300,
          duration: 1200,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: -100,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loopRef.current.start();

    return () => {
      if (loopRef.current) {
        loopRef.current.stop();
      }
    };
  }, [translateX]);

  return (
    <View style={[styles.shimmerBase, style as any]}>
      <Animated.View
        pointerEvents="none"
        style={[styles.shimmerHighlight, { transform: [{ translateX }] }]}
      />
    </View>
  );
};
const styles = StyleSheet.create({
  shimmerBase: {
    backgroundColor: AppColor.lightSilvertwo,
    overflow: 'hidden',
    position: 'relative',
  },
  shimmerHighlight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 120,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
})

export default ShimmerBlock;

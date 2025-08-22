import React from 'react';
import {View} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
} from 'react-native-reanimated';
import { AppColor } from '../theme/AppColor';

type AnimatedBarsProps = {
  values: number[];
};

const AnimatedPath = Animated.createAnimatedComponent(Path);

const AnimatedBars: React.FC<AnimatedBarsProps> = ({values}) => {
  const barHeights = values.map(value => useSharedValue(value));

  const animatedProps = barHeights.map((barHeight, index) =>
    useAnimatedProps(() => ({
      d: `M${1 + index * 4.29138} ${20 - barHeight.value}V${barHeight.value}`,
    })),
  );

  React.useEffect(() => {
    values.forEach((value, index) => {
      barHeights[index].value = withTiming(value, {duration: 500});
    });
  }, [values, barHeights]);

  return (
    <View>
      <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        {animatedProps.map((props, index) => (
          <AnimatedPath
            key={index}
            animatedProps={props}
            stroke={AppColor.Charcoal}
            strokeWidth="1.90728"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </Svg>
    </View>
  );
};

export default AnimatedBars;

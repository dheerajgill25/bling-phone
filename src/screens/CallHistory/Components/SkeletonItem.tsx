import React from 'react';
import { View } from 'react-native';
import { styles } from '../hooks/styles';
import ShimmerBlock from '../../../components/ShimmerBlock';

const SkeletonItem: React.FC = () => {
  return (
    <View style={styles.skeletonItem}>
      <View style={styles.skeletonLeftRow}>
        <ShimmerBlock style={styles.skeletonAvatar} />
        <View style={styles.skeletonCenter}>
          <ShimmerBlock style={styles.skeletonLineLg} />
          <ShimmerBlock style={styles.skeletonLineSm} />
          <View style={styles.skeletonTimeRow}>
            <ShimmerBlock style={styles.skeletonIcon} />
            <ShimmerBlock style={styles.skeletonTime} />
          </View>
        </View>
      </View>
      <ShimmerBlock style={styles.skeletonInfoBtn} />
    </View>
  );
};

export default SkeletonItem;

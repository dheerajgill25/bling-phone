import React from "react";
import Svg, { Path } from "react-native-svg";
import { AppColor } from "../../theme/AppColor";

const PlayIcon: React.FC = () => {
  return (
    <Svg width={18} height={18} viewBox="0 0 18 18" fill="none">
      <Path
        opacity={0.5}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.98969 17.9794C13.9545 17.9794 17.9794 13.9545 17.9794 8.98969C17.9794 4.02482 13.9545 0 8.98969 0C4.02482 0 0 4.02482 0 8.98969C0 13.9545 4.02482 17.9794 8.98969 17.9794Z"
        fill={AppColor.Charcoal}
      />
      <Path
        d="M12.0583 9.94172L7.81501 12.447C7.13198 12.8502 6.2926 12.3253 6.2926 11.495V6.48442C6.2926 5.65405 7.13198 5.12918 7.81501 5.53244L12.0583 8.0377C12.761 8.45266 12.761 9.52675 12.0583 9.94172Z"
        fill={AppColor.Charcoal}
      />
    </Svg>
  );
};

export default PlayIcon;

import React from "react";
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from "react-native-svg";
import { AppColor } from "../../../theme/AppColor";

const SuccessIcon = () => {
  return (
    <Svg width="51" height="50" viewBox="0 0 51 50" fill="none">
      <Circle cx="25.0898" cy="25" r="25" fill={AppColor.greenSuccess} fillOpacity="0.3" />
      <Circle
        cx="25.09"
        cy="24.9999"
        r="19.697"
        fill={AppColor.greenSuccess}
        fillOpacity="0.84"
      />
      <G clipPath="url(#clip0_369_989)">
        <Path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M25.0001 15.1001C30.4677 15.1001 34.9001 19.5325 34.9001 25.0001C34.9001 30.4677 30.4677 34.9001 25.0001 34.9001C19.5325 34.9001 15.1001 30.4677 15.1001 25.0001C15.1001 19.5325 19.5325 15.1001 25.0001 15.1001Z"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M20.2856 24.5845L24.168 28.3L29.7142 21.7"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_369_989">
          <Rect
            width="22"
            height="22"
            fill="white"
            transform="translate(14 14)"
          />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default SuccessIcon;

import * as React from "react";
import Svg, { Path, G, ClipPath, Defs } from "react-native-svg";
import { AppColor } from "../../../../theme/AppColor";

const PriorityIcon = () => (
  <Svg width={13} height={13} fill="none">
    <G
      stroke={AppColor.black}
      strokeLinecap="round"
      strokeLinejoin="round"
      clipPath="url(#a)"
    >
      <Path
        strokeWidth={1.2}
        d="M6.73.771a.325.325 0 0 0-.46 0l-5.498 5.5a.325.325 0 0 0 0 .459l5.499 5.498a.325.325 0 0 0 .46 0l5.498-5.498a.325.325 0 0 0 0-.46L6.73.771Z"
      />
      <Path d="M6.5 4.333V6.5" />
      <Path strokeWidth={1.2} d="m6.5 8.67-.004-.004" />
    </G>
    <Defs>
      <ClipPath id="a">
        <Path fill={AppColor.white} d="M13 0H0v13h13z" />
      </ClipPath>
    </Defs>
  </Svg>
);
export default PriorityIcon;

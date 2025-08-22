import React from "react";
import Svg, { Path } from "react-native-svg";
import { AppColor } from "../../../../theme/AppColor";

const DownArrow = () => (
  <Svg
    width={9}
    height={6}
    fill="none"
  >
    <Path
      stroke={AppColor.greenSuccess}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="m1 1 3.5 4L8 1"
    />
  </Svg>
);
export default DownArrow;

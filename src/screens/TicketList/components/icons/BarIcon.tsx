import React from "react";
import Svg, { Path } from "react-native-svg";
import { AppColor } from "../../../../theme/AppColor";

const BarIcon = () => (
  <Svg
    width={10}
    height={6}
    fill="none"
  >
    <Path
      stroke={AppColor.orangeWarning}
      strokeLinecap="round"
      strokeWidth={1.4}
      d="M.8 1.1h8.4M.8 4.6h8.4"
    />
  </Svg>
);
export default BarIcon;

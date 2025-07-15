import React from "react";
import Svg, { Path } from "react-native-svg";
import { AppColor } from "../../../../theme/AppColor";

const UpArrow = () => (
  <Svg width={7} height={10} fill="none">
    <Path
      stroke={AppColor.error}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.022}
      d="M1 3.667 3.667 1l2.666 2.667M1 6.333l2.667-2.666 2.666 2.666M1 9l2.667-2.667L6.333 9"
    />
  </Svg>
);
export default UpArrow;

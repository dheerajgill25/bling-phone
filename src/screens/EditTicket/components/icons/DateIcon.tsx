import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { AppColor } from "../../../../theme/AppColor";

const DateIcon = () => (
  <Svg width={12} height={14} fill="none">
    <Path
      fill={AppColor.darkBackground}
      d="M11 1.5H9.5V1a.5.5 0 0 0-1 0v.5h-5V1a.5.5 0 0 0-1 0v.5H1a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-10a1 1 0 0 0-1-1Zm-8.5 1V3a.5.5 0 1 0 1 0v-.5h5V3a.5.5 0 1 0 1 0v-.5H11v2H1v-2h1.5Zm8.5 10H1v-7h10v7Z"
    />
  </Svg>
);
export default DateIcon;

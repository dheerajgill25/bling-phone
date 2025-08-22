import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { AppColor } from "../../../../theme/AppColor";

const AssigneeIcon = () => (
  <Svg width={14} height={14} fill="none">
    <Path
      fill={AppColor.darkBackground}
      d="M7 .5A6.5 6.5 0 1 0 13.5 7 6.507 6.507 0 0 0 7 .5ZM3.63 11.344a4 4 0 0 1 6.74 0 5.49 5.49 0 0 1-6.74 0ZM5 6.5a2 2 0 1 1 4 0 2 2 0 0 1-4 0Zm6.11 4.15a4.979 4.979 0 0 0-2.254-1.796 3 3 0 1 0-3.712 0A4.979 4.979 0 0 0 2.89 10.65a5.5 5.5 0 1 1 8.22 0Z"
    />
  </Svg>
);
export default AssigneeIcon;

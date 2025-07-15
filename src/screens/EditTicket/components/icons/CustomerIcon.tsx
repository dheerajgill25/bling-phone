import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { AppColor } from "../../../../theme/AppColor";

const CustomerIcon = () => (
  <Svg width={16} height={16} fill="none">
    <Path
      fill={AppColor.black}
      d="M11.5 14H8v1h3.5v-1ZM15 12H8v1h7v-1ZM15 10H8v1h7v-1ZM2 10v1h2.293L1 14.293l.707.707L5 11.707V14h1v-4H2ZM14 4H8L6.293 2.293A1 1 0 0 0 5.586 2H2a1 1 0 0 0-1 1v6h1V3h3.586l1.707 1.707.293.293h6.415v4h1V5a1 1 0 0 0-1-1Z"
    />
  </Svg>
);
export default CustomerIcon;

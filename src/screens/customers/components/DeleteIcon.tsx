import React from "react";
import Svg, { Path } from "react-native-svg";
import { AppColor } from "../../../theme/AppColor";

const DeleteIcon = () => (
  <Svg width="20" height="19" viewBox="0 0 12 13" fill="none">
    <Path
      d="M4.44458 5.88892V9.55558"
      stroke={AppColor.Charcoal}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M6.88904 5.88892V9.55558"
      stroke={AppColor.Charcoal}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M0.77771 3.44409H10.5555"
      stroke={AppColor.Charcoal}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M2 3.44409H5.66667H9.33333V10.1663C9.33333 11.1789 8.51255 11.9996 7.5 11.9996H3.83333C2.82081 11.9996 2 11.1789 2 10.1663V3.44409Z"
      stroke={AppColor.Charcoal}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M3.8335 2.22222C3.8335 1.54721 4.3807 1 5.05572 1H6.27794C6.95297 1 7.50016 1.54721 7.50016 2.22222V3.44444H3.8335V2.22222Z"
      stroke={AppColor.Charcoal}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default DeleteIcon;

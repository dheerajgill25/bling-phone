import React from "react";
import Svg, { Path } from "react-native-svg";
import { AppColor } from "../../../theme/AppColor";

const EditIcon = () => (
  <Svg width="20" height="19" viewBox="0 0 12 11" fill="none">
    <Path
      d="M1 10.2621H10.7778M1 10.2621V7.81766L5.88889 2.92878M1 10.2621H3.44444L8.33333 5.37322M5.88889 2.92878L7.64192 1.17571L7.64302 1.17467C7.88429 0.933358 8.00517 0.812487 8.1445 0.767216C8.26727 0.727334 8.39945 0.727334 8.52223 0.767216C8.66144 0.812456 8.78219 0.933187 9.02316 1.17416L10.0864 2.23737C10.3284 2.47938 10.4494 2.60045 10.4948 2.73998C10.5347 2.86272 10.5346 2.99492 10.4948 3.11766C10.4494 3.25719 10.3284 3.37826 10.0864 3.62027L7.64302 6.06364L3.44444 10.2621H1"
      stroke={AppColor.black}
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default EditIcon;

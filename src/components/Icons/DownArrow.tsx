import React from "react";
import Svg, { Path } from "react-native-svg";

const DownArrow = () => (
  <Svg
    width={9}
    height={6}
    fill="none"
  >
    <Path
      stroke="#81C771"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="m1 1 3.5 4L8 1"
    />
  </Svg>
);
export default DownArrow;

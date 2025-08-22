import * as React from "react";
import Svg, { Path } from "react-native-svg";

const StatusIcon = () => (
  <Svg width={14} height={14} fill="none">
    <Path
      fill="#18191F"
      d="M7 .5A6.5 6.5 0 1 0 13.5 7 6.507 6.507 0 0 0 7 .5Zm0 12A5.5 5.5 0 1 1 12.5 7 5.507 5.507 0 0 1 7 12.5Zm2.854-5.854a.5.5 0 0 1 0 .708l-2 2a.5.5 0 1 1-.708-.708L8.293 7.5H4.5a.5.5 0 0 1 0-1h3.793L7.146 5.354a.5.5 0 1 1 .708-.708l2 2Z"
    />
  </Svg>
);
export default StatusIcon;

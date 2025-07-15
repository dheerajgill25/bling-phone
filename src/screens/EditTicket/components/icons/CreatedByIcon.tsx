import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { AppColor } from "../../../../theme/AppColor";

const CreatedByIcon = () => (
  <Svg width={12} height={10} fill="none">
    <Path
      fill={AppColor.darkBackground}
      d="M11.168 3.105 1.164.036A.91.91 0 0 0 0 .908v8.183a.91.91 0 0 0 1.166.872L5.91 8.507v.584a.91.91 0 0 0 .909.909h1.818a.91.91 0 0 0 .91-.91V7.393l1.621-.497a.915.915 0 0 0 .652-.873V3.977a.914.914 0 0 0-.652-.872ZM5.91 7.557l-5 1.534V.908l5 1.534v5.115ZM8.637 9.09H6.82v-.863l1.818-.558v1.42Zm2.273-3.069h-.006L6.82 7.277V2.722l4.085 1.25h.006v2.05Z"
    />
  </Svg>
);
export default CreatedByIcon;

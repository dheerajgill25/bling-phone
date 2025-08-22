import React from "react";
import Svg, { Path } from "react-native-svg";
import { AppColor } from "../../../../theme/AppColor";

const ArcheiveIcon = () => (
  <Svg
    width={13}
    height={14}
    fill="none"
  >
    <Path
      stroke={AppColor.neutralGray}
      strokeWidth={1.291}
      d="M.782 6.773c0-2.7 0-4.05.839-4.889.838-.839 2.188-.839 4.888-.839 2.7 0 4.05 0 4.889.84.839.838.839 2.188.839 4.888"
    />
    <Path
      stroke={AppColor.darkJungleGreen}
      strokeWidth={1.291}
      d="M.782 7.918c0-1.603 0-2.405.312-3.018a2.864 2.864 0 0 1 1.252-1.251c.612-.313 1.414-.313 3.018-.313h2.29c1.605 0 2.407 0 3.02.313.538.274.976.712 1.25 1.251.313.613.313 1.415.313 3.018 0 1.604 0 2.406-.312 3.019a2.863 2.863 0 0 1-1.252 1.251c-.612.312-1.414.312-3.018.312H5.364c-1.604 0-2.406 0-3.018-.312a2.863 2.863 0 0 1-1.252-1.251C.782 10.324.782 9.522.782 7.918Z"
    />
    <Path
      stroke={AppColor.neutralGray}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.291}
      d="M6.51 6.2v3.437m0 0 1.432-1.432M6.51 9.637 5.078 8.205"
    />
  </Svg>
);
export default ArcheiveIcon;

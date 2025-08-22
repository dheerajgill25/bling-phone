import React from "react";
import Svg, { Circle, G, Path } from "react-native-svg";
import { AppColor } from "../../../theme/AppColor";

const DeleteNoteIcon = () => (
  <Svg
    width="51"
    height="50"
    viewBox="0 0 51 50"
    fill="none"
  >
    <Circle cx="25.09" cy="25" r="25" fill={AppColor.error} fillOpacity="0.3" />
    <Circle
      cx="25.09"
      cy="25.0001"
      r="19.697"
      fill={AppColor.error}
      fillOpacity="0.84"
    />
    <G clipPath="url(#clip0_223_1130)">
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M29.3108 21.8778H21.735C21.4732 21.8778 21.2615 21.6661 21.2615 21.4043C21.2615 21.1429 21.4732 20.9308 21.735 20.9308H29.3108C29.5726 20.9308 29.7843 21.1429 29.7843 21.4043C29.7843 21.6661 29.5726 21.8778 29.3108 21.8778ZM29.3108 24.7187H21.735..."
      />
    </G>
  </Svg>
);

export default DeleteNoteIcon;

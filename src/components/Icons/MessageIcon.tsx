import React from 'react'
import Svg, { Path } from 'react-native-svg';
import { AppColor } from '../../theme/AppColor';

const MessageIcon = () => {
  return (
    <Svg
      width="20"
      height="17"
      viewBox="0 0 20 17"
      fill="none"
    >
      <Path
        d="M6.66698 13.4987L8.57512 15.4069C8.76177 15.5949 8.98375 15.744 9.22831 15.8458C9.47287 15.9476 9.73509 16 9.99998 16C10.2649 16 10.5271 15.9476 10.7717 15.8458C11.0162 15.744 11.2382 15.5949 11.4248 15.4069L13.333 13.4987H14.9995C15.8835 13.4987 16.7312 13.1476 17.3562 12.5226C17.9813 11.8975 18.3325 11.0497 18.3325 10.1657V4.333C18.3325 3.44903 17.9813 2.60132 17.3562 1.97626C16.7312 1.35121 15.8835 1 14.9995 1H5.00048C4.11651 1 3.26875 1.35121 2.64369 1.97626C2.01863 2.60132 1.66748 3.44903 1.66748 4.333V10.1657C1.66748 11.0497 2.01863 11.8975 2.64369 12.5226C3.26875 13.1476 4.11651 13.4987 5.00048 13.4987H6.66698Z"
        stroke={AppColor.Charcoal}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M14.1664 5.9995H5.83386"
        stroke={AppColor.Charcoal}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M10.8334 8.49925H5.83386"
        stroke={AppColor.Charcoal}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default MessageIcon
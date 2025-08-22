import React from "react";
import Svg, { Circle, Path } from "react-native-svg";
import { AppColor } from "../../../../theme/AppColor";

const CallFill = () => {
  return (
    <Svg width="50" height="51" viewBox="0 0 50 51" fill="none">
      <Circle cx="25" cy="25.1147" r="25" fill={AppColor.error} fillOpacity="0.3" />
      <Circle
        cx="25.0001"
        cy="25.1147"
        r="19.697"
        fill={AppColor.error}
        fillOpacity="0.84"
      />
      <Path
        d="M16.77 22.7325C18.7484 27.044 22.2688 30.4718 26.6454 32.3301L27.347 32.6429C28.9522 33.3586 30.8391 32.8149 31.818 31.3548L32.7349 29.9875C33.033 29.5429 32.9423 28.9441 32.5258 28.608L29.4165 26.0981C28.9599 25.7294 28.2883 25.8154 27.9389 26.287L26.977 27.5858C24.5089 26.3675 22.505 24.3625 21.2875 21.8929L22.5854 20.9304C23.0569 20.5809 23.1427 19.9089 22.7742 19.4519L20.2658 16.3407C19.9299 15.9242 19.3316 15.8333 18.8874 16.1314L17.5114 17.0545C16.043 18.0397 15.5027 19.9433 16.2344 21.5536L16.7692 22.7308L16.77 22.7325Z"
        fill={AppColor.white}
      />
    </Svg>
  );
};

export default CallFill;

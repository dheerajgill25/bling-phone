import React from "react";
import { Snackbar } from "react-native-paper";
import { useDispatch, useSelector } from "react-redux";
import { State } from "../store/app";
import { showToast } from "../store/toast";

const Toaster = (): React.JSX.Element => {
  //

  const { visible, message } = useSelector((state: State) => state.toast.toast);
  const dispatch = useDispatch();
  return (
    <Snackbar
      duration={3000}
      visible={visible}
      onDismiss={() => dispatch(showToast({ message: "", visible: false }))}
      action={{
        label: "Close",
        onPress: () => {
          dispatch(showToast({ message: "", visible: false }));
        },
      }}
      theme={{ mode: "adaptive", roundness: 30 }}
      wrapperStyle={{ top: 20 }}
    >
      {message}
    </Snackbar>
  );
};

export default Toaster;

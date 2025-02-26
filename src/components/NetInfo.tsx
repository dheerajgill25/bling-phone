import React, { createContext, useEffect, useState } from "react";
import NetInfo from "@react-native-community/netinfo";
import { useDispatch } from "react-redux";

import { IToast, showToast } from "../store/toast";
import { showAlert } from "./Alert";

interface NetworkInfoProps {
  children: React.ReactNode;
}

export const NetworkContext = createContext({ isConnected: true });

const NetworkInfo = (props: NetworkInfoProps) => {
  const [isConnected, setIsConnected] = useState<boolean | any>(true);
  const dispatch = useDispatch();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (!state.isInternetReachable && !state.isConnected) {
        setIsConnected(state.isConnected);
        showAlert({
          message: "Your internet connection is unstable or disconnected ",
        });
      } else {
        dispatch(showToast({} as IToast));
      }
    });
    return () => unsubscribe();
  }, [isConnected]);

  return (
    <NetworkContext.Provider value={isConnected}>
      {props.children}
    </NetworkContext.Provider>
  );
};

export default NetworkInfo;

import { createNavigationContainerRef } from "@react-navigation/native";
import { type StackParamList } from "../routes/types";

export const navigationRef = createNavigationContainerRef<StackParamList>();

export function getNavigate() {
  if (!navigationRef.isReady()) {
    return;
  }

  return navigationRef.navigate;
}

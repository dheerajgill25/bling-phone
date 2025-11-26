import { NativeModules, Platform } from "react-native";
import { useEffect, useState } from "react";

const { UUIDManager } = NativeModules;

const useUUID = () => {
  const [uuid, setUUID] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (Platform.OS == "ios") {
      fetchUUID();
    }
  }, []);
  const fetchUUID = async () => {
    try {
      setLoading(true);
      const result = await UUIDManager.getUUID();
      setUUID(result);
    } catch (err: any) {
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };
  return { uuid, loading, error, fetchUUID };
};

export default useUUID;

import { useSelector } from "react-redux";
import { State } from "../../../store/app";
import { defaultUrl } from "../../../util/fetch";
const useTransfer = () => {
  const userData = useSelector((state: State) => state.user);

  const doTransferCall = async (req: any) => {
    const formdata = new FormData();
    try {
      for (let key in req) {
        if (req[key] !== null) {
          formdata.append(key, req[key]);
        }
      }
      if (userData && userData.status === "fulfilled") {
        const response = await fetch(
          `${defaultUrl}/platform/twilio/transfercall`,
          {
            method: "POST",
            body: formdata, // Remove the 'Content-Type' header
          }
        );

        if (!response.ok) {
          throw new Error("Failed to transfer call");
        }

        const responseText = await response.text();
        return responseText;
      }
    } catch (error: any) {
      console.error("Error transferring call:", error);
      throw error;
    }
  };

  const endTransferCall = async (req: any) => {
    const formdata = new FormData();
    try {
      // formdata.append("CallUUID", req?.CallUUID)
      formdata.append("number", req?.number);
      formdata.append("endCallTransfer", true);
      if (userData && userData.status === "fulfilled") {
        const response = await fetch(
          `${defaultUrl}/platform/twilio/endTransferCall/${req?.confId}/${req?.clientId}`,
          {
            method: "POST",
            body: formdata, // Remove the 'Content-Type' header
          }
        );
        if (!response.ok) {
          throw new Error("Failed to transfer call");
        }

        const responseText = await response.text();
        return responseText;
      }
    } catch (error: any) {
      console.error("Error transferring end call single:", error);
      throw error;
    }
  };

  const endTransferCallForMe = async (req: any, outgoing: boolean) => {
    const formdata = new FormData();
    try {
      if (!outgoing) {
        formdata.append("clientId", req?.clientId);
        formdata.append("confId", req?.confId);
        formdata.append("tasksid", req?.taskSid);
        formdata.append("email", req?.email);
        formdata.append("Caller", req?.Caller);
        formdata.append("Called", req?.Called);
        formdata.append("callType", "incoming_call");
        console.log("====================================");
        console.log(formdata);
        console.log("====================================");
        if (userData && userData.status === "fulfilled") {
          const response = await fetch(`${defaultUrl}/platform/complete/task`, {
            method: "POST",
            body: formdata,
          });
          if (!response.ok) {
            throw new Error("Failed to transfer call");
          }

          const responseText = await response.text();
          return responseText;
        }
      } else {
        formdata.append("clientId", req?.clientId);
        formdata.append("confId", req?.confId);
        formdata.append("operatorId", req?.operatorId);
        formdata.append("operatorName", req?.operatorName);
        formdata.append("wrapUp", false);
        formdata.append("multipleNumber", false);
        formdata.append("email", req?.email);
        formdata.append("Caller", req?.Caller);
        formdata.append("mainClientId", req?.mainClientId);
        formdata.append("source", "home.js");
        formdata.append("provider", "twilio");
        console.log("format---------", formdata);
        if (userData && userData.status === "fulfilled") {
          const response = await fetch(`${defaultUrl}/platform/end/update`, {
            method: "POST",
            body: formdata,
          });
          if (!response.ok) {
            throw new Error("Failed to transfer call");
          }

          const responseText = await response.json();
          return responseText;
        }
      }
    } catch (error: any) {
      console.error("Error transferring end call update:", error);
      throw error;
    }
  };
  return {
    doTransferCall,
    endTransferCall,
    endTransferCallForMe,
  };
};

export default useTransfer;

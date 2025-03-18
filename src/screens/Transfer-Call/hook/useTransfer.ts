import { useSelector } from 'react-redux';
import { State } from '../../../store/app';
import { defaultUrl } from '../../../util/fetch';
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
                        const response = await fetch(`${defaultUrl}/platform/twilio/transfercall`, {
                              method: "POST",
                              body: formdata, // Remove the 'Content-Type' header
                        });

                        if (!response.ok) {
                              throw new Error('Failed to transfer call');
                        }

                        const responseText = await response.text();
                        return responseText;
                  }
            } catch (error: any) {
                  console.error('Error transferring call:', error);
                  throw error;
            }
      };

      const endTransferCall = async (req: any) => {
            const formdata = new FormData();
            try {
                  // formdata.append("CallUUID", req?.CallUUID)
                  formdata.append("number", req?.number)
                  formdata.append("endCallTransfer", true)
                  if (userData && userData.status === "fulfilled") {
                        const response = await fetch(`${defaultUrl}/platform/twilio/endTransferCall/${req?.confId}/${req?.clientId}`, {
                              method: "POST",
                              body: formdata, // Remove the 'Content-Type' header
                        });
                        if (!response.ok) {
                              throw new Error('Failed to transfer call');
                        }

                        const responseText = await response.text();
                        return responseText;
                  }
            } catch (error: any) {
                  console.error('Error transferring end call single:', error);
                  throw error;
            }
      };

      const endTransferCallForMe = async (req: any) => {
            const formdata = new FormData();
            try {
                  formdata.append("clientId", req?.clientId)
                  formdata.append("confId", req?.confId)
                  formdata.append("operatorId", req?.operatorId)
                  formdata.append("operatorName", req?.operatorName)
                  formdata.append("wrapUp", false)
                  formdata.append("multipleNumber", false)
                  if (userData && userData.status === "fulfilled") {
                        const response = await fetch(`${defaultUrl}/platform/end/update`, {
                              method: "POST",
                              body: formdata, // Remove the 'Content-Type' header
                        });
                        if (!response.ok) {
                              throw new Error('Failed to transfer call');
                        }

                        const responseText = await response.text();
                        return responseText;
                  }
            } catch (error: any) {
                  console.error('Error transferring end call update:', error);
                  throw error;
            }
      };
      return {
            doTransferCall,
            endTransferCall,
            endTransferCallForMe
      };
};

export default useTransfer;


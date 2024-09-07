import {
  createEntityAdapter,
  createSlice,
  miniSerializeError,
  type PayloadAction,
  type SerializedError,
} from "@reduxjs/toolkit";
import {
  Call as TwilioCall,
  type CallInvite as TwilioCallInvite,
} from "@twilio/voice-react-native-sdk";
import { match } from "ts-pattern";
import {
  getCallInfo,
  getCallInviteInfo,
  type CallInfo,
  type CallInviteInfo,
} from "./";
import { connectEvent, sendDigitsActiveCall, setActiveCallInfo, setConfId } from "./activeCall";
import { appDispatch, type AsyncStoreSlice } from "../../app";
import { createTypedAsyncThunk, generateThunkActionTypes } from "../../common";
import { navigateToCallInviteScreen } from "../../../util/behavior";
import { callMap, callInviteMap, voice } from "../../../util/voice";
import { settlePromise } from "../../../util/settlePromise";
import { getNavigate } from "../../../util/navigation";
import { auth } from "../../../util/auth";
import { showloader } from "../../loader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setDigits, setQueueDialog } from "../../appUser";

const sliceName = "callInvite" as const;

/**
 * Receive call invite action.
 */
export const receiveActionTypes = generateThunkActionTypes(
  `${sliceName}/receive`
);
export const receiveCallInvite = createTypedAsyncThunk<
  string,
  TwilioCallInvite
>(receiveActionTypes.prefix, async (callInvite, { dispatch, requestId }) => {
  callInviteMap.set(requestId, callInvite);
  dispatch(
    setCallInvite({
      id: requestId,
      info: getCallInviteInfo(callInvite),
      status: "idle",
    })
  );

  /**
   * Hard-code navigation to the Incoming Call screen for tests.
   */
  if (navigateToCallInviteScreen) {
    getNavigate()?.("Incoming Call");
  }

  return requestId;
});

export const receiveQueueActionTypes = generateThunkActionTypes(
  `${sliceName}/receive`
);
export const receiveQueueCallInvite = createTypedAsyncThunk<
  string,
  TwilioCallInvite
>(receiveQueueActionTypes.prefix, async (callInvite, { dispatch, requestId }) => {
  callInviteMap.set(requestId, callInvite);
  dispatch(
    setCallInvite({
      id: requestId,
      info: getCallInviteInfo(callInvite),
      status: "idle",
    })
  );
  dispatch(setQueueDialog(false))
  return requestId;
});

export const receiveMultipleCallActionTypes = generateThunkActionTypes(
  `${sliceName}/receive`
);
export const receiveMultipleCallInvite = createTypedAsyncThunk<
  string,
  TwilioCallInvite
>(receiveMultipleCallActionTypes.prefix, async (callInvite, { dispatch, requestId }) => {
  callInviteMap.set(requestId, callInvite);
  dispatch(
    setCallInvite({
      id: requestId,
      info: getCallInviteInfo(callInvite),
      status: "idle",
    })
  );
  return requestId;
});
export const receiveCallFromVOIPType = generateThunkActionTypes(
  `${sliceName}/receive`
);
export const receiveCallFromVOIP = createTypedAsyncThunk<
  string,
  TwilioCallInvite
>(receiveCallFromVOIPType.prefix, async (callInvite, { dispatch, requestId }) => {
  callInviteMap.set(requestId, callInvite);
  dispatch(
    setCallInvite({
      id: requestId,
      info: getCallInviteInfo(callInvite),
      status: "idle",
    })
  );
  return requestId;
});

/**
 * Accept call invite action.
 */
export type AcceptCallInviteRejectValue =
  | {
    reason: "ID_NOT_FOUND_MAP";
  }
  | {
    reason: "ID_NOT_FOUND_STATE";
  }
  | {
    reason: "STATUS_NOT_IDLE";
  }
  | {
    reason: "NATIVE_MODULE_REJECTED";
    error: SerializedError;
  };
export const acceptActionTypes = generateThunkActionTypes(
  `${sliceName}/accept`
);
export const acceptCallInvite = createTypedAsyncThunk<
  CallInfo,
  { id: string },
  { rejectValue: AcceptCallInviteRejectValue }
>(
  acceptActionTypes.prefix,
  async ({ id }, { dispatch, getState, rejectWithValue }) => {
    console.log(`Accepting call invite with id: ${id}`);
    const callInvite = callInviteMap.get(id);
    if (typeof callInvite === "undefined") {
      return rejectWithValue({ reason: "ID_NOT_FOUND_MAP" });
    }

    const callInviteEntity = getState().voice.call.callInvite.entities[id];
    const token = getState().voice.accessToken;
    const userData = getState().user;
    if (typeof callInviteEntity === "undefined") {
      return rejectWithValue({ reason: "ID_NOT_FOUND_STATE" });
    }

    if (callInviteEntity.status !== "idle") {
      return rejectWithValue({ reason: "STATUS_NOT_IDLE" });
    }
    dispatch(
      setCallInvite({
        action: "accept",
        id: callInviteEntity.id,
        info: callInviteEntity.info,
        status: "pending",
      })
    );
    const _user = await AsyncStorage.getItem("loggedInUser");
    const _userData = JSON.parse(String(_user))
    console.log('callInvite.getTo()', callInvite.getTo())
    const acceptResult = await settlePromise(
      voice.connect(token.value, {
        params: {
          To: `+${callInvite.getTo()}`,
          uuId: callInvite.getCallSid(),
          ClientId: userData.userId,
          name: userData.name,
          operatorId: _userData?.agentId,
          From: `+${callInvite.getFrom()}`,
          accept: "true",
          callNotFromCampaign: "true",
          operatorName: _userData?.name
        },
      })
    );
    console.log("checkong=-========", acceptResult)
    appDispatch(setDigits(""));
    appDispatch(sendDigitsActiveCall({ id: "", digits: "" }));
    if (acceptResult.status === "rejected") {
      if (acceptResult && acceptResult.status == "rejected") {
        await auth.doPostError({
          message: `REJECT_CALL ${acceptResult?.status}`,
        });
        appDispatch(showloader(false));
      }
      await auth.doPostError({
        message: `ACCEPT_CALL ${acceptResult.reason}`,
      });
      return rejectWithValue({
        reason: "NATIVE_MODULE_REJECTED",
        error: miniSerializeError(acceptResult.reason),
      });
    }

    dispatch(removeCallInvite(id));

    const call = acceptResult.value;
    const callInfo = getCallInfo(call);
    callMap.set(id, call);

    call.on(TwilioCall.Event.ConnectFailure, (error) =>
      console.error("ConnectFailure:", error)
    );
    call.on(TwilioCall.Event.Ringing, () => console.log('ringing'))
    call.on(TwilioCall.Event.Reconnecting, (error) =>
      console.error("Reconnecting:", error)
    );
    call.on(TwilioCall.Event.Disconnected, (error) => {
      if (error) {
        console.error("Disconnected:", error);
      }
    });

    Object.values(TwilioCall.Event).forEach((callEvent) => {
      call.on(callEvent, () => {
        dispatch(setActiveCallInfo({ id, info: getCallInfo(call) }));
      });
    });

    call.once(TwilioCall.Event.Connected, () => {
      dispatch(connectEvent({ id, timestamp: Date.now() }));
    });

    return callInfo;
    //return callInvite;
  }
);

/**
 * Reject call invite action.
 */
export type RejectCallInviteRejectValue =
  | {
    reason: "ID_NOT_FOUND_MAP";
  }
  | {
    reason: "ID_NOT_FOUND_STATE";
  }
  | {
    reason: "STATUS_NOT_IDLE";
  }
  | {
    reason: "NATIVE_MODULE_REJECTED";
    error: SerializedError;
  };
export const rejectActionTypes = generateThunkActionTypes(
  `${sliceName}/reject`
);

export const rejectCallInvite = createTypedAsyncThunk<
  void,
  { id: string },
  { rejectValue: RejectCallInviteRejectValue }
>(
  rejectActionTypes.prefix,
  async ({ id }, { dispatch, getState, rejectWithValue }) => {
    const callInvite = callInviteMap.get(id);
    const userData = getState().user;
    if (typeof callInvite === "undefined") {
      return rejectWithValue({ reason: "ID_NOT_FOUND_MAP" });
    }

    const callInviteEntity =
      getState().voice.call.callInvite.entities[callInvite.getCallSid()];

    if (typeof callInviteEntity === "undefined") {
      return rejectWithValue({ reason: "ID_NOT_FOUND_STATE" });
    }

    if (callInviteEntity.status !== "idle") {
      return rejectWithValue({ reason: "STATUS_NOT_IDLE" });
    }

    if (userData.status !== "fulfilled") {
      return rejectWithValue({
        reason: "PROFILE_ERROR",
        error: miniSerializeError("User Not Exist"),
      });
    }
    const rejectResult = await settlePromise(callInvite.reject());
    if (rejectResult.status === "rejected") {
      return rejectWithValue({
        reason: "NATIVE_MODULE_REJECTED",
        error: miniSerializeError(rejectResult.reason),
      });
    }
    appDispatch(setDigits(""));
    appDispatch(setConfId(""));
    appDispatch(sendDigitsActiveCall({ id: "", digits: "" }));
    dispatch(
      setCallInvite({
        action: "reject",
        id: callInviteEntity.id,
        info: callInviteEntity.info,
        status: "pending",
      })
    );
  }
);

/**
 * Slice configuration.
 */
type BaseCallInviteEntity = {
  id: string;
  info: CallInviteInfo;
};
type CallInviteAcceptEntity = BaseCallInviteEntity &
  AsyncStoreSlice<
    { action: "accept"; callInfo: CallInfo }, // fulfilled
    { action: "accept" } & (
      | AcceptCallInviteRejectValue
      | { error: SerializedError }
    ), // rejected
    { action: "accept" } // pending
  >;
type CallInviteRejectEntity = BaseCallInviteEntity &
  AsyncStoreSlice<
    { action: "reject" }, // fulfilled
    { action: "reject" } & (
      | RejectCallInviteRejectValue
      | { error: SerializedError }
    ), // rejected
    { action: "reject" } // pending
  >;
export type CallInviteEntity = CallInviteAcceptEntity | CallInviteRejectEntity;
export const callInviteAdapter = createEntityAdapter<CallInviteEntity>();
export const callInviteSlice = createSlice({
  name: sliceName,
  initialState: callInviteAdapter.getInitialState(),
  reducers: {
    removeCallInvite(state, action: PayloadAction<CallInviteEntity["id"]>) {
      callInviteAdapter.removeOne(state, action.payload);
    },
    setCallInvite(state, action: PayloadAction<CallInviteEntity>) {
      callInviteAdapter.setOne(state, action.payload);
    },
  },
  extraReducers(builder) {
    /**
     * Handle accepting a call invite.
     */
    builder.addCase(acceptCallInvite.fulfilled, (state, action) => {
      match(state.entities[action.meta.arg.id])
        .with({ action: "accept", status: "pending" }, (call) => {
          callInviteAdapter.setOne(state, {
            action: call.action,
            callInfo: action.payload,
            id: call.id,
            info: call.info,
            status: action.meta.requestStatus,
          });
        })
        .otherwise(() => { });
    });

    builder.addCase(acceptCallInvite.rejected, (state, action) => {
      match(state.entities[action.meta.arg.id])
        .with({ action: "accept", status: "pending" }, (call) => {
          callInviteAdapter.setOne(state, {
            action: call.action,
            id: call.id,
            info: call.info,
            status: action.meta.requestStatus,
            ...(action.payload || { error: action.error }),
          });
        })
        .otherwise(() => { });
    });

    /**
     * Handle rejecting a call invite.
     */
    builder.addCase(rejectCallInvite.fulfilled, (state, action) => {
      match(state.entities[action.meta.arg.id])
        .with({ action: "reject", status: "pending" }, (call) => {
          callInviteAdapter.setOne(state, {
            action: call.action,
            id: call.id,
            info: call.info,
            status: action.meta.requestStatus,
          });
        })
        .otherwise(() => { });
    });

    builder.addCase(rejectCallInvite.rejected, (state, action) => {
      match(state.entities[action.meta.arg.id])
        .with({ action: "reject", status: "pending" }, (call) => {
          callInviteAdapter.setOne(state, {
            action: call.action,
            id: call.id,
            info: call.info,
            status: action.meta.requestStatus,
            ...(action.payload || { error: action.error }),
          });
        })
        .otherwise(() => { });
    });
  },
});

export const { removeCallInvite, setCallInvite } = callInviteSlice.actions;

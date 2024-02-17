export const navigateToCallInviteScreen = true;


export const getMobileNo = (mobileNo: string | any[]) => {
      if (mobileNo && mobileNo.length >= 11) {
            let no = mobileNo.slice(mobileNo.length - 10);
            return no;
      } else {
            return mobileNo;
      }
};

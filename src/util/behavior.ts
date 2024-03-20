export const navigateToCallInviteScreen = true;


export const getMobileNo = (mobileNo: string | any[]) => {
      if (mobileNo && mobileNo.length >= 11) {
            let no = mobileNo.slice(mobileNo.length - 10);
            return no;
      } else {
            return mobileNo;
      }
};
function capitalize(str: string): string {
      return str.charAt(0).toUpperCase() + str.slice(1);
}
export function capitalizeWords(str: string): string {
      return str.split(' ').map(word => capitalize(word)).join(' ');
}
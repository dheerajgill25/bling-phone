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

export function generateUUID(): string {
      let dt = new Date().getTime();
      const uuid = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
            const r = (dt + Math.random() * 16) % 16 | 0;
            dt = Math.floor(dt / 16);
            return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
      });
      return uuid;
}
import moment from "moment";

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
  return str
    ?.split(" ")
    .map((word) => capitalize(word))
    ?.join(" ");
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

export const formatPhoneNumber = (number: string) => {
  const cleaned = ("" + number).replace(/\D/g, "");
  const normalized =
    cleaned.length === 11 && cleaned.startsWith("1")
      ? cleaned.slice(1)
      : cleaned;

  if (normalized.length !== 10) {
    return number;
  }

  const match = normalized.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return `(${match[1]}) ${match[2]}-${match[3]}`;
  }

  return number;
};

export const formatCallHistoryTime = (startTime: string) => {
  const now = moment();
  const start = moment(startTime);

  if (now.isSame(start, "day")) {
    return start.format("h:mm A");
  } else if (now.subtract(1, "day").isSame(start, "day")) {
    return "Yesterday";
  } else if (now.subtract(6, "days").isBefore(start)) {
    return start.format("dddd");
  } else if (now.isSame(start, "year")) {
    return start.format("D MMM h:mm A");
  } else {
    return start.format("D MMM YYYY h:mm A");
  }
};
export const isSame = (startTime: string) => {
  const now = moment();
  const start = moment(startTime);
  return now.isSame(start, "day");
};
export const getInitials = (name: string): string => {
  if (name) {
    const nameParts = name.split(" ");
    const initials = nameParts
      .map((part) => part.charAt(0).toUpperCase())
      .join("");

    return initials;
  } else {
    return "";
  }
};

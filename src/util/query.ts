export function getQuery(filter: any) {
  const obj = {
    ...filter,
  };
  return Object.keys(obj)
    .map((key) => key + "=" + obj[key])
    .join("&");
}

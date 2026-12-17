const dateOptions: Intl.DateTimeFormatOptions = {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
};
const dateFormatter = new Intl.DateTimeFormat("zh-CN", dateOptions);
const dateTimeFormatter = new Intl.DateTimeFormat("zh-CN", {
  ...dateOptions,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export const formatDate = dateFormatter.format;
export const formatDateTime = dateTimeFormatter.format;

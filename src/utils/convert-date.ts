export const getConvertedDate = (date: Date = new Date()): string => {
  const tzo = -date.getTimezoneOffset();
  const dif = tzo >= 0 ? '+' : '-';
  const pad = (num: number) => String(num).padStart(2, '0');

  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  const offsetHours = pad(Math.floor(Math.abs(tzo / 60)));
  const offsetMinutes = pad(Math.abs(tzo % 60));

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${dif}${offsetHours}:${offsetMinutes}`;
};

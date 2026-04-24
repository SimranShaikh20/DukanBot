// Indian formatting helpers
export const formatINR = (amount: number): string => {
  // Indian numbering: 1,00,000
  const x = Math.round(amount).toString();
  const lastThree = x.substring(x.length - 3);
  const otherNumbers = x.substring(0, x.length - 3);
  const formatted =
    otherNumbers !== ""
      ? otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree
      : lastThree;
  return `₹${formatted}`;
};

export const formatDateIN = (iso: string): string => {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

export const formatDateTimeIN = (iso: string): string => {
  const d = new Date(iso);
  const date = formatDateIN(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mins = String(d.getMinutes()).padStart(2, "0");
  return `${date} ${hh}:${mins}`;
};

export const toDateInputValue = (iso: string): string => {
  const d = new Date(iso);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

export const isOverdue = (paymentDueIso: string): boolean => {
  const due = new Date(paymentDueIso);
  due.setHours(23, 59, 59, 999);
  return due.getTime() < Date.now();
};

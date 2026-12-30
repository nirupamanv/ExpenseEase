export const TRANSACTION_CATEGORIES = {
  income: ["Salary", "Freelance", "Business", "Other Income"],
  expense: [
    "Food",
    "Transportation",
    "Shopping",
    "Education",
    "Entertainment",
    "Healthcare",
    "Bills",
    "Rent",
    "Other Expenses"
  ]
};

const MAX_MINOR_UNITS = Number.MAX_SAFE_INTEGER;

export function rupeesToMinorUnits(amount) {
  if ((typeof amount !== "number" && typeof amount !== "string") ||
      (typeof amount === "string" && !/^\d+(?:\.\d{1,2})?$/.test(amount)) ||
      (typeof amount === "number" && !Number.isFinite(amount))) {
    return null;
  }
  const parsed = Number(amount);
  const minor = Math.round(parsed * 100);
  if (parsed <= 0 || !Number.isSafeInteger(minor) ||
      (typeof amount === "number" && minor / 100 !== parsed)) {
    return null;
  }
  return minor > 0 && minor <= MAX_MINOR_UNITS ? minor : null;
}

function isValidCalendarDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(value);
  if (!match) return false;
  const [, year, month, day] = match;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return false;
  const calendarDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return calendarDate.getUTCFullYear() === Number(year) &&
    calendarDate.getUTCMonth() === Number(month) - 1 &&
    calendarDate.getUTCDate() === Number(day);
}

export function minorUnitsToRupees(amountMinor) {
  return amountMinor / 100;
}

export function validateTransaction(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return "Transaction details are required.";
  }
  if (!["income", "expense"].includes(input.type)) {
    return "Type must be income or expense.";
  }
  if (!TRANSACTION_CATEGORIES[input.type].includes(input.category)) {
    return "Choose a valid category for this transaction type.";
  }
  if (typeof input.description !== "string" ||
      input.description.trim().length < 1 ||
      input.description.trim().length > 160) {
    return "Description must be between 1 and 160 characters.";
  }
  if (rupeesToMinorUnits(input.amount) === null) {
    return "Amount must be greater than zero and have at most two decimal places.";
  }
  if (typeof input.date !== "string" || !isValidCalendarDate(input.date)) {
    return "Enter a valid transaction date.";
  }
  return null;
}

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}


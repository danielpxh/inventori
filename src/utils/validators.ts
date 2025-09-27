export const isValidEmail = (email: string) => /\S+@\S+\.\S+/.test(email);
export const isPositiveInteger = (value: string) => /^\d+$/.test(value);

import { isValidEmail, isPositiveInteger, toTitleCase, splitName, passwordStrength } from "../utils/validators";

describe("isValidEmail", () => {
  it("accepts a normal address", () => expect(isValidEmail("a@b.co")).toBe(true));
  it("trims whitespace", () => expect(isValidEmail("  a@b.co ")).toBe(true));
  it("rejects missing domain", () => expect(isValidEmail("a@b")).toBe(false));
  it("rejects spaces inside", () => expect(isValidEmail("a b@c.com")).toBe(false));
});

describe("isPositiveInteger", () => {
  it("accepts digits only", () => expect(isPositiveInteger("12")).toBe(true));
  it("rejects decimals and signs", () => {
    expect(isPositiveInteger("1.5")).toBe(false);
    expect(isPositiveInteger("-1")).toBe(false);
  });
});

describe("toTitleCase and splitName", () => {
  it("capitalises each word", () => expect(toTitleCase("test abc")).toBe("Test Abc"));
  it("splits first and last name", () => {
    expect(splitName("Daniel Poh Ting Fong")).toEqual({ firstName: "Daniel", lastName: "Poh Ting Fong" });
  });
});

describe("passwordStrength", () => {
  it("scores a weak password low", () => expect(passwordStrength("abc").score).toBeLessThanOrEqual(1));
  it("scores a long mixed password high", () => expect(passwordStrength("Correct-Horse-42!").score).toBeGreaterThanOrEqual(3));
});

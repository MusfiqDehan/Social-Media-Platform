const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function getEmailValidationError(email: string): string {
  if (!email.trim()) {
    return "Email is required";
  }

  if (!isValidEmail(email)) {
    return "Enter a valid email address";
  }

  return "";
}

export function getPasswordValidationError(password: string): string {
  if (!password) {
    return "Password is required";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }

  return "";
}

export function getPasswordConfirmValidationError(password: string, passwordConfirm: string): string {
  if (!passwordConfirm) {
    return "Repeat password is required";
  }

  if (password !== passwordConfirm) {
    return "Passwords do not match";
  }

  return "";
}

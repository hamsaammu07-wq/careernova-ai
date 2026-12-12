export function validateEmail(email) {
  if (!email || !email.trim()) {
    return 'Email address is required.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim()) ? '' : 'Enter a valid email address.';
}

export function validatePassword(password, minLength = 8) {
  if (!password) {
    return 'Password is required.';
  }
  if (password.length < minLength) {
    return `Password must be at least ${minLength} characters.`;
  }
  return '';
}

export function validateRequired(value, label) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return `${label} is required.`;
  }
  return '';
}

export function validateUrl(value, label = 'URL') {
  if (!value || !value.trim()) {
    return '';
  }
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      ? ''
      : `${label} must start with http:// or https://`;
  } catch {
    return `Enter a valid ${label}.`;
  }
}

export function hasFormErrors(errors) {
  return Object.values(errors).some((msg) => Boolean(msg));
}

import type { AuthField } from "./types";

export type AuthFieldErrors = Partial<Record<AuthField, string>>;

export type AuthValidationResult = {
  fieldErrors: AuthFieldErrors;
  message?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9][0-9\s().-]*$/;

export function validateEmail(value: string): string | null {
  const email = value.trim().toLowerCase();

  if (email.length === 0) {
    return "El correo es obligatorio.";
  }

  if (email.length > 254) {
    return "El correo no puede superar los 254 caracteres.";
  }

  if (!EMAIL_PATTERN.test(email)) {
    return "Ingresa un correo válido.";
  }

  return null;
}

export function validateLoginPassword(value: string): string | null {
  if (value.length === 0) {
    return "La contraseña es obligatoria.";
  }

  if (value.length > 72) {
    return "La contraseña no puede superar los 72 caracteres.";
  }

  return null;
}

export function validateRegisterPassword(value: string): string | null {
  if (value.length < 8) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }

  if (value.length > 72) {
    return "La contraseña no debe superar los 72 caracteres.";
  }

  if (!/[a-zA-Z]/.test(value) || !/[0-9]/.test(value)) {
    return "La contraseña debe incluir letras y números.";
  }

  return null;
}

export function validateFullName(value: string): string | null {
  const fullName = value.trim().replace(/\s+/g, " ");

  if (fullName.length < 2) {
    return "El nombre debe tener al menos 2 caracteres.";
  }

  if (fullName.length > 120) {
    return "El nombre no puede superar los 120 caracteres.";
  }

  if (fullName.split(/\s+/).filter(Boolean).length < 2) {
    return "Ingresa nombre y apellido.";
  }

  return null;
}

export function validatePhone(value: string): string | null {
  const phone = value.trim();

  if (phone.length === 0) {
    return "El teléfono es obligatorio.";
  }

  const digits = phone.replace(/\D/g, "");

  if (digits.length < 7 || digits.length > 15) {
    return "El teléfono debe tener entre 7 y 15 dígitos.";
  }

  if (!PHONE_PATTERN.test(phone)) {
    return "Ingresa un teléfono válido.";
  }

  return null;
}

export function validateAuthForm({
  mode,
  email,
  password,
  fullName,
  phone,
}: {
  mode: "login" | "register";
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
}): AuthValidationResult {
  const fieldErrors: AuthFieldErrors = {};

  const emailError = validateEmail(email);
  if (emailError) {
    fieldErrors.email = emailError;
  }

  const passwordError =
    mode === "login"
      ? validateLoginPassword(password)
      : validateRegisterPassword(password);
  if (passwordError) {
    fieldErrors.password = passwordError;
  }

  if (mode === "register") {
    const fullNameError = validateFullName(fullName ?? "");
    if (fullNameError) {
      fieldErrors.fullName = fullNameError;
    }

    const phoneError = validatePhone(phone ?? "");
    if (phoneError) {
      fieldErrors.phone = phoneError;
    }
  }

  const message =
    Object.keys(fieldErrors).length > 0
      ? "Revisa los campos indicados antes de continuar."
      : undefined;

  return { fieldErrors, message };
}

export type AuthField = "email" | "password" | "fullName" | "phone";

export type AuthActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<Record<AuthField, string>>;
};

export const initialAuthState: AuthActionState = {
  status: "idle",
};

export type CartField = "quantity";

export type CartActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<Record<CartField, string>>;
};

export const initialCartState: CartActionState = {
  status: "idle",
};

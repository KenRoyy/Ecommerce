export type OrderActionState = {
  status: "idle" | "error";
  message?: string;
};

export const initialOrderState: OrderActionState = {
  status: "idle",
};

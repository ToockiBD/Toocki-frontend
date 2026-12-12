import api from "@/lib/axios";
import type { CreateOrderPayload, Order } from "@/types/order";

export const orderService = {
  create: async (orderData: CreateOrderPayload) => {
    const { data } = await api.post<{ success: boolean; order: Order }>("/orders", orderData);
    return data.order;
  },

  /** Order without an account. The buyer's phone number identifies them. */
  createGuest: async (orderData: CreateOrderPayload) => {
    const { data } = await api.post<{ success: boolean; order: Order }>("/orders/guest", orderData);
    return data.order;
  },

  /** Look an order up by its number and the phone it was placed with. */
  track: async (orderNumber: string, phone: string) => {
    const { data } = await api.post<{ success: boolean; order: Order }>("/orders/track", { orderNumber, phone });
    return data.order;
  },

  getMine: async () => {
    const { data } = await api.get<{ success: boolean; orders: Order[] }>("/orders");
    return data.orders;
  },

  getById: async (id: string) => {
    const { data } = await api.get<{ success: boolean; order: Order }>(`/orders/${id}`);
    return data.order;
  },
};

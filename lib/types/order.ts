export interface IOrderCategory {
  id: string | number;
  name: string;
  description?: string;
  parentId?: string | number | null;
  createdDate?: string;
  modifiedDate?: string;
}

export interface IOrderProduct {
  id: string | number;
  name: string;
  description?: string;
  price: number;
  stock?: number;
  imageUrl?: string;
  category?: IOrderCategory;
  createdDate?: string;
  modifiedDate?: string;
}

export interface IOrderItem {
  id: number | string;
  product: IOrderProduct;
  quantity: number;
  price: number;
}

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | string;

export interface IOrder {
  id: number | string;
  orderCode: number | string;
  paymentLinkId?: string | null;
  checkoutUrl?: string | null;
  orderDate: string;
  createdDate?: string;
  modifiedDate?: string;
  totalAmount: number;
  status: OrderStatus;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  items: IOrderItem[];
}

export interface IOrderFilterParams {
  page?: number;
  size?: number;
  emails?: string;
  search?: string;
  statuses?: string;
}

export interface IOrdersPaginatedResponse {
  content: IOrder[];
  pageable?: {
    pageNumber: number;
    pageSize: number;
    sort?: {
      sorted: boolean;
      empty: boolean;
      unsorted: boolean;
    };
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  totalPages: number;
  totalElements: number;
  last: boolean;
  size: number;
  number: number;
  sort?: {
    sorted: boolean;
    empty: boolean;
    unsorted: boolean;
  };
  numberOfElements: number;
  first: boolean;
  empty: boolean;
}

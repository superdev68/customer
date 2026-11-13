export interface IContact {
  id?: number;
  name: string;
  email: string;
  phone: string;
  message: string;
  status?: string;
  createdAt?: string;
}

export interface IContactPayload {
  name: string;
  email: string;
  phone: string;
  message: string;
}


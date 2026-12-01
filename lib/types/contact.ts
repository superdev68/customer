export interface IContactService {
  id: number;
  code: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface IContact {
  id?: number;
  name: string;
  companyName?: string | null;
  email: string;
  phone: string;
  message: string;
  services?: IContactService[];
  status?: string;
  createdAt?: string;
}

export interface IContactPayload {
  name: string;
  companyName?: string;
  email: string;
  phone: string;
  message: string;
  serviceIds?: number[];
}

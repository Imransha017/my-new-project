
import { Timestamp } from 'firebase/firestore';

export type Product = {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  resellerPrice: number;
  category: string;
  stock: number;
  sku: string;
};

export type Reseller = {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  memberSince: string;
  status: 'pending' | 'approved' | 'suspended';
};

export type Sale = {
  id: string;
  productName: string;
  productId: string;
  date: string;
  salePrice: number;
  resellerPrice: number;
  profit: number;
  status: 'Completed' | 'Pending' | 'Cancelled';
};

export interface CartItem {
  id: string;
  name: string;
  image: string;
  price: number;
  resellerPrice: number;
  quantity: number;
  size: string;
  sku: string;
}

export type Order = {
    id: string;
    resellerId: string;
    resellerName: string;
    resellerEmail: string;
    resellerPhone: string;
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    district: string;
    upazila: string;
    otherInfo?: string;
    items: CartItem[];
    totalAmount: number;
    profit: number;
    courierCharge: number;
    status: 'Pending' | 'Processing' | 'Delivered' | 'Cancelled' | 'Returned';
    orderDate: Timestamp | Date;
    review?: string;
    customerId?: string;
};

    

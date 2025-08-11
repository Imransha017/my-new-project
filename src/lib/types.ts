export type Product = {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  resellerPrice: number;
  category: string;
  stock: number;
};

export type Reseller = {
  id: string;
  name: string;
  email: string;
  password?: string;
  storeName: string;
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

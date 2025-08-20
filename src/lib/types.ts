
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
  id:string;
  name: string;
  email: string;
  phoneNumber: string;
  memberSince: string;
  status: 'pending' | 'approved' | 'suspended';
  uid: string;
  avatar?: string;
  paymentDetails?: {
    method: string;
    number: string;
    type: string;
  };
  cashOnDeliveryActive?: boolean;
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

export type AdvancePaymentInfo = {
    method: string;
    transactionId: string;
    paymentNumber: string;
    type: 'delivery' | 'full';
    amount: number;
};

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
    advancePaymentInfo?: AdvancePaymentInfo;
    hasUnreadResellerMessage?: boolean;
    hasUnreadAdminMessage?: boolean;
};

export type Withdrawal = {
    id: string;
    resellerId: string;
    resellerName: string;
    resellerEmail: string;
    amount: number;
    status: 'pending' | 'completed' | 'rejected';
    requestDate: Timestamp | Date;
    completionDate?: Timestamp | Date;
    paymentMethod: string;
    paymentDetails: Record<string, string>;
};

export type Announcement = {
    id: string;
    title: string;
    message: string;
    date: Timestamp | Date;
};

export type MenuItemStatus = {
    [href: string]: boolean;
};

export type PlatformSettings = {
    paymentNumber: string;
    codActivationFee: number;
    courierChargeInsideDhaka: number;
    courierChargeOutsideDhaka: number;
    minimumWithdrawalAmount: number;
};

export type CodRequest = {
    id: string;
    resellerId: string;
    resellerName: string;
    resellerEmail: string;
    amount: number;
    paymentDetails: {
        method: string;
        transactionId: string;
        number: string;
    };
    requestDate: Timestamp | Date;
    status: 'pending' | 'completed' | 'rejected';
};

export type AdminDashboardData = {
    totalResellers: number;
    pendingResellers: number;
    totalOrders: number;
    totalSales: number;
    totalProfit: number;
    totalWithdrawn: number;
    pendingWithdrawals: number;
    totalDeliveryBalance: number;
    pendingCodRequests: number;
    openProblemTickets: number;
    orderStatusCounts: { [key in Order['status']]: number };
    orderChartData: any[];
    financialChartData: any[];
    withdrawalChartData: any[];
}

export type NotificationCounts = {
  orders: number;
  resellers: number;
  withdrawals: number;
  codRequests: number;
  problemTickets: number;
};


export type ProblemTicket = {
    id: string;
    resellerId: string;
    resellerName: string;
    resellerEmail: string;
    resellerPhone: string;
    subject: string;
    message: string;
    orderId?: string;
    status: 'Open' | 'In Progress' | 'Closed';
    createdAt: Timestamp | Date;
    hasUnreadAdminMessage: boolean;
    hasUnreadResellerMessage: boolean;
};

export type Message = {
    id: string;
    text: string;
    sender: 'reseller' | 'admin';
    timestamp: Timestamp | Date;
    read: boolean;
};

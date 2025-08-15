
'use client';

import { useState } from 'react';
import type { Order } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import { format } from 'date-fns';
import { X } from 'lucide-react';

interface OrderDetailsModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
}

export default function OrderDetailsModal({ order, isOpen, onClose }: OrderDetailsModalProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  if (!order) return null;
  
  const getItemProfit = (price: number, resellerPrice: number) => {
    return price - resellerPrice;
  }

  return (
    <>
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader className='flex-row items-center justify-between pr-8'>
            <DialogTitle className='text-xl font-bold text-green-600'>অর্ডারের বিস্তারিত - #{order.id.slice(0, 8)}</DialogTitle>
             <DialogClose asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                    <X className="h-5 w-5" />
                </Button>
            </DialogClose>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto pr-6 -mr-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div>
                    <h3 className="font-semibold text-lg mb-2">কাস্টমারের তথ্য</h3>
                    <div className="text-sm space-y-1">
                        <p><span className="font-medium">নাম:</span> {order.customerName}</p>
                        <p><span className="font-medium">ফোন:</span> {order.customerPhone}</p>
                        <p><span className="font-medium">ঠিকানা:</span> {`${order.customerAddress}, ${order.upazila}, ${order.district}`}</p>
                    </div>
                </div>
                <div>
                    <h3 className="font-semibold text-lg mb-2">অর্ডারের সারসংক্ষেপ</h3>
                    <div className="text-sm space-y-1">
                        <p><span className="font-medium">কাস্টমার আইডি:</span> {order.customerId || 'N/A'}</p>
                        <p><span className="font-medium">অর্ডারের তারিখ:</span> {format(new Date(order.orderDate), 'PPP')}</p>
                        <p><span className="font-medium">স্ট্যাটাস:</span> <span className="text-yellow-600 font-semibold">{order.status === 'Pending' ? 'বিচারাধীন' : order.status}</span></p>
                        <p><span className="font-medium">কুরিয়ার চার্জ:</span> ৳{order.courierCharge.toFixed(0)}</p>
                        <p className="font-bold text-green-600"><span className="font-medium text-black">মোট লাভ:</span> ৳{order.profit.toFixed(0)}</p>
                        <p className="font-bold"><span className="font-medium text-black">মোট খরচ:</span> ৳{order.totalAmount.toFixed(0)}</p>
                    </div>
                </div>
            </div>

            <div>
                <h3 className="font-semibold text-lg mb-4">পণ্যের তালিকা</h3>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>পণ্য</TableHead>
                            <TableHead className="text-center">পরিমাণ</TableHead>
                            <TableHead className="text-center">সাইজ</TableHead>
                            <TableHead className="text-right">বিক্রয় মূল্য</TableHead>
                            <TableHead className="text-right">লাভ</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {order.items.map((item, index) => (
                            <TableRow key={index}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <div 
                                            className="relative h-12 w-12 rounded-md overflow-hidden border cursor-pointer"
                                            onClick={() => setSelectedImage(item.image)}
                                        >
                                            <Image src={item.image} alt={item.name} fill className="object-cover" />
                                        </div>
                                        <div>
                                            <span className="font-medium">{item.name}</span>
                                            <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="text-center">{item.quantity}</TableCell>
                                <TableCell className="text-center">{item.size}</TableCell>
                                <TableCell className="text-right">৳{item.price.toFixed(0)}</TableCell>
                                <TableCell className="text-right text-green-600">৳{getItemProfit(item.price, item.resellerPrice).toFixed(0)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
      </DialogContent>
    </Dialog>
    {selectedImage && (
        <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
          <DialogContent className="max-w-2xl p-2">
            <div className="relative aspect-square">
              <Image src={selectedImage} alt="Product Image" fill className="object-contain" />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

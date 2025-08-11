
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';

const ProductSchema = z.object({
  name: z.string().min(1, 'Product name is required.'),
  description: z.string().min(1, 'Description is required.'),
  resellerPrice: z.coerce.number().min(0, 'Reseller price must be a positive number.'),
  price: z.coerce.number().min(0, 'Retail price must be a positive number.'),
  category: z.string().min(1, 'Category is required.'),
  stock: z.coerce.number().int().min(0, 'Stock must be a non-negative integer.'),
  image: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
});

export async function handleAddProduct(prevState: any, formData: FormData) {
    const validatedFields = ProductSchema.safeParse({
        name: formData.get('name'),
        description: formData.get('description'),
        resellerPrice: formData.get('resellerPrice'),
        price: formData.get('price'),
        category: formData.get('category'),
        stock: formData.get('stock'),
        image: formData.get('image'),
    });
    
    if (!validatedFields.success) {
        return {
            message: 'Invalid product data.',
            issues: validatedFields.error.flatten().fieldErrors,
        };
    }

    try {
        const { image, ...productData } = validatedFields.data;
        await addDoc(collection(db, 'products'), {
            ...productData,
            image: image || `https://placehold.co/600x600.png`
        });
        revalidatePath('/admin/products');
        return { message: 'Product added successfully!' };
    } catch (error) {
        console.error('Error adding product: ', error);
        return { message: 'Failed to add product.' };
    }
}

export async function handleUpdateProduct(productId: string, prevState: any, formData: FormData) {
    const validatedFields = ProductSchema.safeParse({
        name: formData.get('name'),
        description: formData.get('description'),
        resellerPrice: formData.get('resellerPrice'),
        price: formData.get('price'),
        category: formData.get('category'),
        stock: formData.get('stock'),
        image: formData.get('image'),
    });
    
    if (!validatedFields.success) {
        return {
            message: 'Invalid product data.',
            issues: validatedFields.error.flatten().fieldErrors,
        };
    }

    try {
        const productRef = doc(db, 'products', productId);
        const { image, ...productData } = validatedFields.data;
        await updateDoc(productRef, {
            ...productData,
            image: image || `https://placehold.co/600x600.png`
        });
        revalidatePath('/admin/products');
        revalidatePath(`/admin/products/edit/${productId}`);
        return { message: 'Product updated successfully!' };
    } catch (error) {
        console.error('Error updating product: ', error);
        return { message: 'Failed to update product.' };
    }
}


export async function handleDeleteProduct(productId: string) {
    try {
        const productRef = doc(db, 'products', productId);
        await deleteDoc(productRef);
        revalidatePath('/admin/products');
        return { success: true, message: 'Product deleted successfully.' };
    } catch (error) {
        console.error('Error deleting product: ', error);
        return { success: false, message: 'Failed to delete product.' };
    }
}

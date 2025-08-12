
'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';

const ProductSchema = z.object({
  name: z.string().min(1, 'Product name is required.'),
  description: z.string().min(1, 'Description is required.'),
  price: z.coerce.number().min(0, 'Retail price must be a positive number.'),
  sku: z.string().min(1, 'SKU is required.'),
  category: z.string().min(1, 'Category is required.'),
  image: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
});

export async function handleAddProduct(prevState: any, formData: FormData) {
    const validatedFields = ProductSchema.safeParse({
        name: formData.get('name'),
        description: formData.get('description'),
        price: formData.get('price'),
        sku: formData.get('sku'),
        category: formData.get('category'),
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
        const finalData = {
          ...productData,
          image: image || `https://placehold.co/600x600.png`,
          resellerPrice: productData.price, // Assuming reseller price is same as price for now
          stock: 0 // Defaulting stock to 0 as it's removed from form
        };
        await addDoc(collection(db, 'products'), finalData);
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
        price: formData.get('price'),
        sku: formData.get('sku'),
        category: formData.get('category'),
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
        const finalData = {
          ...productData,
          image: image || `https://placehold.co/600x600.png`,
          resellerPrice: productData.price,
        };

        await updateDoc(productRef, finalData);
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

'use server';

import { generateProductDescription } from '@/ai/flows/generate-product-description';
import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

const FormSchema = z.object({
  keywords: z.string().min(3, { message: 'Keywords must be at least 3 characters.' }),
  attributes: z.string(),
});

const ProductSchema = z.object({
  name: z.string().min(1, 'Product name is required.'),
  description: z.string().min(1, 'Description is required.'),
  resellerPrice: z.coerce.number().min(0, 'Reseller price must be a positive number.'),
  price: z.coerce.number().min(0, 'Retail price must be a positive number.'),
  category: z.string().min(1, 'Category is required.'),
  stock: z.coerce.number().int().min(0, 'Stock must be a non-negative integer.'),
});

export type State = {
  message?: string;
  description?: string;
  fields?: Record<string, string>;
  issues?: string[];
};

export async function handleGenerateDescription(prevState: State, formData: FormData): Promise<State> {
  const validatedFields = FormSchema.safeParse({
    keywords: formData.get('keywords'),
    attributes: formData.get('attributes'),
  });

  if (!validatedFields.success) {
    const issues = validatedFields.error.issues.map((issue) => issue.message);
    return {
      message: 'Invalid form data.',
      issues,
    };
  }
  
  try {
    const result = await generateProductDescription(validatedFields.data);
    return {
      ...prevState,
      message: 'Description generated successfully.',
      description: result.description,
    };
  } catch (error) {
    return {
      ...prevState,
      message: 'Failed to generate description. Please try again.',
    };
  }
}

export async function handleAddProduct(prevState: any, formData: FormData) {
    const validatedFields = ProductSchema.safeParse({
        name: formData.get('name'),
        description: formData.get('description'),
        resellerPrice: formData.get('resellerPrice'),
        price: formData.get('price'),
        category: formData.get('category'),
        stock: formData.get('stock'),
    });
    
    if (!validatedFields.success) {
        return {
            message: 'Invalid product data.',
            issues: validatedFields.error.flatten().fieldErrors,
        };
    }

    try {
        await addDoc(collection(db, 'products'), {
            ...validatedFields.data,
            image: `https://placehold.co/600x600.png`
        });
        revalidatePath('/admin/products');
        return { message: 'Product added successfully!' };
    } catch (error) {
        console.error('Error adding product: ', error);
        return { message: 'Failed to add product.' };
    }
}

'use server';

import { generateProductDescription } from '@/ai/flows/generate-product-description';
import { z } from 'zod';

const FormSchema = z.object({
  keywords: z.string().min(3, { message: 'Keywords must be at least 3 characters.' }),
  attributes: z.string(),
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
      message: 'Description generated successfully.',
      description: result.description,
    };
  } catch (error) {
    return {
      message: 'Failed to generate description. Please try again.',
    };
  }
}

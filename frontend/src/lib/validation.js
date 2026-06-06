import { z } from 'zod';
export const PersonFormSchema = z.object({
    firstName: z
        .string()
        .min(1, 'First name is required')
        .max(100, 'First name must be 100 characters or less')
        .regex(/^[\p{L}\p{N}\s\-.,()'']{1,100}$/u, 'Invalid first name format'),
    lastName: z
        .string()
        .min(1, 'Last name is required')
        .max(100, 'Last name must be 100 characters or less')
        .regex(/^[\p{L}\p{N}\s\-.,()'']{1,100}$/u, 'Invalid last name format'),
    email: z.string().email('Invalid email address').max(255),
    phone: z.string().max(30, 'Phone must be 30 characters or less').optional().or(z.literal('')),
    birthDate: z.string().optional().or(z.literal('')),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional().or(z.literal('')),
    street: z.string().max(255, 'Street must be 255 characters or less').optional().or(z.literal('')),
    city: z.string().max(100, 'City must be 100 characters or less').optional().or(z.literal('')),
    country: z
        .string()
        .length(2, 'Country must be a 2-letter code')
        .regex(/^[A-Z]{2}$/, 'Country must be 2 uppercase letters (ISO code)')
        .optional()
        .or(z.literal('')),
    zipCode: z
        .string()
        .regex(/^\d{5,10}$/, 'Zip code must be 5-10 digits')
        .optional()
        .or(z.literal('')),
});
export const ReminderFormSchema = z.object({
    title: z
        .string()
        .min(1, 'Title is required')
        .max(255, 'Title must be 255 characters or less'),
    description: z
        .string()
        .max(500, 'Description must be 500 characters or less')
        .optional()
        .or(z.literal('')),
    remindAt: z
        .string()
        .min(1, 'Reminder date and time is required')
        .refine((val) => {
        const date = new Date(val);
        return date > new Date();
    }, 'Reminder must be in the future'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional().or(z.literal('')),
    status: z.enum(['PENDING', 'COMPLETED', 'CANCELLED']).optional(),
    personId: z.number().int('Person must be selected').positive('Person must be selected'),
});
//# sourceMappingURL=validation.js.map
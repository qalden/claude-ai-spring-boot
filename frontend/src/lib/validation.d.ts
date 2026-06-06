import { z } from 'zod';
export declare const PersonFormSchema: z.ZodObject<{
    firstName: z.ZodString;
    lastName: z.ZodString;
    email: z.ZodString;
    phone: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    birthDate: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    gender: z.ZodUnion<[z.ZodOptional<z.ZodEnum<["MALE", "FEMALE", "OTHER"]>>, z.ZodLiteral<"">]>;
    street: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    city: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    country: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    zipCode: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
}, "strip", z.ZodTypeAny, {
    email: string;
    firstName: string;
    lastName: string;
    phone?: string | undefined;
    birthDate?: string | undefined;
    gender?: "" | "MALE" | "FEMALE" | "OTHER" | undefined;
    street?: string | undefined;
    city?: string | undefined;
    country?: string | undefined;
    zipCode?: string | undefined;
}, {
    email: string;
    firstName: string;
    lastName: string;
    phone?: string | undefined;
    birthDate?: string | undefined;
    gender?: "" | "MALE" | "FEMALE" | "OTHER" | undefined;
    street?: string | undefined;
    city?: string | undefined;
    country?: string | undefined;
    zipCode?: string | undefined;
}>;
export type PersonFormValues = z.infer<typeof PersonFormSchema>;
export declare const ReminderFormSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    remindAt: z.ZodEffects<z.ZodString, string, string>;
    priority: z.ZodUnion<[z.ZodOptional<z.ZodEnum<["LOW", "MEDIUM", "HIGH"]>>, z.ZodLiteral<"">]>;
    status: z.ZodOptional<z.ZodEnum<["PENDING", "COMPLETED", "CANCELLED"]>>;
    personId: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    title: string;
    personId: number;
    remindAt: string;
    status?: "PENDING" | "COMPLETED" | "CANCELLED" | undefined;
    description?: string | undefined;
    priority?: "" | "LOW" | "MEDIUM" | "HIGH" | undefined;
}, {
    title: string;
    personId: number;
    remindAt: string;
    status?: "PENDING" | "COMPLETED" | "CANCELLED" | undefined;
    description?: string | undefined;
    priority?: "" | "LOW" | "MEDIUM" | "HIGH" | undefined;
}>;
export type ReminderFormValues = z.infer<typeof ReminderFormSchema>;
//# sourceMappingURL=validation.d.ts.map
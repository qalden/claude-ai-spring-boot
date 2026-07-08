import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  KeyboardAvoidingView,
  Platform,
  Text,
} from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import {
  useForm,
  Controller,
  FieldValues,
  SubmitHandler,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { theme } from '../../config/theme';
import type { PersonRequest } from '../../api/types';

const personSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  email: z.string().email('Invalid email address').max(255),
  phone: z.string().max(30).optional(),
  birthDate: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  street: z.string().max(255).optional(),
  city: z.string().max(100).optional(),
  country: z
    .string()
    .regex(/^[A-Z]{2}$/, '2 uppercase letters')
    .optional(),
  zipCode: z
    .string()
    .regex(/^[0-9]{5,10}$/, '5-10 digits')
    .optional(),
});

type PersonFormData = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  birthDate?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  street?: string;
  city?: string;
  country?: string;
  zipCode?: string;
};

interface PersonFormProps {
  initialValues?: PersonRequest;
  onSubmit: (data: PersonRequest) => Promise<void>;
  isLoading?: boolean;
}

export function PersonForm({
  initialValues,
  onSubmit,
  isLoading = false,
}: PersonFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<PersonFormData>({
    resolver: zodResolver(personSchema),
    mode: 'onBlur',
    defaultValues: initialValues || {
      firstName: '',
      lastName: '',
      email: '',
      phone: undefined,
      birthDate: undefined,
      gender: undefined,
      street: undefined,
      city: undefined,
      country: undefined,
      zipCode: undefined,
    },
  });

  const onSubmitHandler: SubmitHandler<PersonFormData> = async (data) => {
    // Convert empty strings to undefined for optional fields
    const cleanedData: PersonRequest = {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      ...(data.phone && data.phone.trim() && { phone: data.phone }),
      ...(data.birthDate && data.birthDate.trim() && { birthDate: data.birthDate }),
      ...(data.gender && { gender: data.gender }),
      ...(data.street && data.street.trim() && { street: data.street }),
      ...(data.city && data.city.trim() && { city: data.city }),
      ...(data.country && data.country.trim() && { country: data.country }),
      ...(data.zipCode && data.zipCode.trim() && { zipCode: data.zipCode }),
    };
    await onSubmit(cleanedData);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Basic Info Section */}
        <Text style={styles.sectionTitle}>Basic Information</Text>

        <Controller
          control={control}
          name="firstName"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="First Name *"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                mode="outlined"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.firstName && (
                <Text style={styles.errorText}>{errors.firstName.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="lastName"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="Last Name *"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                mode="outlined"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.lastName && (
                <Text style={styles.errorText}>{errors.lastName.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="Email *"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                keyboardType="email-address"
                mode="outlined"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.email && (
                <Text style={styles.errorText}>{errors.email.message}</Text>
              )}
            </View>
          )}
        />

        {/* Contact Details Section */}
        <Text style={styles.sectionTitle}>Contact Details</Text>

        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="Phone"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                keyboardType="phone-pad"
                mode="outlined"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.phone && (
                <Text style={styles.errorText}>{errors.phone.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="birthDate"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="Birth Date (YYYY-MM-DD)"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                mode="outlined"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.birthDate && (
                <Text style={styles.errorText}>{errors.birthDate.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="gender"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="Gender (MALE/FEMALE/OTHER)"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                mode="outlined"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.gender && (
                <Text style={styles.errorText}>{errors.gender.message}</Text>
              )}
            </View>
          )}
        />

        {/* Address Section */}
        <Text style={styles.sectionTitle}>Address</Text>

        <Controller
          control={control}
          name="street"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="Street"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                mode="outlined"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.street && (
                <Text style={styles.errorText}>{errors.street.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="city"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="City"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                mode="outlined"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.city && (
                <Text style={styles.errorText}>{errors.city.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="country"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="Country (2 uppercase letters)"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                mode="outlined"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.country && (
                <Text style={styles.errorText}>{errors.country.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="zipCode"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="Zip Code (5-10 digits)"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                keyboardType="numeric"
                mode="outlined"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.zipCode && (
                <Text style={styles.errorText}>{errors.zipCode.message}</Text>
              )}
            </View>
          )}
        />

        {/* Submit Button */}
        <Button
          mode="contained"
          onPress={handleSubmit(onSubmitHandler)}
          loading={isLoading}
          disabled={!isValid || isLoading}
          style={styles.submitButton}
        >
          Submit
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 12,
    color: theme.colors.textPrimary,
  },
  inputContainer: {
    marginBottom: 12,
  },
  input: {
    marginVertical: 4,
  },
  errorText: {
    fontSize: 12,
    color: theme.colors.danger,
    marginTop: 4,
  },
  submitButton: {
    marginTop: 24,
    marginBottom: 32,
    paddingVertical: 8,
  },
});

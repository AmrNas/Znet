/**
 * Edit Subscriber Screen
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Alert,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  ScreenContainer,
  Input,
  Button,
  SelectInput,
  PaginatedSelectInput,
  LoadingSpinner,
  Switch,
  SectionHeader,
  Text,
} from '../../components';
import { getSubscriber, updateSubscriber, toggleWhatsAppReminder, Subscriber } from '../../api/subscribers';
import { getAgentSubscribers } from '../../api/agent';
import { Agent, getAgents } from '../../api/admin';
import { getPlans, Plan } from '../../api/plans';
import { colors, spacing, typography } from '../../theme';
import { extractArrayData, extractObjectData } from '../../utils/apiResponse';
import { formatCurrency } from '../../utils/formatters';
import { ApiResponse } from '../../api/auth';
import { getErrorMessage, getErrorTitle, getValidationErrors, isValidationError } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';
import { useAuthStore } from '../../store/authStore';

export const EditSubscriberScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const isAgent = user?.role === 'agent';
  const subscriberId = (route.params as any)?.id;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [whatsappReminder, setWhatsappReminder] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Store original values to compare changes
  const [originalName, setOriginalName] = useState('');
  const [originalPhone, setOriginalPhone] = useState('');
  const [originalPlan, setOriginalPlan] = useState('');
  const [originalWhatsappReminder, setOriginalWhatsappReminder] = useState(true);

  // Track if whatsapp reminder was manually changed (to prevent useEffect from overriding)
  const whatsappManuallyChangedRef = React.useRef(false);

  // For agents, try to get subscriber from cache first, then try direct endpoint
  // Check all cached pages for subscriber
  let cachedSubscriber: Subscriber | null = null;
  if (isAgent) {
    // Check all cached pages (1-5) for the subscriber
    for (let page = 1; page <= 5; page++) {
      const cachedPageData = queryClient.getQueryData<ApiResponse<Subscriber[]>>(['agent-subscribers', page]);
      const subscribers = extractArrayData<Subscriber>(cachedPageData);
      const found = subscribers.find(s => s._id === subscriberId);
      if (found) {
        cachedSubscriber = found;
        break;
      }
    }
  }

  // For agents, try direct endpoint first (might work if only middleware checks role, not controller)
  // If it fails, fall back to searching in cached/fetched list
  const { data: subscriberData, isLoading: subscriberLoading, error: subscriberError } = useQuery({
    queryKey: ['subscriber', subscriberId],
    queryFn: () => getSubscriber(subscriberId),
    enabled: !!subscriberId,
    retry: (failureCount, error: any) => {
      // Don't retry if it's a 403/401 (permission denied) - use fallback instead
      if (error?.response?.status === 403 || error?.response?.status === 401) {
        return false;
      }
      return failureCount < 2;
    },
    retryDelay: 100,
  });

  // Only fetch agent subscribers list as fallback if direct endpoint failed
  const { data: agentSubscribersData, isLoading: agentSubscribersLoading } = useQuery({
    queryKey: ['agent-subscribers-for-edit'],
    queryFn: () => getAgentSubscribers(1),
    enabled: isAgent && !!subscriberId && !cachedSubscriber && subscriberError !== null, // Only fetch if no cache and direct endpoint failed
    staleTime: 30000,
  });

  // Fetch plans
  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ['plans'],
    queryFn: () => getPlans(),
  });

  // Ensure plans is always an array
  // Extract plans from response (handles field selector variations)
  const plans: Plan[] = Array.isArray(plansData?.data)
    ? plansData.data
    : extractArrayData<Plan>(plansData) || [];

  // Extract subscriber from response
  // Priority: 1) Cached subscriber 2) Direct endpoint (works for admin, might work for agent) 3) Agent subscribers list
  let subscriber: Subscriber | null = null;

  if (cachedSubscriber) {
    // Use cached subscriber (fastest)
    subscriber = cachedSubscriber;
  } else if (subscriberData && !subscriberError) {
    // Direct endpoint worked (for admin or if agent has access)
    subscriber = extractObjectData<Subscriber>(subscriberData) || subscriberData?.data || null;
  } else if (isAgent && agentSubscribersData) {
    // Fallback: search in agent's subscribers list
    const agentSubscribers = extractArrayData<Subscriber>(agentSubscribersData);
    subscriber = agentSubscribers.find(s => s._id === subscriberId) || null;
  }

  // Update form when subscriber data loads (only on initial load)
  useEffect(() => {
    if (subscriber) {
      const subscriberName = subscriber.name || '';
      const subscriberPhone = subscriber.phone || '';
      const subscriberPlanId = subscriber.plan._id || '';

      setName(subscriberName);
      setPhone(subscriberPhone);
      setSelectedPlan(subscriberPlanId);

      // Store original values
      setOriginalName(subscriberName);
      setOriginalPhone(subscriberPhone);
      setOriginalPlan(subscriberPlanId);

      // Set whatsapp reminder from subscriber data
      // Handle both whatsappReminder (singular) and whatsappReminders (plural) from server
      const subscriberData = subscriber as any;
      const initialWhatsappReminder = subscriberData.whatsappReminder ?? subscriberData.whatsappReminders ?? false;
      setWhatsappReminder(initialWhatsappReminder);
      setOriginalWhatsappReminder(initialWhatsappReminder);
      whatsappManuallyChangedRef.current = false; // Reset manual change flag on initial load
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subscriber?._id]); // Only run when subscriber ID changes (initial load)

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      updateSubscriber(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscribers'] });
      queryClient.invalidateQueries({ queryKey: ['subscriber', subscriberId] });
      Alert.alert('نجح', 'تم تحديث المشترك بنجاح', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error: any) => {
      if (isValidationError(error)) {
        const validationErrors = getValidationErrors(error);
        setErrors(validationErrors);
        const errorMessage = getErrorMessage(error);
        Alert.alert(getErrorTitle(error), errorMessage);
      } else {
        const errorMessage = getErrorMessage(error);
        Alert.alert(getErrorTitle(error), errorMessage);
      }
    },
  });

  // Toggle WhatsApp reminders mutation
  const toggleWhatsAppMutation = useMutation({
    mutationFn: () => toggleWhatsAppReminder(subscriberId),
    onSuccess: (response) => {
      // Update local state from response to ensure consistency
      // Server returns whatsappReminders (plural), handle both cases
      const subscriberData = response?.data as any;
      const serverValue = subscriberData?.whatsappReminders ?? subscriberData?.whatsappReminder;
      if (serverValue !== undefined) {
        setWhatsappReminder(serverValue);
        setOriginalWhatsappReminder(serverValue);
        whatsappManuallyChangedRef.current = false; // Reset flag after successful toggle
      }
      // Invalidate queries to sync with server, but use a small delay to prevent race conditions
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['subscriber', subscriberId] });
        queryClient.invalidateQueries({ queryKey: ['subscribers'] });
        if (isAgent) {
          queryClient.invalidateQueries({ queryKey: ['agent-subscribers'] });
        }
      }, 300);
    },
    onError: (error: any) => {
      // Revert the local state on error
      setWhatsappReminder(originalWhatsappReminder);
      whatsappManuallyChangedRef.current = false; // Reset flag on error
      const errorMessage = getErrorMessage(error);
      Alert.alert(getErrorTitle(error), errorMessage);
    },
  });

  // Optimized onChange handlers using useCallback to prevent unnecessary re-renders
  const handleNameChange = useCallback((text: string) => {
    setName(text);
    // Only update errors if there's an error to clear
    if (errors.name) {
      setErrors(prev => ({ ...prev, name: '' }));
    }
  }, [errors.name]);

  const handlePhoneChange = useCallback((text: string) => {
    setPhone(text);
    // Only update errors if there's an error to clear
    if (errors.phone) {
      setErrors(prev => ({ ...prev, phone: '' }));
    }
  }, [errors.phone]);

  const handleToggleWhatsApp = (newValue: boolean) => {
    // Prevent multiple rapid toggles
    if (toggleWhatsAppMutation.isPending) {
      return;
    }

    // Mark as manually changed to prevent useEffect from overriding
    whatsappManuallyChangedRef.current = true;

    // Update local state immediately for instant feedback
    setWhatsappReminder(newValue);

    // Call the API to toggle (this will flip the value on server)
    toggleWhatsAppMutation.mutate(undefined, {
      onSuccess: (response) => {
        // Ensure local state matches server response
        const subscriberData = response?.data as any;
        const serverValue = subscriberData?.whatsappReminders ?? subscriberData?.whatsappReminder ?? newValue;
        setWhatsappReminder(serverValue);
        setOriginalWhatsappReminder(serverValue); // Update original to prevent double toggle when saving
        whatsappManuallyChangedRef.current = false; // Reset flag after successful toggle
      },
      onError: () => {
        // Revert on error
        setWhatsappReminder(originalWhatsappReminder);
        whatsappManuallyChangedRef.current = false;
      }
    });
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'يرجى إدخال الاسم';
    }
    if (!phone.trim()) {
      newErrors.phone = 'يرجى إدخال رقم الهاتف';
    }
    if (!selectedPlan) {
      newErrors.plan = 'يرجى اختيار الباقة';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate() || !subscriberId) {
      return;
    }

    // Build update data with only changed fields
    const updateData: any = {};

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName !== originalName) {
      updateData.name = trimmedName;
    }

    if (trimmedPhone !== originalPhone) {
      updateData.phone = trimmedPhone;
    }

    if (selectedPlan !== originalPlan) {
      updateData.plan = selectedPlan;
    }

    // Check if whatsapp reminder changed from original value
    const whatsappChanged = whatsappReminder !== originalWhatsappReminder;

    // Only submit if there are changes
    if (Object.keys(updateData).length === 0 && !whatsappChanged) {
      Alert.alert('ملاحظة', 'لم يتم تغيير أي بيانات');
      return;
    }

    // If whatsapp reminder changed, we need to toggle it
    // But only if toggle wasn't already called via switch
    if (whatsappChanged) {
      // Check if toggle is already in progress from switch
      if (toggleWhatsAppMutation.isPending) {
        Alert.alert('انتظر', 'جاري حفظ تغيير استقبال رسائل واتساب، يرجى الانتظار...');
        return;
      }

      // If toggle was already done via switch, just update other fields if any
      if (whatsappManuallyChangedRef.current === false && toggleWhatsAppMutation.isSuccess) {
        // Toggle was already done, just update other fields
        if (Object.keys(updateData).length > 0) {
          updateMutation.mutate({
            id: subscriberId,
            data: updateData,
          });
        } else {
          // No other changes, just show success
          Alert.alert('نجح', 'تم تحديث استقبال رسائل واتساب بنجاح');
        }
        return;
      }

      // Call toggle API to save the change (only if not already toggled via switch)
      toggleWhatsAppMutation.mutate(undefined, {
        onSuccess: (response) => {
          // Update original value to match server response
          const subscriberData = response?.data as any;
          const serverValue = subscriberData?.whatsappReminders ?? subscriberData?.whatsappReminder ?? whatsappReminder;
          setWhatsappReminder(serverValue);
          setOriginalWhatsappReminder(serverValue);
          whatsappManuallyChangedRef.current = false;

          // If there are other changes, also update subscriber
          if (Object.keys(updateData).length > 0) {
            updateMutation.mutate({
              id: subscriberId,
              data: updateData,
            });
          } else {
            // If only whatsapp changed, show success (queries already invalidated in mutation)
            Alert.alert('نجح', 'تم تحديث استقبال رسائل واتساب بنجاح');
          }
        },
        onError: () => {
          // Error is already handled in mutation, revert local state
          setWhatsappReminder(originalWhatsappReminder);
          whatsappManuallyChangedRef.current = false;
        }
      });
    } else {
      // If no whatsapp change, just update subscriber normally
      updateMutation.mutate({
        id: subscriberId,
        data: updateData,
      });
    }
  };

  // Loading state: if we have cached subscriber, no loading needed
  const isLoading = cachedSubscriber
    ? plansLoading
    : (subscriberLoading || (isAgent && agentSubscribersLoading && !subscriberData) || plansLoading);

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  // Check for errors first
  if (subscriberError) {
    return (
      <ScreenContainer>
        <View style={screenStyles.errorContainer}>
          <Text variant="bold" style={screenStyles.errorText}>
            {getErrorTitle(subscriberError)}
          </Text>
          <Text variant="regular" style={screenStyles.errorMessage}>
            {getErrorMessage(subscriberError)}
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  // Check if subscriber data exists
  if (!subscriber) {
    return (
      <ScreenContainer>
        <View style={screenStyles.errorContainer}>
          <Text variant="bold" style={screenStyles.errorText}>
            المشترك غير موجود
          </Text>
          <Text variant="regular" style={screenStyles.errorMessage}>
            لا يمكن تحميل بيانات المشترك. يرجى المحاولة مرة أخرى.
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      scrollViewProps={{
        contentContainerStyle: screenStyles.scrollContent,
      }}
    >
      <View style={screenStyles.form}>
        <Input
          label="الاسم *"
          value={name}
          onChangeText={handleNameChange}
          placeholder="أدخل اسم المشترك"
          error={errors.name}
        />

        <Input
          label="رقم الهاتف *"
          value={phone}
          onChangeText={handlePhoneChange}
          placeholder="0981765555"
          keyboardType="phone-pad"
          error={errors.phone}
        />

        <SelectInput
          label="الباقة *"
          value={selectedPlan}
          options={plans
            .filter((p: Plan) => p?.isActive !== false)
            .map((plan: Plan) => ({
              label: `${plan?.name || 'غير معروف'} - ${formatCurrency(plan?.priceUSD || 0, 'USD', true)} $`,
              value: plan?._id || '',
            }))
            .filter((opt) => opt.value)}
          placeholder="اختر الباقة"
          onSelect={(value) => {
            setSelectedPlan(value);
            if (errors.plan) setErrors({ ...errors, plan: '' });
          }}
          error={errors.plan}
        />

        {!isAgent && (
          <PaginatedSelectInput
            label="الوكيل المخصص"
            value={subscriber?.agent?._id || ''}
            fetchFn={(page: number) => getAgents(page)}
            getLabel={(agent: Agent) => `${agent.name} - ${agent.phone}`}
            getValue={(agent: Agent) => agent._id}
            placeholder="اختر الوكيل (اختياري)"
            onSelect={(value: string) => {
              // Note: Usually handled by updateSubscriber in a separate field if needed
              // For now we just implement the component usage
            }}
            disabled
          />
        )}

        <SectionHeader title="الإعدادات" />

        <Switch
          label="استقبال رسائل واتساب"
          value={whatsappReminder}
          onToggle={handleToggleWhatsApp}
          description={whatsappReminder ? 'سيتم إرسال التذكيرات عبر واتساب' : 'لن يتم إرسال التذكيرات عبر واتساب'}
          disabled={toggleWhatsAppMutation.isPending}
        />

        <SectionHeader title="معلومات الشبكة" />

        <View style={styles.networkInfoContainer}>
          <View style={styles.networkInfoRow}>
            <Text variant="regular" style={styles.networkInfoLabel}>عنوان IP:</Text>
            <Text variant="medium" style={styles.networkInfoValue}>
              {subscriber.ipAddress || 'لا يوجد'}
            </Text>
          </View>
          <View style={styles.networkInfoRow}>
            <Text variant="regular" style={styles.networkInfoLabel}>الراوتر:</Text>
            <Text variant="medium" style={styles.networkInfoValue}>
              {subscriber.router || 'لا يوجد'}
            </Text>
          </View>
        </View>

        <Button
          title="حفظ التغييرات"
          onPress={handleSubmit}
          variant="primary"
          loading={updateMutation.isPending}
          style={screenStyles.submitButton}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  errorText: {
    ...screenStyles.errorText,
    marginTop: spacing.xxxl,
  },
  networkInfoContainer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  networkInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  networkInfoLabel: {
    color: colors.textLight,
    fontSize: 14,
  },
  networkInfoValue: {
    color: colors.text,
    fontSize: 14,
  },
});


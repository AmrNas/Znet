/**
 * Plan Details Screen - Display full plan information with subscribers
 */
import React from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRoute, useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  LoadingSpinner,
  InfoCard,
  SectionHeader,
  ListItemWithAction,
  Text,
  PageHeader,
  ActionButton,
} from '../../components';
import { getPlan, PlanDetails } from '../../api/plans';
import { colors, spacing } from '../../theme';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { extractObjectData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

export const PlanDetailsScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const planId = (route.params as any)?.id;

  const { data, isLoading, error } = useQuery({
    queryKey: ['plan', planId],
    queryFn: () => getPlan(planId),
    enabled: !!planId,
  });

  const planDetails = extractObjectData<PlanDetails>(data);

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error) {
    return (
      <ScreenContainer>
        <View style={styles.errorContainer}>
          <Text variant="bold" style={styles.errorText}>
            {getErrorTitle(error)}
          </Text>
          <Text variant="regular" style={styles.errorMessage}>
            {getErrorMessage(error)}
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!planDetails?.plan) {
    return (
      <ScreenContainer>
        <View style={styles.errorContainer}>
          <Text variant="regular" style={styles.errorText}>
            الباقة غير موجودة
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const { plan, subscribers } = planDetails;

  const renderSubscriber = ({ item }: { item: PlanDetails['subscribers'][0] }) => (
    <ListItemWithAction
      title={item.name}
      subtitle={`الهاتف: ${item.phone}`}
      icon="👤"
      status={{
        label: item.status === 'active' ? 'نشط' : item.status === 'suspended' ? 'معطل' : 'غير محدد',
        color: item.status === 'active' ? colors.success : item.status === 'suspended' ? colors.error : colors.textSecondary,
      }}
    />
  );

  return (
    <ScreenContainer
      scrollable
      scrollViewProps={{
        contentContainerStyle: [
          screenStyles.scrollContent,
          { paddingTop: 0, paddingBottom: spacing.xxxl },
        ],
      }}
    >
      <PageHeader
        title="تفاصيل الباقة"
        subtitle={plan.name}
        rightAction={
          <ActionButton
            icon="✏️"
            onPress={() => {
              (navigation as any).navigate('EditPlan', { id: planId });
            }}
            variant="primary"
            style={styles.editButton}
          />
        }
        showBack
      />
      <View style={screenStyles.section}>
        <SectionHeader title="معلومات الباقة" />
        <InfoCard
          label="اسم الباقة"
          value={plan.name}
          icon="📦"
        />
        <InfoCard
          label="السعر (USD)"
          value={formatCurrency(plan.priceUSD, 'USD', true)}
          icon="💰"
        />
        {plan.description && (
          <InfoCard
            label="الوصف"
            value={plan.description}
            icon="📝"
          />
        )}
        <InfoCard
          label="الحالة"
          value={plan.isActive ? 'نشط' : 'غير نشط'}
          icon={plan.isActive ? '✅' : '❌'}
        />
        <InfoCard
          label="تاريخ الإنشاء"
          value={formatDate(plan.createdAt)}
          icon="📅"
        />
      </View>

      <View style={screenStyles.section}>
        <SectionHeader title={`المشتركين (${subscribers?.length || 0})`} />
        {subscribers && subscribers.length > 0 ? (
          <FlatList
            data={subscribers}
            renderItem={renderSubscriber}
            keyExtractor={(item) => item._id}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={screenStyles.separator} />}
          />
        ) : (
          <View style={screenStyles.emptyContainer}>
            <Text variant="regular" style={screenStyles.emptyText}>
              لا يوجد مشتركين لهذه الباقة
            </Text>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  errorContainer: {
    ...screenStyles.errorContainer,
  },
  errorText: {
    ...screenStyles.errorText,
  },
  errorMessage: {
    ...screenStyles.errorMessage,
  },
  editButton: {
    minWidth: 44,
    paddingHorizontal: spacing.md,
  },
});


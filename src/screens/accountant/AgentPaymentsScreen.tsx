/**
 * Agent Payments Screen (Accountant) - Display all payments for a specific agent
 */
import React from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRoute } from '@react-navigation/native';
import {
  ScreenContainer,
  LoadingSpinner,
  InfoCard,
  SectionHeader,
  ListItemWithAction,
  StatusBadge,
  Text,
} from '../../components';
import { getAccountantAgentById } from '../../api/accountant';
import { colors, spacing, typography } from '../../theme';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { extractObjectData } from '../../utils/apiResponse';
import { getErrorMessage, getErrorTitle } from '../../utils/errorHandler';
import { screenStyles } from '../../styles/screenStyles';

interface AgentPaymentSummary {
  agent: {
    _id: string;
    name: string;
    phone: string;
    commissionRate: number;
  };
  payments: Array<{
    _id: string;
    amountUSD: number;
    exchangeRate: number;
    paidMonths: number;
    createdAt: string;
    subscriber: {
      _id: string;
      name: string;
      phone: string;
    };
  }>;
  summary: {
    totalPayments: number;
    totalAmountUSD: number;
    totalAmountLocal: number;
    totalCommission: number;
  };
}

export const AgentPaymentsScreen: React.FC = () => {
  const route = useRoute();
  const agentId = (route.params as any)?.agentId;
  const initialAgent = (route.params as any)?.agent;

  const { data, isLoading, error } = useQuery({
    queryKey: ['accountant-agent', agentId],
    queryFn: async () => {
      const result = await getAccountantAgentById(agentId);
      return result;
    },
    enabled: !!agentId,
  });

  const agentPaymentSummary = extractObjectData<AgentPaymentSummary>(data);

  // Use agent from response OR navigation params
  const agentDetails = agentPaymentSummary?.agent || initialAgent;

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

  if (!agentDetails && !agentId) {
    return (
      <ScreenContainer>
        <View style={styles.errorContainer}>
          <Text variant="regular" style={styles.errorText}>
            الوكيل غير موجود (ID: {agentId})
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const { payments = [], summary } = agentPaymentSummary || {};
  const agent = agentDetails || { _id: agentId, name: 'وكيل غير معروف', phone: '', commissionRate: 0 };

  const renderPayment = ({ item }: { item: AgentPaymentSummary['payments'][0] }) => {
    // Calculate amounts: new SP, old SP, dollar
    const amountUSD = item.amountUSD || 0;
    const exchangeRate = item.exchangeRate || 0;
    const amountLocal = amountUSD * exchangeRate;
    const oldAmountLocal = amountUSD * exchangeRate * 100;

    // Build subtitle with three amounts
    const amountParts: string[] = [];
    amountParts.push(`$: ${formatCurrency(amountUSD)}`);
    amountParts.push(`SP جديد: ${formatCurrency(amountLocal)}`);
    amountParts.push(`SP قديم: ${formatCurrency(oldAmountLocal)}`);
    const amountText = amountParts.join(' • ');

    // Handle subscriber (could be object, null, or ID string)
    const subscriberName = typeof item.subscriber === 'object' && item.subscriber !== null
      ? item.subscriber.name
      : 'مشترك غير معروف';
    const subscriberPhone = typeof item.subscriber === 'object' && item.subscriber !== null
      ? item.subscriber.phone
      : (typeof item.subscriber === 'string' ? item.subscriber : '');

    return (
      <View style={styles.paymentCard}>
        {/* Card Header: Subscriber Name & Date */}
        <View style={styles.cardHeader}>
          <View style={styles.headerInfo}>
            <Text variant="bold" style={styles.subscriberName}>{subscriberName}</Text>
            <Text variant="regular" style={styles.subscriberPhone}>
              {subscriberPhone} • {item.paidMonths} {item.paidMonths === 1 ? 'شهر' : 'أشهر'}
            </Text>
          </View>
          <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>
        </View>

        <View style={styles.cardDivider} />

        {/* Financial Row: Three currencies */}
        <View style={styles.amountsGrid}>
          <View style={styles.amountBox}>
            <Text style={styles.amountLabel}>بالدولار</Text>
            <Text style={styles.usdValue}>${formatCurrency(amountUSD)}</Text>
          </View>

          <View style={[styles.amountBox, styles.borderLeft]}>
            <Text style={styles.amountLabel}>ليرة جديد</Text>
            <Text style={styles.spValue}>{formatCurrency(amountLocal)}</Text>
          </View>

          <View style={[styles.amountBox, styles.borderLeft]}>
            <Text style={styles.amountLabel}>ليرة قديم</Text>
            <Text style={styles.spOldValue}>{formatCurrency(oldAmountLocal)}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ScreenContainer
      scrollable
      scrollViewProps={{
        contentContainerStyle: screenStyles.scrollContent,
      }}
    >
      <View style={screenStyles.section}>
        <SectionHeader title="معلومات الوكيل" />
        <InfoCard
          label="الاسم"
          value={agent.name}
          icon="🤝"
        />
        <InfoCard
          label="رقم الهاتف"
          value={agent.phone}
          icon="📱"
        />
        <InfoCard
          label="نسبة العمولة"
          value={`${agent.commissionRate}%`}
          icon="💼"
        />
      </View>

      {summary && (
        <View style={screenStyles.section}>
          <SectionHeader title="ملخص المدفوعات" />
          <InfoCard
            label="إجمالي المدفوعات"
            value={summary.totalPayments.toString()}
            icon="📊"
          />
          <InfoCard
            label="المجموع (USD)"
            value={`$${summary.totalAmountUSD.toLocaleString()}`}
            icon="💵"
          />
          {summary.totalAmountLocal && (
            <InfoCard
              label="المجموع (محلي)"
              value={summary.totalAmountLocal.toLocaleString()}
              icon="💶"
            />
          )}
          {summary.totalCommission && (
            <InfoCard
              label="إجمالي العمولة"
              value={`$${summary.totalCommission.toLocaleString()}`}
              icon="🎯"
            />
          )}
        </View>
      )}

      <View style={screenStyles.section}>
        <SectionHeader title={`المدفوعات (${payments.length})`} />
        {payments.length > 0 ? (
          <FlatList
            data={payments}
            renderItem={renderPayment}
            keyExtractor={(item) => item._id}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={screenStyles.separator} />}
          />
        ) : (
          <View style={screenStyles.emptyContainer}>
            <Text variant="regular" style={screenStyles.emptyText}>
              لا توجد مدفوعات لهذا الوكيل
            </Text>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  paymentInfo: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  dateText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  errorContainer: {
    ...screenStyles.errorContainer,
  },
  errorText: {
    ...screenStyles.errorText,
  },
  errorMessage: {
    ...screenStyles.errorMessage,
  },
  // Premium Card Styles
  paymentCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderLight,
    shadowColor: colors.shadows.sm,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  headerInfo: {
    flex: 1,
  },
  subscriberName: {
    fontSize: 16,
    color: colors.primary,
    marginBottom: 2,
  },
  subscriberPhone: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.sm,
  },
  amountsGrid: {
    flexDirection: 'row',
    backgroundColor: colors.gray50,
    borderRadius: 12,
    padding: spacing.sm,
  },
  amountBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  borderLeft: {
    borderLeftWidth: 1,
    borderLeftColor: colors.borderLight,
  },
  amountLabel: {
    fontSize: 10,
    color: colors.textTertiary,
    marginBottom: 4,
    fontFamily: typography.fontFamily.medium,
  },
  usdValue: {
    fontSize: 15,
    fontFamily: typography.fontFamily.bold,
    color: colors.success,
  },
  spValue: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: colors.secondary,
  },
  spOldValue: {
    fontSize: 14,
    fontFamily: typography.fontFamily.medium,
    color: colors.textSecondary,
  },
});


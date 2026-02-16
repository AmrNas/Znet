/**
 * My Subscriber List Screen (Agent)
 * Unified with reusable components
 */
import React, { useState } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  LoadingSpinner,
  ListPageTemplate,
  ListItemWithAction,
} from '../../components';
import { getAgentSubscribers } from '../../api/agent';
import { Subscriber } from '../../api/subscribers';
import { colors, typography } from '../../theme';
import { extractArrayData, extractPaginationMetadata } from '../../utils/apiResponse';
import { formatSubscriberSubtitle } from '../../utils/formatters';

export const MySubscriberListScreen: React.FC = () => {
  const navigation = useNavigation();
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['agent-subscribers', page],
    queryFn: () => getAgentSubscribers(page),
  });

  // Extract subscribers from paginated response (handles field selector variations)
  const subscribers: Subscriber[] = extractArrayData<Subscriber>(data);
  const pagination = extractPaginationMetadata(data);
  const totalPages = pagination?.pages || 1;

  const onRefresh = async () => {
    setRefreshing(true);
    setPage(1);
    await refetch();
    setRefreshing(false);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return colors.success;
      case 'unpaid':
        return colors.warning;
      case 'overdue':
        return colors.error;
      default:
        return colors.textLight;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return 'مدفوع';
      case 'unpaid':
        return 'غير مدفوع';
      case 'overdue':
        return 'متأخر';
      default:
        return status;
    }
  };

  const renderSubscriber = (item: Subscriber) => {
    return (
      <View style={styles.card}>
        {/* Header: Name and Status */}
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Details Grid */}
        <View style={styles.detailsContainer}>
          {/* Location */}
          <View style={styles.detailRow}>
            <Text style={styles.icon}>📍</Text>
            <Text style={styles.detailText}>
              {item.section
                ? typeof item.section === 'object'
                  ? item.section.tower && typeof item.section.tower === 'object'
                    ? `${item.section.tower.name} - ${item.section.name}`
                    : `قسم: ${item.section.name}`
                  : 'غير محدد'
                : 'غير محدد'}
            </Text>
          </View>

          {/* Plan */}
          <View style={styles.detailRow}>
            <Text style={styles.icon}>📦</Text>
            <Text style={styles.detailText}>
              {item.plan ? item.plan.name : 'لا توجد باقة'}
            </Text>
          </View>

          {/* Phone */}
          <View style={styles.detailRow}>
            <Text style={styles.icon}>📱</Text>
            <Text style={styles.detailText}>{item.phone}</Text>
          </View>

          {/* IP (if exists) */}
          {item.ipAddress && (
            <View style={styles.detailRow}>
              <Text style={styles.icon}>🌐</Text>
              <Text style={styles.detailText}>{item.ipAddress}</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (isLoading && subscribers.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ListPageTemplate
      title="مشتركيني"
      subtitle="قائمة المشتركين المسؤولين عنهم"
      data={subscribers}
      renderItem={renderSubscriber}
      keyExtractor={(item) => item._id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      currentPage={page}
      totalPages={totalPages}
      onPageChange={handlePageChange}
      emptyIcon="👥"
      emptyTitle="لا يوجد مشتركين"
      emptyMessage="لا يوجد مشتركين مسؤولين عنهم حالياً"
    />
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    shadowColor: colors.shadows.sm,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontFamily: typography.fontFamily.medium,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  detailsContainer: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
    width: 24,
    textAlign: 'center',
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
  },
});


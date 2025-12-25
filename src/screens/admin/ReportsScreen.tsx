/**
 * Reports Screen - Unified with reusable components
 */
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Alert } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  ScreenContainer,
  LoadingSpinner,
  PageHeader,
  StatCard,
  SectionHeader,
  InfoCard,
  Button,
  SelectInput,
} from '../../components';
import {
  getRevenueReport,
  getSalesReport,
  getAgentPerformanceReport,
  getComparisonReport,
  exportData,
} from '../../api/reports';
import { colors, spacing } from '../../theme';
import { formatDate } from '../../utils/formatters';

type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';
type ReportType = 'revenue' | 'sales' | 'agents' | 'comparison';

export const ReportsScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<ReportPeriod>('monthly');
  const [activeTab, setActiveTab] = useState<ReportType>('revenue');

  // Revenue Report
  const { data: revenueData, isLoading: revenueLoading, refetch: refetchRevenue } = useQuery({
    queryKey: ['revenue-report', selectedPeriod],
    queryFn: () => getRevenueReport(selectedPeriod),
  });

  // Sales Report
  const { data: salesData, isLoading: salesLoading, refetch: refetchSales } = useQuery({
    queryKey: ['sales-report', selectedPeriod],
    queryFn: () => getSalesReport(selectedPeriod),
  });

  // Agent Performance Report
  const { data: agentsData, isLoading: agentsLoading, refetch: refetchAgents } = useQuery({
    queryKey: ['agent-performance-report'],
    queryFn: () => getAgentPerformanceReport(),
  });

  // Comparison Report
  const { data: comparisonData, isLoading: comparisonLoading, refetch: refetchComparison } = useQuery({
    queryKey: ['comparison-report', selectedPeriod],
    queryFn: () => getComparisonReport(selectedPeriod),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      refetchRevenue(),
      refetchSales(),
      refetchAgents(),
      refetchComparison(),
    ]);
    setRefreshing(false);
  };

  const handleExport = async (type: 'subscribers' | 'payments' | 'agents' | 'settlements') => {
    try {
      const blob = await exportData({
        type,
        format: 'excel',
      });
      
      // In a real app, you'd use a library like react-native-fs to save the file
      // For now, we'll show a success message
      Alert.alert('نجح', `تم تصدير ${type} بنجاح`);
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.message || 'فشل التصدير');
    }
  };

  const isLoading =
    (activeTab === 'revenue' && revenueLoading) ||
    (activeTab === 'sales' && salesLoading) ||
    (activeTab === 'agents' && agentsLoading) ||
    (activeTab === 'comparison' && comparisonLoading);

  const revenueReport = revenueData?.data;
  const salesReport = salesData?.data;
  const agentsReport = agentsData?.data || [];
  const comparisonReport = comparisonData?.data;

  return (
    <ScreenContainer
      scrollable
      scrollViewProps={{
        refreshControl: <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />,
        contentContainerStyle: styles.content,
      }}
    >
      <PageHeader
        title="التقارير والإحصائيات"
        subtitle="تقارير مفصلة عن أداء النظام"
      />

      <View style={styles.controls}>
        <SelectInput
          label="الفترة الزمنية"
          value={selectedPeriod}
          options={[
            { label: 'يومي', value: 'daily' },
            { label: 'أسبوعي', value: 'weekly' },
            { label: 'شهري', value: 'monthly' },
            { label: 'سنوي', value: 'yearly' },
          ]}
          onSelect={(value) => setSelectedPeriod(value as ReportPeriod)}
        />

        <View style={styles.tabs}>
          <Button
            title="الإيرادات"
            onPress={() => setActiveTab('revenue')}
            variant={activeTab === 'revenue' ? 'primary' : 'outline'}
            style={styles.tabButton}
          />
          <Button
            title="المبيعات"
            onPress={() => setActiveTab('sales')}
            variant={activeTab === 'sales' ? 'primary' : 'outline'}
            style={styles.tabButton}
          />
          <Button
            title="أداء الوكلاء"
            onPress={() => setActiveTab('agents')}
            variant={activeTab === 'agents' ? 'primary' : 'outline'}
            style={styles.tabButton}
          />
          <Button
            title="المقارنات"
            onPress={() => setActiveTab('comparison')}
            variant={activeTab === 'comparison' ? 'primary' : 'outline'}
            style={styles.tabButton}
          />
        </View>
      </View>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <View style={styles.reportContent}>
          {activeTab === 'revenue' && revenueReport && (
            <View>
              <SectionHeader title="تقرير الإيرادات" />
              <View style={styles.statsGrid}>
                <StatCard
                  icon="💰"
                  title="إجمالي الإيرادات"
                  value={revenueReport.totalRevenue.toLocaleString()}
                  label="دولار"
                  variant="success"
                  style={styles.statCard}
                />
                <StatCard
                  icon="💳"
                  title="إجمالي المدفوعات"
                  value={revenueReport.totalPayments}
                  label="دفعة"
                  variant="default"
                  style={styles.statCard}
                />
                <StatCard
                  icon="📊"
                  title="متوسط الدفعة"
                  value={revenueReport.averagePayment.toLocaleString()}
                  label="دولار"
                  variant="default"
                  style={styles.statCard}
                />
              </View>
              <InfoCard
                label="ملاحظة"
                value={`تم تحليل ${revenueReport.data.length} نقطة بيانات`}
                icon="ℹ️"
                style={styles.infoCard}
              />
            </View>
          )}

          {activeTab === 'sales' && salesReport && (
            <View>
              <SectionHeader title="تقرير المبيعات" />
              <View style={styles.statsGrid}>
                <StatCard
                  icon="👥"
                  title="إجمالي المشتركين"
                  value={salesReport.totalSubscribers}
                  label="مشترك"
                  variant="default"
                  style={styles.statCard}
                />
                <StatCard
                  icon="✨"
                  title="مشتركين جدد"
                  value={salesReport.newSubscribers}
                  label="مشترك"
                  variant="success"
                  style={styles.statCard}
                />
                <StatCard
                  icon="✅"
                  title="مشتركين نشطين"
                  value={salesReport.activeSubscribers}
                  label="مشترك"
                  variant="success"
                  style={styles.statCard}
                />
                <StatCard
                  icon="❌"
                  title="مشتركين متوقفين"
                  value={salesReport.churnedSubscribers}
                  label="مشترك"
                  variant="error"
                  style={styles.statCard}
                />
              </View>
            </View>
          )}

          {activeTab === 'agents' && agentsReport.length > 0 && (
            <View>
              <SectionHeader title="أداء الوكلاء" />
              {agentsReport.map((agent) => (
                <InfoCard
                  key={agent.agentId}
                  label={agent.agentName}
                  value={`${agent.totalSubscribers} مشترك • ${agent.totalRevenue.toLocaleString()} دولار إيرادات`}
                  icon="🤝"
                  style={styles.agentCard}
                />
              ))}
            </View>
          )}

          {activeTab === 'comparison' && comparisonReport && (
            <View>
              <SectionHeader title="مقارنة الأداء" />
              <View style={styles.comparisonGrid}>
                <InfoCard
                  label="الإيرادات"
                  value={`${comparisonReport.current.revenue.toLocaleString()} (${comparisonReport.growth.revenue > 0 ? '+' : ''}${comparisonReport.growth.revenue.toFixed(1)}%)`}
                  icon="💰"
                  style={styles.comparisonCard}
                />
                <InfoCard
                  label="المشتركين"
                  value={`${comparisonReport.current.subscribers} (${comparisonReport.growth.subscribers > 0 ? '+' : ''}${comparisonReport.growth.subscribers.toFixed(1)}%)`}
                  icon="👥"
                  style={styles.comparisonCard}
                />
                <InfoCard
                  label="المدفوعات"
                  value={`${comparisonReport.current.payments} (${comparisonReport.growth.payments > 0 ? '+' : ''}${comparisonReport.growth.payments.toFixed(1)}%)`}
                  icon="💳"
                  style={styles.comparisonCard}
                />
              </View>
            </View>
          )}
        </View>
      )}

      <SectionHeader title="تصدير البيانات" style={styles.exportSection} />
      <View style={styles.exportButtons}>
        <Button
          title="تصدير المشتركين"
          onPress={() => handleExport('subscribers')}
          variant="outline"
          style={styles.exportButton}
        />
        <Button
          title="تصدير المدفوعات"
          onPress={() => handleExport('payments')}
          variant="outline"
          style={styles.exportButton}
        />
        <Button
          title="تصدير الوكلاء"
          onPress={() => handleExport('agents')}
          variant="outline"
          style={styles.exportButton}
        />
        <Button
          title="تصدير التسويات"
          onPress={() => handleExport('settlements')}
          variant="outline"
          style={styles.exportButton}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  controls: {
    marginBottom: spacing.xl,
  },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  tabButton: {
    flex: 1,
    minWidth: '22%',
    minHeight: 48,
  },
  reportContent: {
    marginTop: spacing.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    width: '48%',
    marginBottom: spacing.md,
  },
  infoCard: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  agentCard: {
    marginBottom: spacing.md,
  },
  comparisonGrid: {
    marginTop: spacing.lg,
  },
  comparisonCard: {
    marginBottom: spacing.md,
  },
  exportSection: {
    marginTop: spacing.xxxl,
    marginBottom: spacing.lg,
  },
  exportButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  exportButton: {
    flex: 1,
    minWidth: '48%',
  },
});


/**
 * Global Search Screen - Unified with reusable components
 */
import React, { useState, useCallback, useMemo } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import {
  ScreenContainer,
  LoadingSpinner,
  PageHeader,
  SearchBar,
  ListItemWithAction,
  EmptyState,
  SectionHeader,
  Text,
} from '../../components';
import {
  searchSubscribers,
  searchAgents,
  searchAreas,
  searchTowers,
  searchPlans,
} from '../../api/search';
import { Subscriber } from '../../api/subscribers';
import { Agent } from '../../api/admin';
import { Area } from '../../api/areas';
import { Tower } from '../../api/towers';
import { Plan } from '../../api/plans';
import { colors, spacing, borderRadius } from '../../theme';
import { formatPhone } from '../../utils/formatters';
import { useDebounce } from '../../utils/debounce';

type SearchCategory = 'all' | 'subscribers' | 'agents' | 'areas' | 'towers' | 'plans';

export const GlobalSearchScreen: React.FC = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('all');
  
  // Debounce search query
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Search queries
  const { data: subscribersData, isLoading: subscribersLoading } = useQuery({
    queryKey: ['search-subscribers', debouncedSearchQuery],
    queryFn: () => searchSubscribers({ name__regex: debouncedSearchQuery }),
    enabled: debouncedSearchQuery.length > 0 && (activeCategory === 'all' || activeCategory === 'subscribers'),
  });

  const { data: agentsData, isLoading: agentsLoading } = useQuery({
    queryKey: ['search-agents', debouncedSearchQuery],
    queryFn: () => searchAgents({ name__regex: debouncedSearchQuery }),
    enabled: debouncedSearchQuery.length > 0 && (activeCategory === 'all' || activeCategory === 'agents'),
  });

  const { data: areasData, isLoading: areasLoading } = useQuery({
    queryKey: ['search-areas', debouncedSearchQuery],
    queryFn: () => searchAreas({ name__regex: debouncedSearchQuery }),
    enabled: debouncedSearchQuery.length > 0 && (activeCategory === 'all' || activeCategory === 'areas'),
  });

  const { data: towersData, isLoading: towersLoading } = useQuery({
    queryKey: ['search-towers', debouncedSearchQuery],
    queryFn: () => searchTowers({ name__regex: debouncedSearchQuery }),
    enabled: debouncedSearchQuery.length > 0 && (activeCategory === 'all' || activeCategory === 'towers'),
  });

  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ['search-plans', debouncedSearchQuery],
    queryFn: () => searchPlans({ name__regex: debouncedSearchQuery }),
    enabled: debouncedSearchQuery.length > 0 && (activeCategory === 'all' || activeCategory === 'plans'),
  });

  const subscribers: Subscriber[] = subscribersData?.data || [];
  const agents: Agent[] = agentsData?.data || [];
  const areas: Area[] = areasData?.data || [];
  const towers: Tower[] = towersData?.data || [];
  const plans: Plan[] = plansData?.data || [];

  const isLoading =
    subscribersLoading || agentsLoading || areasLoading || towersLoading || plansLoading;

  const totalResults = useMemo(() =>
    subscribers.length + agents.length + areas.length + towers.length + plans.length,
    [subscribers.length, agents.length, areas.length, towers.length, plans.length]
  );

  const categories: Array<{ key: SearchCategory; label: string; icon: string; count?: number }> = [
    { key: 'all', label: 'الكل', icon: '🔍', count: totalResults },
    { key: 'subscribers', label: 'المشتركين', icon: '👥', count: subscribers.length },
    { key: 'agents', label: 'الوكلاء', icon: '🤝', count: agents.length },
    { key: 'areas', label: 'المناطق', icon: '📍', count: areas.length },
    { key: 'towers', label: 'الأبراج', icon: '🏗️', count: towers.length },
    { key: 'plans', label: 'الباقات', icon: '📦', count: plans.length },
  ];

  const handleSubscriberPress = (subscriber: Subscriber) => {
    (navigation as any).navigate('Subscribers', {
      screen: 'EditSubscriber',
      params: { id: subscriber._id },
    });
  };

  const handleAgentPress = (agent: Agent) => {
    (navigation as any).navigate('Agents', {
      screen: 'EditAgent',
      params: { id: agent._id },
    });
  };

  const handleAreaPress = (area: Area) => {
    (navigation as any).navigate('Areas', {
      screen: 'EditArea',
      params: { id: area._id },
    });
  };

  const handleTowerPress = (tower: Tower) => {
    (navigation as any).navigate('Infrastructure', {
      screen: 'EditTower',
      params: { id: tower._id },
    });
  };

  const handlePlanPress = (plan: Plan) => {
    (navigation as any).navigate('Plans', {
      screen: 'EditPlan',
      params: { id: plan._id },
    });
  };

  return (
    <ScreenContainer scrollable scrollViewProps={{ contentContainerStyle: styles.content }}>
      <PageHeader
        title="البحث الشامل"
        subtitle="ابحث في جميع البيانات"
      />

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="ابحث عن مشترك، وكيل، منطقة، برج، أو باقة..."
        style={styles.searchBar}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.key}
            style={[
              styles.categoryButton,
              activeCategory === category.key && styles.categoryButtonActive,
            ]}
            onPress={() => setActiveCategory(category.key)}
          >
            <View style={styles.categoryContent}>
              <View style={styles.categoryIcon}>
                <View style={styles.categoryIconInner}>
                  <Text style={styles.categoryIconText}>{category.icon}</Text>
                </View>
              </View>
              <View style={styles.categoryInfo}>
                <View style={styles.categoryLabelContainer}>
                  <Text style={styles.categoryLabel}>{category.label}</Text>
                </View>
                {category.count !== undefined && (
                  <View style={styles.categoryCount}>
                    <Text style={styles.categoryCountText}>{category.count}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isLoading && searchQuery.length > 0 ? (
        <LoadingSpinner />
      ) : searchQuery.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="ابدأ البحث"
          message="اكتب في حقل البحث للعثور على ما تبحث عنه"
        />
      ) : totalResults === 0 ? (
        <EmptyState
          icon="❌"
          title="لا توجد نتائج"
          message="لم نجد أي نتائج تطابق بحثك"
        />
      ) : (
        <View style={styles.results}>
          {(activeCategory === 'all' || activeCategory === 'subscribers') &&
            subscribers.length > 0 && (
              <View style={styles.section}>
                <SectionHeader
                  title={`المشتركين (${subscribers.length})`}
                  style={styles.sectionHeader}
                />
                {subscribers.map((subscriber) => (
                  <ListItemWithAction
                    key={subscriber._id}
                    title={subscriber.name}
                    subtitle={`${formatPhone(subscriber.phone)} • ${subscriber.plan.name}`}
                    icon="👥"
                    status={
                      subscriber.status === 'paid'
                        ? { label: 'مدفوع', color: colors.success }
                        : subscriber.status === 'unpaid'
                        ? { label: 'غير مدفوع', color: colors.warning }
                        : { label: 'متأخر', color: colors.error }
                    }
                    onPress={() => handleSubscriberPress(subscriber)}
                  />
                ))}
              </View>
            )}

          {(activeCategory === 'all' || activeCategory === 'agents') && agents.length > 0 && (
            <View style={styles.section}>
              <SectionHeader
                title={`الوكلاء (${agents.length})`}
                style={styles.sectionHeader}
              />
              {agents.map((agent) => (
                <ListItemWithAction
                  key={agent._id}
                  title={agent.name}
                  subtitle={`${formatPhone(agent.phone)} • ${agent.commissionRate}% عمولة`}
                  icon="🤝"
                  status={
                    agent.status === 'active'
                      ? { label: 'نشط', color: colors.success }
                      : { label: 'غير نشط', color: colors.textSecondary }
                  }
                  onPress={() => handleAgentPress(agent)}
                />
              ))}
            </View>
          )}

          {(activeCategory === 'all' || activeCategory === 'areas') && areas.length > 0 && (
            <View style={styles.section}>
              <SectionHeader
                title={`المناطق (${areas.length})`}
                style={styles.sectionHeader}
              />
              {areas.map((area) => (
                <ListItemWithAction
                  key={area._id}
                  title={area.name}
                  subtitle={
                    area.assignedAgent
                      ? `وكيل: ${area.assignedAgent.name}`
                      : 'غير مخصص'
                  }
                  icon="📍"
                  onPress={() => handleAreaPress(area)}
                />
              ))}
            </View>
          )}

          {(activeCategory === 'all' || activeCategory === 'towers') && towers.length > 0 && (
            <View style={styles.section}>
              <SectionHeader
                title={`الأبراج (${towers.length})`}
                style={styles.sectionHeader}
              />
              {towers.map((tower) => (
                <ListItemWithAction
                  key={tower._id}
                  title={tower.name}
                  subtitle={`${tower.sections?.length || 0} قسم`}
                  icon="🏗️"
                  onPress={() => handleTowerPress(tower)}
                />
              ))}
            </View>
          )}

          {(activeCategory === 'all' || activeCategory === 'plans') && plans.length > 0 && (
            <View style={styles.section}>
              <SectionHeader
                title={`الباقات (${plans.length})`}
                style={styles.sectionHeader}
              />
              {plans.map((plan) => (
                <ListItemWithAction
                  key={plan._id}
                  title={plan.name}
                  subtitle={`${plan.priceUSD.toLocaleString()} دولار`}
                  icon="📦"
                  status={
                    plan.isActive
                      ? { label: 'نشط', color: colors.success }
                      : { label: 'غير نشط', color: colors.textSecondary }
                  }
                  onPress={() => handlePlanPress(plan)}
                />
              ))}
            </View>
          )}
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  searchBar: {
    marginBottom: spacing.xl,
  },
  categoriesContainer: {
    marginBottom: spacing.xl,
  },
  categoriesContent: {
    paddingRight: spacing.sm,
    paddingLeft: spacing.xl,
  },
  categoryButton: {
    marginLeft: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.cardBackground,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 100,
    shadowColor: colors.shadowLight,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryButtonActive: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondary + '15',
    shadowColor: colors.shadowSecondary,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  categoryContent: {
    alignItems: 'center',
  },
  categoryIcon: {
    marginBottom: spacing.xs,
  },
  categoryIconInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.secondary + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryIconText: {
    fontSize: 20,
  },
  categoryInfo: {
    alignItems: 'center',
  },
  categoryLabelContainer: {
    marginBottom: spacing.xs,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  categoryCount: {
    backgroundColor: colors.secondary + '20',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  categoryCountText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.secondary,
  },
  results: {
    marginTop: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    marginBottom: spacing.lg,
  },
});


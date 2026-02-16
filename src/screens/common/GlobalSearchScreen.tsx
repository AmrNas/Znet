/**
 * Global Search Screen - Professional Modern Design
 * Features: Animated search, category filters, quick results, modern cards
 */
import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Animated,
  Keyboard,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ScreenContainer,
  Text,
  SelectInput,
} from '../../components';
import {
  searchSubscribers,
  searchAgents,
  searchAreas,
  searchTowers,
  searchPlans,
  searchFreeSubscribers,
  searchUnpaidSubscribers,
  searchSections,
  searchUsers,
  searchSettlements,
  searchPayments,
  SearchUser,
  SearchSettlement,
} from '../../api/search';
import { Subscriber } from '../../api/subscribers';
import { formatNumber, formatPhone, formatSubscriberSubtitle, formatCurrency } from '../../utils/formatters';
import { Agent } from '../../api/admin';
import { Area } from '../../api/areas';
import { Tower, Section } from '../../api/towers';
import { Plan } from '../../api/plans';
import { Payment } from '../../api/payments';
import { colors, spacing, borderRadius, typography } from '../../theme';
import { useDebounce } from '../../utils/debounce';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type SearchCategory = 'subscribers' | 'freeSubscribers' | 'unpaidSubscribers' | 'agents' | 'areas' | 'towers' | 'sections' | 'users' | 'settlements' | 'payments';

interface CategoryConfig {
  key: SearchCategory;
  label: string;
  icon: string;
  gradient: readonly [string, string];
}

const CATEGORIES: CategoryConfig[] = [
  { key: 'subscribers', label: 'المشتركين', icon: '👥', gradient: ['#11998e', '#38ef7d'] },
  { key: 'freeSubscribers', label: 'المجانيين', icon: '🆓', gradient: ['#56ab2f', '#a8e063'] },
  { key: 'unpaidSubscribers', label: 'غير المدفوعين', icon: '⚠️', gradient: ['#ff416c', '#ff4b2b'] },
  { key: 'agents', label: 'الوكلاء', icon: '🤝', gradient: ['#ee0979', '#ff6a00'] },
  { key: 'areas', label: 'المناطق', icon: '📍', gradient: ['#0099f7', '#f11712'] },
  { key: 'towers', label: 'الأبراج', icon: '🏗️', gradient: ['#8E2DE2', '#4A00E0'] },
  { key: 'sections', label: 'الأقسام', icon: '🏢', gradient: ['#654ea3', '#eaafc8'] },
  { key: 'users', label: 'المستخدمين', icon: '👤', gradient: ['#373b44', '#4286f4'] },
  { key: 'settlements', label: 'التسويات', icon: '💼', gradient: ['#aa076b', '#61045f'] },
  { key: 'payments', label: 'المدفوعات', icon: '💳', gradient: ['#1d976c', '#93f9b9'] },
];

// Result Card Component
const ResultCard: React.FC<{
  icon: string;
  title: string;
  subtitle: string;
  status?: { label: string; color: string };
  gradient: readonly [string, string];
  onPress: () => void;
  delay?: number;
}> = ({ icon, title, subtitle, status, gradient, onPress, delay = 0 }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.resultCard,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.resultCardTouchable}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={[...gradient]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.resultCardIcon}
        >
          <Text style={styles.resultCardIconText}>{icon}</Text>
        </LinearGradient>
        <View style={styles.resultCardContent}>
          <Text variant="bold" style={styles.resultCardTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text variant="regular" style={styles.resultCardSubtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        </View>
        {status && (
          <View style={[styles.statusBadge, { backgroundColor: status.color + '20' }]}>
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

// Category Chip Component
const CategoryChip: React.FC<{
  category: CategoryConfig;
  isActive: boolean;
  count: number;
  onPress: () => void;
}> = ({ category, isActive, count, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        {isActive ? (
          <LinearGradient
            colors={category.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.categoryChip}
          >
            <Text style={styles.categoryChipTextActive}>
              {category.icon} {category.label}
            </Text>
            {count > 0 && (
              <View style={styles.countBadgeActive}>
                <Text style={styles.countTextActive}>{count}</Text>
              </View>
            )}
          </LinearGradient>
        ) : (
          <View style={[styles.categoryChip, styles.categoryChipInactive]}>
            <Text style={styles.categoryChipTextInactive}>
              {category.icon} {category.label}
            </Text>
            {count > 0 && (
              <View style={styles.countBadgeInactive}>
                <Text style={styles.countTextInactive}>{count}</Text>
              </View>
            )}
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

// Empty State Component
const EmptyStateView: React.FC<{
  icon: string;
  title: string;
  subtitle: string;
}> = ({ icon, title, subtitle }) => (
  <View style={styles.emptyState}>
    <View style={styles.emptyStateIconContainer}>
      <Text style={styles.emptyStateIcon}>{icon}</Text>
    </View>
    <Text variant="bold" style={styles.emptyStateTitle}>{title}</Text>
    <Text variant="regular" style={styles.emptyStateSubtitle}>{subtitle}</Text>
  </View>
);

export const GlobalSearchScreen: React.FC = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState('name');
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('subscribers');
  const [isFocused, setIsFocused] = useState(false);
  const searchInputRef = useRef<TextInput>(null);

  // Animations
  const searchBarScale = useRef(new Animated.Value(1)).current;
  const headerOpacity = useRef(new Animated.Value(1)).current;

  // Filters modal visibility
  const [showFilters, setShowFilters] = useState(false);
  const [subFilters, setSubFilters] = useState<Record<string, any>>({});
  const [sortField, setSortField] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [pageSize, setPageSize] = useState(20);


  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active': return { bg: colors.successBg, text: colors.success };
      case 'inactive': return { bg: colors.errorBg, text: colors.error };
      case 'suspended': return { bg: colors.warningBg, text: colors.warning };
      default: return { bg: colors.gray100, text: colors.textSecondary };
    }
  };

  // Disable swipe back
  useEffect(() => {
    navigation.setOptions({
      gestureEnabled: false,
    });
  }, [navigation]);

  // Debounce search query
  const debouncedSearchQuery = useDebounce(searchQuery, 400);

  // Handle focus animations
  useEffect(() => {
    Animated.parallel([
      Animated.spring(searchBarScale, {
        toValue: isFocused ? 1.02 : 1,
        useNativeDriver: true,
      }),
      Animated.timing(headerOpacity, {
        toValue: isFocused ? 0.7 : 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isFocused]);

  // Reset sub-filters and query when relevant parameters change
  useEffect(() => {
    setSubFilters({});
    setPageSize(20);
  }, [activeCategory]);

  // Search queries
  const { data: subscribersData, isLoading: subscribersLoading, isFetching: subscribersFetching } = useQuery({
    queryKey: ['search-subscribers', debouncedSearchQuery, searchField, subFilters, sortField, sortOrder, pageSize],
    queryFn: () => searchSubscribers(
      {
        ...subFilters,
        ...(debouncedSearchQuery && searchField ? { [searchField]: debouncedSearchQuery } : {})
      },
      1,
      pageSize,
      { field: sortField || 'name', order: sortOrder }
    ),
    enabled: activeCategory === 'subscribers',
  });

  const { data: freeSubscribersData, isLoading: freeSubscribersLoading, isFetching: freeSubscribersFetching } = useQuery({
    queryKey: ['search-free-subscribers', debouncedSearchQuery, searchField, subFilters, sortField, sortOrder, pageSize],
    queryFn: () => searchFreeSubscribers(
      {
        ...subFilters,
        ...(debouncedSearchQuery && searchField ? { [searchField]: debouncedSearchQuery } : {})
      },
      1,
      pageSize,
      { field: sortField || 'name', order: sortOrder }
    ),
    enabled: activeCategory === 'freeSubscribers',
  });

  const { data: unpaidSubscribersData, isLoading: unpaidSubscribersLoading, isFetching: unpaidSubscribersFetching } = useQuery({
    queryKey: ['search-unpaid-subscribers', debouncedSearchQuery, subFilters, sortField, sortOrder, pageSize],
    queryFn: () => searchUnpaidSubscribers(
      {
        ...subFilters,
        ...(debouncedSearchQuery ? { name: debouncedSearchQuery } : {})
      },
      1,
      pageSize,
      { field: sortField || 'name', order: sortOrder }
    ),
    enabled: activeCategory === 'unpaidSubscribers',
  });

  const { data: agentsData, isLoading: agentsLoading, isFetching: agentsFetching } = useQuery({
    queryKey: ['search-agents', debouncedSearchQuery, searchField, subFilters, sortField, sortOrder, pageSize],
    queryFn: () => searchAgents(
      {
        ...subFilters,
        ...(debouncedSearchQuery && searchField ? { [searchField]: debouncedSearchQuery } : {})
      },
      1,
      pageSize,
      { field: sortField || 'name', order: sortOrder }
    ),
    enabled: activeCategory === 'agents',
  });

  const { data: areasData, isLoading: areasLoading, isFetching: areasFetching } = useQuery({
    queryKey: ['search-areas', debouncedSearchQuery, subFilters, sortField, sortOrder, pageSize],
    queryFn: () => searchAreas(
      {
        ...subFilters,
        ...(debouncedSearchQuery ? { name: debouncedSearchQuery } : {})
      },
      1,
      pageSize,
      { field: sortField || 'name', order: sortOrder }
    ),
    enabled: activeCategory === 'areas',
  });

  const { data: towersData, isLoading: towersLoading, isFetching: towersFetching } = useQuery({
    queryKey: ['search-towers', debouncedSearchQuery, subFilters, sortField, sortOrder, pageSize],
    queryFn: () => searchTowers(
      {
        ...subFilters,
        ...(debouncedSearchQuery ? { name: debouncedSearchQuery } : {})
      },
      1,
      pageSize,
      { field: sortField || 'name', order: sortOrder }
    ),
    enabled: activeCategory === 'towers',
  });

  const { data: sectionsData, isLoading: sectionsLoading, isFetching: sectionsFetching } = useQuery({
    queryKey: ['search-sections', debouncedSearchQuery, subFilters, sortField, sortOrder, pageSize],
    queryFn: () => searchSections(
      {
        ...subFilters,
        ...(debouncedSearchQuery ? { name: debouncedSearchQuery } : {})
      },
      1,
      pageSize,
      { field: sortField || 'name', order: sortOrder }
    ),
    enabled: activeCategory === 'sections',
  });


  const { data: usersData, isLoading: usersLoading, isFetching: usersFetching } = useQuery({
    queryKey: ['search-users', debouncedSearchQuery, searchField, subFilters, sortField, sortOrder, pageSize],
    queryFn: () => searchUsers(
      {
        ...subFilters,
        ...(debouncedSearchQuery && searchField ? { [searchField]: debouncedSearchQuery } : {})
      },
      1,
      pageSize,
      { field: sortField || 'name', order: sortOrder }
    ),
    enabled: activeCategory === 'users',
  });

  const { data: settlementsData, isLoading: settlementsLoading, isFetching: settlementsFetching } = useQuery({
    queryKey: ['search-settlements', debouncedSearchQuery, subFilters, sortField, sortOrder, pageSize],
    queryFn: () => searchSettlements(
      {
        ...subFilters
      },
      1,
      pageSize,
      { field: sortField || 'createdAt', order: sortOrder }
    ),
    enabled: activeCategory === 'settlements',
  });

  const { data: paymentsData, isLoading: paymentsLoading, isFetching: paymentsFetching } = useQuery({
    queryKey: ['search-payments', debouncedSearchQuery, subFilters, sortField, sortOrder, pageSize],
    queryFn: () => searchPayments(
      {
        ...subFilters
      },
      1,
      pageSize,
      { field: sortField || 'createdAt', order: sortOrder }
    ),
    enabled: activeCategory === 'payments',
  });

  // Fetch options for sub-filters
  const { data: allAreasData } = useQuery({
    queryKey: ['all-areas'],
    queryFn: () => searchAreas({}, 1, 100),
    enabled: showFilters || activeCategory === 'subscribers',
  });

  const { data: allTowersData } = useQuery({
    queryKey: ['all-towers'],
    queryFn: () => searchTowers({}, 1, 100),
    enabled: activeCategory === 'subscribers' || activeCategory === 'towers' || activeCategory === 'sections',
  });

  const { data: allAgentsData } = useQuery({
    queryKey: ['all-agents'],
    queryFn: () => searchAgents({}, 1, 100),
    enabled: showFilters,
  });

  const { data: allSectionsData } = useQuery({
    queryKey: ['all-sections'],
    queryFn: () => searchSections({}, 1, 100),
    enabled: showFilters,
  });


  const allAreas = allAreasData?.data || [];
  const allTowers = allTowersData?.data || [];
  const allAgents = allAgentsData?.data || [];
  const allSections = allSectionsData?.data || [];

  const handleSubFilterChange = (key: string, value: any) => {
    setSubFilters(prev => ({
      ...prev,
      [key]: value === '' ? undefined : value
    }));
  };

  const subscribers: Subscriber[] = subscribersData?.data || [];
  const freeSubscribers: Subscriber[] = freeSubscribersData?.data || [];
  const unpaidSubscribers: Subscriber[] = unpaidSubscribersData?.data || [];
  const agents: Agent[] = agentsData?.data || [];
  const areas: Area[] = areasData?.data || [];
  const towers: Tower[] = towersData?.data || [];
  const sections: Section[] = sectionsData?.data || [];
  const users: SearchUser[] = usersData?.data || [];
  const settlements: SearchSettlement[] = settlementsData?.data || [];
  const payments: Payment[] = paymentsData?.data || [];

  const isLoading = subscribersLoading || freeSubscribersLoading || unpaidSubscribersLoading ||
    agentsLoading || areasLoading || towersLoading || sectionsLoading ||
    usersLoading || settlementsLoading || paymentsLoading;

  const activeQueryInfo = useMemo(() => {
    const info = {
      subscribers: { total: subscribersData?.total || 0, count: subscribers.length, fetching: subscribersFetching },
      freeSubscribers: { total: freeSubscribersData?.total || 0, count: freeSubscribers.length, fetching: freeSubscribersFetching },
      unpaidSubscribers: { total: unpaidSubscribersData?.total || 0, count: unpaidSubscribers.length, fetching: unpaidSubscribersFetching },
      agents: { total: agentsData?.total || 0, count: agents.length, fetching: agentsFetching },
      areas: { total: areasData?.total || 0, count: areas.length, fetching: areasFetching },
      towers: { total: towersData?.total || 0, count: towers.length, fetching: towersFetching },
      sections: { total: sectionsData?.total || 0, count: sections.length, fetching: sectionsFetching },
      users: { total: usersData?.total || 0, count: users.length, fetching: usersFetching },
      settlements: { total: settlementsData?.total || 0, count: settlements.length, fetching: settlementsFetching },
      payments: { total: paymentsData?.total || 0, count: payments.length, fetching: paymentsFetching },
    };
    return info[activeCategory] || { total: 0, count: 0, fetching: false };
  }, [
    activeCategory, subscribersData, freeSubscribersData, unpaidSubscribersData,
    agentsData, areasData, towersData, sectionsData, usersData, settlementsData, paymentsData,
    subscribersFetching, freeSubscribersFetching, unpaidSubscribersFetching,
    agentsFetching, areasFetching, towersFetching, sectionsFetching, usersFetching,
    settlementsFetching, paymentsFetching
  ]);

  const getCategoryCount = (key: SearchCategory): number => {
    const totals = {
      subscribers: subscribersData?.total || 0,
      freeSubscribers: freeSubscribersData?.total || 0,
      unpaidSubscribers: unpaidSubscribersData?.total || 0,
      agents: agentsData?.total || 0,
      areas: areasData?.total || 0,
      towers: towersData?.total || 0,
      sections: sectionsData?.total || 0,
      users: usersData?.total || 0,
      settlements: settlementsData?.total || 0,
      payments: paymentsData?.total || 0,
    };
    return totals[key] || 0;
  };

  const totalResults = activeQueryInfo.total;
  const resultsCount = activeQueryInfo.count;
  const isFetchingMore = activeQueryInfo.fetching;

  // Navigation handlers
  const handleSubscriberPress = (subscriber: Subscriber) => {
    (navigation as any).navigate('Menu', {
      screen: 'EditSubscriber',
      params: { id: subscriber._id },
    });
  };

  const handleAgentPress = (agent: Agent) => {
    (navigation as any).navigate('Menu', {
      screen: 'EditAgent',
      params: { id: agent._id },
    });
  };

  const handleAreaPress = (area: Area) => {
    (navigation as any).navigate('Menu', {
      screen: 'EditArea',
      params: { id: area._id },
    });
  };

  const handleTowerPress = (tower: Tower) => {
    (navigation as any).navigate('Menu', {
      screen: 'EditTower',
      params: { id: tower._id },
    });
  };

  const handleSectionPress = (section: Section) => {
    (navigation as any).navigate('Menu', {
      screen: 'EditSection',
      params: { id: section._id },
    });
  };


  const clearSearch = () => {
    setSearchQuery('');
    searchInputRef.current?.blur();
  };

  const getStatusForSubscriber = (subscriber: Subscriber) => {
    if (subscriber.status === 'paid') return { label: 'نشط', color: colors.success };
    if (subscriber.status === 'unpaid') return { label: 'غير نشط', color: colors.warning };
    return { label: 'فصل', color: colors.error };
  };

  const handleUserPress = (user: SearchUser) => {
    (navigation as any).navigate('Menu', {
      screen: 'EditUser',
      params: { id: user._id },
    });
  };

  const handleSettlementPress = (settlement: SearchSettlement) => {
    (navigation as any).navigate('Accountant', {
      screen: 'SettlementDetails',
      params: { id: settlement._id },
    });
  };

  const handlePaymentPress = (payment: Payment) => {
    (navigation as any).navigate('Accountant', {
      screen: 'PaymentDetails',
      params: { id: payment._id },
    });
  };

  const renderResultCard = (item: any, type: SearchCategory) => {
    let title = '';
    let subtitle = '';
    let icon = '🔍';
    let onPress = () => { };
    let status = null;

    switch (type) {
      case 'subscribers':
      case 'freeSubscribers':
      case 'unpaidSubscribers':
        title = item.name;
        subtitle = formatSubscriberSubtitle(item);
        icon = '👤';
        onPress = () => handleSubscriberPress(item);
        status = getStatusForSubscriber(item);
        break;
      case 'agents':
        title = item.name;
        subtitle = item.phone || 'بدون هاتف';
        icon = '🤝';
        onPress = () => handleAgentPress(item);
        if (item.status) {
          status = {
            label: item.status === 'active' ? 'نشط' : 'غير نشط',
            color: item.status === 'active' ? colors.success : colors.error
          };
        }
        break;
      case 'areas':
        title = item.name;
        subtitle = `اليوم: ${item.day || 'غير محدد'}`;
        icon = '📍';
        onPress = () => handleAreaPress(item);
        break;
      case 'towers':
        title = item.name;
        subtitle = `السعة: ${item.capacity || 0} | المنطقة: ${item.area?.name || 'غير معروفة'}`;
        icon = '🏗️';
        onPress = () => handleTowerPress(item);
        break;
      case 'sections':
        title = item.name;
        subtitle = `السعة: ${item.capacity || 0} | البرج: ${item.tower?.name || 'غير معروف'}`;
        icon = '🏢';
        onPress = () => handleSectionPress(item);
        break;
      case 'users':
        title = item.name;
        subtitle = `${item.role} | ${item.phone || ''}`;
        icon = '👤';
        onPress = () => handleUserPress(item);
        break;
      case 'settlements':
        title = item.agent?.name || 'وكيل غير معروف';
        subtitle = `المبلغ: ${formatCurrency(item.totalCollected)} | ${new Date(item.createdAt).toLocaleDateString('ar-EG')}`;
        icon = '💼';
        onPress = () => handleSettlementPress(item);
        status = {
          label: item.paymentReceived ? 'تم الاستلام' : 'معلق',
          color: item.paymentReceived ? colors.success : colors.warning
        };
        break;
      case 'payments':
        title = item.subscriber?.name || 'مشترك غير معروف';
        subtitle = `المبلغ: ${formatCurrency(item.amountUSD)} | ${new Date(item.createdAt).toLocaleDateString('ar-EG')}`;
        icon = '💳';
        onPress = () => handlePaymentPress(item);
        status = {
          label: item.settled ? 'مسوى' : 'غير مسوى',
          color: item.settled ? colors.success : colors.warning
        };
        break;
    }

    return (
      <TouchableOpacity
        key={item._id}
        style={styles.resultCard}
        onPress={onPress}
      >
        <View style={styles.resultCardTouchable}>
          <View style={styles.resultCardContent}>
            <Text style={styles.resultCardTitle}>{title}</Text>
            <Text style={styles.resultCardSubtitle}>{subtitle}</Text>
            {status && (
              <View style={[styles.statusBadge, { backgroundColor: status.color + '20' }]}>
                <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
              </View>
            )}
          </View>
          <View style={[styles.resultCardIcon, { backgroundColor: colors.gray100 }]}>
            <Text style={styles.resultCardIconText}>{icon}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenContainer scrollable={false} style={styles.container}>
      {/* Premium Gradient Header */}
      <View style={styles.header}>
        <Text variant="bold" style={styles.headerTitle}>البحث الشامل</Text>

        {/* Search Field Selection Chips (Modern & Clean) */}
        {['subscribers', 'freeSubscribers', 'agents', 'users'].includes(activeCategory) && (
          <View style={styles.fieldChipsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.fieldChipsContent}>
              {[
                { label: 'الاسم', value: 'name', icon: '👤' },
                { label: 'الهاتف', value: 'phone', icon: '📞' },
                ...(activeCategory === 'subscribers' || activeCategory === 'freeSubscribers' ? [
                  { label: 'IP', value: 'ipAddress', icon: '🌐' },
                  { label: 'الروتر', value: 'router', icon: '📡' },
                ] : []),
              ].map((field) => (
                <TouchableOpacity
                  key={field.value}
                  style={[
                    styles.fieldChip,
                    searchField === field.value && { backgroundColor: colors.text, borderColor: colors.text }
                  ]}
                  onPress={() => setSearchField(field.value)}
                >
                  <Text style={[
                    styles.fieldChipText,
                    searchField === field.value && { color: colors.white, fontFamily: typography.fontFamily.bold }
                  ]}>
                    {field.label}
                  </Text>
                  <Text style={{ fontSize: 12, marginRight: 4 }}>{field.icon}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Search Bar */}
        <View style={styles.searchBarWrapper}>
          <TouchableOpacity
            style={[styles.filterToggleButton, showFilters && styles.filterToggleButtonActive]}
            onPress={() => setShowFilters(true)}
          >
            <Text style={[styles.filterToggleIcon, showFilters && styles.filterToggleIconActive]}>
              {showFilters ? '✕' : '⚙️'}
            </Text>
          </TouchableOpacity>

          <View style={styles.searchInputContainer}>
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                style={styles.clearButton}
              >
                <Text style={styles.clearButtonText}>✕</Text>
              </TouchableOpacity>
            )}
            <TextInput
              ref={searchInputRef}
              style={styles.searchInput}
              placeholder={searchField === 'phone' ? 'ابحث بالرقم...' : searchField === 'ipAddress' ? 'ابحث بـ IP...' : 'ابحث بالاسم...'}
              placeholderTextColor={colors.textLight}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              keyboardType={searchField === 'phone' ? 'phone-pad' : 'default'}
            />
            <Text style={styles.searchIcon}>🔍</Text>
          </View>
        </View>

        {/* Categories Horizontal Scroll */}
        <View style={styles.categoriesContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContent}
          >
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.key}
                style={[
                  styles.categoryChip,
                  { backgroundColor: activeCategory === cat.key ? colors.primary : colors.white },
                  activeCategory !== cat.key && styles.categoryChipInactive
                ]}
                onPress={() => setActiveCategory(cat.key as SearchCategory)}
              >
                {activeCategory === cat.key && (
                  <View style={styles.countBadgeActive}>
                    <Text style={styles.countTextActive}>
                      {getCategoryCount(cat.key as SearchCategory)}
                    </Text>
                  </View>
                )}
                <Text style={[
                  styles.categoryChipTextInactive,
                  { color: activeCategory === cat.key ? colors.white : colors.textSecondary }
                ]}>
                  {cat.label}
                </Text>
                <Text style={{ fontSize: 16 }}>{cat.icon}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Main Results ScrollArea */}
      <ScrollView
        style={styles.resultsContainer}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Categories Results Rendering */}
        <View style={styles.resultsHeader}>
          <Text variant="bold" style={styles.sectionTitle}>النتائج</Text>
          {totalResults > 0 && (
            <Text style={styles.resultsCountLabel}>
              (عرض {resultsCount} من {totalResults})
            </Text>
          )}
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>جاري البحث...</Text>
          </View>
        ) : (
          <>
            {/* Render results based on active category */}
            {activeCategory === 'subscribers' ? subscribers.map(item => renderResultCard(item, 'subscribers')) : null}
            {activeCategory === 'freeSubscribers' ? freeSubscribers.map(item => renderResultCard(item, 'freeSubscribers')) : null}
            {activeCategory === 'unpaidSubscribers' ? unpaidSubscribers.map(item => renderResultCard(item, 'unpaidSubscribers')) : null}
            {activeCategory === 'agents' ? agents.map(item => renderResultCard(item, 'agents')) : null}
            {activeCategory === 'areas' ? areas.map(item => renderResultCard(item, 'areas')) : null}
            {activeCategory === 'towers' ? towers.map(item => renderResultCard(item, 'towers')) : null}
            {activeCategory === 'sections' ? sections.map(item => renderResultCard(item, 'sections')) : null}
            {activeCategory === 'users' ? users.map(item => renderResultCard(item, 'users')) : null}
            {activeCategory === 'settlements' ? settlements.map(item => renderResultCard(item, 'settlements')) : null}
            {activeCategory === 'payments' ? payments.map(item => renderResultCard(item, 'payments')) : null}

            {/* Load More Button */}
            {!isLoading && totalResults > resultsCount && (
              <TouchableOpacity
                style={styles.loadMoreButton}
                onPress={() => setPageSize(prev => prev + 20)}
                disabled={isFetchingMore}
              >
                {isFetchingMore ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Text style={styles.loadMoreText}>عرض المزيد</Text>
                )}
              </TouchableOpacity>
            )}

            {/* End of Results */}
            {totalResults > 0 && totalResults === resultsCount && resultsCount > 5 && (
              <Text style={styles.endOfResultsText}>لقد وصلت إلى نهاية النتائج</Text>
            )}

            {/* Empty State */}
            {debouncedSearchQuery.length > 0 && totalResults === 0 && (
              <View style={styles.emptyState}>
                <View style={styles.emptyStateIconContainer}>
                  <Text style={styles.emptyStateIcon}>🔍</Text>
                </View>
                <Text style={styles.emptyStateTitle}>لا توجد نتائج</Text>
                <Text style={styles.emptyStateSubtitle}>
                  لم نجد أي نتائج تطابق "{debouncedSearchQuery}" في هذه الفئة.
                  جرب تغيير كلمات البحث أو استخدام فئة أخرى.
                </Text>
              </View>
            )}

            {/* Initial State */}
            {debouncedSearchQuery.length === 0 && Object.keys(subFilters).length === 0 && (
              <View style={styles.emptyState}>
                <View style={styles.emptyStateIconContainer}>
                  <Text style={styles.emptyStateIcon}>✨</Text>
                </View>
                <Text style={styles.emptyStateTitle}>ابدأ البحث</Text>
                <Text style={styles.emptyStateSubtitle}>
                  يمكنك البحث بالاسم أو الهاتف، أو تصفية النتائج باستخدام الفلاتر.
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {
        showFilters && (
          <View style={[StyleSheet.absoluteFill, { zIndex: 2000 }]}>
            <TouchableOpacity
              style={styles.modalBackdrop}
              activeOpacity={1}
              onPress={() => setShowFilters(false)}
            />
            <View style={styles.filterSheet}>
              <View style={styles.subFiltersHeader}>
                <TouchableOpacity onPress={() => setShowFilters(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
                <Text style={styles.subFiltersTitle}>تصفية وترتيب النتائج</Text>
                {(Object.keys(subFilters).length > 0 || sortField !== 'createdAt' || sortOrder !== 'desc') && (
                  <TouchableOpacity onPress={() => { setSubFilters({}); setSortField('createdAt'); setSortOrder('desc'); }}>
                    <Text style={styles.clearFiltersText}>مسح الكل</Text>
                  </TouchableOpacity>
                )}
              </View>

              <ScrollView style={styles.filterOptionsList} showsVerticalScrollIndicator={false}>
                <View style={styles.subFiltersGrid}>
                  {/* Sorting Options */}
                  <Text variant="bold" style={{ marginBottom: spacing.xs, marginTop: spacing.md }}>الترتيب</Text>
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    <View style={{ flex: 1.5 }}>
                      <SelectInput
                        label="حسب"
                        value={sortField}
                        onSelect={setSortField}
                        options={[
                          { label: 'تاريخ الإنشاء', value: 'createdAt' },
                          { label: 'الاسم', value: 'name' },
                          ...(activeCategory === 'areas' ? [{ label: 'اليوم', value: 'day' }] : []),
                          ...(activeCategory === 'sections' || activeCategory === 'towers' ? [{ label: 'السعة', value: 'capacity' }] : []),
                          ...(activeCategory === 'agents' ? [
                            { label: 'الرصيد الحالي', value: 'currentBalance' },
                            { label: 'نسبة العموله', value: 'commissionRate' },
                            { label: 'إجمالي المحصل', value: 'totalCollected' },
                          ] : []),
                          ...(activeCategory === 'settlements' ? [
                            { label: 'إجمالي المحصل', value: 'totalCollected' },
                            { label: 'الصافي للشركة', value: 'netToCompany' },
                            { label: 'مبلغ العمولة', value: 'commissionAmount' },
                          ] : []),
                          ...(activeCategory === 'payments' ? [
                            { label: 'المبلغ', value: 'amountUSD' },
                            { label: 'الأشهر المدفوعة', value: 'paidMonths' },
                          ] : []),
                        ]}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <SelectInput
                        label="الاتجاه"
                        value={sortOrder}
                        onSelect={(v) => setSortOrder(v as 'asc' | 'desc')}
                        options={[
                          { label: 'تنازلي', value: 'desc' },
                          { label: 'تصاعدي', value: 'asc' },
                        ]}
                      />
                    </View>
                  </View>

                  {/* Dynamic Filters based on Category */}
                  <Text variant="bold" style={{ marginBottom: spacing.xs, marginTop: spacing.md }}>الفلاتر</Text>

                  {(activeCategory === 'subscribers' || activeCategory === 'agents' || activeCategory === 'freeSubscribers') && (
                    <SelectInput
                      label="الحالة"
                      value={subFilters.status}
                      onSelect={(v) => handleSubFilterChange('status', v)}
                      options={[
                        { label: 'الكل', value: '' },
                        { label: 'نشط', value: 'active' },
                        { label: 'غير نشط', value: 'inactive' },
                        ...(activeCategory === 'subscribers' ? [{ label: 'معلق', value: 'suspended' }] : []),
                      ]}
                    />
                  )}

                  {(activeCategory === 'subscribers' || activeCategory === 'unpaidSubscribers' || activeCategory === 'sections' || activeCategory === 'towers' || activeCategory === 'freeSubscribers') && (
                    <SelectInput
                      label="المنطقة"
                      value={subFilters.area}
                      onSelect={(v) => handleSubFilterChange('area', v)}
                      options={[
                        { label: 'الكل', value: '' },
                        ...allAreas.map(a => ({ label: a.name, value: a._id }))
                      ]}
                    />
                  )}

                  {(activeCategory === 'subscribers' || activeCategory === 'unpaidSubscribers' || activeCategory === 'sections') && (
                    <SelectInput
                      label="البرج"
                      value={subFilters.tower}
                      onSelect={(v) => handleSubFilterChange('tower', v)}
                      options={[
                        { label: 'الكل', value: '' },
                        ...allTowers.map(t => ({ label: t.name, value: t._id }))
                      ]}
                    />
                  )}


                  {activeCategory === 'users' && (
                    <SelectInput
                      label="الدور"
                      value={subFilters.role}
                      onSelect={(v) => handleSubFilterChange('role', v)}
                      options={[
                        { label: 'الكل', value: '' },
                        { label: 'مدير', value: 'admin' },
                        { label: 'وكيل', value: 'agent' },
                        { label: 'محاسب', value: 'accountant' },
                      ]}
                    />
                  )}

                  {(activeCategory === 'settlements' || activeCategory === 'payments') && (
                    <SelectInput
                      label="الحالة"
                      value={activeCategory === 'settlements' ? subFilters.paymentReceived : subFilters.settled}
                      onSelect={(v) => handleSubFilterChange(activeCategory === 'settlements' ? 'paymentReceived' : 'settled', v === 'true')}
                      options={[
                        { label: 'الكل', value: '' },
                        { label: 'تم الاستلام/التسوية', value: 'true' },
                        { label: 'معلق', value: 'false' },
                      ]}
                    />
                  )}
                  {(activeCategory === 'subscribers' || activeCategory === 'unpaidSubscribers' || activeCategory === 'freeSubscribers' || activeCategory === 'sections') && (
                    <SelectInput
                      label="القسم"
                      value={subFilters.section}
                      onSelect={(v) => handleSubFilterChange('section', v)}
                      options={[
                        { label: 'الكل', value: '' },
                        ...allSections.map((s: Section) => ({ label: s.name, value: s._id }))
                      ]}
                    />
                  )}

                  {(activeCategory === 'unpaidSubscribers' || activeCategory === 'sections' || activeCategory === 'towers' || activeCategory === 'areas' || activeCategory === 'settlements' || activeCategory === 'payments') && (
                    <SelectInput
                      label="الوكيل"
                      value={activeCategory === 'areas' ? subFilters.assignedAgent : subFilters.agent}
                      onSelect={(v) => handleSubFilterChange(activeCategory === 'areas' ? 'assignedAgent' : 'agent', v)}
                      options={[
                        { label: 'الكل', value: '' },
                        ...allAgents.map((a: Agent) => ({ label: a.name, value: a._id }))
                      ]}
                    />
                  )}
                </View>

                <TouchableOpacity
                  style={styles.applyFilterButton}
                  onPress={() => setShowFilters(false)}
                >
                  <Text style={styles.applyFilterButtonText}>عرض {totalResults} نتيجة</Text>
                </TouchableOpacity>
                <View style={{ height: spacing.xxl }} />
              </ScrollView>
            </View>
          </View>
        )
      }
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  contentContainer: {
    paddingBottom: spacing.xxl,
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  resultsList: {
    paddingTop: spacing.sm,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  headerTitle: {
    fontSize: 22,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    fontFamily: typography.fontFamily.bold,
  },
  searchBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gray100,
    borderRadius: 15,
    paddingHorizontal: spacing.md,
    height: 52,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: typography.fontFamily.medium,
    color: colors.text,
    textAlign: 'right',
    paddingHorizontal: spacing.sm,
  },
  searchIcon: {
    fontSize: 18,
  },
  clearButton: {
    padding: 2,
    marginLeft: spacing.xs,
  },
  clearButtonText: {
    fontSize: 12,
    color: colors.textLight,
  },
  filterToggleButton: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterToggleButtonActive: {
    backgroundColor: colors.primary,
  },
  filterToggleIcon: {
    fontSize: 18,
  },
  filterToggleIconActive: {
    color: colors.white,
  },
  categoriesContainer: {
    marginTop: spacing.xs,
  },
  categoriesContent: {
    paddingRight: spacing.lg,
    gap: spacing.sm,
  },
  categoryChip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm - 2,
    borderRadius: 12,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  categoryChipTextActive: {
    fontSize: 13,
    fontFamily: typography.fontFamily.bold,
    color: colors.white,
  },
  categoryChipInactive: {
    borderColor: colors.borderLight,
  },
  countBadgeActive: {
    backgroundColor: colors.white + '30',
    paddingHorizontal: 6,
    borderRadius: 8,
    marginLeft: 4,
  },
  countBadgeInactive: {
    backgroundColor: colors.gray200,
    paddingHorizontal: 6,
    borderRadius: 8,
    marginLeft: 4,
  },
  countTextActive: {
    fontSize: 10,
    color: colors.white,
    fontFamily: typography.fontFamily.bold,
  },
  countTextInactive: {
    fontSize: 10,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.bold,
  },
  categoryChipTextInactive: {
    fontSize: 13,
    fontFamily: typography.fontFamily.medium,
    color: colors.textSecondary,
  },
  resultsHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  resultsCountLabel: {
    fontSize: 12,
    color: colors.textLight,
    fontFamily: typography.fontFamily.regular,
  },
  sectionTitle: {
    fontSize: 16,
    color: colors.text,
    fontFamily: typography.fontFamily.bold,
  },
  resultCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
  },
  resultCardTouchable: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: spacing.md,
  },
  resultCardContent: {
    flex: 1,
    marginRight: spacing.sm,
    alignItems: 'flex-end',
  },
  resultCardTitle: {
    fontSize: 15,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    marginBottom: 2,
  },
  resultCardSubtitle: {
    fontSize: 13,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  resultCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultCardIconText: {
    fontSize: 20,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 4,
  },
  statusText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.bold,
  },
  loadingContainer: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.sm,
    color: colors.textSecondary,
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xxl,
    marginTop: spacing.xl,
  },
  emptyStateIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyStateIcon: {
    fontSize: 32,
  },
  emptyStateTitle: {
    fontSize: 18,
    color: colors.text,
    fontFamily: typography.fontFamily.bold,
    marginBottom: spacing.sm,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: spacing.lg,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  filterSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: spacing.lg,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  subFiltersHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  subFiltersTitle: {
    fontSize: 18,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
  },
  closeButton: {
    fontSize: 20,
    color: colors.textLight,
  },
  clearFiltersText: {
    fontSize: 14,
    color: colors.primary,
    fontFamily: typography.fontFamily.medium,
  },
  filterOptionsList: {
    marginBottom: spacing.lg,
  },
  subFiltersGrid: {
    gap: spacing.md,
  },
  applyFilterButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  applyFilterButtonText: {
    color: colors.white,
    fontSize: 16,
    fontFamily: typography.fontFamily.bold,
  },
  fieldChipsContainer: {
    marginBottom: spacing.sm,
  },
  fieldChipsContent: {
    flexDirection: 'row-reverse',
    paddingHorizontal: spacing.xs,
    gap: spacing.xs,
  },
  fieldChip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: colors.gray100,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  fieldChipText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.medium,
  },
  loadMoreButton: {
    backgroundColor: colors.gray100,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  loadMoreText: {
    color: colors.primary,
    fontSize: 14,
    fontFamily: typography.fontFamily.bold,
  },
  endOfResultsText: {
    textAlign: 'center',
    color: colors.textLight,
    fontSize: 12,
    marginTop: spacing.lg,
    fontFamily: typography.fontFamily.regular,
  },
});

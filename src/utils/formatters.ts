/**
 * Formatting Utilities
 */

/**
 * Format date - Numbers in English, month number instead of name
 */
export const formatDate = (date: string | Date | null | undefined): string => {
  // Handle null/undefined/empty string
  if (!date || (typeof date === 'string' && date.trim() === '')) {
    return 'غير محدد';
  }

  const d = typeof date === 'string' ? new Date(date) : date;

  // Check if date is valid
  if (isNaN(d.getTime())) {
    return 'تاريخ غير صالح';
  }

  const day = d.getDate();
  const month = d.getMonth() + 1; // Month is 0-indexed, so add 1
  const year = d.getFullYear();

  // Format day and month in English (without commas for single digits)
  // Year should be displayed without commas
  const formattedDay = day.toString();
  const formattedMonth = month.toString();
  const formattedYear = year.toString(); // Keep year as string to avoid comma formatting

  return `${formattedDay}/${formattedMonth}/${formattedYear}`;
};

/**
 * Format currency - Numbers in English, without currency symbol
 * Support compact notation: 1K for 1,000+, 1M for 1,000,000+
 */
export const formatCurrency = (amount: number, currency: string = 'USD', compact: boolean = false): string => {
  if (compact) {
    if (amount >= 1000000) {
      return (amount / 1000000).toFixed(amount % 1000000 === 0 ? 0 : 1) + 'M';
    }
    if (amount >= 1000) {
      return (amount / 1000).toFixed(amount % 1000 === 0 ? 0 : 1) + 'K';
    }
  }

  // Format numbers in English (en-US) locale
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Format number - Numbers in English
 */
export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-US').format(num);
};

/**
 * Format phone number
 * Forces LTR direction using Unicode directional markers
 */
export const formatPhone = (phone: string): string => {
  // Remove any non-digit characters
  const cleaned = phone.replace(/\D/g, '');

  // Format as: 0981 765 555
  let formatted = phone;
  if (cleaned.length === 10) {
    formatted = `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
  }

  // Add LTR override markers to force left-to-right display
  // \u202D = Left-to-Right Override
  // \u202C = Pop Directional Formatting
  return `\u202D${formatted}\u202C`;
};

/**
 * Get relative time
 */
export const getRelativeTime = (date: string | Date | null | undefined): string => {
  if (!date) {
    return 'غير محدد';
  }

  const d = typeof date === 'string' ? new Date(date) : date;

  // Check if date is valid
  if (isNaN(d.getTime())) {
    return 'تاريخ غير صالح';
  }

  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    const formattedDays = formatNumber(days);
    return `منذ ${formattedDays} ${days === 1 ? 'يوم' : 'أيام'}`;
  }
  if (hours > 0) {
    const formattedHours = formatNumber(hours);
    return `منذ ${formattedHours} ${hours === 1 ? 'ساعة' : 'ساعات'}`;
  }
  if (minutes > 0) {
    const formattedMinutes = formatNumber(minutes);
    return `منذ ${formattedMinutes} ${minutes === 1 ? 'دقيقة' : 'دقائق'}`;
  }
  return 'الآن';
};

/**
 * Format subscriber details subtitle
 * Format: "البرج: Tower Name • القسم: Section Name • الهاتف: Phone • IP: x.x.x.x • الراوتر: Router"
 * Or: "Tower Name - Section Name • الهاتف: Phone"
 */
export const formatSubscriberSubtitle = (subscriber: {
  phone: string;
  section?: {
    name: string;
    tower?: string | {
      _id: string;
      name: string;
    };
  };
  plan?: {
    name: string;
  };
  ipAddress?: string;
  router?: string;
}): string => {
  const parts: string[] = [];

  // Add Tower - Section (if available)
  if (subscriber.section) {
    const towerName = subscriber.section.tower && typeof subscriber.section.tower === 'object'
      ? subscriber.section.tower.name
      : null;
    const sectionName = subscriber.section.name;

    if (towerName && sectionName) {
      // Format: "Front Tower - Apple Section"
      parts.push(`${towerName} - ${sectionName}`);
    } else if (sectionName) {
      // Only section available
      parts.push(`القسم: ${sectionName}`);
    } else if (towerName) {
      // Only tower available (unlikely but handle it)
      parts.push(`البرج: ${towerName}`);
    }
  }

  // Add Phone
  parts.push(`الهاتف: ${subscriber.phone}`);

  // Add Plan if provided (for backward compatibility)
  if (subscriber.plan) {
    parts.push(`الباقة: ${subscriber.plan.name}`);
  }

  // Add IP Address if available
  if (subscriber.ipAddress) {
    parts.push(`IP: ${subscriber.ipAddress}`);
  }

  // Add Router if available
  if (subscriber.router) {
    parts.push(`الراوتر: ${subscriber.router}`);
  }

  return parts.join(' • ');
};

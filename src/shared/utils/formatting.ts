// Shared utility functions for formatting, validation, and common operations

/**
 * Format a date to readable string (e.g., "May 30, 2026")
 */
export const formatDate = (date: string | Date, format: 'short' | 'long' = 'long'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (format === 'short') {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  
  return d.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

/**
 * Format a number as currency (IDR by default)
 */
export const formatCurrency = (
  value: number, 
  currency: 'IDR' | 'USD' = 'IDR',
  compact: boolean = true
): string => {
  if (compact && value >= 1000000) {
    const millions = (value / 1000000).toFixed(1);
    return `${millions}M`;
  }
  
  if (compact && value >= 1000) {
    const thousands = (value / 1000).toFixed(1);
    return `${thousands}K`;
  }
  
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  });
};

/**
 * Format a percentage value
 */
export const formatPercent = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

/**
 * Get readable status badge color
 */
export const getStatusColor = (
  status: string
): {
  bg: string;
  text: string;
  dot: string;
  border: string;
} => {
  const statusMap: Record<string, any> = {
    // Success states
    'active': {
      bg: 'bg-[#dcfce7]',
      text: 'text-[#16a34a]',
      dot: 'bg-[#22c55e]',
      border: 'border-green-200',
    },
    'completed': {
      bg: 'bg-[#dcfce7]',
      text: 'text-[#16a34a]',
      dot: 'bg-[#22c55e]',
      border: 'border-green-200',
    },
    'success': {
      bg: 'bg-[#dcfce7]',
      text: 'text-[#16a34a]',
      dot: 'bg-[#22c55e]',
      border: 'border-green-200',
    },
    'rewarded': {
      bg: 'bg-[#dcfce7]',
      text: 'text-[#16a34a]',
      dot: 'bg-[#22c55e]',
      border: 'border-green-200',
    },

    // Warning states
    'paused': {
      bg: 'bg-[#fef9c3]',
      text: 'text-[#b45309]',
      dot: 'bg-[#f59e0b]',
      border: 'border-amber-200',
    },
    'pending': {
      bg: 'bg-[#fef9c3]',
      text: 'text-[#b45309]',
      dot: 'bg-[#f59e0b]',
      border: 'border-amber-200',
    },
    'warning': {
      bg: 'bg-[#fef9c3]',
      text: 'text-[#b45309]',
      dot: 'bg-[#f59e0b]',
      border: 'border-amber-200',
    },

    // Error states
    'failed': {
      bg: 'bg-[#fee2e2]',
      text: 'text-[#dc2626]',
      dot: 'bg-[#ef4444]',
      border: 'border-red-200',
    },
    'blocked': {
      bg: 'bg-[#fee2e2]',
      text: 'text-[#dc2626]',
      dot: 'bg-[#ef4444]',
      border: 'border-red-200',
    },
    'error': {
      bg: 'bg-[#fee2e2]',
      text: 'text-[#dc2626]',
      dot: 'bg-[#ef4444]',
      border: 'border-red-200',
    },

    // In Progress states
    'running': {
      bg: 'bg-indigo-50',
      text: 'text-indigo-600',
      dot: 'bg-indigo-500',
      border: 'border-indigo-200',
    },
    'in_progress': {
      bg: 'bg-indigo-50',
      text: 'text-indigo-600',
      dot: 'bg-indigo-500',
      border: 'border-indigo-200',
    },
    'in_review': {
      bg: 'bg-indigo-50',
      text: 'text-indigo-600',
      dot: 'bg-indigo-500',
      border: 'border-indigo-200',
    },
    'submitted': {
      bg: 'bg-indigo-50',
      text: 'text-indigo-600',
      dot: 'bg-indigo-500',
      border: 'border-indigo-200',
    },

    // Draft/Neutral states
    'draft': {
      bg: 'bg-gray-100',
      text: 'text-gray-600',
      dot: 'bg-gray-400',
      border: 'border-gray-200',
    },
    'neutral': {
      bg: 'bg-gray-100',
      text: 'text-gray-600',
      dot: 'bg-gray-400',
      border: 'border-gray-200',
    },
    'idle': {
      bg: 'bg-gray-100',
      text: 'text-gray-600',
      dot: 'bg-gray-400',
      border: 'border-gray-200',
    },

    // Archived/Concluded states
    'archived': {
      bg: 'bg-indigo-50',
      text: 'text-indigo-700',
      dot: 'bg-indigo-400',
      border: 'border-indigo-200',
    },
    'concluded': {
      bg: 'bg-indigo-50',
      text: 'text-indigo-700',
      dot: 'bg-indigo-400',
      border: 'border-indigo-200',
    },
    'inactive': {
      bg: 'bg-gray-100',
      text: 'text-gray-600',
      dot: 'bg-gray-400',
      border: 'border-gray-200',
    },
  };

  return statusMap[status] || {
    bg: 'bg-gray-100',
    text: 'text-gray-600',
    dot: 'bg-gray-400',
    border: 'border-gray-200',
  };
};

/**
 * Merge Tailwind CSS classes with clsx handling
 */
export const cn = (...classes: (string | undefined | null | boolean)[]): string => {
  return classes.filter(Boolean).join(' ');
};

/**
 * Calculate ROI percentage
 */
export const calculateROI = (revenue: number, investment: number): number => {
  if (investment === 0) return 0;
  return ((revenue - investment) / investment) * 100;
};

/**
 * Get trend direction and label
 */
export const getTrendLabel = (
  trend: number
): {
  direction: 'up' | 'down' | 'neutral';
  label: string;
  color: string;
} => {
  if (trend > 5) {
    return {
      direction: 'up',
      label: `↑ ${trend.toFixed(1)}%`,
      color: 'text-[#22c55e]',
    };
  }
  
  if (trend < -5) {
    return {
      direction: 'down',
      label: `↓ ${Math.abs(trend).toFixed(1)}%`,
      color: 'text-[#ef4444]',
    };
  }
  
  return {
    direction: 'neutral',
    label: `${trend.toFixed(1)}%`,
    color: 'text-gray-500',
  };
};

/**
 * Truncate text to specified length with ellipsis
 */
export const truncateText = (text: string, length: number): string => {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

/**
 * Convert sentiment label to color
 */
export const getSentimentColor = (
  sentiment: 'positive' | 'neutral' | 'negative'
): {
  bg: string;
  text: string;
  dot: string;
} => {
  const sentimentMap = {
    'positive': {
      bg: 'bg-[#dcfce7]',
      text: 'text-[#16a34a]',
      dot: 'bg-[#22c55e]',
    },
    'neutral': {
      bg: 'bg-gray-100',
      text: 'text-gray-600',
      dot: 'bg-gray-400',
    },
    'negative': {
      bg: 'bg-[#fee2e2]',
      text: 'text-[#dc2626]',
      dot: 'bg-[#ef4444]',
    },
  };

  return sentimentMap[sentiment];
};

/**
 * Get platform brand colors
 */
export const getPlatformColors = (
  platform: string
): {
  bg: string;
  text: string;
  label: string;
} => {
  const platformMap: Record<string, any> = {
    'tiktok': {
      bg: 'bg-black',
      text: 'text-white',
      label: 'TT',
    },
    'threads': {
      bg: 'bg-[#1d1d1d]',
      text: 'text-white',
      label: 'Th',
    },
    'reddit': {
      bg: 'bg-[#ff4500]',
      text: 'text-white',
      label: 'Rd',
    },
    'email': {
      bg: 'bg-blue-600',
      text: 'text-white',
      label: 'EM',
    },
    'telegram': {
      bg: 'bg-[#0088cc]',
      text: 'text-white',
      label: 'TG',
    },
  };

  return platformMap[platform] || {
    bg: 'bg-gray-400',
    text: 'text-white',
    label: '?',
  };
};

/**
 * Validate email address
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Debounce a function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;

  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

import { ServiceDay } from '../types';

export const getDayOfWeek = (date: Date): ServiceDay | null => {
    const day = date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    switch (day) {
        case 0: return 'Domingo';
        case 3: return 'Quarta-feira';
        case 5: return 'Sexta-feira';
        default: return null;
    }
};

export const getServiceDatesForCurrentWeek = (): { day: ServiceDay, date: string }[] => {
    const now = new Date();
    const currentDayOfWeek = now.getDay(); // 0 for Sunday, 1 for Monday, etc.
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - currentDayOfWeek);

    const serviceDays: { dayOfWeek: number, name: ServiceDay }[] = [
        { dayOfWeek: 0, name: 'Domingo' },
        { dayOfWeek: 3, name: 'Quarta-feira' },
        { dayOfWeek: 5, name: 'Sexta-feira' }
    ];

    return serviceDays.map(serviceDay => {
        const serviceDate = new Date(sunday);
        serviceDate.setDate(sunday.getDate() + serviceDay.dayOfWeek);
        return {
            day: serviceDay.name,
            date: serviceDate.toISOString().split('T')[0] // YYY-MM-DD format
        };
    });
};

export const formatDate = (dateString: string, format: 'dd/MM' | 'yyyy-MM-dd' = 'yyyy-MM-dd'): string => {
    const date = new Date(dateString + 'T00:00:00'); // Ensure correct date parsing without timezone issues
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    if (format === 'dd/MM') {
        return `${day}/${month}`;
    }
    return `${year}-${month}-${day}`;
};

export const getStartOfMonth = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

export const isDateInThisWeek = (date: Date): boolean => {
  const now = new Date();
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);
  
  return date >= startOfWeek && date <= endOfWeek;
}


export type MemberStatus = 'Membro' | 'Visitante';
export type ServiceDay = 'Domingo' | 'Quarta-feira' | 'Sexta-feira';

export interface Member {
    id: string;
    full_name: string;
    phone: string;
    birth_day: number;
    birth_month: number;
    is_baptized: boolean;
    status: MemberStatus;
    observations: string;
    created_at: string;
}

export interface AttendanceRecord {
    id?: string;
    member_id: string;
    service_date: string; // YYYY-MM-DD
    service_day: ServiceDay;
}

export type View = 'dashboard' | 'members' | 'attendance';

export interface Toast {
    id: number;
    message: string;
    type: 'success' | 'error' | 'info';
}

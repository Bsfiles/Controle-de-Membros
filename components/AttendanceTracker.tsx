
import React, { useState, useMemo } from 'react';
import { Member, AttendanceRecord, ServiceDay } from '../types';
import { getServiceDatesForCurrentWeek, formatDate } from '../utils/helpers';
import { useToast } from '../hooks/useToast';
import { Icons } from './Icons';
import ConfirmationDialog from './ConfirmationDialog';

type DayFilter = 'Todos os Dias' | ServiceDay;
type PresenceFilter = 'Todos' | 'Presentes' | 'Ausentes';

interface AttendanceTrackerProps {
    members: Member[];
    attendance: AttendanceRecord[];
    onSetAttendance: (memberId: string, serviceDate: string, serviceDay: ServiceDay, isPresent: boolean) => void;
    onClearAllAttendance: () => Promise<void>;
}

const AttendanceTracker: React.FC<AttendanceTrackerProps> = ({ members, attendance, onSetAttendance, onClearAllAttendance }) => {
    const [dayFilter, setDayFilter] = useState<DayFilter>('Todos os Dias');
    const [presenceFilter, setPresenceFilter] = useState<PresenceFilter>('Todos');
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    const { addToast } = useToast();
    const serviceDates = getServiceDatesForCurrentWeek();

    const filteredMembers = useMemo(() => {
        return members.filter(member => {
            if (dayFilter === 'Todos os Dias' || presenceFilter === 'Todos') {
                return true;
            }
            const service = serviceDates.find(s => s.day === dayFilter);
            if (!service) return true;
            
            const hasAttended = attendance.some(a => a.member_id === member.id && a.service_date === service.date);

            if (presenceFilter === 'Presentes') return hasAttended;
            if (presenceFilter === 'Ausentes') return !hasAttended;

            return true;
        });
    }, [members, attendance, dayFilter, presenceFilter, serviceDates]);
    
    const handleClearFilters = () => {
        setDayFilter('Todos os Dias');
        setPresenceFilter('Todos');
    };

    const handleClearAttendance = async () => {
        try {
            await onClearAllAttendance();
            addToast('Todos os registros de frequência foram removidos.', 'success');
        } catch (e) {
            addToast('Erro ao limpar a frequência.', 'error');
        } finally {
            setIsConfirmOpen(false);
        }
    }

    return (
        <div className="space-y-6 animate-fade-in text-gray-100">
            <h1 className="text-3xl font-bold">Controle de Frequência</h1>

            <div className="flex flex-wrap gap-4 p-4 bg-gray-800 rounded-lg shadow-md">
                <select value={dayFilter} onChange={e => setDayFilter(e.target.value as DayFilter)} className="p-2 border rounded bg-gray-700 border-gray-600 focus:ring-brand-primary focus:border-brand-primary">
                    <option>Todos os Dias</option>
                    {serviceDates.map(s => <option key={s.day} value={s.day}>{s.day}</option>)}
                </select>
                <select value={presenceFilter} onChange={e => setPresenceFilter(e.target.value as PresenceFilter)} disabled={dayFilter === 'Todos os Dias'} className="p-2 border rounded bg-gray-700 border-gray-600 disabled:opacity-50 focus:ring-brand-primary focus:border-brand-primary">
                    <option>Todos</option>
                    <option>Presentes</option>
                    <option>Ausentes</option>
                </select>
                <button onClick={handleClearFilters} className="px-4 py-2 text-sm font-medium bg-gray-600 rounded-md hover:bg-gray-500">Limpar Filtros</button>
                 <button onClick={() => setIsConfirmOpen(true)} className="ml-auto px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 flex items-center gap-2">
                    <Icons.trash className="h-4 w-4"/> Limpar Frequência
                </button>
            </div>

            <div className="overflow-x-auto bg-gray-800 shadow-md rounded-lg">
                <table className="w-full text-sm text-left text-gray-400">
                    <thead className="text-xs text-gray-300 uppercase bg-gray-700">
                        <tr>
                            <th scope="col" className="px-6 py-3">Membro</th>
                            {serviceDates.map(({ day, date }) => (
                                dayFilter === 'Todos os Dias' || dayFilter === day ? (
                                    <th key={day} scope="col" className="px-6 py-3 text-center">
                                        {day}<br />
                                        <span className="font-normal text-xs text-gray-400">{formatDate(date, 'dd/MM')}</span>
                                    </th>
                                ) : null
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredMembers.map(member => (
                            <tr key={member.id} className="border-b bg-gray-800 border-gray-700 hover:bg-gray-600">
                                <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">
                                    {member.full_name}
                                </th>
                                {serviceDates.map(({ day, date }) => (
                                    dayFilter === 'Todos os Dias' || dayFilter === day ? (
                                        <td key={`${member.id}-${day}`} className="px-6 py-4 text-center">
                                            <input
                                                type="checkbox"
                                                className="w-5 h-5 text-brand-primary bg-gray-700 border-gray-600 rounded focus:ring-brand-secondary ring-offset-gray-800 focus:ring-2"
                                                checked={attendance.some(a => a.member_id === member.id && a.service_date === date)}
                                                onChange={(e) => onSetAttendance(member.id, date, day, e.target.checked)}
                                            />
                                        </td>
                                    ) : null
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
             <ConfirmationDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleClearAttendance}
                title="Limpar toda a frequência?"
                description="Esta ação removerá TODOS os registros de frequência de TODOS os membros. Esta ação não pode ser desfeita."
            />
        </div>
    );
};

export default AttendanceTracker;
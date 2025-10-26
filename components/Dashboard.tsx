
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Member, AttendanceRecord } from '../types';
import { getServiceDatesForCurrentWeek, getStartOfMonth } from '../utils/helpers';
import { Icons } from './Icons';

interface StatCardProps {
    icon: React.ReactNode;
    title: string;
    value: number;
    color: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, color }) => (
    <div className={`bg-gray-800 p-4 rounded-lg shadow-md flex items-center space-x-4 border-l-4 ${color}`}>
        <div className="text-3xl text-brand-primary">{icon}</div>
        <div>
            <p className="text-gray-400 text-sm font-medium">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
        </div>
    </div>
);

const BirthdayAlert: React.FC<{ members: Member[] }> = ({ members }) => {
    if (members.length === 0) return null;
    return (
        <div className="bg-yellow-900/40 border-l-4 border-yellow-500 text-yellow-300 p-4 rounded-lg shadow-md mb-6" role="alert">
            <div className="flex items-center">
                <Icons.cake className="h-6 w-6 mr-3" />
                <div>
                    <p className="font-bold">Aniversariantes do Dia!</p>
                    <p>{members.map(m => m.full_name).join(', ')}</p>
                </div>
            </div>
        </div>
    );
};

const PrayerAlert: React.FC<{ members: Member[] }> = ({ members }) => {
    if (members.length === 0) return null;
    return (
        <div className="bg-red-900/40 border-l-4 border-red-500 text-red-300 p-4 rounded-lg shadow-md mb-6" role="alert">
            <div className="flex items-center">
                <Icons.pray className="h-6 w-6 mr-3" />
                <div>
                    <p className="font-bold">Necessidade de Oração</p>
                    <p>Membros ausentes em 2 ou mais cultos esta semana: {members.map(m => m.full_name).join(', ')}</p>
                </div>
            </div>
        </div>
    );
};

interface DashboardProps {
    members: Member[];
    attendance: AttendanceRecord[];
}

const Dashboard: React.FC<DashboardProps> = ({ members, attendance }) => {
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth() + 1;

    const birthdaysToday = useMemo(() => {
        return members.filter(m => m.birth_day === currentDay && m.birth_month === currentMonth);
    }, [members, currentDay, currentMonth]);

    const birthdaysThisMonth = useMemo(() => {
        return members
            .filter(m => m.birth_month === currentMonth)
            .sort((a, b) => a.birth_day - b.birth_day);
    }, [members, currentMonth]);

    const membersNeedingPrayer = useMemo(() => {
        const serviceDatesThisWeek = getServiceDatesForCurrentWeek();
        const pastServiceDatesThisWeek = serviceDatesThisWeek.filter(d => new Date(d.date) <= today);

        return members.filter(member => {
            const absences = pastServiceDatesThisWeek.reduce((count, service) => {
                const attended = attendance.some(a => a.member_id === member.id && a.service_date === service.date);
                return attended ? count : count + 1;
            }, 0);
            return absences >= 2;
        });
    }, [members, attendance, today]);


    const stats = useMemo(() => ({
        totalMembers: members.filter(m => m.status === 'Membro').length,
        baptizedMembers: members.filter(m => m.status === 'Membro' && m.is_baptized).length,
        unbaptizedMembers: members.filter(m => m.status === 'Membro' && !m.is_baptized).length,
        totalVisitors: members.filter(m => m.status === 'Visitante').length,
        baptizedVisitors: members.filter(m => m.status === 'Visitante' && m.is_baptized).length,
        unbaptizedVisitors: members.filter(m => m.status === 'Visitante' && !m.is_baptized).length,
    }), [members]);

    const chartData = useMemo(() => {
        const startOfMonth = getStartOfMonth(today);
        const monthlyAttendance = attendance.filter(a => new Date(a.service_date) >= startOfMonth);

        const data = {
            'Domingo': 0,
            'Quarta-feira': 0,
            'Sexta-feira': 0,
        };

        monthlyAttendance.forEach(record => {
            if (data.hasOwnProperty(record.service_day)) {
                data[record.service_day]++;
            }
        });

        return Object.keys(data).map(day => ({
            name: day,
            Frequência: data[day as keyof typeof data],
        }));
    }, [attendance, today]);

    return (
        <div className="space-y-6 animate-fade-in text-gray-100">
            <h1 className="text-3xl font-bold">Painel de Controle</h1>
            
            {birthdaysToday.length > 0 && <BirthdayAlert members={birthdaysToday} />}
            {membersNeedingPrayer.length > 0 && <PrayerAlert members={membersNeedingPrayer} />}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard icon={<Icons.users />} title="Total de Membros" value={stats.totalMembers} color="border-brand-primary" />
                <StatCard icon={<Icons.userCheck />} title="Membros Batizados" value={stats.baptizedMembers} color="border-brand-primary" />
                <StatCard icon={<Icons.userX />} title="Membros Não Batizados" value={stats.unbaptizedMembers} color="border-brand-primary" />
                <StatCard icon={<Icons.userPlus />} title="Total de Visitantes" value={stats.totalVisitors} color="border-brand-primary" />
                <StatCard icon={<Icons.userCheck />} title="Visitantes Batizados" value={stats.baptizedVisitors} color="border-brand-primary" />
                <StatCard icon={<Icons.userX />} title="Visitantes Não Batizados" value={stats.unbaptizedVisitors} color="border-brand-primary" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-gray-800 p-4 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold mb-4">Frequência no Mês</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
                            <XAxis dataKey="name" tick={{ fill: '#E2E8F0' }} />
                            <YAxis tick={{ fill: '#E2E8F0' }} />
                            <Tooltip contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid #D4AF37', borderRadius: '0.5rem' }} itemStyle={{ color: '#E2E8F0' }} labelStyle={{ color: '#D4AF37' }} />
                            <Legend wrapperStyle={{ color: '#E2E8F0' }} />
                            <Bar dataKey="Frequência" fill="#D4AF37" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="bg-gray-800 p-4 rounded-lg shadow-md">
                    <h2 className="text-xl font-semibold mb-4">Aniversariantes do Mês</h2>
                    <ul className="space-y-2 max-h-72 overflow-y-auto">
                        {birthdaysThisMonth.length > 0 ? birthdaysThisMonth.map(member => (
                            <li key={member.id} className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-700">
                                <Icons.cake className="h-5 w-5 text-brand-primary"/>
                                <span>{member.full_name} - Dia {member.birth_day}</span>
                            </li>
                        )) : <p className="text-gray-500">Nenhum aniversariante este mês.</p>}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
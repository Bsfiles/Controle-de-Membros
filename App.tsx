
import React, { useState, useCallback, useEffect } from 'react';
import { Member, View, AttendanceRecord, ServiceDay } from './types';
import { 
    getMembers, 
    getAttendance, 
    addMember as apiAddMember, 
    deleteMember as apiDeleteMember, 
    setAttendance as apiSetAttendance, 
    clearAllAttendance as apiClearAllAttendance 
} from './services/supabaseService';
import Dashboard from './components/Dashboard';
import MemberManager from './components/MemberManager';
import AttendanceTracker from './components/AttendanceTracker';
import { ToastProvider, useToast } from './hooks/useToast';
import { Icons } from './components/Icons';
import NavButton from './components/NavButton';

const logoBase64 = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAGrAnADASIAAhEBAxEB/8QAGwABAQEBAQEBAQAAAAAAAAAAAAECAwQFBgf/xAA7EAABAwIEAwUECAUFAQEAAAABAAIRAyEEEjFBBVEiYXGBkaEGEzKxwdEUQlLh8CNicvFigqKyIzND/8QAGQEBAQEBAQEAAAAAAAAAAAAAAAECAwQF/8QAIhEBAQEAAgICAwEBAQEAAAAAAAECERIDITEEQVFhBGEiE//aAAwDAQACEQMRAD8A/U6lSgCgKAoCiUKAoCgKAoCiUKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCiVCgKAoCi-DELETED/9k=";

const App: React.FC = () => {
    return (
        <ToastProvider>
            <AppContent />
        </ToastProvider>
    );
};

const AppContent: React.FC = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [view, setView] = useState<View>('dashboard');
    const [members, setMembers] = useState<Member[]>([]);
    const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
    const { addToast } = useToast();

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [membersData, attendanceData] = await Promise.all([getMembers(), getAttendance()]);
            setMembers(membersData);
            setAttendance(attendanceData);
        } catch (error) {
            addToast('Erro ao carregar os dados.', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [addToast]);

    useEffect(() => {
        if (isAuthenticated) {
            fetchData();
        } else {
            setIsLoading(false);
        }
    }, [isAuthenticated, fetchData]);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === '7777777') {
            setIsAuthenticated(true);
            setPassword('');
        } else {
            addToast('Senha incorreta!', 'error');
            setPassword('');
        }
    };

    const handleLogout = () => {
        setIsAuthenticated(false);
    };
    
    const handleAddMember = async (memberData: Omit<Member, 'id' | 'created_at'>) => {
        const newMember = await apiAddMember(memberData);
        setMembers(prev => [...prev, newMember].sort((a, b) => a.full_name.localeCompare(b.full_name)));
    };

    const handleDeleteMember = async (id: string) => {
        await apiDeleteMember(id);
        setMembers(prev => prev.filter(m => m.id !== id));
        setAttendance(prev => prev.filter(a => a.member_id !== id));
    };
    
    const handleSetAttendance = (memberId: string, serviceDate: string, serviceDay: ServiceDay, isPresent: boolean) => {
        // Optimistic UI update
        if (isPresent) {
            const recordExists = attendance.some(a => a.member_id === memberId && a.service_date === serviceDate);
            if (!recordExists) {
                setAttendance(prev => [...prev, { member_id: memberId, service_date: serviceDate, service_day: serviceDay }]);
            }
        } else {
            setAttendance(prev => prev.filter(a => !(a.member_id === memberId && a.service_date === serviceDate)));
        }
        // API call
        apiSetAttendance(memberId, serviceDate, serviceDay, isPresent).catch(() => {
            addToast('Falha ao atualizar frequência. Revertendo.', 'error');
            // Revert on failure
            fetchData();
        });
    };
    
    const handleClearAllAttendance = async () => {
        await apiClearAllAttendance();
        setAttendance([]);
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen bg-black">
                <Icons.loader className="animate-spin h-12 w-12 text-brand-primary" />
            </div>
        );
    }
    
    if (!isAuthenticated) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-black text-gray-100 p-4">
                 <img src="/logo_forca_divina.jpeg" alt="Logo da Igreja" className="object-contain mb-4" style={{width: '250px', height: '250px'}} />
                <h1 className="text-2xl font-bold text-brand-primary mb-2">Igreja Pentecostal Força Divina</h1>
                <p className="text-gray-400 mb-8">Controle de Membros</p>
                <form onSubmit={handleLogin} className="w-full max-w-xs space-y-4">
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Senha"
                        className="w-full p-3 border rounded bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
                    />
                    <button type="submit" className="w-full p-3 bg-brand-primary text-black font-bold rounded-md hover:bg-brand-secondary transition-colors">
                        Entrar
                    </button>
                </form>
            </div>
        );
    }

    const renderView = () => {
        switch (view) {
            case 'dashboard':
                return <Dashboard members={members} attendance={attendance} />;
            case 'members':
                return <MemberManager members={members} attendance={attendance} onAddMember={handleAddMember} onDeleteMember={handleDeleteMember} />;
            case 'attendance':
                return <AttendanceTracker members={members} attendance={attendance} onSetAttendance={handleSetAttendance} onClearAllAttendance={handleClearAllAttendance} />;
            default:
                return <Dashboard members={members} attendance={attendance} />;
        }
    };

    return (
        <div className="flex h-screen bg-black text-gray-100">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col w-64 bg-gray-800 p-4 space-y-4 border-r border-gray-700">
                <div className="flex items-center gap-3 mb-4">
                   <img src="/logo_forca_divina.jpeg" alt="Logo" className="h-12 w-12 rounded-full object-cover bg-black p-1" />
                   <span className="font-bold text-lg text-white">Força Divina</span>
                </div>
                <NavButton icon={<Icons.dashboard className="h-5 w-5"/>} label="Painel" isActive={view === 'dashboard'} onClick={() => setView('dashboard')} />
                <NavButton icon={<Icons.users className="h-5 w-5"/>} label="Cadastros" isActive={view === 'members'} onClick={() => setView('members')} />
                <NavButton icon={<Icons.clipboard className="h-5 w-5"/>} label="Frequência" isActive={view === 'attendance'} onClick={() => setView('attendance')} />
                <div className="mt-auto">
                   <NavButton icon={<Icons.logout className="h-5 w-5"/>} label="Sair" onClick={handleLogout} />
                </div>
            </aside>

            <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
                {renderView()}
            </main>
            
            {/* Mobile Bottom Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 flex justify-around">
                <NavButton icon={<Icons.dashboard className="h-6 w-6"/>} label="Painel" isActive={view === 'dashboard'} onClick={() => setView('dashboard')} isMobile />
                <NavButton icon={<Icons.users className="h-6 w-6"/>} label="Cadastros" isActive={view === 'members'} onClick={() => setView('members')} isMobile />
                <NavButton icon={<Icons.clipboard className="h-6 w-6"/>} label="Frequência" isActive={view === 'attendance'} onClick={() => setView('attendance')} isMobile />
                <NavButton icon={<Icons.logout className="h-6 w-6"/>} label="Sair" onClick={handleLogout} isMobile />
            </nav>
        </div>
    );
};


export default App;

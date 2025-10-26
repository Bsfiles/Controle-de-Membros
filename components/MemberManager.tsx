import React, { useState, useMemo } from 'react';
import { Member } from '../types';
import { exportToCSV } from '../utils/exportToCSV';
import { useToast } from '../hooks/useToast';
import { Icons } from './Icons';
import ConfirmationDialog from './ConfirmationDialog';
import { getServiceDatesForCurrentWeek } from '../utils/helpers';

interface MemberManagerProps {
    members: Member[];
    attendance: any[];
    onAddMember: (member: Omit<Member, 'id' | 'created_at'>) => Promise<void>;
    onDeleteMember: (id: string) => Promise<void>;
}

const WHATSAPP_MESSAGE = `🙌 Paz do SENHOR!
Sentimos muito a sua falta no culto de hoje ❤️
Está tudo bem por aí? 🤔🙏

Foi uma noite abençoada na presença do Senhor, mas você fez falta! 💒💫
Esperamos te ver no próximo culto, para juntos adorarmos e sentirmos o mover de DEUS! 🔥🙌

💖 Que o ESPÍRITO SANTO te fortaleça e te encha de paz!
Com carinho,
Família Força Divina 🌿🕊️`;

const MemberManager: React.FC<MemberManagerProps> = ({ members, attendance, onAddMember, onDeleteMember }) => {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);
    const [newMember, setNewMember] = useState<Omit<Member, 'id' | 'created_at'>>({
        full_name: '', phone: '', birth_day: 1, birth_month: 1, is_baptized: false, status: 'Membro', observations: ''
    });
    
    const { addToast } = useToast();

    const sortedMembers = useMemo(() => 
        [...members].sort((a, b) => a.full_name.localeCompare(b.full_name)), 
        [members]
    );

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const { checked } = e.target as HTMLInputElement;
            setNewMember(prev => ({ ...prev, [name]: checked }));
        } else {
            setNewMember(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMember.full_name || !newMember.birth_day || !newMember.birth_month) {
            addToast('Nome, dia e mês de aniversário são obrigatórios.', 'error');
            return;
        }
        try {
            await onAddMember(newMember);
            addToast('Membro adicionado com sucesso!', 'success');
            setIsFormOpen(false);
            setNewMember({ full_name: '', phone: '', birth_day: 1, birth_month: 1, is_baptized: false, status: 'Membro', observations: '' });
        } catch (error) {
            addToast('Erro ao adicionar membro.', 'error');
        }
    };

    const handleDeleteClick = (member: Member) => {
        setMemberToDelete(member);
        setIsConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!memberToDelete) return;
        try {
            await onDeleteMember(memberToDelete.id);
            addToast('Membro removido com sucesso!', 'success');
        } catch (error) {
            addToast('Erro ao remover membro.', 'error');
        } finally {
            setIsConfirmOpen(false);
            setMemberToDelete(null);
        }
    };

    const MemberAbsenceAlert: React.FC<{member: Member}> = ({member}) => {
        const serviceDatesThisWeek = getServiceDatesForCurrentWeek();
        const pastServiceDates = serviceDatesThisWeek.filter(d => new Date(d.date) <= new Date());

        const missedServices = pastServiceDates.filter(service => 
            !attendance.some(a => a.member_id === member.id && a.service_date === service.date)
        );

        if (missedServices.length < 2) return null;

        return (
            <div className="mt-2 flex items-center gap-2 p-2 rounded-md bg-yellow-900/50 text-yellow-300">
                <Icons.alert className="h-5 w-5"/>
                <span className="text-sm">Faltou: {missedServices.map(s => s.day).join(', ')}</span>
            </div>
        );
    };

    return (
        <div className="space-y-6 animate-fade-in text-gray-100">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Gerenciamento de Membros</h1>
                <div className="flex gap-2">
                    <button onClick={() => exportToCSV(members, 'membros')} className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 flex items-center gap-2">
                       <Icons.download className="h-4 w-4"/> Exportar
                    </button>
                    <button onClick={() => setIsFormOpen(true)} className="px-4 py-2 text-sm font-medium text-black bg-brand-primary rounded-md hover:bg-brand-secondary flex items-center gap-2">
                        <Icons.userPlus className="h-4 w-4"/> Adicionar
                    </button>
                </div>
            </div>

            <div className="bg-gray-800 shadow-md rounded-lg overflow-hidden">
                <ul className="divide-y divide-gray-700">
                    {sortedMembers.map(member => (
                        <li key={member.id} className="p-4">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex-1">
                                    <p className="font-semibold text-lg text-white">{member.full_name}</p>
                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-400 mt-1">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${member.status === 'Membro' ? 'bg-blue-900 text-blue-200' : 'bg-purple-900 text-purple-200'}`}>{member.status}</span>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${member.is_baptized ? 'bg-green-900 text-green-200' : 'bg-gray-700 text-gray-200'}`}>{member.is_baptized ? 'Batizado' : 'Não Batizado'}</span>
                                        <span className="flex items-center gap-1"><Icons.phone className="h-3 w-3"/>{member.phone || 'N/A'}</span>
                                        <span className="flex items-center gap-1"><Icons.cake className="h-3 w-3 text-brand-primary"/>{member.birth_day}/{member.birth_month}</span>
                                    </div>
                                    <MemberAbsenceAlert member={member} />
                                </div>
                                <div className="flex items-center">
                                    {member.phone && (
                                        <a 
                                            href={`https://wa.me/${member.phone.replace(/\D/g, '')}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`} 
                                            target="_blank" 
                                            rel="noopener noreferrer" 
                                            className="p-2 text-gray-400 hover:text-green-400 rounded-full hover:bg-gray-700"
                                            aria-label="Enviar mensagem no WhatsApp"
                                        >
                                            <Icons.whatsapp className="h-5 w-5"/>
                                        </a>
                                    )}
                                    <button 
                                        onClick={() => handleDeleteClick(member)} 
                                        className="p-2 text-gray-400 hover:text-red-400 rounded-full hover:bg-gray-700"
                                        aria-label="Deletar membro"
                                    >
                                        <Icons.trash className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            {isFormOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 animate-fade-in" onClick={() => setIsFormOpen(false)}>
                    <div className="bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg border border-brand-primary" onClick={e => e.stopPropagation()}>
                        <h2 className="text-2xl font-bold mb-4 text-white">Adicionar Novo Membro</h2>
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                           {/* Form fields */}
                            <input name="full_name" value={newMember.full_name} onChange={handleInputChange} placeholder="Nome Completo" required className="w-full p-2 border rounded bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-brand-primary focus:border-brand-primary" />
                            <input name="phone" value={newMember.phone} onChange={handleInputChange} placeholder="Telefone com DDI" className="w-full p-2 border rounded bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-brand-primary focus:border-brand-primary" />
                            <div className="flex gap-4">
                               <input type="number" name="birth_day" value={newMember.birth_day} onChange={handleInputChange} placeholder="Dia Aniversário" required min="1" max="31" className="w-full p-2 border rounded bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-brand-primary focus:border-brand-primary" />
                               <input type="number" name="birth_month" value={newMember.birth_month} onChange={handleInputChange} placeholder="Mês Aniversário" required min="1" max="12" className="w-full p-2 border rounded bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-brand-primary focus:border-brand-primary" />
                            </div>
                            <div className="flex items-center justify-between text-gray-300">
                                <label className="flex items-center gap-2"><input type="checkbox" name="is_baptized" checked={newMember.is_baptized} onChange={handleInputChange} className="h-4 w-4 rounded bg-gray-700 border-gray-600 text-brand-primary focus:ring-brand-secondary"/> É Batizado?</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-1"><input type="radio" name="status" value="Membro" checked={newMember.status === 'Membro'} onChange={handleInputChange} className="text-brand-primary focus:ring-brand-secondary" /> Membro</label>
                                    <label className="flex items-center gap-1"><input type="radio" name="status" value="Visitante" checked={newMember.status === 'Visitante'} onChange={handleInputChange} className="text-brand-primary focus:ring-brand-secondary" /> Visitante</label>
                                </div>
                            </div>
                            <textarea name="observations" value={newMember.observations} onChange={handleInputChange} placeholder="Observações" className="w-full p-2 border rounded bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-brand-primary focus:border-brand-primary" rows={3}></textarea>
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-500">Cancelar</button>
                                <button type="submit" className="px-4 py-2 bg-brand-primary text-black font-semibold rounded hover:bg-brand-secondary">Adicionar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            <ConfirmationDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Confirmar Exclusão"
                description={`Tem certeza que deseja remover "${memberToDelete?.full_name}"? Esta ação não pode ser desfeita.`}
            />
        </div>
    );
};

export default MemberManager;
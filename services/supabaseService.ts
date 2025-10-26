import { createClient } from '@supabase/supabase-js';
import { Member, AttendanceRecord, ServiceDay } from '../types';

// --- SUPABASE CLIENT SETUP ---
// As credenciais foram fornecidas e configuradas diretamente no código.
const supabaseUrl = "https://btsgyvctawijsvbapahq.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ0c2d5dmN0YXdpanN2YmFwYWhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0MzY5MTIsImV4cCI6MjA3NzAxMjkxMn0.t1CaIKli4Tt70srT6S96lF5m7xMdpo5Gwda9UdaE4X4";

// Validação simples para garantir que as chaves não estão vazias
if (!supabaseUrl || !supabaseAnonKey) {
    // Este erro não deve ocorrer com as chaves hardcoded, mas é uma boa prática manter.
    console.error("As credenciais do Supabase não foram configuradas corretamente.");
    throw new Error("As credenciais do Supabase são obrigatórias.");
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// --- HELPER FUNCTIONS ---
const handleSupabaseError = (error: any, context: string) => {
    console.error(`Erro no Supabase em "${context}":`, error);
    throw new Error(`Falha ao ${context}. ${error.message}`);
};

// --- API FUNCTIONS ---

export const getMembers = async (): Promise<Member[]> => {
    const { data, error } = await supabase.from('members').select('*');
    if (error) handleSupabaseError(error, 'buscar membros');
    return data || [];
};

export const addMember = async (memberData: Omit<Member, 'id' | 'created_at'>): Promise<Member> => {
    const { data, error } = await supabase
        .from('members')
        .insert(memberData)
        .select()
        .single();
        
    if (error) handleSupabaseError(error, 'adicionar membro');
    if (!data) throw new Error('Falha ao adicionar membro, nenhum dado retornado.');
    return data;
};

export const deleteMember = async (id: string): Promise<void> => {
    // A remoção da frequência correspondente é tratada por 'ON DELETE CASCADE' na configuração da tabela do Supabase.
    const { error } = await supabase.from('members').delete().eq('id', id);
    if (error) handleSupabaseError(error, 'remover membro');
};

export const getAttendance = async (): Promise<AttendanceRecord[]> => {
    const { data, error } = await supabase.from('attendance').select('*');
    if (error) handleSupabaseError(error, 'buscar frequência');
    return data || [];
};

export const setAttendance = async (memberId: string, serviceDate: string, serviceDay: ServiceDay, isPresent: boolean): Promise<void> => {
    if (isPresent) {
        // Insere ou atualiza o registro. Requer uma constraint UNIQUE em (member_id, service_date) no Supabase.
        const { error } = await supabase.from('attendance').upsert({
            member_id: memberId,
            service_date: serviceDate,
            service_day: serviceDay,
        }, { onConflict: 'member_id,service_date' });

        if (error) handleSupabaseError(error, 'marcar presença');
    } else {
        // Remove o registro de presença
        const { error } = await supabase.from('attendance').delete().match({
            member_id: memberId,
            service_date: serviceDate,
        });
        if (error) handleSupabaseError(error, 'remover presença');
    }
};

export const clearAllAttendance = async (): Promise<void> => {
    // ATENÇÃO: Esta ação deleta TODOS os registros da tabela 'attendance'.
    const { error } = await supabase.from('attendance').delete().not('id', 'is', null);
    if (error) handleSupabaseError(error, 'limpar toda a frequência');
}
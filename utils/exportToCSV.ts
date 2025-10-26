
import { Member } from '../types';

export const exportToCSV = (data: Member[], filename: string) => {
    if (!data || data.length === 0) {
        alert('Nenhum dado para exportar.');
        return;
    }

    const headers = ['Nome Completo', 'Telefone', 'Dia Aniversário', 'Mês Aniversário', 'É Batizado', 'Status', 'Observações'];
    const csvRows = [headers.join(',')];

    for (const member of data) {
        const values = [
            `"${member.full_name}"`,
            `"${member.phone}"`,
            member.birth_day,
            member.birth_month,
            member.is_baptized ? 'Sim' : 'Não',
            `"${member.status}"`,
            `"${member.observations.replace(/"/g, '""')}"` // Escape double quotes
        ];
        csvRows.push(values.join(','));
    }

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${filename}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

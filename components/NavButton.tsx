
import React from 'react';

interface NavButtonProps {
    icon: React.ReactNode;
    label: string;
    isActive?: boolean;
    onClick: () => void;
    isMobile?: boolean;
}

const NavButton: React.FC<NavButtonProps> = ({ icon, label, isActive = false, onClick, isMobile = false }) => {
    const baseClasses = "flex items-center p-2 rounded-lg transition-colors duration-200 w-full";
    const activeClasses = "bg-brand-light text-brand-primary";
    const inactiveClasses = "hover:bg-gray-700 text-gray-300";
    const mobileClasses = "flex-col text-xs h-16 justify-center";
    const desktopClasses = "space-x-3 text-sm";
    
    const combinedClasses = `
        ${baseClasses}
        ${isActive ? activeClasses : inactiveClasses}
        ${isMobile ? mobileClasses : desktopClasses}
    `;

    return (
        <button onClick={onClick} className={combinedClasses}>
            {icon}
            <span>{label}</span>
        </button>
    );
};

export default NavButton;
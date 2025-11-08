
import React, { useState } from 'react';

interface ToggleSwitchProps {
    options: string[];
    defaultIndex?: number;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ options, defaultIndex = 0 }) => {
    const [activeIndex, setActiveIndex] = useState(defaultIndex);

    return (
        <div className="relative flex w-full max-w-xs p-1 bg-gray-200 rounded-full">
            {options.map((option, index) => (
                <button
                    key={option}
                    onClick={() => setActiveIndex(index)}
                    className={`relative flex-1 py-1.5 text-sm font-semibold text-center transition-colors duration-300 rounded-full z-10 ${activeIndex === index ? 'text-white' : 'text-gray-600'}`}
                >
                    {option}
                </button>
            ))}
            <div
                className="absolute top-1 h-8 w-1/3 bg-primary rounded-full transition-transform duration-300 ease-in-out"
                style={{ transform: `translateX(${activeIndex * 100}%)`, width: `${100 / options.length}%` }}
            />
        </div>
    );
};

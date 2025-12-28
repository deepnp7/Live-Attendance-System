import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { Button } from './Button';

export const ThemeToggle = () => {
    const { theme, toggleTheme } = useThemeStore();

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className={`rounded-full w-9 h-9 p-0 flex items-center justify-center transition-all ${theme === 'dark' ? 'text-yellow-400 hover:text-yellow-300 hover:bg-white/10' : 'text-gray-500 hover:text-gray-900'}`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </Button>
    );
};

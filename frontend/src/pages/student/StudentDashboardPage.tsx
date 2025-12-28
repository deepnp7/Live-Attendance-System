import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useWebSocket } from '../../hooks/useWebSocket';
import { Card } from '../../components/ui/Card';
import { LogOut, Calendar, CheckCircle } from 'lucide-react';
import api from '../../api/client';
import { useNavigate } from 'react-router-dom';

import { ThemeToggle } from '../../components/ui/ThemeToggle';

export const StudentDashboardPage = () => {
    const { user, logout } = useAuthStore();
    const { lastMessage, sendMessage, isConnected } = useWebSocket();
    const [liveStatus, setLiveStatus] = useState<string>('Not yet updated');

    const navigate = useNavigate();

    // Re-request attendance status when connection is established
    useEffect(() => {
        if (isConnected) {
            console.log('Connected, requesting status...');
            sendMessage('MY_ATTENDANCE');
            // Backup poll in case first message is lost or session wasn't ready
            const interval = setInterval(() => {
                sendMessage('MY_ATTENDANCE');
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [isConnected, sendMessage]);

    useEffect(() => {
        if (lastMessage) {
            console.log('Student received:', lastMessage);
            if (lastMessage.event === 'MY_ATTENDANCE') {
                setLiveStatus(lastMessage.data.status);
            }
            if (lastMessage.event === 'ATTENDANCE_MARKED') {
                // Check if it's for this student
                if (lastMessage.data.studentId === user?._id) {
                    setLiveStatus(lastMessage.data.status);
                }
            }
            if (lastMessage.event === 'DONE') {
                setLiveStatus('Session Ended');
            }
        }
    }, [lastMessage, user]);

    // Also fetch enrolled classes? Backend doesn't have "get my classes" for students explicitly?
    // But we have `GET /class/:id/my-attendance`.
    // We don't have a list of classes for students.
    // I won't implement class list for student to keep it simple as matched with backend cap.
    // Just show the "Live Status" card prominently.

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-4 md:p-8 transition-colors duration-200">
            <header className="flex justify-between items-center mb-12">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Hello, {user?.name}</h1>
                    <p className="text-gray-500 dark:text-gray-400">Student Dashboard</p>
                </div>
                <div className="flex items-center gap-4">
                    <ThemeToggle />
                    <button
                        onClick={() => { logout(); navigate('/login'); }}
                        className="flex items-center text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg"
                    >
                        <LogOut className="h-5 w-5 mr-2" />
                        Sign Out
                    </button>
                </div>
            </header>

            <div className="max-w-md mx-auto space-y-6">
                <Card className="p-8 text-center relative overflow-hidden">
                    <div className="mb-4 flex justify-center">
                        <div className={`h-4 w-4 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                    </div>

                    <h2 className="text-xl font-medium text-gray-600 mb-2">Live Attendance Status</h2>
                    <div className={`text-4xl font-bold py-6 px-8 rounded-2xl inline-block transition-colors duration-500 ${liveStatus === 'present' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                            liveStatus === 'absent' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                        {liveStatus.toUpperCase()}
                    </div>

                    {liveStatus === 'present' && (
                        <div className="absolute inset-0 border-4 border-green-500/20 rounded-xl animate-pulse" />
                    )}
                </Card>

                <div className="text-center text-sm text-gray-500">
                    <p>Waiting for your teacher to start a session...</p>
                </div>
            </div>
        </div>
    );
};

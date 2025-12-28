import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, CheckCircle, XCircle, Clock } from 'lucide-react';
import api from '../../api/client';
import { useWebSocket } from '../../hooks/useWebSocket';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { clsx } from 'clsx';

interface Student {
    _id: string;
    name: string;
    email: string;
}

interface AttendanceStatus {
    [studentId: string]: 'present' | 'absent';
}

export const LiveSessionPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { sendMessage, lastMessage, isConnected } = useWebSocket();

    const [students, setStudents] = useState<Student[]>([]);
    const [attendance, setAttendance] = useState<AttendanceStatus>({});
    const [summary, setSummary] = useState({ present: 0, absent: 0, total: 0 });
    const [sessionActive, setSessionActive] = useState(false);
    const [loading, setLoading] = useState(true);

    // Fetch class students
    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const { data } = await api.get(`/class/${id}`);
                setStudents(data.data.students);
                setSummary(prev => ({ ...prev, total: data.data.students.length }));
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchStudents();
    }, [id]);

    // Handle WebSocket messages
    useEffect(() => {
        if (!lastMessage) return;

        if (lastMessage.event === 'ATTENDANCE_MARKED') {
            const { studentId, status } = lastMessage.data;
            setAttendance(prev => ({ ...prev, [studentId]: status }));

            // Update summary locally for immediate feedback, though server also sends summary
            // Actually server sends broadcast. But we also have TODAY_SUMMARY event.
            // Let's rely on TODAY_SUMMARY if we poll it? Or just local calc.
            // The proposal says: "Teacher Sends TODAY_SUMMARY -> Server Broadcasts to ALL".
            // We should request summary periodically or after marking?
            sendMessage('TODAY_SUMMARY');
        }

        if (lastMessage.event === 'TODAY_SUMMARY') {
            setSummary(lastMessage.data);
        }

        if (lastMessage.event === 'DONE') {
            // Session ended
            // Show success modal or redirect
            navigate(`/teacher/class/${id}`);
        }

        if (lastMessage.event === 'ERROR') {
            // Handle error (e.g. no active session)
            // If "No active attendance session", maybe we need to start it?
            console.error("WS Error:", lastMessage.data.message);
        }
    }, [lastMessage, sendMessage, navigate, id]);

    const handleStartSession = async () => {
        try {
            await api.post('/attendance/start', { classId: id });
            setSessionActive(true);
            sendMessage('TODAY_SUMMARY'); // Init summary
        } catch (error) {
            console.error(error);
        }
    };

    const markAttendance = (studentId: string, status: 'present' | 'absent') => {
        if (!sessionActive) return;
        sendMessage('ATTENDANCE_MARKED', { studentId, status });
    };

    const endSession = () => {
        if (window.confirm('Are you sure you want to end the session and save attendance?')) {
            sendMessage('DONE');
        }
    };

    if (loading) return <div>Loading...</div>;

    if (!sessionActive) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center space-y-6">
                    <div className="h-24 w-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto text-blue-600 animate-pulse">
                        <Clock className="h-10 w-10" />
                    </div>
                    <h2 className="text-2xl font-bold">Ready to start attendance?</h2>
                    <Button size="lg" onClick={handleStartSession}>START LIVE SESSION</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-blue-100 sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <div className={`h-3 w-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                    <span className="font-bold text-gray-900">Live Session</span>
                </div>

                <div className="flex items-center gap-8">
                    <div className="text-center">
                        <div className="text-sm text-gray-500">Present</div>
                        <div className="text-xl font-bold text-green-600">{summary.present}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-sm text-gray-500">Absent</div>
                        <div className="text-xl font-bold text-red-600">{summary.absent}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-sm text-gray-500">Total</div>
                        <div className="text-xl font-bold text-gray-900">{summary.total}</div>
                    </div>
                </div>

                <Button variant="danger" onClick={endSession}>Done</Button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {students.map((student) => {
                    const status = attendance[student._id];
                    return (
                        <motion.div layout key={student._id}>
                            <Card className={clsx("p-4 transition-all duration-300 border-2",
                                status === 'present' ? 'border-green-500 bg-green-50' :
                                    status === 'absent' ? 'border-red-500 bg-red-50' : 'border-transparent'
                            )}>
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="font-bold text-gray-900">{student.name}</h3>
                                        <p className="text-xs text-gray-500">{student.email}</p>
                                    </div>
                                    {status === 'present' && <CheckCircle className="text-green-600 h-5 w-5" />}
                                    {status === 'absent' && <XCircle className="text-red-600 h-5 w-5" />}
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <Button
                                        size="sm"
                                        className={status === 'present' ? 'bg-green-700' : 'bg-green-600'}
                                        onClick={() => markAttendance(student._id, 'present')}
                                    >
                                        Present
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="danger" // Using danger variant for Absent? Or custom. Reusing danger for red.
                                        className={status === 'absent' ? 'bg-red-700' : 'bg-red-600'}
                                        onClick={() => markAttendance(student._id, 'absent')}
                                    >
                                        Absent
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

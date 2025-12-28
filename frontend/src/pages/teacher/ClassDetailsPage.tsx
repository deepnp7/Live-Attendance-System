import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, ArrowLeft, Video } from 'lucide-react';
import api from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { motion, AnimatePresence } from 'framer-motion';

export const ClassDetailsPage = () => {
    const { id } = useParams();
    const [cls, setCls] = useState<any>(null);
    const [students, setStudents] = useState<any[]>([]);
    const [allStudents, setAllStudents] = useState<any[]>([]); // For adding
    const [loading, setLoading] = useState(true);
    const [attendanceLoading, setAttendanceLoading] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    useEffect(() => {
        fetchClassDetails();
    }, [id]);

    const fetchClassDetails = async () => {
        try {
            const { data } = await api.get(`/class/${id}`);
            setCls(data.data);
            setStudents(data.data.students);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAllStudents = async () => {
        try {
            const { data } = await api.get('/students');

            // Filter out already added students
            const currentIds = students.map((s: any) => s._id);
            const available = data.data.filter((s: any) => !currentIds.includes(s._id));

            setAllStudents(available);
            setIsAddModalOpen(true);
        } catch (error) {
            console.error(error);
        }
    };

    const handleAddStudent = async (studentId: string) => {
        try {
            await api.post(`/class/${id}/add-student`, { studentId });
            fetchClassDetails(); // Refresh
            setIsAddModalOpen(false);
        } catch (error) {
            console.error(error);
        }
    };

    const handleStartSession = async () => {
        setAttendanceLoading(true);
        try {
            const { data } = await api.post('/attendance/start', { classId: id });
            // In a real app we might redirect to live session page or open a modal
            // We will handle live session state in the live session component
            // Actually we just started it, so we can now show the live panel.
            // But the proposal says "Start Attendance" button should be on the live panel screen?
            // "Screen: Live Attendance Panel ... Visible Only When Session Active"
            // Wait, "Visible Only When Session Active" implies we need to know if session is active.
            // Backend doesn't persist session state across restarts (in-memory).
            // So if user refreshes, they lose session state? Frontend doesn't know session is active unless we check.
            // Requirements for frontend proposal: "Screen: Live Attendance Panel ... Button: Start Attendance"
            // So the button is ON the panel.
            // I'll probably make a separate page for "Live Session" or embedding it here.
            // Given the proposal has "Teacher Dashboard -> Live Attendance Session (Teacher View)", I'll make it a subsection or separate view.
            // I'll assume we navigate to a live session page.
        } catch (error) {
            console.error(error);
        } finally {
            setAttendanceLoading(false);
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!cls) return <div>Class not found</div>;

    return (
        <div className="space-y-6">
            <Link to="/teacher" className="inline-flex items-center text-gray-500 hover:text-gray-900 mb-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Classes
            </Link>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">{cls.className}</h1>
                    <p className="text-gray-500">Teacher: You</p>
                </div>
                <div className="flex gap-3">
                    <Link to={`/teacher/class/${id}/live`}>
                        <Button className="bg-green-600 hover:bg-green-700">
                            <Video className="h-4 w-4 mr-2" />
                            Go to Live Session
                        </Button>
                    </Link>
                    <Button variant="outline" onClick={fetchAllStudents}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Student
                    </Button>
                </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {students.length === 0 ? (
                    <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-xl border border-dashed">
                        No students enrolled yet.
                    </div>
                ) : students.map((student: any) => (
                    <Card key={student._id} className="p-4 flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                            {student.name.charAt(0)}
                        </div>
                        <div>
                            <h3 className="font-medium text-gray-900">{student.name}</h3>
                            <p className="text-xs text-gray-500">{student.email}</p>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Add Student Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-md bg-white rounded-xl shadow-xl overflow-hidden"
                        >
                            <div className="p-4 border-b flex justify-between items-center">
                                <h3 className="font-bold">Add Student</h3>
                                <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600">×</button>
                            </div>
                            <div className="p-4 max-h-96 overflow-y-auto space-y-2">
                                {allStudents.length === 0 ? (
                                    <p className="text-center text-gray-500">No available students found.</p>
                                ) : allStudents.map(student => (
                                    <div key={student._id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg border">
                                        <div>
                                            <p className="font-medium">{student.name}</p>
                                            <p className="text-xs text-gray-500">{student.email}</p>
                                        </div>
                                        <Button size="sm" onClick={() => handleAddStudent(student._id)}>Add</Button>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

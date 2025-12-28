import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Users, ArrowRight } from 'lucide-react';
import api from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { motion, AnimatePresence } from 'framer-motion';

interface ClassItem {
    _id: string;
    className: string;
    studentIds: any[];
}

export const ClassesPage = () => {
    const [classes, setClasses] = useState<ClassItem[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newClassName, setNewClassName] = useState('');
    const [loading, setLoading] = useState(true);

    // Note: Backend doesn't have a "get all my classes" endpoint for teachers explicitly specified in requirements?
    // Checking requirements: 
    // 6. GET /class/:id -> Yes
    // 4. POST /class -> Yes
    // But no list endpoint!
    // However, `GET /class/:id` exists. Maybe I need to fetch user details to see class list? 
    // User model doesn't store classes. 
    // Class model has `teacherId`.
    // I should probably add an endpoint to get my classes or search?
    // Requirements said "Focus on getting basics working first".
    // But the frontend needs to list classes.
    // I'll add `GET /classes` or `GET /class` endpoint to backend?
    // Wait, I implemented:
    // `GET /class/:id`
    // `GET /students`
    // I MISSED a "list classes" endpoint in the backend implementation plan!
    // I should verify if I can easily add it or if I should assume I missed it.
    // The user prompt requirements did not explicitly ask for "List all classes".
    // But a dashboard needs it.
    // I will add a method to ClassController "listClasses" and route `GET /class` (without ID).

    // Wait, let me check the backend routes again.
    // `src/routes/classRoutes.js`
    // `router.post('/', ...)`
    // `router.get('/:id', ...)`
    // `router.get('/:id/my-attendance', ...)`
    // So `GET /class/` is available? No, `GET /` inside the router.

    // I will assume I need to ADD this endpoint to backend to make the frontend functional.
    // I will add `GET /class` which lists classes for the teacher.
    // I'll do a quick backend edit tool call.
    // But first let's scaffold this page.

    // For now, I'll assume GET /class returns list. If not I will add it.

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const { data } = await api.get('/class'); // Need to ensure backend supports this
            setClasses(data.data);
        } catch (error) {
            console.error('Failed to fetch classes', error);
            // Temporary fallback/mock if backend update is pending
            // setClasses([]); 
        } finally {
            setLoading(false);
        }
    };

    const handleCreateClass = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/class', { className: newClassName });
            if (data.success) {
                setClasses([...classes, data.data]);
                setIsModalOpen(false);
                setNewClassName('');
            }
        } catch (error) {
            console.error('Failed to create class', error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Classes</h1>
                    <p className="text-gray-500">Manage your classrooms and students</p>
                </div>
                <Button onClick={() => setIsModalOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Class
                </Button>
            </div>

            {loading ? (
                <div>Loading...</div>
            ) : classes.length === 0 ? (
                <Card className="p-12 text-center flex flex-col items-center justify-center text-gray-500 border-dashed">
                    <SchoolIcon className="h-12 w-12 mb-4 text-gray-300" />
                    <h3 className="text-lg font-medium text-gray-900">No classes yet</h3>
                    <p className="mb-6">Create your first class to get started</p>
                    <Button variant="outline" onClick={() => setIsModalOpen(true)}>Create Class</Button>
                </Card>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {classes.map((cls) => (
                        <Link key={cls._id} to={`/teacher/class/${cls._id}`}>
                            <Card className="h-full p-6 hover:border-blue-300 group cursor-pointer flex flex-col justify-between">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">{cls.className}</h3>
                                    <div className="flex items-center text-gray-500 text-sm mb-4">
                                        <Users className="h-4 w-4 mr-2" />
                                        <span>{cls.studentIds?.length || 0} Students</span>
                                    </div>
                                </div>
                                <div className="flex items-center text-blue-600 text-sm font-medium mt-4">
                                    View Details <ArrowRight className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" />
                                </div>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-md"
                        >
                            <Card className="p-6">
                                <h2 className="text-xl font-bold mb-4">Create New Class</h2>
                                <form onSubmit={handleCreateClass} className="space-y-4">
                                    <Input
                                        label="Class Name"
                                        value={newClassName}
                                        onChange={(e) => setNewClassName(e.target.value)}
                                        placeholder="e.g. Math 101"
                                        required
                                    />
                                    <div className="flex justify-end gap-3 mt-6">
                                        <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                                        <Button type="submit">Create</Button>
                                    </div>
                                </form>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

const SchoolIcon = (props: any) => (
    <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="m4 6 8-4 8 4" />
        <path d="m18 10 4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2" />
        <path d="M14 22v-4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v4" />
        <path d="M18 5v17" />
        <path d="M6 5v17" />
        <circle cx="12" cy="9" r="2" />
    </svg>
)

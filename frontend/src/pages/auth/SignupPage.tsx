import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';

export const SignupPage = () => {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'teacher' | 'student'>('student');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const { data } = await api.post('/auth/signup', { name, email, password, role });
            if (data.success) {
                navigate('/login');
            }
        } catch (err: any) {
            setError(err.response?.data?.error || 'Signup failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-2">
            {/* Left: Form */}
            <div className="flex items-center justify-center p-8 bg-gray-50">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md space-y-8"
                >
                    <div className="text-center">
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Create an account</h2>
                        <p className="mt-2 text-sm text-gray-600">
                            Join as a Teacher or Student
                        </p>
                    </div>

                    <Card className="p-8 shadow-xl border-t-4 border-t-green-500">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <Input
                                label="Full Name"
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="John Doe"
                            />
                            <Input
                                label="Email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="m@example.com"
                            />
                            <Input
                                label="Password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                minLength={6}
                            />

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700">Role</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <div
                                        onClick={() => setRole('student')}
                                        className={`cursor-pointer border rounded-lg p-4 text-center transition-all ${role === 'student' ? 'border-green-500 bg-green-50 ring-2 ring-green-200' : 'border-gray-200 hover:bg-gray-50'}`}
                                    >
                                        <div className="font-semibold text-gray-900">Student</div>
                                    </div>
                                    <div
                                        onClick={() => setRole('teacher')}
                                        className={`cursor-pointer border rounded-lg p-4 text-center transition-all ${role === 'teacher' ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' : 'border-gray-200 hover:bg-gray-50'}`}
                                    >
                                        <div className="font-semibold text-gray-900">Teacher</div>
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                                    {error}
                                </div>
                            )}

                            <Button type="submit" className="w-full" isLoading={isLoading} variant={role === 'teacher' ? 'primary' : 'secondary'}>
                                Sign Up
                            </Button>
                        </form>
                    </Card>

                    <p className="text-center text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-500">
                            Sign in
                        </Link>
                    </p>
                </motion.div>
            </div>

            {/* Right: Decoration */}
            <div className="hidden lg:flex flex-col items-center justify-center bg-green-600 p-8 text-white">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="max-w-md text-center"
                >
                    <h1 className="text-4xl font-bold mb-6">Join the Classroom</h1>
                    <p className="text-lg text-green-100 mb-8">
                        Empower your learning journey with seamless interaction.
                    </p>
                </motion.div>
            </div>

        </div>
    );
};

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';

export const LoginPage = () => {
    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const { data } = await api.post('/auth/login', { email, password });
            if (data.success) {
                // Fetch user details to get role
                const meRes = await api.get('/auth/me', { headers: { Authorization: data.data.token } });
                login(data.data.token, meRes.data.data);

                if (meRes.data.data.role === 'teacher') {
                    navigate('/teacher');
                } else {
                    navigate('/student');
                }
            }
        } catch (err: any) {
            setError(err.response?.data?.error || 'Login failed');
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
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Welcome back</h2>
                        <p className="mt-2 text-sm text-gray-600">
                            Sign in to your account
                        </p>
                    </div>

                    <Card className="p-8 shadow-xl border-t-4 border-t-blue-500">
                        <form onSubmit={handleSubmit} className="space-y-6">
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
                            />

                            {error && (
                                <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                                    {error}
                                </div>
                            )}

                            <Button type="submit" className="w-full" isLoading={isLoading}>
                                Sign In
                            </Button>
                        </form>
                    </Card>

                    <p className="text-center text-sm text-gray-600">
                        Don't have an account?{' '}
                        <Link to="/signup" className="font-semibold text-blue-600 hover:text-blue-500">
                            Sign up
                        </Link>
                    </p>
                </motion.div>
            </div>

            {/* Right: Decoration */}
            <div className="hidden lg:flex flex-col items-center justify-center bg-blue-600 p-8 text-white">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="max-w-md text-center"
                >
                    <h1 className="text-4xl font-bold mb-6">Live Attendance System</h1>
                    <p className="text-lg text-blue-100 mb-8">
                        Real-time tracking, instant feedback, and seamless management for modern classrooms.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/10 p-4 rounded-lg backdrop-blur">
                            <div className="text-2xl font-bold">Fast</div>
                            <div className="text-blue-200 text-sm">Real-time sockets</div>
                        </div>
                        <div className="bg-white/10 p-4 rounded-lg backdrop-blur">
                            <div className="text-2xl font-bold">Secure</div>
                            <div className="text-blue-200 text-sm">JWT Auth</div>
                        </div>
                        <div className="bg-white/10 p-4 rounded-lg backdrop-blur">
                            <div className="text-2xl font-bold">Easy</div>
                            <div className="text-blue-200 text-sm">Simple UI</div>
                        </div>
                        <div className="bg-white/10 p-4 rounded-lg backdrop-blur">
                            <div className="text-2xl font-bold">Reliable</div>
                            <div className="text-blue-200 text-sm">MongoDB</div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

const axios = require('axios');
const WebSocket = require('ws');

const API_URL = 'http://localhost:3000';
const WS_URL = 'ws://localhost:3000/ws';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runTest() {
    try {
        console.log('--- Starting Verification ---');

        // 1. Signup Teacher
        console.log('1. Signup Teacher...');
        const teacherEmail = `teacher_${Date.now()}@test.com`;
        const teacherRes = await axios.post(`${API_URL}/auth/signup`, {
            name: 'Teacher T',
            email: teacherEmail,
            password: 'password123',
            role: 'teacher'
        });
        const teacherToken = (await axios.post(`${API_URL}/auth/login`, {
            email: teacherEmail,
            password: 'password123'
        })).data.data.token;
        console.log('   Teacher Signed Up & Logged In');

        // 2. Signup Student
        console.log('2. Signup Student...');
        const studentEmail = `student_${Date.now()}@test.com`;
        const studentRes = await axios.post(`${API_URL}/auth/signup`, {
            name: 'Student S',
            email: studentEmail,
            password: 'password123',
            role: 'student'
        });
        const studentId = studentRes.data.data._id;
        const studentToken = (await axios.post(`${API_URL}/auth/login`, {
            email: studentEmail,
            password: 'password123'
        })).data.data.token;
        console.log('   Student Signed Up & Logged In');

        // 3. Create Class
        console.log('3. Create Class...');
        const classRes = await axios.post(`${API_URL}/class`, {
            className: 'Math 101'
        }, { headers: { Authorization: teacherToken } });
        const classId = classRes.data.data._id;
        console.log(`   Class Created: ${classId}`);

        // 4. Add Student to Class
        console.log('4. Add Student to Class...');
        await axios.post(`${API_URL}/class/${classId}/add-student`, {
            studentId: studentId
        }, { headers: { Authorization: teacherToken } });
        console.log('   Student Added');

        // 5. Start Attendance Session
        console.log('5. Start Attendance Session...');
        await axios.post(`${API_URL}/attendance/start`, {
            classId: classId
        }, { headers: { Authorization: teacherToken } });
        console.log('   Session Started');

        // 6. Connect WS
        console.log('6. Connecting WebSockets...');
        const wsTeacher = new WebSocket(`${WS_URL}?token=${teacherToken}`);
        const wsStudent = new WebSocket(`${WS_URL}?token=${studentToken}`);

        await new Promise(resolve => wsTeacher.on('open', resolve));
        await new Promise(resolve => wsStudent.on('open', resolve));
        console.log('   WebSockets Connected');

        // Listen to messages
        wsTeacher.on('message', (msg) => console.log('   [Teacher WS RX]:', msg.toString()));
        wsStudent.on('message', (msg) => console.log('   [Student WS RX]:', msg.toString()));

        // 7. Teacher Marks Attendance
        console.log('7. Teacher Marks Attendance...');
        wsTeacher.send(JSON.stringify({
            event: 'ATTENDANCE_MARKED',
            data: { studentId: studentId, status: 'present' }
        }));
        await sleep(500);

        // 8. Student Checks My Attendance
        console.log('8. Student Checks My Attendance...');
        wsStudent.send(JSON.stringify({
            event: 'MY_ATTENDANCE'
        }));
        await sleep(500);

        // 9. Teacher Gets Summary
        console.log('9. Teacher Gets Summary...');
        wsTeacher.send(JSON.stringify({
            event: 'TODAY_SUMMARY'
        }));
        await sleep(500);

        // 10. Teacher Finishes Session (Note: Logic in handler implies broadcast after save)
        console.log('10. Teacher Finishes Session...');
        wsTeacher.send(JSON.stringify({
            event: 'DONE'
        }));
        await sleep(1000); // Wait for persistence

        // 11. Verify Persistence via HTTP
        console.log('11. Verify Persistence via HTTP...');
        const myAttendanceRes = await axios.get(`${API_URL}/class/${classId}/my-attendance`, {
            headers: { Authorization: studentToken }
        });
        console.log('   Student Attendance from DB:', myAttendanceRes.data.data);

        if (myAttendanceRes.data.data.status === 'present') {
            console.log('SUCCESS: Attendance Persisted Correctly');
        } else {
            console.error('FAILURE: Attendance NOT Persisted');
        }

        wsTeacher.close();
        wsStudent.close();
        process.exit(0);

    } catch (error) {
        console.error('Test Failed:', error.response ? error.response.data : error.message);
        process.exit(1);
    }
}

runTest();

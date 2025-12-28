const { getSession, setSession, clearSession } = require('./sessionStore');
const Attendance = require('../models/Attendance');

const handleMessage = async (ws, message, wss) => {
    let parsedMessage;
    try {
        parsedMessage = JSON.parse(message);
    } catch (e) {
        return ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'Invalid JSON format' } }));
    }

    const { event, data } = parsedMessage;
    const activeSession = getSession();

    switch (event) {
        case 'ATTENDANCE_MARKED':
            if (ws.user.role !== 'teacher') {
                return ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'Forbidden, teacher event only' } }));
            }
            if (!activeSession) {
                return ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'No active attendance session' } }));
            }

            // Update in-memory
            activeSession.attendance[data.studentId] = data.status;

            // Broadcast to ALL
            wss.clients.forEach((client) => {
                if (client.readyState === 1) { // WebSocket.OPEN is 1
                    client.send(JSON.stringify({
                        event: 'ATTENDANCE_MARKED',
                        data: {
                            studentId: data.studentId,
                            status: data.status
                        }
                    }));
                }
            });
            break;

        case 'TODAY_SUMMARY':
            if (ws.user.role !== 'teacher') {
                return ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'Forbidden, teacher event only' } }));
            }
            if (!activeSession) {
                return ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'No active attendance session' } }));
            }

            const total = Object.keys(activeSession.attendance).length; // Depending on requirements if total is enrolled or marked users. 
            // Requirement example: "present": 18, "absent": 4, "total": 22. 
            // This implies it counts based on the attendance object. Assuming attendance object is populated with all enrolled students?
            // "The server maintains a single global state... attendance: object stores status for each student"
            // Wait, when starting session, the attendance object is empty: `attendance: {}`.
            // So 'TODAY_SUMMARY' counts what's in the memory.
            // But typically total should be total enrolled. The prompt says use .filter on activeSession.attendance

            // Let's assume we just count what's in activeSession.attendance
            const values = Object.values(activeSession.attendance);
            const presentCount = values.filter(status => status === 'present').length;
            const absentCount = values.filter(status => status === 'absent').length;

            // Broadcast to ALL
            wss.clients.forEach((client) => {
                if (client.readyState === 1) {
                    client.send(JSON.stringify({
                        event: 'TODAY_SUMMARY',
                        data: {
                            present: presentCount,
                            absent: absentCount,
                            total: values.length // Or activeSession.attendance size
                        }
                    }));
                }
            });
            break;

        case 'MY_ATTENDANCE':
            if (ws.user.role !== 'student') {
                return ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'Forbidden, student event only' } }));
            }
            if (!activeSession) {
                // Requirement doesn't explicitly say what to return if no session, but implied "Not marked yet" or error
                // If no active session, maybe just "not yet updated" or error? 
                // "No active attendance session" error seems appropriate generally.
                return ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'No active attendance session' } }));
            }

            const status = activeSession.attendance[ws.user.userId];

            ws.send(JSON.stringify({
                event: 'MY_ATTENDANCE',
                data: {
                    status: status || 'not yet updated'
                }
            }));
            break;

        case 'DONE':
            if (ws.user.role !== 'teacher') {
                return ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'Forbidden, teacher event only' } }));
            }
            if (!activeSession) {
                return ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'No active attendance session' } }));
            }

            // 2. Get all students in active class from mongo
            // Need to import models
            // const Class = require('../models/Class'); // Adding import at top
            // But wait, to retrieve all students we need Class model. 
            // I'll dynamically require or assume imported.

            // Refetch class to get all student IDs
            const Class = require('../models/Class');
            const classDoc = await Class.findById(activeSession.classId);

            if (!classDoc) {
                return ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'Class not found' } }));
            }

            const allStudentIds = classDoc.studentIds.map(id => id.toString());

            // 3. Mark absent students in memory
            // Iterate all students in class, if not in attendance map, mark absent
            allStudentIds.forEach(studentId => {
                if (!activeSession.attendance[studentId]) {
                    activeSession.attendance[studentId] = 'absent';
                }
            });

            // 4. Persist to MongoDB
            const attendanceRecords = Object.entries(activeSession.attendance).map(([studentId, status]) => ({
                classId: activeSession.classId,
                studentId,
                status,
                date: new Date()
            }));

            await Attendance.insertMany(attendanceRecords);

            // 5. Calculate final summary
            const finalValues = Object.values(activeSession.attendance);
            const finalPresent = finalValues.filter(s => s === 'present').length;
            const finalAbsent = finalValues.filter(s => s === 'absent').length;

            // 6. Clear memory
            clearSession();

            // 7. Broadcast to ALL
            const doneMessage = JSON.stringify({
                event: 'DONE',
                data: {
                    message: "Attendance persisted",
                    present: finalPresent,
                    absent: finalAbsent,
                    total: finalValues.length
                }
            });

            wss.clients.forEach((client) => {
                if (client.readyState === 1) {
                    client.send(doneMessage);
                }
            });

            break;

        default:
            ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'Unknown event' } }));
    }
};

module.exports = handleMessage;

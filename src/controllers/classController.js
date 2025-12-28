const Class = require('../models/Class');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const { z } = require('zod');

const createClassSchema = z.object({
    className: z.string(),
});

const addStudentSchema = z.object({
    studentId: z.string(),
});

exports.getClasses = async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ success: false, error: 'Forbidden, teacher access required' });
        }

        const classes = await Class.find({ teacherId: req.user._id });
        res.status(200).json({
            success: true,
            data: classes,
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.createClass = async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ success: false, error: 'Forbidden, teacher access required' });
        }

        const validatedData = createClassSchema.parse(req.body);

        const newClass = await Class.create({
            className: validatedData.className,
            teacherId: req.user._id,
            studentIds: [],
        });

        res.status(201).json({
            success: true,
            data: newClass,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, error: 'Invalid request schema' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.addStudent = async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ success: false, error: 'Forbidden, teacher access required' });
        }

        const classId = req.params.id;
        const classDoc = await Class.findById(classId);

        if (!classDoc) {
            return res.status(404).json({ success: false, error: 'Class not found' });
        }

        if (classDoc.teacherId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, error: 'Forbidden, not class teacher' });
        }

        const validatedData = addStudentSchema.parse(req.body);
        const student = await User.findById(validatedData.studentId);

        if (!student || student.role !== 'student') {
            return res.status(404).json({ success: false, error: 'Student not found' });
        }

        if (!classDoc.studentIds.includes(validatedData.studentId)) {
            classDoc.studentIds.push(validatedData.studentId);
            await classDoc.save();
        }

        res.status(200).json({
            success: true,
            data: classDoc,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, error: 'Invalid request schema' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getClass = async (req, res) => {
    try {
        const classId = req.params.id;
        const classDoc = await Class.findById(classId).populate('studentIds', 'name email role');

        if (!classDoc) {
            return res.status(404).json({ success: false, error: 'Class not found' });
        }

        // Access control: Teacher who owns the class OR Student enrolled in it
        const isTeacher = classDoc.teacherId.toString() === req.user._id.toString();
        const isStudent = classDoc.studentIds.some(s => s._id.toString() === req.user._id.toString());

        if (!isTeacher && !isStudent) {
            // Technically if not enrolled student, should be 403 or 404. User didn't specify error for this case heavily, assume 403.
            return res.status(403).json({ success: false, error: 'Forbidden, access denied' });
        }

        // Transform to match response format (field is "students" in example, "studentIds" in model)
        const responseData = {
            _id: classDoc._id,
            className: classDoc.className,
            teacherId: classDoc.teacherId,
            students: classDoc.studentIds // Populated
        };

        res.status(200).json({
            success: true,
            data: responseData,
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getStudents = async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ success: false, error: 'Forbidden, teacher access required' });
        }

        const students = await User.find({ role: 'student' }).select('name email');
        res.status(200).json({
            success: true,
            data: students,
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getMyAttendance = async (req, res) => {
    try {
        if (req.user.role !== 'student') {
            return res.status(403).json({ success: false, error: 'Forbidden, student access only' });
        }

        const classId = req.params.id;
        const classDoc = await Class.findById(classId);

        if (!classDoc) {
            return res.status(404).json({ success: false, error: 'Class not found' });
        }

        if (!classDoc.studentIds.includes(req.user._id)) {
            return res.status(403).json({ success: false, error: 'Forbidden, not enrolled in class' });
        }

        // Check MongoDB for persistent attendance
        const attendance = await Attendance.findOne({
            classId: classId,
            studentId: req.user._id
        }).sort({ date: -1 }); // Get latest if multiple

        res.status(200).json({
            success: true,
            data: {
                classId: classId,
                status: attendance ? attendance.status : null
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

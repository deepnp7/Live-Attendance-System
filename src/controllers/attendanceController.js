const { z } = require('zod');
const { setSession, getSession } = require('../websocket/sessionStore');
const Class = require('../models/Class');

const startSessionSchema = z.object({
    classId: z.string(),
});

exports.startSession = async (req, res) => {
    try {
        // Only teachers can start a session
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ success: false, error: 'Forbidden, teacher access required' });
        }

        const validatedData = startSessionSchema.parse(req.body);

        // Verify class ownership
        const classDoc = await Class.findById(validatedData.classId);
        if (!classDoc) {
            return res.status(404).json({ success: false, error: 'Class not found' });
        }

        if (classDoc.teacherId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, error: 'Forbidden, not class teacher' });
        }

        // Check if session already active? Requirement says "Only ONE session active at a time".
        // We should overwrite or maybe error? The requirements denote "Sets the active class in memory. Only one session can be active at a time."
        // Implies we just set it.

        const newSession = {
            classId: validatedData.classId,
            startedAt: new Date().toISOString(),
            attendance: {}
        };

        setSession(newSession);

        res.status(200).json({
            success: true,
            data: {
                classId: newSession.classId,
                startedAt: newSession.startedAt
            }
        });

    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ success: false, error: 'Invalid request schema' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

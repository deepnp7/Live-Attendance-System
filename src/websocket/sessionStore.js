// In-memory global state for the active session
let activeSession = null;

module.exports = {
    getSession: () => activeSession,
    setSession: (session) => { activeSession = session; },
    clearSession: () => { activeSession = null; }
};

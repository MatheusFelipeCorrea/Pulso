// PULSO-TASK-176 (SEC-13): links informados pelo usuário só podem usar http(s).
const isHttpUrl = (value) => {
    try {
        const { protocol } = new URL(String(value));
        return protocol === 'http:' || protocol === 'https:';
    } catch {
        return false;
    }
};

module.exports = { isHttpUrl };

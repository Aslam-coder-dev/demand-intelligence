export const getApiBaseUrl = () => {
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        // Port 8005 is our current stable backend port
        return `http://${hostname}:8005`;
    }
    return 'http://127.0.0.1:8005';
};

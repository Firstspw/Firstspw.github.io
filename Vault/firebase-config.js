// Firebase web configuration is public; enforce access with Firestore and Storage rules.
if (typeof window.__firebase_config === 'undefined') {
    const config = {
        apiKey: 'AIzaSyBNMzOKAM5St2vEEBHPwlHpcIvCfGQ9JbA',
        authDomain: 'cloudvault-f7536.firebaseapp.com',
        projectId: 'cloudvault-f7536',
        storageBucket: 'cloudvault-f7536.firebasestorage.app',
        messagingSenderId: '817691312477',
        appId: '1:817691312477:web:b8c186bf1cf54c6d1ae8b4',
        measurementId: 'G-QF2N9D2L6R'
    };

    window.__firebase_config = JSON.stringify(config);
}

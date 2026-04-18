const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testBackend() {
    console.log('--- Starting Backend Verification ---');

    try {
        // 1. Health Check
        const health = await axios.get('http://localhost:5000/health');
        console.log('✅ Health Check:', health.data);

        // 2. Register User
        const register = await axios.post(`${BASE_URL}/auth/register`, {
            name: 'Test User',
            email: `test${Date.now()}@example.com`,
            password: 'password123'
        });
        console.log('✅ Register:', register.status === 201 ? 'Success' : 'Failed');
        const token = register.data.token;

        // 3. Login User
        const login = await axios.post(`${BASE_URL}/auth/login`, {
            email: register.data.user.email,
            password: 'password123'
        });
        console.log('✅ Login:', login.status === 200 ? 'Success' : 'Failed');

        // 4. Get User Profile
        const profile = await axios.get(`${BASE_URL}/user/profile`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Profile:', profile.data);

        // 5. Get Sudoku Puzzle
        const puzzle = await axios.get(`${BASE_URL}/sudoku?difficulty=easy`);
        console.log('✅ Get Sudoku (Easy):', puzzle.data.id ? 'Success' : 'Failed');

        // 6. Get Leaderboard
        const leaderboard = await axios.get(`${BASE_URL}/leaderboard`);
        console.log('✅ Leaderboard count:', leaderboard.data.length);

        console.log('\n--- Verification Complete ---');
    } catch (err) {
        console.error('❌ Verification Failed:', err.response ? err.response.data : err.message);
    }
}

testBackend();

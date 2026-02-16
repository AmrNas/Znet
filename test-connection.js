/**
 * Test Network Connection Script
 * اختبار الاتصال بالسيرفر قبل Build
 * 
 * Usage: node test-connection.js
 */

const axios = require('axios');

const API_URL = 'http://45.9.61.216/api/v1';

async function testConnection() {
  console.log('🔍 Testing connection to:', API_URL);
  console.log('');

  try {
    // Test 1: Basic connectivity
    console.log('Test 1: Basic connectivity...');
    const response = await axios.get(`${API_URL}/auth/login`, {
      timeout: 5000,
      validateStatus: () => true, // Don't throw on any status
    });
    
    console.log('✅ Server is reachable!');
    console.log('   Status:', response.status);
    console.log('   Response:', response.data ? 'Received' : 'Empty');
    console.log('');
    
    // Test 2: Check if it's a network error or server error
    if (response.status >= 400 && response.status < 500) {
      console.log('⚠️  Server responded with client error (this is OK for login endpoint)');
      console.log('   The server is reachable and responding');
    } else if (response.status >= 500) {
      console.log('⚠️  Server responded with server error');
      console.log('   The server is reachable but has an error');
    } else {
      console.log('✅ Server is working correctly!');
    }
    
  } catch (error) {
    console.error('❌ Connection failed!');
    console.error('');
    console.error('Error details:');
    console.error('  Code:', error.code);
    console.error('  Message:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('');
      console.error('🔴 ECONNREFUSED: Server is not accepting connections');
      console.error('   - Check if server is running');
      console.error('   - Check if firewall is blocking connections');
      console.error('   - Check if port 80 is open');
    } else if (error.code === 'ETIMEDOUT') {
      console.error('');
      console.error('🔴 ETIMEDOUT: Connection timeout');
      console.error('   - Server might be slow or unreachable');
      console.error('   - Check network connectivity');
    } else if (error.code === 'ENOTFOUND') {
      console.error('');
      console.error('🔴 ENOTFOUND: Cannot resolve hostname');
      console.error('   - Check if IP address is correct');
      console.error('   - Check DNS settings');
    } else if (error.code === 'ERR_NETWORK') {
      console.error('');
      console.error('🔴 ERR_NETWORK: Network error');
      console.error('   - Check internet connection');
      console.error('   - Check if server is accessible from this network');
    }
    
    console.error('');
    console.error('⚠️  DO NOT BUILD until this is fixed!');
    process.exit(1);
  }
}

testConnection();


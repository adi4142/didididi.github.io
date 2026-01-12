<script>
  import { createEventDispatcher } from 'svelte'
  
  export let accessToken
  export let refreshToken
  export let username
  
  const dispatch = createEventDispatcher()
  
  let profileData = null
  let loading = false
  let errorMessage = ''
  let tokenExpired = false

  async function fetchProfile() {
    loading = true
    errorMessage = ''
    tokenExpired = false

    try {
      const response = await fetch('http://localhost:3000/profile', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      })

      const data = await response.json()
      
      if (response.ok) {
        profileData = data
      } else if (response.status === 401) {
        errorMessage = data.message
        tokenExpired = true
      } else {
        errorMessage = 'Gagal mengambil data profile'
      }
    } catch (error) {
      errorMessage = 'Koneksi ke server gagal'
      console.error('Fetch profile error:', error)
    } finally {
      loading = false
    }
  }

  async function handleRefreshToken() {
    loading = true
    errorMessage = ''

    try {
      const response = await fetch('http://localhost:3000/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ refresh_token: refreshToken })
      })

      const data = await response.json()
      
      if (data.access_token) {
        accessToken = data.access_token
        localStorage.setItem('accessToken', accessToken)
        tokenExpired = false
        errorMessage = ''
        
        // Auto fetch profile dengan token baru
        await fetchProfile()
      } else {
        errorMessage = data.message || 'Refresh token gagal'
        tokenExpired = true
      }
    } catch (error) {
      errorMessage = 'Koneksi ke server gagal'
      console.error('Refresh token error:', error)
    } finally {
      loading = false
    }
  }

  async function handleLogout() {
    loading = true
    
    try {
      const response = await fetch('http://localhost:3000/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      })
      
      const data = await response.json()
      console.log('Logout:', data.message)
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      loading = false
      dispatch('logout')
    }
  }

  // Auto load profile saat component mount
  fetchProfile()
</script>

<div class="profile-container">
  <div class="header">
    <h2>👤 Profile</h2>
    <button class="logout-btn" on:click={handleLogout}>Logout</button>
  </div>

  <div class="user-info">
    <div class="info-item">
      <span class="label">Username:</span>
      <span class="value">{username}</span>
    </div>
  </div>

  {#if loading}
    <div class="loading">
      <div class="spinner"></div>
      <p>Loading...</p>
    </div>
  {/if}

  {#if errorMessage}
    <div class="error-message">
      ⚠️ {errorMessage}
    </div>
  {/if}

  {#if tokenExpired}
    <div class="token-expired">
      <p>🔒 Token Anda telah expired!</p>
      <button on:click={handleRefreshToken} disabled={loading}>
        Refresh Token
      </button>
    </div>
  {/if}

  {#if profileData && !tokenExpired}
    <div class="profile-data">
      <h3>📋 Data Rahasia</h3>
      <div class="data-card">
        <p class="message">{profileData.message}</p>
        
        {#if profileData.user}
          <div class="user-details">
            <h4>Detail User:</h4>
            <pre>{JSON.stringify(profileData.user, null, 2)}</pre>
          </div>
        {/if}
      </div>

      <button class="refresh-btn" on:click={fetchProfile} disabled={loading}>
        🔄 Refresh Data
      </button>
    </div>
  {/if}
</div>

<style>
  .profile-container {
    width: 100%;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 25px;
  }

  h2 {
    color: #667eea;
    margin: 0;
  }

  h3 {
    color: #555;
    margin-bottom: 15px;
  }

  h4 {
    color: #666;
    margin-top: 15px;
    margin-bottom: 10px;
  }

  .logout-btn {
    padding: 8px 20px;
    background: #ff4757;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
  }

  .logout-btn:hover {
    background: #e84118;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(255, 71, 87, 0.3);
  }

  .user-info {
    background: #f8f9fa;
    padding: 20px;
    border-radius: 10px;
    margin-bottom: 20px;
  }

  .info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .label {
    color: #666;
    font-weight: 600;
  }

  .value {
    color: #333;
    font-size: 18px;
    font-weight: 700;
  }

  .loading {
    text-align: center;
    padding: 30px;
  }

  .spinner {
    border: 4px solid #f3f3f3;
    border-top: 4px solid #667eea;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
    margin: 0 auto 10px;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  .error-message {
    background: #fee;
    color: #c33;
    padding: 12px;
    border-radius: 8px;
    margin-bottom: 15px;
    border-left: 4px solid #c33;
  }

  .token-expired {
    background: #fff3cd;
    border: 2px solid #ffc107;
    border-radius: 10px;
    padding: 20px;
    text-align: center;
    margin-bottom: 20px;
  }

  .token-expired p {
    color: #856404;
    margin-bottom: 15px;
    font-weight: 600;
  }

  .token-expired button {
    padding: 10px 24px;
    background: #ffc107;
    color: #333;
    border: none;
    border-radius: 6px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
  }

  .token-expired button:hover:not(:disabled) {
    background: #ffca2c;
    transform: translateY(-2px);
  }

  .token-expired button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .profile-data {
    margin-top: 20px;
  }

  .data-card {
    background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
    border: 2px solid #667eea;
    border-radius: 10px;
    padding: 20px;
    margin-bottom: 15px;
  }

  .message {
    color: #667eea;
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 15px;
  }

  .user-details {
    background: white;
    padding: 15px;
    border-radius: 8px;
  }

  pre {
    background: #f8f9fa;
    padding: 15px;
    border-radius: 6px;
    overflow-x: auto;
    color: #333;
    font-size: 14px;
  }

  .refresh-btn {
    width: 100%;
    padding: 12px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
  }

  .refresh-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
  }

  .refresh-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
</style>

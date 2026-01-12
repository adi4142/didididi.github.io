<script>
  import Login from './Login.svelte'
  import Register from './Register.svelte'
  import Profile from './Profile.svelte'
  
  let isLoggedIn = false
  let showRegister = false
  let accessToken = ''
  let refreshToken = ''
  let username = ''

  function handleLoginSuccess(event) {
    accessToken = event.detail.accessToken
    refreshToken = event.detail.refreshToken
    username = event.detail.username
    isLoggedIn = true
    
    // Simpan ke localStorage
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
    localStorage.setItem('username', username)
  }

  function handleLogout() {
    isLoggedIn = false
    accessToken = ''
    refreshToken = ''
    username = ''
    showRegister = false
    
    // Hapus dari localStorage
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('username')
  }

  function handleSwitchToRegister() {
    showRegister = true
  }

  function handleSwitchToLogin() {
    showRegister = false
  }

  // Check localStorage saat aplikasi load
  if (typeof window !== 'undefined') {
    const savedToken = localStorage.getItem('accessToken')
    const savedRefreshToken = localStorage.getItem('refreshToken')
    const savedUsername = localStorage.getItem('username')
    
    if (savedToken && savedRefreshToken && savedUsername) {
      accessToken = savedToken
      refreshToken = savedRefreshToken
      username = savedUsername
      isLoggedIn = true
    }
  }
</script>

<main>
  <div class="container">
    <h1>🔐 JWT Authentication Demo</h1>
    
    {#if !isLoggedIn}
      {#if !showRegister}
        <Login 
          on:loginSuccess={handleLoginSuccess}
          on:switchToRegister={handleSwitchToRegister}
        />
      {:else}
        <Register on:switchToLogin={handleSwitchToLogin} />
      {/if}
    {:else}
      <Profile 
        {accessToken} 
        {refreshToken} 
        {username} 
        on:logout={handleLogout} 
      />
    {/if}
  </div>
</main>

<style>
  main {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 20px;
  }

  .container {
    background: white;
    border-radius: 20px;
    padding: 40px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    max-width: 500px;
    width: 100%;
  }

  h1 {
    text-align: center;
    color: #333;
    margin-bottom: 30px;
    font-size: 28px;
  }
</style>

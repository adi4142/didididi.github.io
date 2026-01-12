<script>
  import { createEventDispatcher } from 'svelte'
  
  const dispatch = createEventDispatcher()
  
  let username = ''
  let password = ''
  let loading = false
  let errorMessage = ''

  async function handleSubmit() {
    if (!username.trim() || !password.trim()) {
      errorMessage = 'Username dan password tidak boleh kosong!'
      return
    }

    loading = true
    errorMessage = ''

    try {
      const response = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      })

      const data = await response.json()
      
      if (data.access_token && data.refresh_token) {
        dispatch('loginSuccess', {
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          username: username
        })
      } else {
        errorMessage = data.message || 'Login gagal'
      }
    } catch (error) {
      errorMessage = 'Koneksi ke server gagal'
      console.error('Login error:', error)
    } finally {
      loading = false
    }
  }

  function handleSwitchToRegister() {
    dispatch('switchToRegister')
  }
</script>

<div class="login-container">
  <h2>Login</h2>
  
  <form on:submit|preventDefault={handleSubmit}>
    <div class="form-group">
      <label for="username">Username</label>
      <input 
        type="text" 
        id="username" 
        bind:value={username}
        placeholder="Masukkan username"
        disabled={loading}
      />
    </div>

    <div class="form-group">
      <label for="password">Password</label>
      <input 
        type="password" 
        id="password" 
        bind:value={password}
        placeholder="Masukkan password"
        disabled={loading}
      />
    </div>

    {#if errorMessage}
      <div class="error-message">
        ⚠️ {errorMessage}
      </div>
    {/if}

    <button type="submit" disabled={loading}>
      {loading ? 'Loading...' : 'Login'}
    </button>
  </form>

  <div class="switch-to-register">
    <p>Belum punya akun? <button on:click={handleSwitchToRegister}>Register disini</button></p>
  </div>
</div>

<style>
  .login-container {
    width: 100%;
  }

  h2 {
    text-align: center;
    color: #667eea;
    margin-bottom: 25px;
  }

  .form-group {
    margin-bottom: 20px;
  }

  label {
    display: block;
    margin-bottom: 8px;
    color: #555;
    font-weight: 600;
  }

  input {
    width: 100%;
    padding: 12px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 16px;
    transition: border-color 0.3s;
    box-sizing: border-box;
  }

  input:focus {
    outline: none;
    border-color: #667eea;
  }

  input:disabled {
    background: #f5f5f5;
    cursor: not-allowed;
  }

  button {
    width: 100%;
    padding: 14px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  button:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
  }

  button:active:not(:disabled) {
    transform: translateY(0);
  }

  button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .error-message {
    background: #fee;
    color: #c33;
    padding: 12px;
    border-radius: 8px;
    margin-bottom: 15px;
    border-left: 4px solid #c33;
  }

  .switch-to-register {
    text-align: center;
    margin-top: 20px;
  }

  .switch-to-register p {
    color: #666;
  }

  .switch-to-register button {
    background: none;
    border: none;
    color: #667eea;
    font-weight: 600;
    cursor: pointer;
    text-decoration: underline;
    padding: 0;
  }

  .switch-to-register button:hover {
    color: #764ba2;
  }
</style>

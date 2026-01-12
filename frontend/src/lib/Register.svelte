<script>
  import { createEventDispatcher } from 'svelte'
  
  const dispatch = createEventDispatcher()
  
  let username = ''
  let password = ''
  let email = ''
  let loading = false
  let errorMessage = ''
  let successMessage = ''

  async function handleSubmit() {
    if (!username.trim() || !password.trim()) {
      errorMessage = 'Username dan password tidak boleh kosong!'
      return
    }

    loading = true
    errorMessage = ''
    successMessage = ''

    try {
      const response = await fetch('http://localhost:3000/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password, email: email.trim() || null })
      })

      const data = await response.json()
      
      if (response.ok) {
        successMessage = data.message || 'Registrasi berhasil! Silakan login.'
        username = ''
        password = ''
        email = ''
        
        // Auto redirect ke login setelah 2 detik
        setTimeout(() => {
          dispatch('switchToLogin')
        }, 2000)
      } else {
        errorMessage = data.message || 'Registrasi gagal'
      }
    } catch (error) {
      errorMessage = 'Koneksi ke server gagal'
      console.error('Register error:', error)
    } finally {
      loading = false
    }
  }

  function handleBackToLogin() {
    dispatch('switchToLogin')
  }
</script>

<div class="register-container">
  <h2>Register</h2>
  
  <form on:submit|preventDefault={handleSubmit}>
    <div class="form-group">
      <label for="username">Username *</label>
      <input 
        type="text" 
        id="username" 
        bind:value={username}
        placeholder="Masukkan username"
        disabled={loading}
      />
    </div>

    <div class="form-group">
      <label for="password">Password *</label>
      <input 
        type="password" 
        id="password" 
        bind:value={password}
        placeholder="Masukkan password"
        disabled={loading}
      />
    </div>

    <div class="form-group">
      <label for="email">Email (opsional)</label>
      <input 
        type="email" 
        id="email" 
        bind:value={email}
        placeholder="Masukkan email (opsional)"
        disabled={loading}
      />
    </div>

    {#if successMessage}
      <div class="success-message">
        ✅ {successMessage}
      </div>
    {/if}

    {#if errorMessage}
      <div class="error-message">
        ⚠️ {errorMessage}
      </div>
    {/if}

    <button type="submit" disabled={loading}>
      {loading ? 'Loading...' : 'Register'}
    </button>
  </form>

  <div class="back-to-login">
    <p>Sudah punya akun? <button on:click={handleBackToLogin}>Login disini</button></p>
  </div>
</div>

<style>
  .register-container {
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

  button[type="submit"] {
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

  button[type="submit"]:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
  }

  button[type="submit"]:active:not(:disabled) {
    transform: translateY(0);
  }

  button[type="submit"]:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .success-message {
    background: #d4edda;
    color: #155724;
    padding: 12px;
    border-radius: 8px;
    margin-bottom: 15px;
    border-left: 4px solid #28a745;
  }

  .error-message {
    background: #fee;
    color: #c33;
    padding: 12px;
    border-radius: 8px;
    margin-bottom: 15px;
    border-left: 4px solid #c33;
  }

  .back-to-login {
    text-align: center;
    margin-top: 20px;
  }

  .back-to-login p {
    color: #666;
  }

  .back-to-login button {
    background: none;
    border: none;
    color: #667eea;
    font-weight: 600;
    cursor: pointer;
    text-decoration: underline;
    padding: 0;
  }

  .back-to-login button:hover {
    color: #764ba2;
  }
</style>

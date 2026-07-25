<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>VoyageAI – Offline</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', system-ui, sans-serif;
      display: flex; align-items: center; justify-content: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #2563EB 0%, #0EA5E9 100%);
      color: white;
    }
    .container { text-align: center; padding: 2rem; max-width: 400px; }
    .icon {
      width: 80px; height: 80px;
      background: rgba(255,255,255,0.2);
      border-radius: 24px;
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 1.5rem;
      font-size: 2rem;
    }
    h1 { font-size: 1.75rem; font-weight: 700; margin-bottom: 0.75rem; }
    p { opacity: 0.8; line-height: 1.6; margin-bottom: 2rem; }
    button {
      background: white; color: #2563EB;
      border: none; border-radius: 12px;
      padding: 0.75rem 2rem; font-size: 1rem;
      font-weight: 600; cursor: pointer;
      transition: opacity 0.2s;
    }
    button:hover { opacity: 0.9; }
  </style>
</head>
<body>
  <div class="container">
    <div class="icon">✈️</div>
    <h1>You're Offline</h1>
    <p>VoyageAI needs an internet connection to plan your perfect trip. Please check your connection and try again.</p>
    <button onclick="window.location.reload()">Try Again</button>
  </div>
</body>
</html>

<template>
  <div class="app-layout">
    <header class="app-header">
      <NuxtLink to="/" class="app-title">Tsumugu</NuxtLink>
      <span class="app-subtitle">会話を記事に紡ぐ</span>
    </header>
    <main class="app-main">
      <slot />
    </main>
  </div>
</template>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --c-bg: #fafaf9;
  --c-surface: #ffffff;
  --c-border: #e7e5e4;
  --c-border-light: #f0eeec;
  --c-text: #1c1917;
  --c-text-secondary: #78716c;
  --c-text-muted: #a8a29e;
  --c-primary: #292524;
  --c-primary-hover: #44403c;
  --c-accent: #059669;
  --c-accent-light: #ecfdf5;
  --c-danger: #dc2626;
  --c-danger-light: #fef2f2;
  --c-user-bubble: #292524;
  --c-ai-bubble: #f5f5f4;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.04);
  --shadow-md: 0 2px 8px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-lg: 0 8px 24px rgba(0,0,0,0.08);
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Hiragino Sans', 'Noto Sans JP', sans-serif;
}

body {
  font-family: var(--font-sans);
  background: var(--c-bg);
  color: var(--c-text);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: var(--c-surface);
  border-bottom: 1px solid var(--c-border);
  padding: 14px 24px;
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.app-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--c-text);
  text-decoration: none;
  letter-spacing: -0.02em;
}

.app-subtitle {
  font-size: 13px;
  color: var(--c-text-muted);
}

.app-main {
  flex: 1;
  display: flex;
  flex-direction: column;
}
</style>

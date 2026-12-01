import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { store } from './lib/storage'
import { seedDemoData } from './lib/data'

async function bootstrap() {
  await store.open()
  // Seed demo data only when no organizations exist yet.
  const { getOrganizations } = await import('./lib/data')
  const existing = await getOrganizations()
  if (existing.length === 0) {
    await seedDemoData()
  }
}

bootstrap().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})


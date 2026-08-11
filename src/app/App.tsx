import { StoreProvider } from './providers/StoreProvider'
import { AppRouter } from './providers/RouterProvider'
import '../global.css'
import { Logo } from '@/shared/ui/Logo/Logo'

export function App() {
  return (
    <StoreProvider>
      <AppRouter />
      <Logo />
    </StoreProvider>
  )
}

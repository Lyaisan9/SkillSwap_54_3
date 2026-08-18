import { StoreProvider } from './providers/StoreProvider'
import { AppRouter } from './providers/RouterProvider'
import { RegProvider } from './providers/RegistrationProvider'
import './styles/global.css'

export function App() {
  return (
    <StoreProvider>
      <RegProvider>
        <AppRouter />
      </RegProvider>
    </StoreProvider>
  )
}

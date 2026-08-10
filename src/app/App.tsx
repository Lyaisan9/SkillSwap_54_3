import { StoreProvider } from './providers/StoreProvider'
import { AppRouter } from './providers/RouterProvider'
import './styles/global.css'
//  import { CategoriesMenu } from '@/widgets/CategoriesMenu/CategoriesMenu'
export function App() {
  return (
    <StoreProvider>
     {/* <CategoriesMenu />   */}
      <AppRouter />
    </StoreProvider>
  )
}

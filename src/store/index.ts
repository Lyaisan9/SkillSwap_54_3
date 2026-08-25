import { configureStore } from '@reduxjs/toolkit'
import authReducer from '@/entities/auth/authSlice'
import likesReducer from '@/entities/like/model/likesSlice'
// Импортируй свои slice'ы здесь по мере их создания:
// import skillsReducer from '@/entities/skill/model/skillsSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    likes: likesReducer,
    // skills: skillsReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
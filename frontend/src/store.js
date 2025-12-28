import { configureStore } from '@reduxjs/toolkit';
import analysisReducer from './features/analysisSlice';
import commandReducer from './features/commandSlice';
import visualizationReducer from './features/visualizationSlice';
import userReducer from './features/userSlice';
import settingsReducer from './features/settingsSlice';

const store = configureStore({
  reducer: {
    analysis: analysisReducer,
    command: commandReducer,
    visualization: visualizationReducer,
    user: userReducer,
    settings: settingsReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;

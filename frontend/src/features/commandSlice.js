import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// 异步提交自然语言指令
export const submitCommand = createAsyncThunk(
  'command/submitCommand',
  async (command, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/nlp/parse', { command });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '指令解析失败');
    }
  }
);

const commandSlice = createSlice({
  name: 'command',
  initialState: {
    currentCommand: '',
    loading: false,
    error: null,
    suggestions: [],
    executionStatus: 'idle', // idle, executing, completed, failed
    executionResult: null,
    voiceInputActive: false,
    isListening: false
  },
  reducers: {
    setCurrentCommand: (state, action) => {
      state.currentCommand = action.payload;
    },
    setSuggestions: (state, action) => {
      state.suggestions = action.payload;
    },
    clearCurrentCommand: (state) => {
      state.currentCommand = '';
      state.suggestions = [];
    },
    toggleVoiceInput: (state, action) => {
      state.voiceInputActive = action.payload;
    },
    setListeningStatus: (state, action) => {
      state.isListening = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    setExecutionStatus: (state, action) => {
      state.executionStatus = action.payload;
    },
    clearExecutionResult: (state) => {
      state.executionResult = null;
      state.executionStatus = 'idle';
    }
  },
  extraReducers: (builder) => {
    builder
      // 提交指令
      .addCase(submitCommand.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.executionStatus = 'executing';
      })
      .addCase(submitCommand.fulfilled, (state, action) => {
        state.loading = false;
        state.executionStatus = 'completed';
        state.executionResult = action.payload;
        state.currentCommand = '';
      })
      .addCase(submitCommand.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.executionStatus = 'failed';
      });
  }
});

export const { 
  setCurrentCommand, 
  setSuggestions, 
  clearCurrentCommand, 
  toggleVoiceInput, 
  setListeningStatus,
  clearError, 
  setExecutionStatus,
  clearExecutionResult
} = commandSlice.actions;

export default commandSlice.reducer;

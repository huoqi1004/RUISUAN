import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// 异步获取设置
export const fetchSettings = createAsyncThunk(
  'settings/fetchSettings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/settings');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '获取设置失败');
    }
  }
);

// 异步更新设置
export const updateSettings = createAsyncThunk(
  'settings/updateSettings',
  async (settings, { rejectWithValue }) => {
    try {
      const response = await axios.put('/api/settings', settings);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '更新设置失败');
    }
  }
);

// 异步重置设置
export const resetSettings = createAsyncThunk(
  'settings/resetSettings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/settings/reset');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '重置设置失败');
    }
  }
);

// 异步导出设置
export const exportSettings = createAsyncThunk(
  'settings/exportSettings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/settings/export', {
        responseType: 'blob'
      });
      // 创建下载链接
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `settings-${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return { success: true };
    } catch (error) {
      return rejectWithValue(error.response?.data || '导出设置失败');
    }
  }
);

// 异步导入设置
export const importSettings = createAsyncThunk(
  'settings/importSettings',
  async (settings, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/settings/import', settings);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || '导入设置失败');
    }
  }
);

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    settings: {
      username: '',
      email: '',
      emailNotifications: true,
      smsNotifications: false,
      pushNotifications: true,
      notificationFrequency: 'daily',
      notificationPreferences: ['sales-alerts', 'inventory-alerts'],
      language: 'zh-CN',
      timezone: 'Asia/Shanghai',
      dateFormat: 'YYYY-MM-DD',
      timeFormat: '24h',
      dataRefreshInterval: 30,
      dataRetentionDays: 30,
      autoSaveAnalysis: true,
      analysisResultLimit: '20',
      aiProvider: 'deepseek',
      aiModel: 'deepseek-reasoner',
      aiApiKey: 'sk-3279911ab18a4edaaf36e9af1438dfb2',
      aiBaseUrl: 'https://api.deepseek.com/v1/chat/completions',
      aiTemperature: 0.7,
      aiMaxTokens: '4000'
    },
    loading: false,
    error: null
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // 获取设置
      .addCase(fetchSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.settings = action.payload;
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // 更新设置
      .addCase(updateSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.settings = action.payload;
      })
      .addCase(updateSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // 重置设置
      .addCase(resetSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.settings = action.payload;
      })
      .addCase(resetSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // 导出设置
      .addCase(exportSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(exportSettings.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(exportSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // 导入设置
      .addCase(importSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(importSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.settings = action.payload;
      })
      .addCase(importSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearError } = settingsSlice.actions;

export default settingsSlice.reducer;
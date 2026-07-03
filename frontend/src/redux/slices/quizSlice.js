import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosClient";

export const fetchQuizzes = createAsyncThunk("quizzes/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/quizzes");
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to fetch quizzes");
  }
});

export const fetchQuizById = createAsyncThunk("quizzes/fetchOne", async (quizId, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/quizzes/${quizId}`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to fetch quiz");
  }
});

export const createQuiz = createAsyncThunk("quizzes/create", async (quizData, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/quizzes", quizData);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to create quiz");
  }
});

// NEW: update quiz (title, description, questions array)
export const updateQuiz = createAsyncThunk(
  "quizzes/update",
  async ({ quizId, quizData }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/quizzes/${quizId}`, quizData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update quiz");
    }
  }
);

export const deleteQuiz = createAsyncThunk("quizzes/delete", async (quizId, { rejectWithValue }) => {
  try {
    await api.delete(`/quizzes/${quizId}`);
    return quizId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to delete quiz");
  }
});

const quizSlice = createSlice({
  name: "quizzes",
  initialState: {
    list: [],
    current: null,
    status: "idle",
    error: null,
  },
  reducers: {
    clearCurrentQuiz: (state) => {
      state.current = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuizzes.pending, (state) => { state.status = "loading"; })
      .addCase(fetchQuizzes.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchQuizzes.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchQuizById.pending, (state) => { state.status = "loading"; })
      .addCase(fetchQuizById.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.current = action.payload;
      })
      .addCase(fetchQuizById.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createQuiz.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      // NEW: update quiz in list
      .addCase(updateQuiz.fulfilled, (state, action) => {
        const idx = state.list.findIndex((q) => q._id === action.payload._id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(updateQuiz.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(deleteQuiz.fulfilled, (state, action) => {
        state.list = state.list.filter((q) => q._id !== action.payload);
      });
  },
});

export const { clearCurrentQuiz } = quizSlice.actions;
export default quizSlice.reducer;

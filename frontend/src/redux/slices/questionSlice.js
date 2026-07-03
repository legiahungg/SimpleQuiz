import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosClient";

export const fetchQuestions = createAsyncThunk("questions/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/questions");
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to fetch questions");
  }
});

export const createQuestion = createAsyncThunk("questions/create", async (questionData, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/questions", questionData);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to create question");
  }
});

export const updateQuestion = createAsyncThunk(
  "questions/update",
  async ({ id, questionData }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/questions/${id}`, questionData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update question");
    }
  }
);

export const deleteQuestion = createAsyncThunk("questions/delete", async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/questions/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to delete question");
  }
});

const questionSlice = createSlice({
  name: "questions",
  initialState: {
    list: [],
    status: "idle",
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuestions.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchQuestions.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchQuestions.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createQuestion.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(createQuestion.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateQuestion.fulfilled, (state, action) => {
        const idx = state.list.findIndex((q) => q._id === action.payload._id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(updateQuestion.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(deleteQuestion.fulfilled, (state, action) => {
        state.list = state.list.filter((q) => q._id !== action.payload);
      })
      .addCase(deleteQuestion.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearError } = questionSlice.actions;
export default questionSlice.reducer;

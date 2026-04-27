import { configureStore } from "@reduxjs/toolkit";
import walletReducer from "./slices/walletSlice";
import { apiSlice } from "./api/apiSlice";

export const store = configureStore({
  reducer: {
    wallet: walletReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefault) => getDefault().concat(apiSlice.middleware),
});
import { createSlice } from "@reduxjs/toolkit";

const walletSlice = createSlice({
  name: "wallet",
  initialState: {
    address: null,
    isConnected: false,
    chainId: null,
    balance: null,
  },
  reducers: {
    setWallet(state, action) {
      state.address = action.payload.address;
      state.isConnected = true;
      state.chainId = action.payload.chainId;
    },
    setBalance(state, action) {
      state.balance = action.payload;
    },
    disconnectWallet(state) {
      state.address = null;
      state.isConnected = false;
      state.chainId = null;
      state.balance = null;
    },
  },
});

export const { setWallet, setBalance, disconnectWallet } = walletSlice.actions;
export default walletSlice.reducer;
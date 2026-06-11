import api from './api';

export async function fetchWallet() {
  const { data } = await api.get('/economy/wallet');
  return data.wallet;
}

export async function fetchTransactions(limit = 50) {
  const { data } = await api.get('/economy/transactions', { params: { limit } });
  return data.transactions;
}

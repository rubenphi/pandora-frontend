import axios from 'axios';

const API_BASE = process.env.VUE_APP_API_URL || '';

function authHeaders() {
	const token = localStorage.getItem('token');
	return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getSubscriptionEntitlements() {
	const res = await axios.get(`${API_BASE}/api/subscriptions/current`, {
		headers: authHeaders(),
	});
	return res.data;
}

export async function getSubscriptionCatalog() {
	const res = await axios.get(`${API_BASE}/api/subscriptions/catalog`);
	return res.data;
}

export function formatBytesToGb(bytes) {
	const num = Number(bytes || 0);
	return (num / (1024 * 1024 * 1024)).toFixed(2);
}

export function formatCop(amount) {
	return new Intl.NumberFormat('es-CO', {
		style: 'currency',
		currency: 'COP',
		maximumFractionDigits: 0,
	}).format(Number(amount || 0));
}

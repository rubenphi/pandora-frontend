import axios from 'axios';
import { Capacitor } from '@capacitor/core';

const API_BASE = process.env.VUE_APP_API_URL || '';
const subHttp = axios.create();

function getCloudUrl() {
	return (
		localStorage.getItem('pandora_cloud_server_url') ||
		process.env.VUE_APP_CLOUD_SYNC_URL ||
		'https://pandora-backend-1020590110632.us-central1.run.app'
	)
		.trim()
		.replace(/\/+$/, '');
}

function authHeaders(useCloud = false) {
	const token = useCloud
		? localStorage.getItem('pandora_cloud_token')
		: localStorage.getItem('token');
	const headers = {};
	if (token) {
		headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
	}
	try {
		const activeInst = localStorage.getItem('active_institute_id');
		const user = JSON.parse(localStorage.getItem('usuario') || '{}');
		const instId = activeInst || user?.institute?.id || user?.instituteId;
		if (instId) {
			headers['X-Institute-Id'] = String(instId);
		}
	} catch (_) {
		// ignore JSON parse error
	}
	return headers;
}

export function isNativeAndroidApp() {
	try {
		return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
	} catch (_) {
		return false;
	}
}

export async function getSubscriptionEntitlements() {
	if (isNativeAndroidApp() && localStorage.getItem('pandora_cloud_token')) {
		try {
			const res = await subHttp.get(`${getCloudUrl()}/api/subscriptions/current`, {
				headers: authHeaders(true),
			});
			return res.data;
		} catch (_) {
			// Fallback to local backend if cloud is unreachable
		}
	}
	const res = await axios.get(`${API_BASE}/api/subscriptions/current`, {
		headers: authHeaders(false),
	});
	return res.data;
}

export async function getSubscriptionCatalog() {
	const res = await axios.get(`${API_BASE}/api/subscriptions/catalog`);
	return res.data;
}

export async function redeemPromoCode(code, ownerEmail) {
	const res = await axios.post(
		`${API_BASE}/api/subscriptions/redeem-promo`,
		{ code, ownerEmail },
		{ headers: authHeaders() },
	);
	return res.data;
}

export async function createWompiCheckout({
	planCode,
	billingCycle = 'monthly',
	ownerEmail,
	redirectUrl,
}) {
	const res = await axios.post(
		`${API_BASE}/api/subscriptions/wompi/checkout`,
		{ planCode, billingCycle, ownerEmail, redirectUrl },
		{ headers: authHeaders() },
	);
	return res.data;
}

export async function verifyWompiReference(reference) {
	const res = await axios.get(
		`${API_BASE}/api/subscriptions/wompi/verify/${encodeURIComponent(reference)}`,
		{ headers: authHeaders() },
	);
	return res.data;
}

export async function verifyPlayStorePurchase({
	productId,
	purchaseToken,
	billingCycle = 'monthly',
	ownerEmail,
}) {
	const res = await axios.post(
		`${API_BASE}/api/subscriptions/verify-playstore`,
		{ productId, purchaseToken, billingCycle, ownerEmail },
		{ headers: authHeaders() },
	);
	return res.data;
}

export async function listPromoCodes() {
	const res = await axios.get(`${API_BASE}/api/subscriptions/promo-codes`, {
		headers: authHeaders(),
	});
	return res.data;
}

export async function createPromoCode(payload) {
	const res = await axios.post(
		`${API_BASE}/api/subscriptions/promo-codes`,
		payload,
		{ headers: authHeaders() },
	);
	return res.data;
}

export async function updatePromoCode(id, payload) {
	const res = await axios.patch(
		`${API_BASE}/api/subscriptions/promo-codes/${id}`,
		payload,
		{ headers: authHeaders() },
	);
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

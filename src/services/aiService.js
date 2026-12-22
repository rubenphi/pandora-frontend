import axios from 'axios';
import { Capacitor } from '@capacitor/core';
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { getSubscriptionEntitlements } from './subscriptionService';

const aiHttp = axios.create();

function isNativePlatform() {
	try {
		return Capacitor.isNativePlatform();
	} catch (_) {
		return false;
	}
}

function getAiBaseUrl() {
	if (process.env.VUE_APP_API_URL) {
		return process.env.VUE_APP_API_URL.replace(/\/$/, '');
	}
	if (isNativePlatform()) {
		return (
			localStorage.getItem('pandora_cloud_server_url') ||
			process.env.VUE_APP_CLOUD_SYNC_URL ||
			'https://pandora-backend-1020590110632.us-central1.run.app'
		)
			.trim()
			.replace(/\/+$/, '');
	}
	return '';
}

function authHeaders() {
	const token = isNativePlatform()
		? localStorage.getItem('pandora_cloud_token') || localStorage.getItem('token')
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
		// ignore
	}
	return headers;
}

function ensureCloudAuthOnNative() {
	if (isNativePlatform() && !localStorage.getItem('pandora_cloud_token')) {
		throw new Error(
			'Para usar la IA desde Android debes iniciar sesión en la nube en Ajustes -> Sincronización.',
		);
	}
}

export const sharedAiEntitlements = ref(null);

export async function refreshAiEntitlements() {
	try {
		const data = await getSubscriptionEntitlements();
		sharedAiEntitlements.value = data;
		return data;
	} catch (_) {
		return sharedAiEntitlements.value;
	}
}

export function useAiAvailability(cost = 1) {
	const isOnline = ref(typeof navigator !== 'undefined' ? navigator.onLine : true);
	const loadingEntitlements = ref(false);

	const handleOnline = () => {
		isOnline.value = true;
		refreshAiEntitlements();
	};
	const handleOffline = () => {
		isOnline.value = false;
	};

	onMounted(() => {
		window.addEventListener('online', handleOnline);
		window.addEventListener('offline', handleOffline);
		if (isOnline.value) {
			loadingEntitlements.value = true;
			refreshAiEntitlements().finally(() => {
				loadingEntitlements.value = false;
			});
		}
	});

	onUnmounted(() => {
		window.removeEventListener('online', handleOnline);
		window.removeEventListener('offline', handleOffline);
	});

	const hasAiFields = computed(
		() => sharedAiEntitlements.value?.remainingAiCredits !== undefined,
	);
	const remainingCredits = computed(() =>
		Number(sharedAiEntitlements.value?.remainingAiCredits ?? 0),
	);
	const maxCredits = computed(() =>
		Number(sharedAiEntitlements.value?.maxAiCredits ?? 0),
	);

	const disabledReason = computed(() => {
		if (!isOnline.value) {
			return 'offline';
		}
		if (!sharedAiEntitlements.value) {
			return null;
		}
		if (!hasAiFields.value) {
			return 'backend_outdated';
		}
		if (
			sharedAiEntitlements.value.status === 'expired' ||
			sharedAiEntitlements.value.status === 'cancelled'
		) {
			return 'expired';
		}
		if (remainingCredits.value < cost) {
			return 'no_tokens';
		}
		return null;
	});

	const isAvailable = computed(() => !disabledReason.value);

	const statusMessage = computed(() => {
		if (disabledReason.value === 'offline') {
			return 'Sin conexión a internet — la IA requiere internet';
		}
		if (disabledReason.value === 'backend_outdated') {
			return 'Reinicia o despliega el backend para activar los llamados de IA';
		}
		if (disabledReason.value === 'expired') {
			return 'Suscripción vencida — renueva tu plan para usar la IA';
		}
		if (disabledReason.value === 'no_tokens') {
			return maxCredits.value <= 0
				? 'Tu plan actual no incluye llamados de IA — amplía tu plan'
				: `Sin llamados IA disponibles (0 / ${maxCredits.value} este mes) — amplía tu plan`;
		}
		if (sharedAiEntitlements.value && hasAiFields.value) {
			return `${remainingCredits.value} / ${maxCredits.value} llamados IA disponibles`;
		}
		return 'Requiere internet';
	});

	return {
		isOnline,
		loadingEntitlements,
		remainingCredits,
		maxCredits,
		disabledReason,
		isAvailable,
		statusMessage,
	};
}

function updateEntitlementsFromResponse(data) {
	if (data?.entitlements) {
		sharedAiEntitlements.value = data.entitlements;
	}
	return data;
}

export async function generateMaterialTextWithAi(payload) {
	ensureCloudAuthOnNative();
	const res = await aiHttp.post(`${getAiBaseUrl()}/api/ai/material-text`, payload, {
		headers: authHeaders(),
	});
	return updateEntitlementsFromResponse(res.data);
}

export async function generateImageWithAi(payload) {
	ensureCloudAuthOnNative();
	const res = await aiHttp.post(`${getAiBaseUrl()}/api/ai/generate-image`, payload, {
		headers: authHeaders(),
	});
	return updateEntitlementsFromResponse(res.data);
}

export async function generateActivityInstructionsWithAi(payload) {
	ensureCloudAuthOnNative();
	const res = await aiHttp.post(
		`${getAiBaseUrl()}/api/ai/activity-instructions`,
		payload,
		{ headers: authHeaders() },
	);
	return updateEntitlementsFromResponse(res.data);
}

export async function generateCriteriaWithAi(payload) {
	ensureCloudAuthOnNative();
	const res = await aiHttp.post(`${getAiBaseUrl()}/api/ai/import-criteria`, payload, {
		headers: authHeaders(),
	});
	return updateEntitlementsFromResponse(res.data);
}

export async function generateQuestionsWithAi(payload) {
	ensureCloudAuthOnNative();
	const res = await aiHttp.post(
		`${getAiBaseUrl()}/api/ai/import-questions`,
		payload,
		{ headers: authHeaders() },
	);
	return updateEntitlementsFromResponse(res.data);
}

export async function generateLessonPlanWithAi(payload) {
	ensureCloudAuthOnNative();
	const res = await aiHttp.post(`${getAiBaseUrl()}/api/ai/lesson-plan`, payload, {
		headers: authHeaders(),
	});
	return updateEntitlementsFromResponse(res.data);
}

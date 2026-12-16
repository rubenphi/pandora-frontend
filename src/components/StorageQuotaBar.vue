<template>
	<div v-if="entitlements" class="qz-quota-card">
		<div class="qz-quota-header">
			<div>
				<span class="qz-quota-plan-badge">{{ entitlements.planName }}</span>
				<span
					v-if="entitlements.status === 'grace_period'"
					class="qz-quota-status-warn"
				>
					Período de gracia
				</span>
				<span
					v-else-if="entitlements.status === 'expired'"
					class="qz-quota-status-err"
				>
					Vencido (Solo lectura)
				</span>
			</div>
			<button
				type="button"
				class="qz-btn-outline-sm"
				@click="$emit('open-plans')"
			>
				Ver planes
			</button>
		</div>

		<div v-if="entitlements.maxStorageBytes > 0" class="qz-quota-progress-wrap">
			<div class="qz-quota-labels">
				<span>Almacenamiento en la nube</span>
				<strong>
					{{ usedGb }} GB de {{ maxGb }} GB ({{ entitlements.usagePercent }}%)
				</strong>
			</div>
			<div class="qz-quota-track">
				<div
					class="qz-quota-fill"
					:class="barColorClass"
					:style="{ width: `${Math.min(100, entitlements.usagePercent)}%` }"
				></div>
			</div>
			<div
				v-if="entitlements.usagePercent >= 80"
				class="qz-quota-alert"
				:class="entitlements.usagePercent >= 95 ? 'is-danger' : 'is-warning'"
			>
				<span v-if="entitlements.usagePercent >= 95">
					Espacio casi agotado. Libera años antiguos o amplía tu almacenamiento.
				</span>
				<span v-else>
					Has superado el 80% de tu cuota en la nube.
				</span>
			</div>
			<div class="qz-quota-actions">
				<button
					type="button"
					class="qz-btn-action"
					@click="$emit('cleanup-years')"
				>
					Liberar años antiguos
				</button>
				<button
					type="button"
					class="qz-btn-action is-primary"
					@click="$emit('open-plans')"
				>
					Ampliar espacio
				</button>
			</div>
		</div>

		<div v-else class="qz-quota-local-note">
			<span>Modo local / LAN (0 GB en nube). Tus archivos se guardan localmente.</span>
		</div>
	</div>
</template>

<script>
import { formatBytesToGb } from '../services/subscriptionService';

export default {
	name: 'StorageQuotaBar',
	props: {
		entitlements: {
			type: Object,
			default: null,
		},
	},
	computed: {
		usedGb() {
			return formatBytesToGb(this.entitlements?.usedStorageBytes);
		},
		maxGb() {
			return formatBytesToGb(this.entitlements?.maxStorageBytes);
		},
		barColorClass() {
			const pct = Number(this.entitlements?.usagePercent || 0);
			if (pct >= 95) return 'is-red';
			if (pct >= 75) return 'is-amber';
			return 'is-green';
		},
	},
};
</script>

<style scoped>
.qz-quota-card {
	background: var(--qz-surface, #ffffff);
	border: 1px solid var(--qz-border, #e2e8f0);
	border-radius: 12px;
	padding: 14px 16px;
	margin-bottom: 16px;
}

.qz-quota-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	flex-wrap: wrap;
	margin-bottom: 10px;
}

.qz-quota-plan-badge {
	display: inline-block;
	font-size: 0.85rem;
	font-weight: 700;
	padding: 4px 10px;
	border-radius: 999px;
	background: var(--qz-primary-soft, #e0f2fe);
	color: var(--qz-primary, #0284c7);
}

.qz-quota-status-warn {
	margin-left: 8px;
	font-size: 0.78rem;
	font-weight: 600;
	color: #b45309;
}

.qz-quota-status-err {
	margin-left: 8px;
	font-size: 0.78rem;
	font-weight: 600;
	color: #b91c1c;
}

.qz-quota-labels {
	display: flex;
	justify-content: space-between;
	gap: 8px;
	font-size: 0.85rem;
	margin-bottom: 6px;
	flex-wrap: wrap;
}

.qz-quota-track {
	width: 100%;
	height: 10px;
	background: var(--qz-border, #e2e8f0);
	border-radius: 999px;
	overflow: hidden;
}

.qz-quota-fill {
	height: 100%;
	border-radius: 999px;
	transition: width 0.3s ease;
}

.qz-quota-fill.is-green {
	background: #16a34a;
}

.qz-quota-fill.is-amber {
	background: #d97706;
}

.qz-quota-fill.is-red {
	background: #dc2626;
}

.qz-quota-alert {
	margin-top: 8px;
	padding: 8px 10px;
	border-radius: 8px;
	font-size: 0.82rem;
}

.qz-quota-alert.is-warning {
	background: #fef3c7;
	color: #92400e;
}

.qz-quota-alert.is-danger {
	background: #fee2e2;
	color: #991b1b;
}

.qz-quota-actions {
	display: flex;
	gap: 8px;
	margin-top: 10px;
	flex-wrap: wrap;
}

.qz-btn-outline-sm,
.qz-btn-action {
	min-height: 44px;
	padding: 0 14px;
	border-radius: 8px;
	font-size: 0.85rem;
	font-weight: 600;
	cursor: pointer;
	border: 1px solid var(--qz-border, #cbd5e1);
	background: transparent;
	color: inherit;
}

.qz-btn-action.is-primary {
	background: var(--qz-primary, #0284c7);
	border-color: var(--qz-primary, #0284c7);
	color: #ffffff;
}

.qz-quota-local-note {
	font-size: 0.82rem;
	opacity: 0.85;
}
</style>

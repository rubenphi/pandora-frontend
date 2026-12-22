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

		<div
			v-if="hasAiCreditsInfo"
			class="qz-quota-progress-wrap qz-ai-quota-wrap"
		>
			<div class="qz-quota-labels">
				<span>
					{{
						entitlements.aiCreditsIsOneTime
							? 'Llamados de IA (prueba gratuita)'
							: 'Llamados de IA este mes'
					}}
				</span>
				<strong>
					{{ remainingAi }} disponibles de {{ maxAi }}
				</strong>
			</div>
			<div class="qz-quota-track">
				<div
					class="qz-quota-fill is-purple"
					:style="{ width: `${aiRemainingPercent}%` }"
				></div>
			</div>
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
		hasAiCreditsInfo() {
			const rawMax =
				this.entitlements?.maxAiCredits ??
				this.entitlements?.maxAiCreditsPerMonth;
			return (
				this.entitlements &&
				rawMax !== undefined &&
				rawMax !== null
			);
		},
		maxAi() {
			return Number(
				this.entitlements?.maxAiCredits ??
					this.entitlements?.maxAiCreditsPerMonth ??
					0,
			);
		},
		remainingAi() {
			return Math.max(0, Number(this.entitlements?.remainingAiCredits || 0));
		},
		aiRemainingPercent() {
			if (this.maxAi <= 0) return 0;
			return Math.min(100, Math.round((this.remainingAi / this.maxAi) * 100));
		},
	},
};
</script>

<style scoped>
.qz-quota-card {
	background: var(--qz-color-card-bg, #ffffff);
	color: var(--qz-color-text-main, #0c092a);
	border: 1px solid var(--qz-color-border, #e6e6e6);
	border-radius: 12px;
	padding: 14px 16px;
	margin-bottom: 16px;
}

.qz-ai-quota-wrap {
	margin-top: 12px;
	padding-top: 10px;
	border-top: 1px solid var(--qz-color-border, rgba(106, 90, 224, 0.12));
}

.qz-quota-fill.is-purple {
	background: #6a5ae0;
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
	background: var(--qz-color-purple-light, #e1def9);
	color: var(--qz-color-purple-primary, #6a5ae0);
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
	color: var(--qz-color-text-main, #0c092a);
	margin-bottom: 6px;
	flex-wrap: wrap;
}

.qz-quota-track {
	width: 100%;
	height: 10px;
	background: var(--qz-color-border, #e2e8f0);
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
	border: 1px solid var(--qz-color-border, #cbd5e1);
	background: transparent;
	color: var(--qz-color-text-main, #0c092a);
}

.qz-btn-action.is-primary {
	background: var(--qz-color-purple-primary, #6a5ae0);
	border-color: var(--qz-color-purple-primary, #6a5ae0);
	color: #ffffff;
}

.qz-quota-local-note {
	font-size: 0.82rem;
	color: var(--qz-color-text-muted, #858494);
}

:global(body.dark) .qz-quota-card,
:global(html.dark) .qz-quota-card,
:global(.dark) .qz-quota-card {
	background: var(--qz-color-card-bg, #1d1838);
	color: var(--qz-color-text-main, #f7f7fd);
	border-color: rgba(255, 255, 255, 0.12);
}

:global(body.dark) .qz-quota-plan-badge,
:global(html.dark) .qz-quota-plan-badge,
:global(.dark) .qz-quota-plan-badge {
	background: rgba(140, 126, 248, 0.22);
	color: #c4b5fd;
}

:global(body.dark) .qz-quota-status-warn,
:global(html.dark) .qz-quota-status-warn,
:global(.dark) .qz-quota-status-warn {
	color: #fbbf24;
}

:global(body.dark) .qz-quota-status-err,
:global(html.dark) .qz-quota-status-err,
:global(.dark) .qz-quota-status-err {
	color: #f87171;
}

:global(body.dark) .qz-quota-track,
:global(html.dark) .qz-quota-track,
:global(.dark) .qz-quota-track {
	background: rgba(255, 255, 255, 0.12);
}

:global(body.dark) .qz-quota-alert.is-warning,
:global(html.dark) .qz-quota-alert.is-warning,
:global(.dark) .qz-quota-alert.is-warning {
	background: rgba(245, 158, 11, 0.16);
	color: #fcd34d;
}

:global(body.dark) .qz-quota-alert.is-danger,
:global(html.dark) .qz-quota-alert.is-danger,
:global(.dark) .qz-quota-alert.is-danger {
	background: rgba(239, 68, 68, 0.16);
	color: #fca5a5;
}

:global(body.dark) .qz-btn-outline-sm,
:global(html.dark) .qz-btn-outline-sm,
:global(.dark) .qz-btn-outline-sm,
:global(body.dark) .qz-btn-action:not(.is-primary),
:global(html.dark) .qz-btn-action:not(.is-primary),
:global(.dark) .qz-btn-action:not(.is-primary) {
	border-color: rgba(255, 255, 255, 0.16);
	color: var(--qz-color-text-main, #f7f7fd);
}

@media (prefers-color-scheme: dark) {
	:global(body:not(.light)) .qz-quota-card {
		background: var(--qz-color-card-bg, #1d1838);
		color: var(--qz-color-text-main, #f7f7fd);
		border-color: rgba(255, 255, 255, 0.12);
	}

	:global(body:not(.light)) .qz-quota-plan-badge {
		background: rgba(140, 126, 248, 0.22);
		color: #c4b5fd;
	}

	:global(body:not(.light)) .qz-quota-status-warn {
		color: #fbbf24;
	}

	:global(body:not(.light)) .qz-quota-status-err {
		color: #f87171;
	}

	:global(body:not(.light)) .qz-quota-track {
		background: rgba(255, 255, 255, 0.12);
	}

	:global(body:not(.light)) .qz-quota-alert.is-warning {
		background: rgba(245, 158, 11, 0.16);
		color: #fcd34d;
	}

	:global(body:not(.light)) .qz-quota-alert.is-danger {
		background: rgba(239, 68, 68, 0.16);
		color: #fca5a5;
	}

	:global(body:not(.light)) .qz-btn-outline-sm,
	:global(body:not(.light)) .qz-btn-action:not(.is-primary) {
		border-color: rgba(255, 255, 255, 0.16);
		color: var(--qz-color-text-main, #f7f7fd);
	}
}
</style>

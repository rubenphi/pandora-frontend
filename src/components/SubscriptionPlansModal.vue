<template>
	<div v-if="visible" class="qz-plans-backdrop" @click.self="$emit('close')">
		<div class="qz-plans-modal">
			<div class="qz-plans-modal-header">
				<div>
					<h3>Planes y Suscripción Pandora</h3>
					<p class="qz-plans-subtitle">
						Elige el plan ideal para tu modalidad (Local, Nube o Institución).
					</p>
				</div>
				<button type="button" class="qz-plans-close" @click="$emit('close')">
					Cerrar
				</button>
			</div>

			<div v-if="loading" class="qz-plans-loading">Cargando catálogo...</div>

			<div v-else class="qz-plans-grid">
				<div
					v-for="plan in plans"
					:key="plan.code"
					class="qz-plan-card"
					:class="{ 'is-current': currentPlanCode === plan.code }"
				>
					<div class="qz-plan-title-row">
						<h4>{{ plan.name }}</h4>
						<span v-if="currentPlanCode === plan.code" class="qz-plan-current">
							Actual
						</span>
					</div>
					<p class="qz-plan-desc">{{ plan.description }}</p>
					<div class="qz-plan-price">
						<strong>{{ formatCop(plan.priceMonthlyCop) }}</strong>
						<span>/ mes</span>
					</div>
					<ul class="qz-plan-features">
						<li>Sync Nube: {{ plan.allowCloudSync ? 'Sí' : 'No' }}</li>
						<li>Servidor LAN: {{ plan.allowLanServer ? 'Sí' : 'No' }}</li>
						<li>
							Docentes:
							{{ plan.maxTeachers === null ? 'Ilimitados' : plan.maxTeachers }}
						</li>
						<li>
							Nube:
							{{
								plan.maxStorageBytes > 0
									? `${formatGb(plan.maxStorageBytes)} GB`
									: '0 GB (Local)'
							}}
						</li>
					</ul>
				</div>
			</div>
		</div>
	</div>
</template>

<script>
import {
	formatBytesToGb,
	formatCop,
	getSubscriptionCatalog,
} from '../services/subscriptionService';

export default {
	name: 'SubscriptionPlansModal',
	props: {
		visible: {
			type: Boolean,
			default: false,
		},
		currentPlanCode: {
			type: String,
			default: '',
		},
	},
	data() {
		return {
			plans: [],
			loading: false,
		};
	},
	watch: {
		visible(val) {
			if (val && this.plans.length === 0) {
				this.loadCatalog();
			}
		},
	},
	methods: {
		formatCop,
		formatGb: formatBytesToGb,
		async loadCatalog() {
			this.loading = true;
			try {
				this.plans = await getSubscriptionCatalog();
			} catch (err) {
				console.error('Error cargando catálogo de planes:', err);
			} finally {
				this.loading = false;
			}
		},
	},
};
</script>

<style scoped>
.qz-plans-backdrop {
	position: fixed;
	inset: 0;
	background: rgba(15, 23, 42, 0.6);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 12px;
	z-index: 2000;
}

.qz-plans-modal {
	background: var(--qz-surface, #ffffff);
	color: var(--qz-text, #0f172a);
	border-radius: 14px;
	width: 100%;
	max-width: 960px;
	max-height: 90vh;
	overflow-y: auto;
	padding: 18px;
	box-sizing: border-box;
}

.qz-plans-modal-header {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	gap: 12px;
	margin-bottom: 16px;
}

.qz-plans-subtitle {
	margin: 4px 0 0;
	font-size: 0.88rem;
	opacity: 0.8;
}

.qz-plans-close {
	min-height: 44px;
	padding: 0 14px;
	border-radius: 8px;
	border: 1px solid var(--qz-border, #cbd5e1);
	background: transparent;
	color: inherit;
	font-weight: 600;
	cursor: pointer;
}

.qz-plans-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
	gap: 12px;
}

.qz-plan-card {
	border: 1px solid var(--qz-border, #e2e8f0);
	border-radius: 12px;
	padding: 14px;
	display: flex;
	flex-direction: column;
	gap: 8px;
}

.qz-plan-card.is-current {
	border-color: var(--qz-primary, #0284c7);
	box-shadow: 0 0 0 1px var(--qz-primary, #0284c7);
}

.qz-plan-title-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: 6px;
}

.qz-plan-title-row h4 {
	margin: 0;
	font-size: 1rem;
}

.qz-plan-current {
	font-size: 0.75rem;
	font-weight: 700;
	padding: 2px 8px;
	border-radius: 999px;
	background: var(--qz-primary, #0284c7);
	color: #ffffff;
}

.qz-plan-desc {
	margin: 0;
	font-size: 0.82rem;
	opacity: 0.85;
}

.qz-plan-price {
	font-size: 1.15rem;
}

.qz-plan-price span {
	font-size: 0.82rem;
	opacity: 0.75;
}

.qz-plan-features {
	margin: 0;
	padding-left: 18px;
	font-size: 0.82rem;
	display: flex;
	flex-direction: column;
	gap: 4px;
}
</style>

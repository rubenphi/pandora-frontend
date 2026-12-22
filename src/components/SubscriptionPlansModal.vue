<template>
	<ion-modal
		:is-open="visible"
		class="qz-plans-modal-overlay"
		@didDismiss="$emit('close')"
	>
		<div class="qz-modal-sheet qz-plans-modal">
			<div class="qz-modal-top-bar">
				<div class="qz-modal-header-info">
					<div class="qz-modal-header-icon">
						<ion-icon :icon="layersOutline"></ion-icon>
					</div>
					<div>
						<span class="qz-modal-tag">SUSCRIPCIÓN</span>
						<h2 class="qz-modal-title">Planes Pandora</h2>
						<p class="qz-modal-desc">
							Elige el plan ideal para tu modalidad (Local, Nube o Institución).
						</p>
					</div>
				</div>
				<button
					type="button"
					class="qz-modal-close-btn"
					aria-label="Cerrar modal"
					@click="$emit('close')"
				>
					<ion-icon :icon="closeOutline"></ion-icon>
				</button>
			</div>

			<div class="qz-modal-body-scroll qz-plans-body">
				<div v-if="loading" class="qz-plans-loading">Cargando catálogo...</div>

				<template v-else>
					<div
						class="qz-plans-controls-row"
					>
						<div
							class="qz-plans-tabs"
							role="tablist"
							aria-label="Tipo de uso de los planes"
						>
							<button
								type="button"
								role="tab"
								:aria-selected="activeTab === 'personal'"
								class="qz-plans-tab"
								:class="{ 'is-active': activeTab === 'personal' }"
								@click="activeTab = 'personal'"
							>
								<span>Uso personal</span>
								<span class="qz-plans-tab-count">{{ personalPlans.length }}</span>
							</button>
							<button
								type="button"
								role="tab"
								:aria-selected="activeTab === 'institutional'"
								class="qz-plans-tab"
								:class="{ 'is-active': activeTab === 'institutional' }"
								@click="activeTab = 'institutional'"
							>
								<span>Uso institucional</span>
								<span class="qz-plans-tab-count">{{ institutionalPlans.length }}</span>
							</button>
						</div>

						<div
							class="qz-billing-cycle-toggle"
							role="group"
							aria-label="Periodicidad de pago"
						>
							<button
								type="button"
								class="qz-cycle-btn"
								:class="{ 'is-active': billingCycle === 'monthly' }"
								@click="billingCycle = 'monthly'"
							>
								Mensual
							</button>
							<button
								type="button"
								class="qz-cycle-btn"
								:class="{ 'is-active': billingCycle === 'yearly' }"
								@click="billingCycle = 'yearly'"
							>
								Anual
								<span class="qz-cycle-save-pill">Ahorra</span>
							</button>
						</div>
					</div>

					<p class="qz-plans-tab-hint">
						{{
							activeTab === 'personal'
								? 'Planes individuales para un solo docente en su dispositivo o nube.'
								: 'Planes para colegios, redes locales (LAN) y equipos con múltiples docentes.'
						}}
					</p>

					<div class="qz-promo-box">
						<div class="qz-promo-header">
							<strong>¿Tienes un código promocional o de Beta Tester?</strong>
							<span>Cambia de 6 meses a 1 año o activa meses de obsequio.</span>
						</div>
						<div class="qz-promo-form">
							<input
								v-model.trim="promoCode"
								type="text"
								class="qz-promo-input"
								placeholder="Ej. TEKEBETA2026"
								maxlength="50"
								:disabled="redeemingPromo"
								@keyup.enter="handleRedeemPromo"
							/>
							<button
								type="button"
								class="qz-promo-btn"
								:disabled="redeemingPromo || !promoCode"
								@click="handleRedeemPromo"
							>
								{{ redeemingPromo ? 'Canjeando...' : 'Canjear' }}
							</button>
						</div>
						<p v-if="promoFeedback.message" class="qz-promo-feedback" :class="promoFeedback.type">
							{{ promoFeedback.message }}
						</p>
					</div>

					<p v-if="checkoutFeedback.message" class="qz-checkout-feedback" :class="checkoutFeedback.type">
						{{ checkoutFeedback.message }}
					</p>

					<div class="qz-plans-grid">
						<div
							v-for="plan in visiblePlans"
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
								<strong>{{ formatCop(getPlanPrice(plan)) }}</strong>
								<span>{{ billingCycle === 'yearly' ? '/ año' : '/ mes' }}</span>
								<span v-if="getAnnualSavings(plan) > 0" class="qz-plan-savings">
									Ahorras {{ formatCop(getAnnualSavings(plan)) }}
								</span>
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
								<li>
									Llamados IA: {{ formatAiCredits(plan) }}
								</li>
							</ul>
							<button
								v-if="plan.priceMonthlyCop > 0"
								type="button"
								class="qz-plan-select-btn"
								:disabled="processingPlanCode === plan.code"
								@click="handleSelectPlan(plan)"
							>
								{{ getPlanButtonLabel(plan) }}
							</button>
						</div>
					</div>
				</template>
			</div>
		</div>
	</ion-modal>
</template>

<script>
import { IonModal, IonIcon } from '@ionic/vue';
import { closeOutline, layersOutline } from 'ionicons/icons';
import {
	createWompiCheckout,
	formatBytesToGb,
	formatCop,
	getSubscriptionCatalog,
	isNativeAndroidApp,
	redeemPromoCode,
} from '../services/subscriptionService';

export default {
	name: 'SubscriptionPlansModal',
	components: {
		IonModal,
		IonIcon,
	},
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
	emits: ['close', 'updated'],
	setup() {
		return {
			closeOutline,
			layersOutline,
		};
	},
	data() {
		return {
			plans: [],
			loading: false,
			activeTab: 'personal',
			billingCycle: 'monthly',
			promoCode: '',
			redeemingPromo: false,
			promoFeedback: { type: '', message: '' },
			processingPlanCode: '',
			checkoutFeedback: { type: '', message: '' },
			isAndroid: isNativeAndroidApp(),
		};
	},
	computed: {
		personalPlans() {
			return this.plans.filter((p) => p.maxTeachers === 1);
		},
		institutionalPlans() {
			return this.plans.filter((p) => p.maxTeachers !== 1);
		},
		visiblePlans() {
			return this.activeTab === 'personal'
				? this.personalPlans
				: this.institutionalPlans;
		},
	},
	watch: {
		visible(val) {
			if (val) {
				if (this.plans.length === 0) {
					this.loadCatalog();
				} else {
					this.syncDefaultTab();
				}
			}
		},
	},
	methods: {
		formatCop,
		formatGb: formatBytesToGb,
		formatAiCredits(plan) {
			const credits = Number(plan?.maxAiCreditsPerMonth || 0);
			if (credits <= 0) return 'No incluido';
			if (plan?.aiCreditsIsOneTime) {
				return `${credits.toLocaleString()} (bono único)`;
			}
			return `${credits.toLocaleString()} / mes`;
		},
		getPlanPrice(plan) {
			return this.billingCycle === 'yearly'
				? plan.priceYearlyCop
				: plan.priceMonthlyCop;
		},
		getAnnualSavings(plan) {
			if (this.billingCycle !== 'yearly') return 0;
			const fullYear = Number(plan.priceMonthlyCop || 0) * 12;
			const yearly = Number(plan.priceYearlyCop || 0);
			return fullYear > yearly ? fullYear - yearly : 0;
		},
		getPlanButtonLabel(plan) {
			if (this.processingPlanCode === plan.code) {
				return 'Procesando...';
			}
			if (plan.isAddon) {
				return this.isAndroid ? 'Comprar con Google Play' : 'Ampliar espacio';
			}
			if (this.currentPlanCode === plan.code) {
				return this.isAndroid ? 'Renovar en Google Play' : 'Renovar plan';
			}
			return this.isAndroid ? 'Suscribirme con Google Play' : 'Suscribirme (PSE / Nequi / Tarjeta)';
		},
		async handleRedeemPromo() {
			if (!this.promoCode || this.redeemingPromo) return;
			this.redeemingPromo = true;
			this.promoFeedback = { type: '', message: '' };
			try {
				const res = await redeemPromoCode(this.promoCode);
				const r = res?.redemption;
				this.promoFeedback = {
					type: 'is-success',
					message: r
						? `Código ${r.code} aplicado: ${r.planName} por ${r.durationMonths} mes(es).`
						: 'Código promocional aplicado correctamente.',
				};
				this.promoCode = '';
				if (res?.entitlements) {
					this.$emit('updated', res.entitlements);
				}
			} catch (err) {
				this.promoFeedback = {
					type: 'is-error',
					message:
						err?.response?.data?.message ||
						'No se pudo canjear el código promocional.',
				};
			} finally {
				this.redeemingPromo = false;
			}
		},
		async handleSelectPlan(plan) {
			this.checkoutFeedback = { type: '', message: '' };
			if (this.isAndroid) {
				// En Android (Google Play) nunca redirigir a pasarelas externas por política de Play Store.
				this.checkoutFeedback = {
					type: 'is-info',
					message:
						'Las compras dentro de la app Android se procesan con Google Play Billing (incluye Nequi, Efecty y tarjetas) una vez habilitados los productos en Play Console.',
				};
				return;
			}
			this.processingPlanCode = plan.code;
			try {
				const checkout = await createWompiCheckout({
					planCode: plan.code,
					billingCycle: this.billingCycle,
					redirectUrl: window.location.href.split('?')[0],
				});
				if (checkout?.configured && checkout?.checkoutUrl) {
					window.location.href = checkout.checkoutUrl;
					return;
				}
				this.checkoutFeedback = {
					type: 'is-info',
					message: `Orden ${checkout.reference} creada (${formatCop(checkout.amountCop)} COP). Configura WOMPI_PUBLIC_KEY y WOMPI_INTEGRITY_SECRET en el servidor para abrir el checkout de PSE/Nequi/Tarjeta.`,
				};
			} catch (err) {
				this.checkoutFeedback = {
					type: 'is-error',
					message:
						err?.response?.data?.message ||
						'No se pudo iniciar el proceso de pago.',
				};
			} finally {
				this.processingPlanCode = '';
			}
		},
		syncDefaultTab() {
			if (!this.currentPlanCode || this.plans.length === 0) return;
			const current = this.plans.find((p) => p.code === this.currentPlanCode);
			if (current) {
				this.activeTab = current.maxTeachers === 1 ? 'personal' : 'institutional';
			}
		},
		async loadCatalog() {
			this.loading = true;
			try {
				this.plans = await getSubscriptionCatalog();
				this.syncDefaultTab();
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
ion-modal.qz-plans-modal-overlay {
	--width: min(860px, 94vw);
	--height: auto;
	--max-height: 88vh;
	--border-radius: 28px;
	--overflow: hidden;
	--box-shadow: 0 24px 48px rgba(12, 9, 42, 0.22);
}

ion-modal.qz-plans-modal-overlay::part(content) {
	border-radius: 28px;
	overflow: hidden;
}

.qz-plans-modal {
	background: var(--qz-color-card-bg, #ffffff);
	color: var(--qz-color-text-main, #0c092a);
	font-family: var(--qz-font-family, "Rubik", sans-serif);
	width: 100%;
	max-height: 88vh;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}

.qz-plans-modal .qz-modal-top-bar {
	padding: 18px 20px;
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 12px;
	border-bottom: 1px solid rgba(106, 90, 224, 0.12);
	background: var(--qz-color-card-bg, #ffffff);
	flex-shrink: 0;
}

.qz-plans-modal .qz-modal-header-info {
	display: flex;
	align-items: flex-start;
	gap: 12px;
	min-width: 0;
}

.qz-plans-modal .qz-modal-header-icon {
	width: 40px;
	height: 40px;
	border-radius: 13px;
	background: var(--qz-color-purple-light, #e1def9);
	color: var(--qz-color-purple-primary, #6a5ae0);
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 20px;
	flex-shrink: 0;
}

.qz-plans-modal .qz-modal-tag {
	display: inline-block;
	font-size: 10px;
	font-weight: 800;
	letter-spacing: 0.9px;
	color: var(--ion-color-primary, #6a5ae0);
	background: var(--qz-color-purple-bg, #efeefc);
	padding: 3px 9px;
	border-radius: 9999px;
	margin-bottom: 5px;
}

.qz-plans-modal .qz-modal-title {
	margin: 0 0 3px;
	font-size: 17px;
	font-weight: 800;
	color: var(--qz-color-text-main, #0c092a);
}

.qz-plans-modal .qz-modal-desc {
	margin: 0;
	font-size: 12.5px;
	line-height: 1.4;
	color: var(--qz-color-text-muted, #858494);
}

.qz-plans-modal .qz-modal-close-btn {
	width: 34px;
	height: 34px;
	border-radius: 50%;
	border: 1.5px solid rgba(106, 90, 224, 0.18);
	background: var(--qz-color-purple-bg, #efeefc);
	color: var(--ion-color-primary, #6a5ae0);
	display: inline-flex;
	align-items: center;
	justify-content: center;
	font-size: 18px;
	cursor: pointer;
	flex-shrink: 0;
}

.qz-plans-body {
	flex: 1;
	min-height: 0;
	overflow-y: auto;
	-webkit-overflow-scrolling: touch;
	padding: 18px 20px;
	background: var(--qz-color-purple-bg, #efeefc);
}

.qz-plans-loading {
	text-align: center;
	padding: 28px 12px;
	font-size: 0.9rem;
	color: var(--qz-color-text-muted, #858494);
}

.qz-plans-tabs {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 6px;
	padding: 5px;
	border-radius: 14px;
	background: rgba(106, 90, 224, 0.08);
	border: 1px solid rgba(106, 90, 224, 0.14);
	margin-bottom: 10px;
}

.qz-plans-tab {
	min-height: 40px;
	padding: 6px 10px;
	border: none;
	border-radius: 10px;
	background: transparent;
	color: var(--qz-color-text-muted, #6a687a);
	font-family: inherit;
	font-size: 0.84rem;
	font-weight: 700;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 6px;
	cursor: pointer;
	transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.qz-plans-tab.is-active {
	background: var(--qz-color-card-bg, #ffffff);
	color: var(--qz-color-purple-primary, #6a5ae0);
	box-shadow: 0 3px 10px rgba(12, 9, 42, 0.08);
}

.qz-plans-tab-count {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	min-width: 20px;
	height: 20px;
	padding: 0 6px;
	border-radius: 999px;
	font-size: 0.72rem;
	font-weight: 800;
	background: rgba(106, 90, 224, 0.12);
	color: var(--qz-color-purple-primary, #6a5ae0);
}

.qz-plans-tab-hint {
	margin: 0 0 12px;
	font-size: 0.8rem;
	line-height: 1.35;
	color: var(--qz-color-text-muted, #858494);
}

.qz-plans-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
	gap: 12px;
}

.qz-plan-card {
	background: var(--qz-color-card-bg, #ffffff);
	border: 1px solid var(--qz-color-border, #e6e6e6);
	border-radius: 14px;
	padding: 14px;
	display: flex;
	flex-direction: column;
	gap: 8px;
	min-width: 0;
}

.qz-plan-card.is-current {
	border-color: var(--qz-color-purple-primary, #6a5ae0);
	box-shadow: 0 0 0 1px var(--qz-color-purple-primary, #6a5ae0);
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
	font-weight: 700;
	color: var(--qz-color-text-main, #0c092a);
}

.qz-plan-current {
	font-size: 0.72rem;
	font-weight: 700;
	padding: 2px 9px;
	border-radius: 999px;
	background: var(--qz-color-purple-primary, #6a5ae0);
	color: #ffffff;
	flex-shrink: 0;
}

.qz-plan-desc {
	margin: 0;
	font-size: 0.82rem;
	line-height: 1.4;
	color: var(--qz-color-text-muted, #858494);
}

.qz-plan-price {
	font-size: 1.15rem;
	color: var(--qz-color-text-main, #0c092a);
}

.qz-plan-price span {
	font-size: 0.82rem;
	color: var(--qz-color-text-muted, #858494);
}

.qz-plan-features {
	margin: 0;
	padding-left: 18px;
	font-size: 0.82rem;
	color: var(--qz-color-text-main, #0c092a);
	display: flex;
	flex-direction: column;
	gap: 4px;
}

@media (max-width: 600px) {
	ion-modal.qz-plans-modal-overlay {
		--width: 94%;
		--max-width: 94%;
		--max-height: 92vh;
		--border-radius: 22px;
	}

	ion-modal.qz-plans-modal-overlay::part(content) {
		border-radius: 22px;
	}

	.qz-plans-modal {
		max-height: 92vh;
	}

	.qz-plans-grid {
		grid-template-columns: 1fr;
		gap: 10px;
	}

	.qz-plan-card {
		padding: 12px;
	}
}

:global(body.dark) .qz-plans-modal,
:global(html.dark) .qz-plans-modal,
:global(.dark) .qz-plans-modal,
:global(body.dark) .qz-plans-modal .qz-modal-top-bar,
:global(html.dark) .qz-plans-modal .qz-modal-top-bar,
:global(.dark) .qz-plans-modal .qz-modal-top-bar {
	background: #1d1838;
	border-color: rgba(255, 255, 255, 0.1);
	color: #f7f7fd;
}

:global(body.dark) .qz-plans-modal .qz-modal-header-icon,
:global(html.dark) .qz-plans-modal .qz-modal-header-icon,
:global(.dark) .qz-plans-modal .qz-modal-header-icon {
	background: rgba(140, 126, 248, 0.2);
	color: #c4b5fd;
}

:global(body.dark) .qz-plans-modal .qz-modal-tag,
:global(html.dark) .qz-plans-modal .qz-modal-tag,
:global(.dark) .qz-plans-modal .qz-modal-tag {
	background: rgba(140, 126, 248, 0.22);
	color: #c4b5fd;
}

:global(body.dark) .qz-plans-modal .qz-modal-title,
:global(html.dark) .qz-plans-modal .qz-modal-title,
:global(.dark) .qz-plans-modal .qz-modal-title,
:global(body.dark) .qz-plan-title-row h4,
:global(html.dark) .qz-plan-title-row h4,
:global(.dark) .qz-plan-title-row h4,
:global(body.dark) .qz-plan-price,
:global(html.dark) .qz-plan-price,
:global(.dark) .qz-plan-price,
:global(body.dark) .qz-plan-features,
:global(html.dark) .qz-plan-features,
:global(.dark) .qz-plan-features {
	color: #f7f7fd;
}

:global(body.dark) .qz-plans-modal .qz-modal-desc,
:global(html.dark) .qz-plans-modal .qz-modal-desc,
:global(.dark) .qz-plans-modal .qz-modal-desc,
:global(body.dark) .qz-plan-desc,
:global(html.dark) .qz-plan-desc,
:global(.dark) .qz-plan-desc,
:global(body.dark) .qz-plan-price span,
:global(html.dark) .qz-plan-price span,
:global(.dark) .qz-plan-price span,
:global(body.dark) .qz-plans-loading,
:global(html.dark) .qz-plans-loading,
:global(.dark) .qz-plans-loading {
	color: #9e9bb8;
}

:global(body.dark) .qz-plans-modal .qz-modal-close-btn,
:global(html.dark) .qz-plans-modal .qz-modal-close-btn,
:global(.dark) .qz-plans-modal .qz-modal-close-btn {
	background: rgba(140, 126, 248, 0.16);
	border-color: rgba(140, 126, 248, 0.28);
	color: #c4b5fd;
}

:global(body.dark) .qz-plans-body,
:global(html.dark) .qz-plans-body,
:global(.dark) .qz-plans-body {
	background: #120f24;
}

:global(body.dark) .qz-plans-tabs,
:global(html.dark) .qz-plans-tabs,
:global(.dark) .qz-plans-tabs {
	background: rgba(255, 255, 255, 0.05);
	border-color: rgba(255, 255, 255, 0.12);
}

:global(body.dark) .qz-plans-tab,
:global(html.dark) .qz-plans-tab,
:global(.dark) .qz-plans-tab {
	color: #9e9bb8;
}

:global(body.dark) .qz-plans-tab.is-active,
:global(html.dark) .qz-plans-tab.is-active,
:global(.dark) .qz-plans-tab.is-active {
	background: #2b2352;
	color: #c4b5fd;
	box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
}

:global(body.dark) .qz-plans-tab-count,
:global(html.dark) .qz-plans-tab-count,
:global(.dark) .qz-plans-tab-count {
	background: rgba(140, 126, 248, 0.22);
	color: #c4b5fd;
}

:global(body.dark) .qz-plans-tab-hint,
:global(html.dark) .qz-plans-tab-hint,
:global(.dark) .qz-plans-tab-hint {
	color: #9e9bb8;
}

:global(body.dark) .qz-plan-card,
:global(html.dark) .qz-plan-card,
:global(.dark) .qz-plan-card {
	background: #1d1838;
	border-color: rgba(255, 255, 255, 0.1);
}

:global(body.dark) .qz-plan-card.is-current,
:global(html.dark) .qz-plan-card.is-current,
:global(.dark) .qz-plan-card.is-current {
	border-color: #7c6ef2;
	box-shadow: 0 0 0 1px #7c6ef2;
}

@media (prefers-color-scheme: dark) {
	:global(body:not(.light)) .qz-plans-modal,
	:global(body:not(.light)) .qz-plans-modal .qz-modal-top-bar {
		background: #1d1838;
		border-color: rgba(255, 255, 255, 0.1);
		color: #f7f7fd;
	}

	:global(body:not(.light)) .qz-plans-modal .qz-modal-header-icon {
		background: rgba(140, 126, 248, 0.2);
		color: #c4b5fd;
	}

	:global(body:not(.light)) .qz-plans-modal .qz-modal-tag {
		background: rgba(140, 126, 248, 0.22);
		color: #c4b5fd;
	}

	:global(body:not(.light)) .qz-plans-modal .qz-modal-title,
	:global(body:not(.light)) .qz-plan-title-row h4,
	:global(body:not(.light)) .qz-plan-price,
	:global(body:not(.light)) .qz-plan-features {
		color: #f7f7fd;
	}

	:global(body:not(.light)) .qz-plans-modal .qz-modal-desc,
	:global(body:not(.light)) .qz-plan-desc,
	:global(body:not(.light)) .qz-plan-price span,
	:global(body:not(.light)) .qz-plans-loading {
		color: #9e9bb8;
	}

	:global(body:not(.light)) .qz-plans-modal .qz-modal-close-btn {
		background: rgba(140, 126, 248, 0.16);
		border-color: rgba(140, 126, 248, 0.28);
		color: #c4b5fd;
	}

	:global(body:not(.light)) .qz-plans-body {
		background: #120f24;
	}

	:global(body:not(.light)) .qz-plans-tabs {
		background: rgba(255, 255, 255, 0.05);
		border-color: rgba(255, 255, 255, 0.12);
	}

	:global(body:not(.light)) .qz-plans-tab {
		color: #9e9bb8;
	}

	:global(body:not(.light)) .qz-plans-tab.is-active {
		background: #2b2352;
		color: #c4b5fd;
		box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
	}

	:global(body:not(.light)) .qz-plans-tab-count {
		background: rgba(140, 126, 248, 0.22);
		color: #c4b5fd;
	}

	:global(body:not(.light)) .qz-plans-tab-hint {
		color: #9e9bb8;
	}

	:global(body:not(.light)) .qz-plan-card {
		background: #1d1838;
		border-color: rgba(255, 255, 255, 0.1);
	}

	:global(body:not(.light)) .qz-plan-card.is-current {
		border-color: #7c6ef2;
		box-shadow: 0 0 0 1px #7c6ef2;
	}
}

.qz-plans-controls-row {
	display: flex;
	flex-direction: column;
	gap: 8px;
	margin-bottom: 10px;
}

.qz-plans-controls-row .qz-plans-tabs {
	margin-bottom: 0;
}

.qz-billing-cycle-toggle {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 6px;
	padding: 4px;
	border-radius: 12px;
	background: rgba(106, 90, 224, 0.08);
	border: 1px solid rgba(106, 90, 224, 0.14);
}

.qz-cycle-btn {
	min-height: 36px;
	padding: 5px 10px;
	border: none;
	border-radius: 9px;
	background: transparent;
	color: var(--qz-color-text-muted, #6a687a);
	font-family: inherit;
	font-size: 0.82rem;
	font-weight: 700;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 6px;
	cursor: pointer;
}

.qz-cycle-btn.is-active {
	background: var(--qz-color-card-bg, #ffffff);
	color: var(--qz-color-purple-primary, #6a5ae0);
	box-shadow: 0 2px 8px rgba(12, 9, 42, 0.08);
}

.qz-cycle-save-pill {
	font-size: 0.68rem;
	font-weight: 800;
	padding: 2px 7px;
	border-radius: 999px;
	background: #dcfce7;
	color: #15803d;
}

.qz-promo-box {
	background: var(--qz-color-card-bg, #ffffff);
	border: 1px dashed rgba(106, 90, 224, 0.35);
	border-radius: 14px;
	padding: 12px 14px;
	margin-bottom: 12px;
}

.qz-promo-header {
	display: flex;
	flex-direction: column;
	gap: 2px;
	margin-bottom: 8px;
}

.qz-promo-header strong {
	font-size: 0.86rem;
	color: var(--qz-color-text-main, #0c092a);
}

.qz-promo-header span {
	font-size: 0.78rem;
	color: var(--qz-color-text-muted, #858494);
}

.qz-promo-form {
	display: flex;
	gap: 8px;
}

.qz-promo-input {
	flex: 1;
	min-width: 0;
	min-height: 40px;
	padding: 0 12px;
	border-radius: 10px;
	border: 1px solid var(--qz-color-border, #d8d6e8);
	background: var(--qz-color-purple-bg, #f7f6fd);
	color: var(--qz-color-text-main, #0c092a);
	font-family: inherit;
	font-size: 0.88rem;
	font-weight: 600;
	text-transform: uppercase;
}

.qz-promo-btn {
	min-height: 40px;
	padding: 0 16px;
	border: none;
	border-radius: 10px;
	background: var(--qz-color-purple-primary, #6a5ae0);
	color: #ffffff;
	font-family: inherit;
	font-size: 0.84rem;
	font-weight: 700;
	cursor: pointer;
	flex-shrink: 0;
}

.qz-promo-btn:disabled {
	opacity: 0.55;
	cursor: not-allowed;
}

.qz-promo-feedback,
.qz-checkout-feedback {
	margin: 8px 0 10px;
	padding: 8px 12px;
	border-radius: 10px;
	font-size: 0.82rem;
	line-height: 1.35;
}

.qz-promo-feedback.is-success {
	background: #dcfce7;
	color: #166534;
}

.qz-promo-feedback.is-error,
.qz-checkout-feedback.is-error {
	background: #fee2e2;
	color: #991b1b;
}

.qz-checkout-feedback.is-info {
	background: #e0e7ff;
	color: #3730a3;
}

.qz-plan-savings {
	display: inline-block;
	margin-left: 6px;
	font-size: 0.72rem;
	font-weight: 700;
	padding: 2px 7px;
	border-radius: 999px;
	background: #dcfce7;
	color: #15803d;
}

.qz-plan-select-btn {
	margin-top: auto;
	min-height: 44px;
	padding: 8px 12px;
	border: none;
	border-radius: 10px;
	background: var(--qz-color-purple-primary, #6a5ae0);
	color: #ffffff;
	font-family: inherit;
	font-size: 0.84rem;
	font-weight: 700;
	cursor: pointer;
}

.qz-plan-select-btn:disabled {
	opacity: 0.6;
	cursor: not-allowed;
}

:global(body.dark) .qz-promo-box,
:global(html.dark) .qz-promo-box,
:global(.dark) .qz-promo-box {
	background: #1d1838;
	border-color: rgba(140, 126, 248, 0.35);
}

:global(body.dark) .qz-promo-header strong,
:global(html.dark) .qz-promo-header strong,
:global(.dark) .qz-promo-header strong {
	color: #f7f7fd;
}

:global(body.dark) .qz-promo-input,
:global(html.dark) .qz-promo-input,
:global(.dark) .qz-promo-input {
	background: #120f24;
	border-color: rgba(255, 255, 255, 0.16);
	color: #f7f7fd;
}

:global(body.dark) .qz-billing-cycle-toggle,
:global(html.dark) .qz-billing-cycle-toggle,
:global(.dark) .qz-billing-cycle-toggle {
	background: rgba(255, 255, 255, 0.05);
	border-color: rgba(255, 255, 255, 0.12);
}

:global(body.dark) .qz-cycle-btn.is-active,
:global(html.dark) .qz-cycle-btn.is-active,
:global(.dark) .qz-cycle-btn.is-active {
	background: #2b2352;
	color: #c4b5fd;
}

.qz-nequi-box {
	background: var(--qz-color-card-bg, #ffffff);
	border: 1.5px solid #da0081;
	border-radius: 14px;
	padding: 12px 14px;
	margin-bottom: 12px;
}

.qz-nequi-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	flex-wrap: wrap;
	gap: 6px;
	margin-bottom: 8px;
	font-size: 0.85rem;
}

.qz-nequi-cancel-btn {
	min-height: 40px;
	padding: 0 12px;
	border-radius: 10px;
	border: 1px solid var(--qz-color-border, #d8d6e8);
	background: transparent;
	color: var(--qz-color-text-muted, #6a687a);
	font-family: inherit;
	font-size: 0.82rem;
	font-weight: 600;
	cursor: pointer;
}

.qz-nequi-pending-row {
	display: flex;
	flex-direction: column;
	gap: 8px;
	font-size: 0.82rem;
}

.qz-nequi-pending-actions {
	display: flex;
	gap: 8px;
	flex-wrap: wrap;
}

:global(body.dark) .qz-nequi-box,
:global(html.dark) .qz-nequi-box,
:global(.dark) .qz-nequi-box {
	background: #1d1838;
	color: #f7f7fd;
}
</style>

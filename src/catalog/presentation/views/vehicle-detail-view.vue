<template>
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
    <!-- Loading State (2-Column Skeleton) -->
    <div v-if="catalogStore.isLoading" aria-busy="true" class="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div class="lg:col-span-7 space-y-4">
        <Skeleton width="100%" height="24rem" borderRadius="16px" />
        <div class="grid grid-cols-4 gap-3">
          <Skeleton v-for="n in 4" :key="n" height="5rem" borderRadius="12px" />
        </div>
      </div>
      <div class="lg:col-span-5 rounded-2xl border border-surface-200 dark:border-surface-800 p-6 space-y-5">
        <Skeleton width="40%" height="1.25rem" />
        <Skeleton width="75%" height="2rem" />
        <Skeleton width="50%" height="2.25rem" />
        <div class="space-y-3 pt-4 border-t border-surface-100 dark:border-surface-800">
          <Skeleton height="3rem" borderRadius="12px" />
          <Skeleton height="3rem" borderRadius="12px" />
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="catalogStore.error || !vehicle"
      class="rounded-3xl border border-red-200 bg-red-50/60 p-12 text-center max-w-2xl mx-auto space-y-4"
    >
      <div class="w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
        <i class="pi pi-exclamation-triangle text-2xl"></i>
      </div>
      <h3 class="text-lg font-bold text-gray-900">
        {{ t('vehicleDetail.notFoundTitle') }}
      </h3>
      <p class="text-xs text-gray-600">
        {{ catalogStore.error || t('vehicleDetail.notFoundDesc') }}
      </p>
      <router-link
        to="/vehicles"
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#09152e] text-white text-xs font-semibold hover:bg-blue-900 transition-colors"
      >
        <i class="pi pi-arrow-left text-xs"></i>
        <span>{{ t('vehicleDetail.backToSearch') }}</span>
      </router-link>
    </div>

    <!-- Main Detail Content matching Mockup Image 2 -->
    <template v-else>
      <!-- Header Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-6">
        <div class="space-y-1">
          <div class="flex items-center gap-2 text-xs font-medium text-gray-500">
            <router-link :to="isDealerOrOwner ? '/dealer/inventory' : '/vehicles'" class="hover:text-blue-600 transition-colors">
              {{ isDealerOrOwner ? t('vehicleDetail.dealerBreadcrumb') : t('vehicleDetail.buyerBreadcrumb') }}
            </router-link>
            <i class="pi pi-chevron-right text-[10px]"></i>
            <span class="text-gray-900 font-bold">{{ vehicle.brand }} {{ vehicle.model }}</span>
          </div>
          <h1 class="text-3xl font-extrabold tracking-tight text-gray-950">
            {{ isDealerOrOwner ? t('vehicleDetail.dealerPageTitle') : t('vehicleDetail.buyerPageTitle') }}
          </h1>
          <p class="text-sm text-gray-500">
            {{ isDealerOrOwner ? t('vehicleDetail.dealerPageSubtitle') : t('vehicleDetail.buyerPageSubtitle') }}
          </p>
        </div>

        <div class="flex items-center gap-2">
          <span
            v-if="isDealerOrOwner"
            class="inline-flex items-center px-3 py-1 rounded-xl text-xs font-bold"
            :class="vehicle.status === 'ACTIVE'
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
              : (vehicle.status === 'RESERVED'
                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                : 'bg-gray-100 text-gray-800 border border-gray-300')"
          >
            {{ vehicle.status === 'ACTIVE' ? t('vehicleDetail.statusActiveDot') : (vehicle.status === 'RESERVED' ? t('vehicleDetail.statusReservedDot') : t('vehicleDetail.statusSoldDot')) }}
          </span>
          <span class="inline-flex items-center px-4 py-1.5 rounded-xl text-xs font-mono font-semibold bg-gray-100 text-gray-700 border border-gray-200 shadow-2xs">
            {{ t('vehicleDetail.codePrefix', { year: vehicle.manufactureYear, model: vehicle.model.toUpperCase().replace(/\s+/g, '') }) }}
          </span>
        </div>
      </div>

      <!-- Feedback Banner -->
      <div
        v-if="bannerFeedback"
        class="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-xs text-emerald-800 flex items-center justify-between"
      >
        <div class="flex items-center gap-2">
          <i class="pi pi-check-circle text-emerald-600 text-sm"></i>
          <span>{{ bannerFeedback }}</span>
        </div>
        <button type="button" @click="bannerFeedback = null" class="text-emerald-500 hover:text-emerald-800">
          <i class="pi pi-times text-xs"></i>
        </button>
      </div>

      <!-- 2-Column Layout matching Mockup Image 2 -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Left Column: Media & Highlights (approx 7 cols) -->
        <div class="lg:col-span-7 space-y-6">
          <!-- Hero Image -->
          <div class="relative rounded-3xl overflow-hidden border border-gray-200 bg-gray-100 h-96 shadow-xs flex items-center justify-center group">
            <!-- Verified Badge -->
            <span class="absolute top-4 left-4 z-10 inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold bg-primary text-white shadow-sm">
              {{ t('vehicleDetail.verifiedBadge') }}
            </span>

            <!-- Change Cover Photo Button (Owner / Dealer only) -->
            <button
              v-if="isDealerOrOwner"
              type="button"
              @click="triggerCoverUpload"
              :disabled="isUploadingCover"
              class="absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/75 hover:bg-black/90 text-white text-xs font-bold shadow-lg backdrop-blur-md border border-white/20 transition-all opacity-90 group-hover:opacity-100"
              :title="t('vehicleDetail.coverUploadTitle')"
            >
              <i :class="isUploadingCover ? 'pi pi-spin pi-spinner' : 'pi pi-camera'" class="text-xs"></i>
              <span>{{ isUploadingCover ? t('vehicleDetail.uploadingCover') : t('vehicleDetail.changeCover') }}</span>
            </button>

            <img
              v-if="currentHeroImage"
              :src="currentHeroImage"
              :alt="vehicle.displayName"
              class="w-full h-full object-cover transition-all duration-300"
              @error="onImageError($event)"
            />
            <div v-else class="flex flex-col items-center justify-center text-gray-300 space-y-2">
              <i class="pi pi-car text-6xl text-blue-900/20"></i>
              <span class="text-xs font-semibold text-gray-400 uppercase tracking-wider">{{ vehicle.brand }}</span>
            </div>
          </div>

          <!-- Thumbnail Gallery Row -->
          <div class="grid grid-cols-5 gap-3">
            <div
              v-for="(imgUrl, index) in galleryImages"
              :key="index"
              @click="activeThumbnailIndex = index"
              :class="[
                'h-20 rounded-2xl border-2 overflow-hidden flex items-center justify-center bg-gray-50 transition-all cursor-pointer relative group',
                activeThumbnailIndex === index ? 'border-blue-600 shadow-xs ring-2 ring-blue-400/30' : 'border-gray-200 hover:border-gray-300'
              ]"
            >
              <img
                :src="imgUrl"
                :alt="t('vehicleDetail.viewAlt', { index: index + 1 })"
                class="w-full h-full object-cover"
                @error="onImageError($event)"
              />
              <button
                v-if="isDealerOrOwner && galleryImages.length > 1"
                type="button"
                @click.stop="handleDeleteGalleryImage(index)"
                :title="t('vehicleDetail.deletePhotoTitle')"
                class="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600/90 hover:bg-red-700 text-white flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
              >
                <i class="pi pi-times text-[9px]"></i>
              </button>
            </div>

            <!-- Add photo to gallery card (Owner/Dealer only) -->
            <button
              v-if="isDealerOrOwner"
              type="button"
              @click="triggerGalleryUpload"
              :disabled="isUploadingGallery"
              class="h-20 rounded-2xl border-2 border-dashed border-gray-300 hover:border-blue-500 bg-gray-50/60 hover:bg-blue-50/50 flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-blue-600 transition-all text-xs font-semibold"
              :title="t('vehicleDetail.addGalleryTitle')"
            >
              <i :class="isUploadingGallery ? 'pi pi-spin pi-spinner' : 'pi pi-plus'" class="text-xs"></i>
              <span class="text-[10px]">{{ isUploadingGallery ? t('vehicleDetail.uploading') : t('vehicleDetail.addGalleryBtn') }}</span>
            </button>
          </div>

          <!-- Hidden File Inputs -->
          <input
            type="file"
            ref="coverFileInputRef"
            class="hidden"
            accept="image/jpeg,image/png,image/webp,image/gif"
            @change="handleCoverFileSelected"
          />
          <input
            type="file"
            ref="galleryFileInputRef"
            class="hidden"
            accept="image/jpeg,image/png,image/webp,image/gif"
            @change="handleGalleryFileSelected"
          />

          <!-- Especificaciones Técnicas Oficiales (Datos reales del API) -->
          <div class="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
            <div>
              <h2 class="text-base font-bold text-gray-950">{{ t('vehicleDetail.specsTitle') }}</h2>
              <p class="text-xs text-gray-500">{{ t('vehicleDetail.specsSubtitle') }}</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <!-- Motor -->
              <div class="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50/70 border border-gray-100">
                <div class="w-9 h-9 rounded-lg bg-white shadow-2xs border border-gray-200 flex items-center justify-center text-blue-600 shrink-0">
                  <i class="pi pi-bolt text-base"></i>
                </div>
                <div>
                  <div class="text-xs font-bold text-gray-900">{{ t('vehicleDetail.engineLabel') }}</div>
                  <div class="text-[11px] text-gray-600 font-medium">
                    {{ vehicle.engine || t('vehicleDetail.engineDefault') }}
                  </div>
                </div>
              </div>

              <!-- Transmisión -->
              <div class="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50/70 border border-gray-100">
                <div class="w-9 h-9 rounded-lg bg-white shadow-2xs border border-gray-200 flex items-center justify-center text-blue-600 shrink-0">
                  <i class="pi pi-cog text-base"></i>
                </div>
                <div>
                  <div class="text-xs font-bold text-gray-900">{{ t('vehicleDetail.transmissionLabel') }}</div>
                  <div class="text-[11px] text-gray-600 font-medium">
                    {{ vehicle.transmission === 'AUTOMATIC' ? t('vehicleDetail.transAuto') : (vehicle.transmission === 'MANUAL' ? t('vehicleDetail.transManual') : (vehicle.transmission || t('vehicleDetail.transAuto'))) }}
                  </div>
                </div>
              </div>

              <!-- Tracción -->
              <div class="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50/70 border border-gray-100">
                <div class="w-9 h-9 rounded-lg bg-white shadow-2xs border border-gray-200 flex items-center justify-center text-blue-600 shrink-0">
                  <i class="pi pi-compass text-base"></i>
                </div>
                <div>
                  <div class="text-xs font-bold text-gray-900">{{ t('vehicleDetail.tractionLabel') }}</div>
                  <div class="text-[11px] text-gray-600 font-medium">
                    {{ vehicle.traction === 'FWD' ? t('vehicleDetail.tractionFwd') : (vehicle.traction === 'AWD' ? t('vehicleDetail.tractionAwd') : (vehicle.traction === 'RWD' ? t('vehicleDetail.tractionRwd') : (vehicle.traction || t('vehicleDetail.tractionFwd')))) }}
                  </div>
                </div>
              </div>

              <!-- Kilometraje -->
              <div class="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50/70 border border-gray-100">
                <div class="w-9 h-9 rounded-lg bg-white shadow-2xs border border-gray-200 flex items-center justify-center text-blue-600 shrink-0">
                  <i class="pi pi-gauge text-base"></i>
                </div>
                <div>
                  <div class="text-xs font-bold text-gray-900">{{ t('vehicleDetail.mileageLabel') }}</div>
                  <div class="text-[11px] text-gray-600 font-medium font-mono">
                    {{ vehicle.mileage !== undefined && vehicle.mileage !== null ? `${vehicle.mileage.toLocaleString()} km` : (vehicle.condition === 'NEW' ? t('vehicleDetail.mileageNew') : t('vehicleDetail.mileageUnspecified')) }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Confianza y Transparencia matching Mockup Image 2 -->
          <div class="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
            <div>
              <h2 class="text-base font-bold text-gray-950">{{ t('vehicleDetail.trustTitle') }}</h2>
              <p class="text-xs text-gray-500">{{ t('vehicleDetail.trustSubtitle') }}</p>
            </div>

            <div class="space-y-3 text-xs text-gray-700">
              <div class="flex items-start gap-2.5">
                <i class="pi pi-check-circle text-emerald-600 text-base shrink-0 mt-0.5"></i>
                <span>{{ t('vehicleDetail.trustItem1') }}</span>
              </div>
              <div class="flex items-start gap-2.5">
                <i class="pi pi-check-circle text-emerald-600 text-base shrink-0 mt-0.5"></i>
                <span>{{ t('vehicleDetail.trustItem2') }}</span>
              </div>
              <div class="flex items-start gap-2.5">
                <i class="pi pi-check-circle text-emerald-600 text-base shrink-0 mt-0.5"></i>
                <span>{{ t('vehicleDetail.trustItem3') }}</span>
              </div>
            </div>
          </div>

          <!-- US-30: Public Depreciation Summary Card -->
          <div class="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
            <div class="flex items-center justify-between gap-2">
              <div>
                <h2 class="text-base font-bold text-gray-950">{{ t('vehicleDetail.depreciationSummaryTitle') }}</h2>
                <p class="text-xs text-gray-500">{{ t('vehicleDetail.depreciationSummarySubtitle') }}</p>
              </div>
              <router-link
                :to="`/projections?vehicleId=${vehicleId}`"
                class="text-xs font-bold text-blue-600 hover:underline shrink-0"
              >
                {{ t('vehicleDetail.viewFullProjectionLink') }}
              </router-link>
            </div>

            <div v-if="publicDepSummary?.available" class="grid grid-cols-2 gap-3">
              <div class="p-3.5 rounded-xl bg-gray-50/70 border border-gray-100">
                <div class="text-[11px] text-gray-500 font-medium">{{ t('vehicleDetail.annualRateLabel') }}</div>
                <div class="text-lg font-extrabold text-amber-600 font-mono mt-0.5">
                  {{ publicDepSummary.annualDepreciationRate }}%
                </div>
              </div>
              <div class="p-3.5 rounded-xl bg-gray-50/70 border border-gray-100">
                <div class="text-[11px] text-gray-500 font-medium">{{ t('vehicleDetail.projected3YearsLabel') }}</div>
                <div class="text-lg font-extrabold text-gray-950 font-mono mt-0.5">
                  {{ publicDepSummary.currency === 'PEN' ? 'S/' : '$' }}{{ Number(publicDepSummary.projectedValue3YearsAmount || 0).toLocaleString('en-US') }}
                </div>
              </div>
            </div>

            <p v-else class="text-xs text-gray-500">
              {{ publicDepSummary?.unavailableReason || t('vehicleDetail.depreciationUnavailable') }}
            </p>
          </div>

          <!-- US-26: Dealer Vehicle Action Audit Log -->
          <div v-if="isDealerOrOwner" class="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
            <div>
              <h2 class="text-base font-bold text-gray-950">{{ t('vehicleDetail.actionLogTitle') }}</h2>
              <p class="text-xs text-gray-500">{{ t('vehicleDetail.actionLogSubtitle') }}</p>
            </div>

            <div v-if="catalogStore.vehicleActions.length === 0" class="text-xs text-gray-400 py-2">
              {{ t('vehicleDetail.actionLogEmpty') }}
            </div>

            <div v-else class="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              <div
                v-for="(log, idx) in catalogStore.vehicleActions"
                :key="idx"
                class="p-3 rounded-xl bg-gray-50/70 border border-gray-100 text-xs flex items-start justify-between gap-3"
              >
                <div class="space-y-0.5">
                  <div class="font-bold text-gray-900">{{ log.actionType }}</div>
                  <div v-if="log.previousValue || log.newValue" class="text-[11px] text-gray-600 font-mono">
                    {{ log.previousValue || '—' }} → {{ log.newValue || '—' }}
                  </div>
                </div>
                <div class="text-right shrink-0 space-y-0.5">
                  <div class="text-[10px] text-gray-400 font-mono">
                    {{ new Date(log.occurredAt).toLocaleString() }}
                  </div>
                  <div v-if="log.daysOnLot !== undefined" class="text-[10px] font-semibold text-blue-600">
                    {{ t('vehicleDetail.daysOnLotLabel', { days: log.daysOnLot }) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Pricing, Loan Simulation & Concessionaire (approx 5 cols) -->
        <div class="lg:col-span-5 space-y-6">
          <!-- CASE A: BUYER VIEW (ROLE_USER or Guest) -->
          <div v-if="!isDealerOrOwner" class="bg-white rounded-3xl border border-gray-200 p-6 sm:p-7 shadow-xs space-y-6">
            <!-- Vehicle Main Title & Spec Line -->
            <div class="space-y-1">
              <h2 class="text-2xl font-extrabold text-gray-950 tracking-tight">
                {{ vehicle.brand }} {{ vehicle.model }} {{ vehicle.manufactureYear }}
              </h2>
              <p class="text-xs text-gray-500 font-medium">
                {{ vehicle.condition === 'NEW' ? '0 km' : t('vehicleDetail.certified') }} · {{ vehicle.transmission === 'AUTOMATIC' ? t('vehicleDetail.transAuto') : (vehicle.transmission === 'MANUAL' ? t('vehicleDetail.transManualShort') : (vehicle.transmission || t('vehicleDetail.transAuto'))) }} · {{ vehicle.condition === 'NEW' ? t('vehicleDetail.newLabel') : t('vehicleDetail.usedLabel') }}
              </p>
            </div>

            <!-- Price -->
            <div class="space-y-0.5">
              <div class="text-3xl font-black text-gray-950">
                {{ vehicle.formattedPrice }}
              </div>
              <div class="text-xs font-semibold text-primary">
                {{ t('vehicleDetail.installmentFrom', { amount: estimatedMonthlyPayment }) }}
              </div>
            </div>

            <!-- Simulador de Cuota Card matching Mockup Image 2 -->
            <div class="rounded-2xl bg-gray-50/70 border border-gray-200 p-4 space-y-3">
              <div class="text-xs font-bold text-gray-900">{{ t('vehicleDetail.simTitle') }}</div>

              <div class="space-y-2 text-xs">
                <div class="flex justify-between text-gray-600">
                  <span>{{ t('vehicleDetail.termLabel') }}</span>
                  <span class="font-bold text-gray-900">{{ t('vehicleDetail.termValue') }}</span>
                </div>
                <div class="flex justify-between text-gray-600">
                  <span>{{ t('vehicleDetail.downPaymentLabel') }}</span>
                  <span class="font-bold text-gray-900">10%</span>
                </div>
                <div class="flex justify-between text-gray-600">
                  <span>{{ t('vehicleDetail.estimatedRateLabel') }}</span>
                  <span class="font-bold text-gray-900">{{ t('vehicleDetail.estimatedRateValue') }}</span>
                </div>
              </div>

              <div class="pt-1">
                <div class="w-full py-2 px-3 rounded-xl bg-[#f7ab6d] text-white text-center font-bold text-xs shadow-2xs">
                  {{ t('vehicleDetail.perMonth', { amount: estimatedMonthlyPayment }) }}
                </div>
              </div>
            </div>

            <!-- Concessionaire Card matching Mockup Image 2 -->
            <div class="rounded-2xl border border-gray-200 p-4 flex items-center gap-3.5">
              <div class="w-11 h-11 rounded-xl bg-[#1e40af] text-white font-black text-sm flex items-center justify-center shrink-0">
                {{ dealerInitials }}
              </div>
              <div class="space-y-0.5">
                <div class="text-xs text-gray-400 font-medium">{{ t('vehicleDetail.dealershipLabel') }}</div>
                <div class="text-xs font-bold text-gray-900">{{ dealerName }}</div>
                <div class="text-[11px] text-gray-500">{{ t('vehicleDetail.locationRating') }}</div>
              </div>
            </div>

            <!-- Action Buttons for Buyer matching Mockup Image 2 & CRM integration -->
            <div class="space-y-2.5 pt-2">
              <button
                type="button"
                @click="router.push(`/simulations?vehicleId=${vehicleId}`)"
                class="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs text-center shadow-xs transition-colors flex items-center justify-center gap-2"
              >
                <i class="pi pi-calculator text-xs"></i>
                <span>{{ t('vehicleDetail.simulateLoanBtn') }}</span>
              </button>

              <button
                type="button"
                @click="openProspectModal"
                class="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary-emphasis text-white font-semibold text-xs text-center shadow-xs transition-colors flex items-center justify-center gap-2"
              >
                <i class="pi pi-heart text-xs"></i>
                <span>{{ t('vehicleDetail.interestedBtn') }}</span>
              </button>

              <button
                type="button"
                @click="openTestDriveModal"
                class="w-full py-2.5 px-4 rounded-xl border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold text-xs text-center transition-colors flex items-center justify-center gap-2"
              >
                <i class="pi pi-calendar-plus text-xs"></i>
                <span>{{ t('vehicleDetail.scheduleTestDriveBtn') }}</span>
              </button>

              <button
                type="button"
                @click="goToPreEvaluation"
                class="w-full py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-xs text-center transition-colors"
              >
                {{ t('vehicleDetail.preEvalBtn') }}
              </button>

              <button
                type="button"
                @click="router.push(`/projections?vehicleId=${vehicleId}`)"
                class="w-full py-2 px-4 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs text-center transition-colors flex items-center justify-center gap-2"
              >
                <i class="pi pi-chart-line text-xs"></i>
                <span>{{ t('vehicleDetail.projectionBtn') }}</span>
              </button>
            </div>

            <!-- Disclaimer note -->
            <p class="text-[11px] text-gray-400 leading-relaxed pt-1">
              {{ t('vehicleDetail.buyerDisclaimer') }}
            </p>
          </div>

          <!-- CASE B: DEALER / OWNER VIEW (ROLE_DEALER or Listing Owner) -->
          <div v-else class="bg-white rounded-3xl border border-gray-200 p-6 sm:p-7 shadow-xs space-y-6">
            <!-- Header: Vehicle Title & Status -->
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                  <i class="pi pi-building text-[10px]"></i>
                  <span>{{ t('vehicleDetail.dealerBadge') }}</span>
                </span>

                <span
                  class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold"
                  :class="vehicle.status === 'ACTIVE'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : (vehicle.status === 'RESERVED'
                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                      : 'bg-gray-100 text-gray-800 border border-gray-300')"
                >
                  {{ vehicle.status === 'ACTIVE' ? t('vehicleDetail.statusActiveShort') : (vehicle.status === 'RESERVED' ? t('vehicleDetail.statusReservedDot') : t('vehicleDetail.statusSoldDot')) }}
                </span>
              </div>

              <h2 class="text-2xl font-extrabold text-gray-950 tracking-tight">
                {{ vehicle.brand }} {{ vehicle.model }} {{ vehicle.manufactureYear }}
              </h2>
              <p class="text-xs text-gray-500 font-medium">
                {{ vehicle.condition === 'NEW' ? t('vehicleDetail.newZeroKm') : t('vehicleDetail.usedLabel') }} · {{ vehicle.transmission === 'AUTOMATIC' ? t('vehicleDetail.transAuto') : (vehicle.transmission === 'MANUAL' ? t('vehicleDetail.transManualShortest') : (vehicle.transmission || t('vehicleDetail.transAuto'))) }}
              </p>
            </div>

            <!-- Price Section -->
            <div class="p-4 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100/80 border border-gray-200 space-y-1">
              <div class="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">{{ t('vehicleDetail.listPriceLabel') }}</div>
              <div class="text-3xl font-black text-gray-950">
                {{ vehicle.formattedPrice }}
              </div>
              <div class="text-[11px] text-gray-500">
                {{ t('vehicleDetail.saleCurrency') }} <span class="font-bold text-gray-700">{{ vehicle.currency || 'USD' }}</span>
              </div>
            </div>

            <!-- Quick Status Changer (PATCH /api/v1/vehicles/{id}/status) -->
            <div class="rounded-2xl bg-white border border-gray-200 p-4 space-y-2.5">
              <div class="flex items-center justify-between">
                <label class="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                  <i class="pi pi-sync text-xs text-blue-600"></i>
                  <span>{{ t('vehicleDetail.pubStatusLabel') }}</span>
                </label>
                <span class="text-[10px] text-gray-400 font-mono">{{ t('vehicleDetail.liveUpdate') }}</span>
              </div>

              <div class="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  @click="handleStatusChange('ACTIVE')"
                  :class="[
                    'py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center flex flex-col items-center gap-1 cursor-pointer',
                    vehicle.status === 'ACTIVE'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs ring-2 ring-emerald-400/30'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-emerald-50 hover:border-emerald-300'
                  ]"
                >
                  <i class="pi pi-check-circle text-xs"></i>
                  <span>{{ t('vehicleDetail.active') }}</span>
                </button>

                <button
                  type="button"
                  @click="handleStatusChange('RESERVED')"
                  :class="[
                    'py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center flex flex-col items-center gap-1 cursor-pointer',
                    vehicle.status === 'RESERVED'
                      ? 'bg-amber-600 text-white border-amber-600 shadow-xs ring-2 ring-amber-400/30'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-amber-50 hover:border-amber-300'
                  ]"
                >
                  <i class="pi pi-clock text-xs"></i>
                  <span>{{ t('vehicleDetail.reserved') }}</span>
                </button>

                <button
                  type="button"
                  @click="handleStatusChange('SOLD')"
                  :class="[
                    'py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center flex flex-col items-center gap-1 cursor-pointer',
                    vehicle.status === 'SOLD'
                      ? 'bg-gray-800 text-white border-gray-800 shadow-xs ring-2 ring-gray-400/30'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-200 hover:border-gray-400'
                  ]"
                >
                  <i class="pi pi-lock text-xs"></i>
                  <span>{{ t('vehicleDetail.sold') }}</span>
                </button>
              </div>
            </div>

            <!-- Administrative Data Card -->
            <div class="rounded-2xl border border-gray-200 p-4 space-y-2.5 text-xs">
              <div class="text-xs font-bold text-gray-900 border-b border-gray-100 pb-2 flex items-center justify-between">
                <span>{{ t('vehicleDetail.recordInfoTitle') }}</span>
                <i class="pi pi-info-circle text-gray-400"></i>
              </div>

              <div class="flex justify-between text-gray-600">
                <span>{{ t('vehicleDetail.financialEntityLabel') }}</span>
                <span class="font-bold text-gray-900 text-right">{{ dealerName }}</span>
              </div>

              <div class="flex justify-between text-gray-600">
                <span>{{ t('vehicleDetail.conditionLabel') }}</span>
                <span class="font-bold text-gray-900">{{ vehicle.condition === 'NEW' ? t('vehicleDetail.newZeroKm') : t('vehicleDetail.usedLabel') }}</span>
              </div>

              <div class="flex justify-between text-gray-600">
                <span>{{ t('vehicleDetail.mileageColonLabel') }}</span>
                <span class="font-bold text-gray-900 font-mono">{{ vehicle.mileage !== undefined && vehicle.mileage !== null ? `${vehicle.mileage.toLocaleString()} km` : '0 km' }}</span>
              </div>

              <div class="flex justify-between text-gray-600">
                <span>{{ t('vehicleDetail.dbIdLabel') }}</span>
                <span class="font-mono text-[11px] text-gray-500 truncate max-w-[150px]" :title="vehicle.id">{{ vehicle.id }}</span>
              </div>
            </div>

            <!-- Dealer Management Actions -->
            <div class="space-y-2.5 pt-2">
              <!-- Edit Specs Button -->
              <button
                type="button"
                @click="openEditModal"
                class="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs text-center shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <i class="pi pi-pencil text-xs"></i>
                <span>{{ t('vehicleDetail.editSpecsBtn') }}</span>
              </button>

              <!-- View CRM Prospects for this vehicle -->
              <button
                type="button"
                @click="router.push('/dealer/prospects')"
                class="w-full py-2.5 px-4 rounded-xl border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold text-xs text-center transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <i class="pi pi-users text-xs"></i>
                <span>{{ t('vehicleDetail.viewCrmBtn') }}</span>
              </button>

              <!-- Back to inventory button -->
              <button
                type="button"
                @click="router.push('/dealer/inventory')"
                class="w-full py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-xs text-center transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <i class="pi pi-arrow-left text-xs"></i>
                <span>{{ t('vehicleDetail.backInventoryBtn') }}</span>
              </button>

              <!-- Delete Vehicle Button -->
              <button
                type="button"
                @click="confirmDeleteVehicle"
                class="w-full py-2.5 px-4 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-semibold text-xs text-center transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <i class="pi pi-trash text-xs"></i>
                <span>{{ t('vehicleDetail.deleteListingBtn') }}</span>
              </button>
            </div>

            <!-- Help Notice for Dealer -->
            <p class="text-[11px] text-gray-400 leading-relaxed pt-1">
              {{ t('vehicleDetail.dealerNotice') }}
            </p>
          </div>
        </div>
      </div>
    </template>

    <!-- Modal Eliminar Vehículo (Dealer Action) -->
    <Dialog
      v-model:visible="isDeleteOpen"
      modal
      :header="t('vehicleDetail.deleteDialogHeader')"
      :style="{ width: '450px', maxWidth: '95vw' }"
      :dismissableMask="true"
    >
      <div class="space-y-4 pt-2">
        <div class="flex items-start gap-3 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs">
          <i class="pi pi-exclamation-triangle text-rose-600 text-lg shrink-0 mt-0.5"></i>
          <div>
            <div class="font-bold">{{ t('vehicleDetail.deleteIrreversibleTitle') }}</div>
            <div class="text-rose-700 mt-0.5">
              {{ t('vehicleDetail.deleteIrreversibleDesc') }} <strong>{{ vehicle?.brand }} {{ vehicle?.model }} ({{ vehicle?.manufactureYear }})</strong> {{ t('vehicleDetail.deleteIrreversibleSuffix') }}
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2 border-t border-gray-100">
          <Button :label="t('shared.cancel')" text severity="secondary" @click="isDeleteOpen = false" class="!text-xs" />
          <Button
            type="button"
            :label="t('vehicleDetail.confirmDeleteBtn')"
            icon="pi pi-trash"
            severity="danger"
            :loading="isDeleting"
            @click="handleDeleteVehicle"
            class="!text-xs !bg-rose-600 !border-rose-600"
          />
        </div>
      </div>
    </Dialog>

    <!-- Modal Estoy Interesado (2.41 createProspect) -->
    <Dialog
      v-model:visible="isProspectOpen"
      modal
      :header="t('vehicleDetail.prospectDialogHeader')"
      :style="{ width: '500px', maxWidth: '95vw' }"
      :dismissableMask="true"
    >
      <form @submit.prevent="handleSubmitProspect" class="space-y-4 pt-2">
        <p class="text-xs text-gray-500">
          {{ t('vehicleDetail.prospectIntroPrefix') }} <strong>{{ vehicle?.brand }} {{ vehicle?.model }}</strong> {{ t('vehicleDetail.prospectIntroSuffix') }}
        </p>

        <div>
          <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('vehicleDetail.fullNameLabel') }}</label>
          <InputText v-model="prospectForm.fullName" class="w-full text-xs" :placeholder="t('vehicleDetail.fullNamePlaceholder')" required />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('vehicleDetail.emailLabel') }}</label>
            <InputText v-model="prospectForm.email" type="email" class="w-full text-xs" placeholder="juan@ejemplo.com" required />
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('vehicleDetail.phoneLabel') }}</label>
            <InputText v-model="prospectForm.phone" class="w-full text-xs" placeholder="+51 987654321" required />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('vehicleDetail.monthlyIncomeLabel') }}</label>
            <InputNumber v-model="prospectForm.monthlyIncome" class="w-full text-xs" :min="0" mode="currency" currency="USD" locale="en-US" />
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('vehicleDetail.downPaymentUsdLabel') }}</label>
            <InputNumber v-model="prospectForm.downPayment" class="w-full text-xs" :min="0" mode="currency" currency="USD" locale="en-US" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('vehicleDetail.optionalMessageLabel') }}</label>
          <textarea
            v-model="prospectForm.notes"
            rows="3"
            class="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 resize-none"
            :placeholder="t('vehicleDetail.optionalMessagePlaceholder')"
          ></textarea>
        </div>

        <div class="flex justify-end gap-2 pt-4 border-t border-gray-100">
          <Button :label="t('shared.cancel')" text severity="secondary" @click="isProspectOpen = false" class="!text-xs" />
          <Button
            type="submit"
            :label="t('vehicleDetail.registerInterestBtn')"
            icon="pi pi-send"
            :loading="isProspectSubmitting"
            class="!text-xs"
          />
        </div>
      </form>
    </Dialog>

    <!-- Modal Agendar Test Drive (scheduleTestDrive & 2.44 getTestDriveById) -->
    <Dialog
      v-model:visible="isTestDriveOpen"
      modal
      :header="t('vehicleDetail.testDriveDialogHeader')"
      :style="{ width: '500px', maxWidth: '95vw' }"
      :dismissableMask="true"
    >
      <!-- Confirmed Detail View -->
      <div v-if="scheduledConfirmation" class="space-y-4 pt-2">
        <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-2">
          <div class="flex items-center gap-2 font-bold text-sm">
            <i class="pi pi-check-circle text-emerald-600"></i>
            <span>{{ t('vehicleDetail.testDriveConfirmedTitle') }}</span>
          </div>
          <p class="text-xs text-emerald-700">
            {{ t('vehicleDetail.testDriveConfirmedDesc') }}
          </p>
        </div>

        <div class="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2 text-xs">
          <div class="flex justify-between">
            <span class="text-gray-500">{{ t('vehicleDetail.appointmentIdLabel') }}</span>
            <span class="font-mono font-bold text-gray-900">{{ scheduledConfirmation.id }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">{{ t('vehicleDetail.vehicleColonLabel') }}</span>
            <span class="font-bold text-gray-900">{{ vehicle?.brand }} {{ vehicle?.model }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">{{ t('vehicleDetail.dateTimeColonLabel') }}</span>
            <span class="font-bold text-blue-700">{{ new Date(scheduledConfirmation.scheduledDateTime).toLocaleString('es-PE') }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">{{ t('vehicleDetail.statusColonLabel') }}</span>
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
              {{ scheduledConfirmation.status }}
            </span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">{{ t('vehicleDetail.reminderColonLabel') }}</span>
            <span
              class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold"
              :class="scheduledConfirmation.reminderSent ? 'bg-emerald-50 text-emerald-700' : (scheduledConfirmation.reminderConsent ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-600')"
            >
              {{ scheduledConfirmation.reminderSent ? t('vehicleDetail.reminderSentBadge') : (scheduledConfirmation.reminderConsent ? t('vehicleDetail.reminderScheduledBadge') : t('vehicleDetail.reminderDisabledBadge')) }}
            </span>
          </div>
          <div v-if="scheduledConfirmation.notes" class="pt-1 text-gray-600 border-t border-gray-200">
            <span class="font-medium text-gray-700">{{ t('vehicleDetail.noteColonLabel') }}</span> {{ scheduledConfirmation.notes }}
          </div>
        </div>

        <div class="flex justify-end pt-2">
          <Button :label="t('vehicleDetail.understoodBtn')" @click="isTestDriveOpen = false" class="!text-xs" />
        </div>
      </div>

      <!-- Schedule Form View -->
      <form v-else @submit.prevent="handleSubmitTestDrive" class="space-y-4 pt-2">
        <p class="text-xs text-gray-500">
          {{ t('vehicleDetail.testDrivePromptPrefix') }} <strong>{{ vehicle?.brand }} {{ vehicle?.model }}</strong> {{ t('vehicleDetail.testDrivePromptSuffix') }}
        </p>

        <!-- US-32: Suggested Slots -->
        <div class="space-y-1.5">
          <label class="block text-xs font-bold text-gray-700">{{ t('vehicleDetail.suggestedSlotsLabel') }}</label>
          <div v-if="isLoadingSlots" class="text-[11px] text-gray-400 flex items-center gap-1.5">
            <i class="pi pi-spin pi-spinner text-xs"></i>
            <span>{{ t('vehicleDetail.loadingSlots') }}</span>
          </div>
          <div v-else-if="crmStore.suggestedSlots.length > 0" class="flex flex-wrap gap-1.5">
            <button
              v-for="slot in crmStore.suggestedSlots"
              :key="slot"
              type="button"
              @click="selectSuggestedSlot(slot)"
              :class="[
                'px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold border transition-all cursor-pointer',
                testDriveForm.scheduledDateTime === slot.slice(0, 16)
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                  : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-blue-50 hover:border-blue-300'
              ]"
            >
              {{ formatSlotLabel(slot) }}
            </button>
          </div>
          <p v-else class="text-[11px] text-gray-400">
            {{ t('vehicleDetail.noSuggestedSlots') }}
          </p>
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('vehicleDetail.desiredDateTimeLabel') }}</label>
          <input
            v-model="testDriveForm.scheduledDateTime"
            type="datetime-local"
            class="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
            required
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-gray-700 mb-1">{{ t('vehicleDetail.instructionsLabel') }}</label>
          <textarea
            v-model="testDriveForm.notes"
            rows="3"
            class="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 resize-none"
            :placeholder="t('vehicleDetail.instructionsPlaceholder')"
          ></textarea>
        </div>

        <!-- US-33: Reminder Consent -->
        <div class="flex items-start gap-2 pt-1">
          <input
            id="testDriveReminderConsent"
            v-model="testDriveForm.reminderConsent"
            type="checkbox"
            class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600 mt-0.5 cursor-pointer"
          />
          <label for="testDriveReminderConsent" class="text-xs text-gray-600 select-none cursor-pointer">
            {{ t('vehicleDetail.reminderConsentLabel') }}
          </label>
        </div>

        <div class="flex justify-end gap-2 pt-4 border-t border-gray-100">
          <Button :label="t('shared.cancel')" text severity="secondary" @click="isTestDriveOpen = false" class="!text-xs" />
          <Button
            type="submit"
            :label="t('vehicleDetail.confirmTestDriveBtn')"
            icon="pi pi-calendar"
            :loading="isTestDriveSubmitting"
            class="!text-xs !bg-blue-600 !border-blue-600"
          />
        </div>
      </form>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Skeleton from 'primevue/skeleton'
import Dialog from 'primevue/dialog'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Select from 'primevue/select'
import { useCatalogStore } from '../../application/catalog.store'
import { UploadVehicleImageCommand } from '../../domain/upload-vehicle-image.command'
import { usePartnersStore } from '@/partners/application/partners.store'
import { useCrmStore } from '@/financing/application/crm.store'
import { useIamStore } from '@/iam/application/iam.store'
import { useProjectionsStore } from '@/projections/application/projections.store'
import { useAppToast } from '@/shared/application/use-app-toast'
import type { TestDrive } from '@/financing/domain/test-drive.entity'

const { t } = useI18n()
const toast = useAppToast()
const route = useRoute()
const router = useRouter()
const catalogStore = useCatalogStore()
const partnersStore = usePartnersStore()
const crmStore = useCrmStore()
const iamStore = useIamStore()
const projectionsStore = useProjectionsStore()

const publicDepSummary = computed(() => projectionsStore.publicSummary)

const vehicleId = computed(() => route.params.id as string)
const vehicle = computed(() => catalogStore.selectedVehicle)
const activeThumbnailIndex = ref<number>(0)
const bannerFeedback = ref<string | null>(null)

// File upload refs & state
const coverFileInputRef = ref<HTMLInputElement | null>(null)
const galleryFileInputRef = ref<HTMLInputElement | null>(null)
const isUploadingCover = ref<boolean>(false)
const isUploadingGallery = ref<boolean>(false)

const triggerCoverUpload = () => {
  if (coverFileInputRef.value) {
    coverFileInputRef.value.value = ''
    coverFileInputRef.value.click()
  }
}

const handleCoverFileSelected = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file || !vehicle.value?.id) return

  isUploadingCover.value = true
  bannerFeedback.value = null

  try {
    const cmd = new UploadVehicleImageCommand(vehicle.value.id, file)
    const success = await catalogStore.uploadVehicleImage(cmd)
    if (success) {
      bannerFeedback.value = t('vehicleDetail.coverUpdatedMsg')
      toast.success(bannerFeedback.value)
      await catalogStore.fetchVehicleById(vehicle.value.id)
    } else {
      bannerFeedback.value = catalogStore.error || t('vehicleDetail.coverUpdateError')
      toast.error(bannerFeedback.value)
    }
  } catch (err: any) {
    bannerFeedback.value = err.response?.data?.message || err.message || t('vehicleDetail.imageUploadError')
    toast.error(bannerFeedback.value)
  } finally {
    isUploadingCover.value = false
  }
}

const triggerGalleryUpload = () => {
  if (galleryFileInputRef.value) {
    galleryFileInputRef.value.value = ''
    galleryFileInputRef.value.click()
  }
}

const handleGalleryFileSelected = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file || !vehicle.value?.id) return

  isUploadingGallery.value = true
  bannerFeedback.value = null

  try {
    const success = await catalogStore.uploadGalleryImage(vehicle.value.id, file)
    if (success) {
      bannerFeedback.value = t('vehicleDetail.galleryAddedMsg')
      toast.success(bannerFeedback.value)
      await catalogStore.fetchVehicleById(vehicle.value.id)
      activeThumbnailIndex.value = Math.max(0, galleryImages.value.length - 1)
    } else {
      bannerFeedback.value = catalogStore.error || t('vehicleDetail.galleryUploadError')
      toast.error(bannerFeedback.value)
    }
  } catch (err: any) {
    bannerFeedback.value = err.response?.data?.message || err.message || t('vehicleDetail.galleryUploadException')
    toast.error(bannerFeedback.value)
  } finally {
    isUploadingGallery.value = false
  }
}

const isDealerOrOwner = computed(() => {
  return iamStore.roles.includes('ROLE_DEALER') ||
         iamStore.roles.includes('ROLE_ADMIN') ||
         Boolean(vehicle.value && iamStore.currentUser?.id && String(iamStore.currentUser.id) === String(vehicle.value.userId))
})

// Dealer Management State & Handlers
const isDeleteOpen = ref(false)
const isDeleting = ref(false)

const openEditModal = () => {
  if (!vehicle.value?.id) return
  router.push(`/dealer/inventory/${vehicle.value.id}/edit`)
}

const handleStatusChange = async (newStatus: string) => {
  if (!vehicle.value?.id) return
  bannerFeedback.value = null
  const success = await catalogStore.updateVehicleStatus(vehicle.value.id, newStatus)
  if (success) {
    const statusLabel = newStatus === 'ACTIVE' ? t('vehicleDetail.active') : (newStatus === 'RESERVED' ? t('vehicleDetail.reserved') : t('vehicleDetail.sold'))
    bannerFeedback.value = t('vehicleDetail.statusUpdatedMsg', { status: statusLabel })
    toast.success(bannerFeedback.value)
    await catalogStore.fetchVehicleActions(vehicle.value.id)
  } else {
    bannerFeedback.value = catalogStore.error || t('vehicleDetail.statusUpdateError')
    toast.error(bannerFeedback.value)
  }
}

const confirmDeleteVehicle = () => {
  isDeleteOpen.value = true
}

const handleDeleteVehicle = async () => {
  if (!vehicle.value?.id) return
  isDeleting.value = true
  try {
    const success = await catalogStore.deleteVehicle(vehicle.value.id)
    if (success) {
      isDeleteOpen.value = false
      toast.success(t('toast.vehicleDeleted'))
      router.push('/dealer/inventory')
    } else {
      bannerFeedback.value = catalogStore.error || t('vehicleDetail.deleteError')
      toast.error(bannerFeedback.value)
    }
  } finally {
    isDeleting.value = false
  }
}

const handleDeleteGalleryImage = async (index: number) => {
  if (!vehicle.value?.id) return
  if (!window.confirm(t('vehicleDetail.confirmDeleteGalleryImage', { index: index + 1 }))) return
  try {
    // Note: If index 0 is cover image (imagePath), gallery images start at 0 in backend images array
    // Check if index corresponds to images array
    const actualGalleryIndex = vehicle.value.imagePath ? (index - 1) : index
    if (actualGalleryIndex < 0) {
      bannerFeedback.value = t('vehicleDetail.coverDeleteHint')
      return
    }
    const success = await catalogStore.deleteGalleryImage(vehicle.value.id, actualGalleryIndex)
    if (success) {
      bannerFeedback.value = t('vehicleDetail.galleryDeletedMsg', { index: index + 1 })
      await catalogStore.fetchVehicleById(vehicle.value.id)
      if (activeThumbnailIndex.value >= galleryImages.value.length) {
        activeThumbnailIndex.value = Math.max(0, galleryImages.value.length - 1)
      }
    }
  } catch (e: any) {
    bannerFeedback.value = t('vehicleDetail.galleryDeleteError', { error: e?.message || t('vehicleDetail.unknownError') })
  }
}

// 2.41 createProspect state
const isProspectOpen = ref(false)
const isProspectSubmitting = ref(false)
const prospectForm = reactive({
  fullName: '',
  email: '',
  phone: '',
  monthlyIncome: 2500,
  downPayment: 5000,
  notes: ''
})

// 2.44 getTestDriveById & scheduleTestDrive state
const isTestDriveOpen = ref(false)
const isTestDriveSubmitting = ref(false)
const isLoadingSlots = ref(false)
const scheduledConfirmation = ref<TestDrive | null>(null)
const defaultDate = new Date(Date.now() + 86400000).toISOString().slice(0, 16)
const testDriveForm = reactive({
  scheduledDateTime: defaultDate,
  notes: '',
  reminderConsent: true
})

const selectSuggestedSlot = (slotIso: string) => {
  testDriveForm.scheduledDateTime = slotIso.slice(0, 16)
}

const formatSlotLabel = (slotIso: string) => {
  const d = new Date(slotIso)
  return Number.isNaN(d.getTime())
    ? slotIso.slice(0, 16).replace('T', ' ')
    : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const defaultVehicleFallback = 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80'

const galleryImages = computed<string[]>(() => {
  if (!vehicle.value) return []
  const list: string[] = []
  if (vehicle.value.imagePath) {
    list.push(vehicle.value.imagePath)
  }
  if (vehicle.value.images && Array.isArray(vehicle.value.images)) {
    vehicle.value.images.forEach((img) => {
      if (img && !list.includes(img)) list.push(img)
    })
  }
  if (list.length === 0) {
    list.push(defaultVehicleFallback)
  }
  return list
})

const currentHeroImage = computed<string>(() => {
  if (galleryImages.value.length > 0 && galleryImages.value[activeThumbnailIndex.value]) {
    return galleryImages.value[activeThumbnailIndex.value]!
  }
  return vehicle.value?.imagePath || defaultVehicleFallback
})

const onImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  if (!target.src.includes('unsplash.com')) {
    target.src = defaultVehicleFallback
  }
}

onMounted(async () => {
  if (vehicleId.value) {
    await Promise.all([
      catalogStore.fetchVehicleById(vehicleId.value),
      partnersStore.fetchFinancialEntities(),
      projectionsStore.fetchPublicVehicleSummary(vehicleId.value)
    ])
    if (isDealerOrOwner.value) {
      await catalogStore.fetchVehicleActions(vehicleId.value)
    }
    // US-35: Resume pending buyer action after login/register redirect
    if (iamStore.isAuthenticated) {
      const pendingRaw = sessionStorage.getItem('pending_vehicle_action')
      if (pendingRaw) {
        try {
          const pending = JSON.parse(pendingRaw)
          if (pending?.vehicleId === vehicleId.value) {
            sessionStorage.removeItem('pending_vehicle_action')
            if (pending.action === 'prospect') openProspectModal()
            else if (pending.action === 'test-drive') openTestDriveModal()
          }
        } catch {
          sessionStorage.removeItem('pending_vehicle_action')
        }
      }
    }
  }
})

const isHybridOrEfficient = computed(() => {
  if (!vehicle.value) return false
  const text = `${vehicle.value.brand} ${vehicle.value.model}`.toLowerCase()
  return text.includes('hybrid') || text.includes('híbrido') || text.includes('rav4') || text.includes('corolla')
})

const estimatedMonthlyPayment = computed(() => {
  if (!vehicle.value) return '0'
  const price = vehicle.value.priceAmount
  // Standard 48 months with 10% down payment and ~8.9% rate:
  const financed = price * 0.9
  const monthlyRate = 0.089 / 12
  const months = 48
  const pmt = (financed * (monthlyRate * Math.pow(1 + monthlyRate, months))) / (Math.pow(1 + monthlyRate, months) - 1)
  return Math.round(pmt).toLocaleString('en-US')
})

const dealerEntity = computed(() => {
  if (!vehicle.value?.financialEntityId) return undefined
  return partnersStore.financialEntities.find(e => e.id === vehicle.value?.financialEntityId)
})

const dealerName = computed(() => {
  return dealerEntity.value?.name || t('vehicleDetail.officialDealership')
})

const dealerInitials = computed(() => {
  const parts = dealerName.value.split(' ')
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase()
  }
  return dealerName.value.substring(0, 2).toUpperCase()
})

const goToPreEvaluation = () => {
  if (vehicle.value) {
    router.push(`/vehicles/${vehicle.value.id}/pre-evaluation`)
  }
}

const openProspectModal = () => {
  if (!iamStore.isAuthenticated) {
    sessionStorage.setItem('pending_vehicle_action', JSON.stringify({ vehicleId: vehicleId.value, action: 'prospect' }))
    toast.info(t('vehicleDetail.authRequiredForAction'))
    router.push({ name: 'sign-in', query: { redirect: `/vehicles/${vehicleId.value}` } })
    return
  }
  if (iamStore.currentUser) {
    prospectForm.fullName = iamStore.currentUser.username || ''
    prospectForm.email = iamStore.currentUser.username.includes('@') ? iamStore.currentUser.username : ''
  }
  isProspectOpen.value = true
}

const handleSubmitProspect = async () => {
  if (!vehicle.value) return
  isProspectSubmitting.value = true
  try {
    const prospect = await crmStore.createProspect({
      fullName: prospectForm.fullName,
      email: prospectForm.email,
      phone: prospectForm.phone,
      interestedVehicleId: vehicle.value.id,
      monthlyIncome: prospectForm.monthlyIncome,
      downPayment: prospectForm.downPayment,
      notes: prospectForm.notes
    })
    if (prospect) {
      bannerFeedback.value = t('vehicleDetail.prospectSuccessMsg', { brand: vehicle.value.brand, model: vehicle.value.model })
      toast.success(bannerFeedback.value)
      isProspectOpen.value = false
    } else {
      bannerFeedback.value = crmStore.error || t('vehicleDetail.prospectErrorMsg')
      toast.error(bannerFeedback.value)
    }
  } finally {
    isProspectSubmitting.value = false
  }
}

const openTestDriveModal = async () => {
  if (!iamStore.isAuthenticated) {
    sessionStorage.setItem('pending_vehicle_action', JSON.stringify({ vehicleId: vehicleId.value, action: 'test-drive' }))
    toast.info(t('vehicleDetail.authRequiredForAction'))
    router.push({ name: 'sign-in', query: { redirect: `/vehicles/${vehicleId.value}` } })
    return
  }
  scheduledConfirmation.value = null
  isTestDriveOpen.value = true
  const dealerId = vehicle.value?.financialEntityId
  if (dealerId) {
    isLoadingSlots.value = true
    try {
      const dateStr = testDriveForm.scheduledDateTime ? testDriveForm.scheduledDateTime.slice(0, 10) : undefined
      await crmStore.fetchSuggestedSlots(dealerId, dateStr)
    } finally {
      isLoadingSlots.value = false
    }
  }
}

const handleSubmitTestDrive = async () => {
  if (!vehicle.value) return
  isTestDriveSubmitting.value = true
  try {
    const scheduled = await crmStore.scheduleTestDrive({
      vehicleId: vehicle.value.id,
      dealershipId: vehicle.value.financialEntityId || '',
      scheduledDateTime: new Date(testDriveForm.scheduledDateTime).toISOString(),
      notes: testDriveForm.notes,
      reminderConsent: testDriveForm.reminderConsent
    })

    if (scheduled) {
      // 2.44 Exercise getTestDriveById to load fresh confirmed details from backend
      const confirmed = await crmStore.fetchTestDriveById(scheduled.id)
      scheduledConfirmation.value = confirmed || scheduled
      bannerFeedback.value = t('vehicleDetail.testDriveSuccessMsg', { id: scheduled.id.slice(0, 8) })
      toast.success(bannerFeedback.value)
    } else {
      bannerFeedback.value = crmStore.error || t('vehicleDetail.testDriveErrorMsg')
      toast.error(bannerFeedback.value)
    }
  } finally {
    isTestDriveSubmitting.value = false
  }
}
</script>

<style scoped>
</style>

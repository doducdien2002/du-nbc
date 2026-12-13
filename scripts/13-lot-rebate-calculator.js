// Max rebate per lot (USD) supplied by the site owner, 12/2026:
// Exness 10, GTCFX 40, VT Markets 11, FPG 11. Vantage is still unconfirmed.
const BROKER_REBATE_PER_LOT = {
    exness: 10,
    fpg: 11,
    vtmarkets: 11,
    vantage: 10,
    gtcfx: 40,
    other: 10
};

// Add the real feedback image paths here in matching order (01 to 10).
const FEEDBACK_IMAGES = [null, null, null, null, null, null, null, null, null, null];

(() => {
    const feedbackLightbox = document.querySelector('#bc-feedback-lightbox');
    const lightboxImage = document.querySelector('#bc-feedback-lightbox-image');
    const lightboxPlaceholder = document.querySelector('#bc-feedback-lightbox-placeholder');
    const lightboxTitle = document.querySelector('#bc-feedback-lightbox-title');

    document.querySelectorAll('.bc-feedback-thumb').forEach((thumbnail) => {
        const index = Number(thumbnail.dataset.feedbackIndex);
        const imagePath = FEEDBACK_IMAGES[index];
        const thumbnailImage = thumbnail.querySelector('.bc-feedback-thumb-image');
        const thumbnailPlaceholder = thumbnail.querySelector('.bc-feedback-thumb-placeholder');

        if (imagePath && thumbnailImage) {
            thumbnailImage.src = imagePath;
            thumbnailImage.hidden = false;
            if (thumbnailPlaceholder) thumbnailPlaceholder.hidden = true;
            thumbnailImage.addEventListener('error', () => {
                thumbnailImage.hidden = true;
                if (thumbnailPlaceholder) thumbnailPlaceholder.hidden = false;
            }, { once: true });
        }

        thumbnail.addEventListener('click', () => {
            if (!feedbackLightbox || !lightboxImage || !lightboxPlaceholder) return;

            const label = `Ảnh feedback ${String(index + 1).padStart(2, '0')}`;
            if (lightboxTitle) lightboxTitle.textContent = label;
            lightboxImage.onerror = null;

            if (imagePath) {
                lightboxImage.src = imagePath;
                lightboxImage.alt = label;
                lightboxImage.hidden = false;
                lightboxPlaceholder.hidden = true;
                lightboxImage.onerror = () => {
                    lightboxImage.hidden = true;
                    lightboxPlaceholder.hidden = false;
                };
            } else {
                lightboxImage.hidden = true;
                lightboxPlaceholder.hidden = false;
                const placeholderText = lightboxPlaceholder.querySelector('strong');
                if (placeholderText) placeholderText.textContent = `${label} chưa được thêm`;
            }

            if (!feedbackLightbox.open) feedbackLightbox.showModal();
        });
    });

    const feedbackClose = feedbackLightbox?.querySelector('[data-feedback-close]');
    feedbackClose?.addEventListener('click', () => feedbackLightbox.close());
    feedbackLightbox?.addEventListener('click', (event) => {
        if (event.target === feedbackLightbox) feedbackLightbox.close();
    });

    const flipStage = document.querySelector('[data-hero-flip]');
    const frontFace = flipStage?.querySelector('[data-flip-front]');
    const backFace = flipStage?.querySelector('[data-flip-back]');
    const flipInner = flipStage?.querySelector('.bc-home-hero-flip-inner');

    if (flipStage && frontFace && backFace && flipInner) {
        flipStage.querySelectorAll('[data-flip-toggle]').forEach((button) => {
            button.addEventListener('click', () => {
                const showBack = !flipStage.classList.contains('is-flipped');
                flipStage.classList.toggle('is-flipped', showBack);
                frontFace.inert = showBack;
                backFace.inert = !showBack;
                frontFace.setAttribute('aria-hidden', String(showBack));
                backFace.setAttribute('aria-hidden', String(!showBack));
                flipStage.querySelectorAll('[data-flip-toggle]').forEach((toggle) => {
                    toggle.setAttribute('aria-pressed', String(showBack));
                });

                const nextButton = (showBack ? backFace : frontFace).querySelector('[data-flip-toggle]');
                requestAnimationFrame(() => nextButton?.focus({ preventScroll: true }));
            });
        });
    }

    const calculator = document.querySelector('[data-rebate-estimator]');
    const brokerSelect = calculator?.querySelector('#bc-lot-broker');
    const slider = calculator?.querySelector('#bc-lot-slider');
    const rateValue = calculator?.querySelector('#bc-lot-rate-value');
    const lotOutput = calculator?.querySelector('#bc-lot-count');
    const cashbackOutput = calculator?.querySelector('#bc-lot-cashback');
    const estimateCaption = calculator?.querySelector('#bc-lot-estimate-caption');

    const brokerPickerUi = calculator?.querySelector('[data-broker-picker-ui]');
    const pickerTrigger = brokerPickerUi?.querySelector('[data-broker-picker-trigger]');
    const pickerPanel = brokerPickerUi?.querySelector('[data-broker-picker-panel]');
    const pickerName = brokerPickerUi?.querySelector('#bc-broker-picker-name');
    const pickerLogo = brokerPickerUi?.querySelector('[data-broker-picker-logo]');
    const pickerImage = brokerPickerUi?.querySelector('[data-broker-picker-image]');
    const pickerOptions = [...(brokerPickerUi?.querySelectorAll('[data-broker-value]') || [])];
    const brokerCardFace = brokerPickerUi?.closest('.bc-home-hero-front');

    if (brokerSelect && brokerPickerUi && pickerTrigger && pickerPanel && pickerName && pickerLogo && pickerImage && pickerOptions.length) {
        const brokerField = brokerPickerUi.closest('[data-broker-field]');
        brokerField?.classList.add('has-icon-picker');
        brokerPickerUi.hidden = false;
        brokerSelect.tabIndex = -1;
        brokerSelect.setAttribute('aria-hidden', 'true');

        const syncPickerSelection = () => {
            const selected = pickerOptions.find((option) => option.dataset.brokerValue === brokerSelect.value);
            pickerOptions.forEach((option) => {
                const isSelected = option === selected;
                option.setAttribute('aria-selected', String(isSelected));
                option.tabIndex = isSelected ? 0 : -1;
            });

            if (selected) {
                pickerName.textContent = selected.querySelector('span:last-child')?.textContent?.trim() || selected.textContent.trim();
                const logo = selected.querySelector('img');
                pickerImage.src = logo?.getAttribute('src') || '';
                pickerImage.alt = '';
                pickerLogo.hidden = !logo;
            } else {
                pickerName.textContent = 'Chọn sàn...';
                pickerImage.removeAttribute('src');
                pickerLogo.hidden = true;
            }
        };

        const closePicker = (restoreFocus = false) => {
            pickerPanel.hidden = true;
            pickerTrigger.setAttribute('aria-expanded', 'false');
            brokerPickerUi.classList.remove('is-open');
            brokerCardFace?.classList.remove('broker-picker-open');
            if (restoreFocus) pickerTrigger.focus({ preventScroll: true });
        };

        const openPicker = () => {
            pickerPanel.hidden = false;
            pickerTrigger.setAttribute('aria-expanded', 'true');
            brokerPickerUi.classList.add('is-open');
            brokerCardFace?.classList.add('broker-picker-open');
            const optionToFocus = pickerOptions.find((option) => option.dataset.brokerValue === brokerSelect.value) || pickerOptions[0];
            requestAnimationFrame(() => optionToFocus?.focus({ preventScroll: true }));
        };

        const chooseBroker = (option) => {
            if (!option || !brokerSelect.querySelector(`option[value="${option.dataset.brokerValue}"]`)) return;
            brokerSelect.value = option.dataset.brokerValue;
            brokerSelect.dispatchEvent(new Event('change', { bubbles: true }));
            syncPickerSelection();
            closePicker(true);
        };

        pickerTrigger.addEventListener('click', () => {
            if (pickerPanel.hidden) openPicker();
            else closePicker();
        });
        pickerTrigger.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                if (pickerPanel.hidden) openPicker();
            }
        });
        pickerOptions.forEach((option, index) => {
            option.addEventListener('click', () => chooseBroker(option));
            option.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') {
                    event.preventDefault();
                    closePicker(true);
                    return;
                }
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    chooseBroker(option);
                    return;
                }
                let nextIndex = index;
                if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = (index + 1) % pickerOptions.length;
                else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = (index - 1 + pickerOptions.length) % pickerOptions.length;
                else if (event.key === 'Home') nextIndex = 0;
                else if (event.key === 'End') nextIndex = pickerOptions.length - 1;
                else return;
                event.preventDefault();
                pickerOptions[nextIndex].focus();
            });
        });
        brokerSelect.addEventListener('change', syncPickerSelection);
        document.addEventListener('pointerdown', (event) => {
            if (!brokerPickerUi.contains(event.target) && !pickerPanel.hidden) closePicker();
        });
        brokerPickerUi.addEventListener('focusout', () => {
            requestAnimationFrame(() => {
                if (!brokerPickerUi.contains(document.activeElement) && !pickerPanel.hidden) closePicker();
            });
        });
        syncPickerSelection();
    }

    if (!calculator || !brokerSelect || !slider || !rateValue || !lotOutput || !cashbackOutput || slider.dataset.bound === '1') return;

    const lotFormatter = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
    });
    const amountFormatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

    const updateEstimate = () => {
        const lots = Number(slider.value);
        const minimum = Number(slider.min) || 0;
        const maximum = Number(slider.max) || 100;
        const progress = maximum > minimum ? ((lots - minimum) / (maximum - minimum)) * 100 : 0;
        const lotText = `${lotFormatter.format(lots)} lot`;

        lotOutput.textContent = lotText;
        slider.setAttribute('aria-valuetext', lotText);
        slider.style.setProperty('--bc-lot-progress', `${progress}%`);

        const brokerKey = brokerSelect.value;
        const brokerName = brokerSelect.selectedOptions[0]?.textContent?.trim() || '';
        if (!brokerKey) {
            rateValue.textContent = 'Chọn sàn';
            cashbackOutput.textContent = '—';
            if (estimateCaption) estimateCaption.textContent = 'Chọn sàn để xem mức hoàn';
            return;
        }

        const ratePerLot = BROKER_REBATE_PER_LOT[brokerKey];
        if (!Number.isFinite(ratePerLot) || ratePerLot < 0) {
            rateValue.textContent = 'Chưa cấu hình';
            cashbackOutput.textContent = '—';
            if (estimateCaption) estimateCaption.textContent = `Chưa có mức hoàn ${brokerName} trong cấu hình`;
            return;
        }

        rateValue.textContent = amountFormatter.format(ratePerLot);
        cashbackOutput.textContent = amountFormatter.format(lots * ratePerLot);
        if (estimateCaption) estimateCaption.textContent = `${brokerName}: ${lotText} × ${amountFormatter.format(ratePerLot)} / lot`;
    };

    slider.dataset.bound = '1';
    slider.addEventListener('input', updateEstimate);
    brokerSelect.addEventListener('change', updateEstimate);
    updateEstimate();
})();

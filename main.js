const ORGANIZATION_ID = '001a79';
const GENERAL_PROTOCOL_ID = '88';
const ULTRASONIC_PROTOCOL_ID = 'a8';
const DEFAULT_PROTOCOL_ID = GENERAL_PROTOCOL_ID;

// model codes
const ULTRASONIC_DEVICES_MODEL_CODES = ['5001', '5002', '5003'];

// expected arguments length
const DEVICE_ID_SIZE = 18;
const EUI_SIZE = 16;
const MODEL_CODE_LENGTH = 4;

// conversion constants
const YEAR_PREFIX = '20';
const NUMBER_PREFIX = '00';
const YEAR_SLICE_START = 2; // skip "20" prefix from year
const NUMBER_SLICE_START = 2; // skip "00" prefix from number
const YEAR_DIGITS = 2;
const NUMBER_DIGITS = 6;
const HEX_YEAR_START = 8;
const HEX_YEAR_END = 10;
const HEX_NUMBER_START = 10;

/**
 * Gets protocol ID for device by model code
 * @param {string} modelCode - device model code
 * @returns {string} - protocol ID
 */
function getProtocolIdForDevice(modelCode) {
    const normalizedModelCode = modelCode.toString().padStart(4, '0');

    if ( ULTRASONIC_DEVICES_MODEL_CODES.includes(normalizedModelCode) ) {
        return ULTRASONIC_PROTOCOL_ID;
    }

    return DEFAULT_PROTOCOL_ID;
}

/**
 * Extracts model code from Device ID
 * @param {string} deviceId - Device ID in format XXXX.XXXXXXXX.XXXX
 * @returns {string|null} - model code or null if invalid format
 */
function getModelCodeFromDeviceId(deviceId) {
    if (!isValidDeviceId(deviceId)) {
        return null;
    }
    
    const parts = deviceId.split('.');
    return parts[0];
}

const conversionType = document.getElementById('conversion-type');
const deviceIdFields = document.getElementById('deviceid-fields');
const euiFields = document.getElementById('eui-fields');
const convertBtn = document.getElementById('convert-btn');
const resultDiv = document.getElementById('result');
const resultText = document.getElementById('result-text');

const deviceIdInput = document.getElementById('deviceid-input');
const modelCodeInput = document.getElementById('model-code');
const euiInput = document.getElementById('eui-input');

const deviceIdError = document.getElementById('deviceid-error');
const modelCodeError = document.getElementById('model-code-error');
const euiError = document.getElementById('eui-error');
const copyBtn = document.getElementById('copy-btn');

function handleConvert() {
    clearErrors();

    if (conversionType.value === 'deviceid-to-eui') {
        const deviceId = deviceIdInput.value.trim();

        if (!isValidDeviceId(deviceId)) {
            showError(
                deviceIdError,
                deviceIdInput,
                'Format must be XXXX.XXXXXXXX.XXXX (e.g., 2145.00023003.2021)'
            );
            return;
        }

        const eui = getEuiFromDeviceId(deviceId);
        if (eui) {
            resultText.innerHTML = `EUI: <strong>${eui}</strong>`;
            resultDiv.classList.remove('hidden');
        }
    } else {
        const modelCode = modelCodeInput.value.trim();
        const eui = euiInput.value.trim();

        if (!isValidModelCode(modelCode)) {
            showError(
                modelCodeError,
                modelCodeInput,
                'Model code must be 1-4 digits (e.g., 2145)'
            );
            return;
        }

        if (!isValidEui(eui)) {
            showError(
                euiError,
                euiInput,
                'EUI must be exactly 16 hexadecimal characters (e.g., 001a7988150059db)'
            );
            return;
        }

        const deviceId = getDeviceIdFromEui(modelCode, eui);
        if (deviceId) {
            resultText.innerHTML = `DevCode: <strong>${deviceId}</strong>`;
            resultDiv.classList.remove('hidden');
        }
    }
}

conversionType.addEventListener('change', function() {
    if (this.value === 'deviceid-to-eui') {
        deviceIdFields.classList.remove('hidden');
        euiFields.classList.add('hidden');
    } else {
        deviceIdFields.classList.add('hidden');
        euiFields.classList.remove('hidden');
    }
    resultDiv.classList.add('hidden');
    clearErrors();
});

convertBtn.addEventListener('click', handleConvert);

// Handle Enter key press to trigger conversion
function handleEnterKey(e) {
    if (e.key === 'Enter') {
        handleConvert();
    }
}

deviceIdInput.addEventListener('keypress', handleEnterKey);
modelCodeInput.addEventListener('keypress', handleEnterKey);
euiInput.addEventListener('keypress', handleEnterKey);

// Copy button functionality
copyBtn.addEventListener('click', async function() {
    const resultValue = resultText.textContent.replace(/^(EUI|DevCode):\s*/, '').trim();

    try {
        await navigator.clipboard.writeText(resultValue);

        // Visual feedback
        const originalText = this.innerHTML;
        this.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13 4L6 11L3 8" stroke="currentColor" stroke-width="2" fill="none"/></svg> Copied!';
        this.style.backgroundColor = '#4CAF50';

        setTimeout(() => {
            this.innerHTML = originalText;
            this.style.backgroundColor = '';
        }, 2000);
    } catch (err) {
        console.error('Failed to copy:', err);
        alert('Failed to copy to clipboard');
    }
});

function isValidDeviceId(deviceId) {
    if (typeof deviceId !== 'string' || deviceId.length !== DEVICE_ID_SIZE) {
        return false;
    }
    
    const regex = /^\d{4}\.\d{8}\.\d{4}$/;
    return regex.test(deviceId);
}

function isValidEui(eui) {
    if (typeof eui !== 'string' || eui.length !== EUI_SIZE) {
        return false;
    }

    const regex = /^[0-9a-f]{16}$/i;
    return regex.test(eui);
}

/**
 * Validates model code format
 * @param {string} modelCode - Model code to validate
 * @returns {boolean} - true if valid
 */
function isValidModelCode(modelCode) {
    if (typeof modelCode !== 'string' || modelCode.trim().length === 0) {
        return false;
    }

    // Model code should be 1-4 digits
    const regex = /^\d{1,4}$/;
    return regex.test(modelCode.trim());
}

function clearErrors() {
    deviceIdError.classList.add('hidden');
    modelCodeError.classList.add('hidden');
    euiError.classList.add('hidden');

    // Reset aria-invalid attributes
    deviceIdInput.setAttribute('aria-invalid', 'false');
    modelCodeInput.setAttribute('aria-invalid', 'false');
    euiInput.setAttribute('aria-invalid', 'false');
}

function showError(errorElement, inputElement, message) {
    errorElement.textContent = message;
    errorElement.classList.remove('hidden');
    inputElement.setAttribute('aria-invalid', 'true');
}

/**
 * Converts Device ID to EUI format
 * @param {string} deviceId - Device ID in format XXXX.XXXXXXXX.XXXX
 * @returns {string|null} - EUI in hex format or null if invalid
 *
 * Conversion algorithm:
 * - DeviceID format: MODELCODE.00NUMBER.20YEAR (e.g., 2145.00023003.2021)
 * - EUI format: ORGID + PROTOCOLID + YEAR_HEX + NUMBER_HEX (e.g., 001a7988150059db)
 * - Extract NUMBER (skip "00" prefix) and YEAR (skip "20" prefix)
 * - Convert to hexadecimal and combine with organization and protocol IDs
 */
function getEuiFromDeviceId(deviceId) {
    if (!isValidDeviceId(deviceId)) {
        return null;
    }

    const modelCode = getModelCodeFromDeviceId(deviceId);
    const protocolId = getProtocolIdForDevice(modelCode);

    // Split DeviceID: modelCode.00NUMBER.20YEAR
    const [, number, year] = deviceId.split('.');

    // Extract actual number (remove "00" prefix) and convert to hex
    const actualNumber = number.slice(NUMBER_SLICE_START);
    const hexNumber = parseInt(actualNumber, 10).toString(16).padStart(NUMBER_DIGITS, '0');

    // Extract actual year (remove "20" prefix) and convert to hex
    const actualYear = year.slice(YEAR_SLICE_START);
    const hexYear = parseInt(actualYear, 10).toString(16).padStart(YEAR_DIGITS, '0');

    // Combine: ORGANIZATION_ID + PROTOCOL_ID + YEAR_HEX + NUMBER_HEX
    return `${ORGANIZATION_ID}${protocolId}${hexYear}${hexNumber}`;
}

/**
 * Converts EUI to Device ID format
 * @param {string} modelCode - Device model code
 * @param {string} eui - EUI in hex format (16 characters)
 * @returns {string|null} - Device ID or null if invalid
 *
 * Conversion algorithm:
 * - EUI format: ORGID + PROTOCOLID + YEAR_HEX + NUMBER_HEX (e.g., 001a7988150059db)
 * - DeviceID format: MODELCODE.00NUMBER.20YEAR (e.g., 2145.00023003.2021)
 * - Validate EUI starts with correct organization ID and protocol ID for the model
 * - Extract hex year and number, convert to decimal
 * - Format as DeviceID with "00" and "20" prefixes
 */
function getDeviceIdFromEui(modelCode, eui) {
    if (!modelCode || !isValidEui(eui)) {
        return null;
    }

    // Normalize model code to 4 digits
    modelCode = modelCode.toString().padStart(MODEL_CODE_LENGTH, '0');
    const protocolId = getProtocolIdForDevice(modelCode);

    // Validate EUI prefix matches expected organization ID and protocol ID
    const expectedPrefix = `${ORGANIZATION_ID}${protocolId}`;
    if (!eui.startsWith(expectedPrefix)) {
        showError(
            euiError,
            euiInput,
            `EUI doesn't start with expected prefix ${expectedPrefix} for device ${modelCode}`
        );
        return null;
    }

    // Extract year and number from EUI (in hexadecimal)
    const hexYear = eui.slice(HEX_YEAR_START, HEX_YEAR_END);
    const hexNumber = eui.slice(HEX_NUMBER_START);

    // Convert from hex to decimal and pad with zeros
    const year = parseInt(hexYear, 16).toString().padStart(YEAR_DIGITS, '0');
    const number = parseInt(hexNumber, 16).toString().padStart(NUMBER_DIGITS, '0');

    // Format as DeviceID: MODELCODE.00NUMBER.20YEAR
    return `${modelCode}.${NUMBER_PREFIX}${number}.${YEAR_PREFIX}${year}`;
}
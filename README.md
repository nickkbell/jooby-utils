# DevCode / DevEUI Converter

A simple, fast, and user-friendly web tool for converting between DevCode and DevEUI formats for IoT devices.

## Overview

This tool enables bidirectional conversion between two device identifier formats:
- **DevCode**: Human-readable format (e.g., `2145.00023003.2021`)
- **DevEUI**: Hexadecimal EUI format (e.g., `001a7988150059db`)

## Features

- ✅ **Bidirectional Conversion**: Convert from DevCode to DevEUI and vice versa
- ✅ **Input Validation**: Real-time validation with helpful error messages
- ✅ **Copy to Clipboard**: One-click copying of conversion results
- ✅ **Responsive Design**: Works seamlessly on desktop and mobile devices
- ✅ **Accessibility**: Full ARIA support for screen readers
- ✅ **Clean UI**: Modern, intuitive interface with smooth transitions
- ✅ **Multiple Protocol Support**: Handles different device types (General, Ultrasonic)

## Usage

### DevCode to DevEUI Conversion

1. Select "DevCode to DevEUI" from the conversion type dropdown
2. Enter a DevCode in the format `XXXX.XXXXXXXX.XXXX` (e.g., `2145.00023003.2021`)
3. Click "Convert" or press Enter
4. The DevEUI will be displayed (e.g., `001a7988150059db`)
5. Click the "Copy" button to copy the result to your clipboard

### DevEUI to DevCode Conversion

1. Select "DevEUI to DevCode" from the conversion type dropdown
2. Enter the Model Code (e.g., `2145`)
3. Enter the DevEUI as 16 hexadecimal characters (e.g., `001a7988150059db`)
4. Click "Convert" or press Enter
5. The DevCode will be displayed (e.g., `2145.00023003.2021`)
6. Click the "Copy" button to copy the result to your clipboard

## Format Specifications

### DevCode Format
```
MODELCODE.00NUMBER.20YEAR
```
- **MODELCODE**: 4-digit device model identifier
- **NUMBER**: 6-digit sequential number (with "00" prefix making it 8 digits)
- **YEAR**: 2-digit year (with "20" prefix making it 4 digits)

Example: `2145.00023003.2021`
- Model Code: `2145`
- Number: `023003` (00023003)
- Year: `21` (2021)

### DevEUI Format
```
ORGANIZATION_ID + PROTOCOL_ID + YEAR_HEX + NUMBER_HEX
```
- **ORGANIZATION_ID**: `001a79` (6 hex characters)
- **PROTOCOL_ID**:
  - `88` for general devices
  - `a8` for ultrasonic devices (models 5001, 5002, 5003)
- **YEAR_HEX**: 2 hex characters (year in hexadecimal)
- **NUMBER_HEX**: 6 hex characters (number in hexadecimal)

Example: `001a7988150059db`
- Organization ID: `001a79`
- Protocol ID: `88` (general device)
- Year: `15` (hex) = 21 (decimal) = 2021
- Number: `0059db` (hex) = 23003 (decimal)

## Conversion Algorithm

### DevCode → DevEUI

1. Extract model code from DevCode to determine protocol ID
2. Extract number (skip "00" prefix) and year (skip "20" prefix)
3. Convert number and year from decimal to hexadecimal
4. Combine: `ORGANIZATION_ID + PROTOCOL_ID + YEAR_HEX + NUMBER_HEX`

### DevEUI → DevCode

1. Validate EUI starts with correct organization ID and protocol ID for the model
2. Extract year and number from EUI (in hexadecimal)
3. Convert from hexadecimal to decimal
4. Format as: `MODELCODE.00NUMBER.20YEAR`

## Device Types

The converter automatically detects and applies the correct protocol ID based on the model code:

### General Devices (Protocol ID: `88`)
Most devices use this protocol ID by default.

### Ultrasonic Devices (Protocol ID: `a8`)
- Model 5001
- Model 5002
- Model 5003

## Technical Details

### Browser Compatibility
- Modern browsers with ES6+ support
- Requires Clipboard API support for copy functionality
- Fully responsive (mobile and desktop)

### Files
- `index.html` - Main HTML structure
- `main.js` - Conversion logic and UI interactions
- `style.css` - Styling and responsive design

### Validation Rules
- **DevCode**: Must be exactly 18 characters in format `XXXX.XXXXXXXX.XXXX` (all digits)
- **DevEUI**: Must be exactly 16 hexadecimal characters (0-9, a-f, A-F)
- **Model Code**: Must be 1-4 digits

## Error Handling

The tool provides clear, informative error messages for:
- Invalid format (with examples)
- Incorrect prefix in EUI for given model code
- Missing required fields
- Invalid characters

All error messages are displayed inline and are accessible to screen readers.

## Accessibility Features

- ARIA labels for all interactive elements
- Live regions for dynamic content updates
- Keyboard navigation support (Tab, Enter)
- Clear focus indicators
- High contrast error states
- Screen reader friendly error messages

## Development

### Adding New Device Types

To add support for a new device type with a different protocol ID:

1. Add the protocol ID constant in `main.js`:
```javascript
const NEW_PROTOCOL_ID = 'XX';
```

2. Add model codes to the appropriate array:
```javascript
const NEW_DEVICE_MODEL_CODES = ['XXXX', 'YYYY'];
```

3. Update `getProtocolIdForDevice()` function:
```javascript
if (NEW_DEVICE_MODEL_CODES.includes(normalizedModelCode)) {
    return NEW_PROTOCOL_ID;
}
```

### Running Locally

Simply open `index.html` in a web browser. No build process or server required.

## License

MIT License - Feel free to use and modify as needed.

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## Examples

### Example 1: General Device
```
DevCode: 2145.00023003.2021
   ↓
DevEUI: 001a7988150059db
```

### Example 2: Ultrasonic Device (Model 5001)
```
DevCode: 5001.00001234.2023
   ↓
DevEUI: 001a79a8170004d2
```
(Note: Protocol ID is `a8` instead of `88`)

## Support

For issues, questions, or suggestions, please open an issue in the repository.

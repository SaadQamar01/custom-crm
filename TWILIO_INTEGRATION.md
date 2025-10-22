# Twilio Integration Guide

This document outlines the Twilio communication services integration in the Custom CRM application.

## Overview

The CRM app now includes comprehensive Twilio integration for:
- **Voice Calls**: Make and receive phone calls
- **SMS Messaging**: Send text messages to leads and contacts
- **Call Management**: Track call status, duration, and history

## Architecture

The integration uses a hybrid approach:
- **Frontend**: React Native app with Twilio service layer
- **Backend**: Node.js API server handling Twilio operations
- **Communication**: REST API calls between frontend and backend

## Key Components

### 1. Twilio Service (`services/twilio.ts`)

The main service file providing Twilio functionality:

```typescript
// Key functions:
- initializeTwilio(): Promise<string>     // Initialize Twilio with token
- makeCall(from, to, onStatusChange)       // Make voice calls
- endCall()                                // End active calls
- sendSMS(to, message, from?)              // Send SMS messages
- getCallHistory()                         // Fetch call history
- cleanupTwilio()                         // Cleanup resources
```

### 2. Updated Components

#### Dialer Screen (`app/(tabs)/dialer.tsx`)
- Real-time call status tracking
- Call duration display
- Proper Twilio initialization and cleanup
- Error handling for call failures

#### Leads Screen (`app/(tabs)/leads.tsx`)
- Direct calling from lead contact information
- SMS messaging to leads
- Integration with available Twilio numbers

#### Recent Calls Screen (`app/(tabs)/recent.tsx`)
- Call history integration
- Quick callback functionality
- Call management features

## Features Implemented

### Voice Calling
- ✅ Make outgoing calls to any phone number
- ✅ Real-time call status updates (connecting, connected, disconnected)
- ✅ Call duration tracking
- ✅ Call end functionality
- ✅ Error handling and user feedback

### SMS Messaging
- ✅ Send SMS messages to leads
- ✅ Custom message templates
- ✅ Error handling for failed messages
- ✅ Success confirmations

### Call Management
- ✅ Call history tracking
- ✅ Call status monitoring
- ✅ Resource cleanup on app close
- ✅ Multiple calling number support

## Backend API Endpoints

The integration expects these backend endpoints:

```
POST /token          - Get Twilio access token
POST /voice          - Initiate voice calls
POST /sms            - Send SMS messages
GET  /call-history   - Fetch call history
GET  /active-numbers - Get available calling numbers
```

## Environment Variables

Required environment variables:

```bash
EXPO_PUBLIC_API_URL=http://localhost:5000  # Backend API URL
```

## Usage Examples

### Making a Call
```typescript
import { makeCall } from '@/services/twilio';

await makeCall('+1234567890', '+0987654321', (callState) => {
  console.log('Call status:', callState.status);
  console.log('Duration:', callState.duration);
});
```

### Sending SMS
```typescript
import { sendSMS } from '@/services/twilio';

await sendSMS('+1234567890', 'Hello from CRM!', '+0987654321');
```

### Initializing Twilio
```typescript
import { initializeTwilio } from '@/services/twilio';

const token = await initializeTwilio();
console.log('Twilio initialized with token:', token);
```

## Error Handling

The integration includes comprehensive error handling:

- **Network Errors**: API connection failures
- **Authentication Errors**: Invalid tokens or credentials
- **Call Errors**: Failed call attempts
- **SMS Errors**: Message delivery failures

All errors are logged to console and displayed to users via alerts.

## Testing

To test the integration:

1. **Start Backend Server**: Ensure your Twilio backend is running
2. **Configure Environment**: Set `EXPO_PUBLIC_API_URL` to your backend URL
3. **Test Voice Calls**: Use the dialer to make test calls
4. **Test SMS**: Send test messages from the leads screen
5. **Monitor Logs**: Check console for Twilio events and errors

## Dependencies

Added packages:
```json
{
  "@twilio/voice-sdk": "^2.0.0",
  "twilio": "^4.0.0"
}
```

## Security Considerations

- **Token Management**: Access tokens are fetched from backend, not stored in frontend
- **API Keys**: Twilio credentials are kept secure on backend only
- **HTTPS**: All API calls should use HTTPS in production
- **Input Validation**: Phone numbers and messages are validated before sending

## Troubleshooting

### Common Issues

1. **"Twilio device not initialized"**
   - Ensure backend is running and accessible
   - Check API URL configuration
   - Verify token endpoint is working

2. **"Failed to make call"**
   - Check phone number format
   - Verify Twilio account has sufficient credits
   - Ensure backend voice endpoint is configured

3. **"Failed to send SMS"**
   - Verify SMS endpoint is implemented
   - Check message content restrictions
   - Ensure Twilio number can send SMS

### Debug Mode

Enable debug logging by setting log level in the Twilio service:

```typescript
// In services/twilio.ts
device = new Device(token, {
  logLevel: 'debug',  // Enable detailed logging
});
```

## Future Enhancements

Potential improvements for future versions:

- **Real-time Voice SDK**: Direct browser/mobile voice integration
- **Call Recording**: Record and playback call conversations
- **Video Calls**: Add video calling capabilities
- **Push Notifications**: Real-time call/SMS notifications
- **Call Analytics**: Detailed call metrics and reporting
- **Multi-language Support**: International calling features

## Support

For issues or questions about the Twilio integration:

1. Check this documentation
2. Review Twilio's official documentation
3. Check backend API logs
4. Verify environment configuration
5. Test with Twilio's test credentials

---

**Note**: This integration requires a properly configured Twilio backend server. Ensure your backend implements all required endpoints and has valid Twilio credentials configured.

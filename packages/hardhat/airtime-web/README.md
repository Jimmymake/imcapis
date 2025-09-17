# 📱 ImpalaPay Airtime Web Application

A beautiful web interface for buying airtime using CELO and IMC tokens.

## 🚀 Features

- **Dual Payment Methods**: CELO and IMC tokens
- **Real-time Conversion**: 1 CELO = 44.65 KES, 1 IMC = 1 KES
- **Smart Calculation**: Automatically shows airtime amount
- **Collection Account**: Displays your collection address
- **Responsive Design**: Works on all devices
- **Bootstrap UI**: Modern, professional interface

## 🛠️ Setup

### Prerequisites
- PHP 7.4+ with cURL extension
- Web server (Apache/Nginx) or PHP built-in server
- Your Node.js API server running on port 3000

### Installation

1. **Start your Node.js API server:**
   ```bash
   cd packages/hardhat/api
   node server.js
   ```

2. **Start the PHP web server:**
   ```bash
   cd packages/hardhat/airtime-web
   php -S localhost:8000
   ```

3. **Open in browser:**
   ```
   http://localhost:8000
   ```

## 💰 Payment Flow

1. **User enters phone number and amount**
2. **Selects payment method** (CELO or IMC)
3. **Sees real-time calculation** of airtime amount
4. **Clicks "Send Airtime Request"**
5. **API processes the request** and returns response
6. **User sends payment** to collection account
7. **Airtime is delivered** automatically

## 🔧 Configuration

Edit `index.php` to modify:
- **Collection Account**: `$COLLECTION_ACCOUNT`
- **CELO Rate**: `$CELO_RATE` (currently 44.65)
- **API Base URL**: `$API_BASE`

## 📱 API Integration

The web app calls your airtime API:
```
POST http://localhost:3000/api/airtime/send
{
  "phoneNumber": "+254700000000",
  "amount": 100
}
```

## 🎨 UI Components

- **Exchange Rate Display**: Shows current CELO/IMC rates
- **Payment Method Cards**: Interactive selection
- **Real-time Calculation**: Updates as user types
- **Collection Account**: Copyable address with QR placeholder
- **Response Display**: Shows API results
- **Instructions**: Step-by-step guide

## 🔒 Security Features

- **Input Validation**: Server-side validation
- **CORS Handling**: Proper API communication
- **Error Handling**: Graceful error display
- **Rate Limiting**: Built into your API

## 🚀 Production Deployment

1. **Use a proper web server** (Apache/Nginx)
2. **Enable HTTPS** for security
3. **Set up environment variables** for sensitive data
4. **Configure CORS** if needed
5. **Add rate limiting** and monitoring

## 📞 Support

For issues or questions:
- Check API server logs
- Verify PHP cURL extension
- Ensure API server is running
- Check network connectivity

## 🎯 Next Steps

- Add QR code generation for collection address
- Implement payment verification
- Add transaction history
- Integrate with wallet connect
- Add admin dashboard

# Grocery Store API Integration Setup

## Overview
AfriRide integrates with major South African grocery store chains to provide real-time inventory, pricing, and ordering capabilities. This document outlines how to configure and connect to these APIs for production deployment.

## Supported Grocery Stores

### 1. Pick n Pay
- **API Documentation**: Contact Pick n Pay corporate partnerships
- **Required Environment Variables**:
  ```
  PICKNPAY_API_URL=https://api.picknpay.co.za/v1
  PICKNPAY_API_KEY=your_api_key_here
  ```
- **Rate Limit**: 60 requests/minute
- **Contact**: partnerships@picknpay.co.za

### 2. Checkers
- **API Documentation**: Shoprite Holdings API portal
- **Required Environment Variables**:
  ```
  CHECKERS_API_URL=https://api.checkers.co.za/v1
  CHECKERS_API_KEY=your_api_key_here
  ```
- **Rate Limit**: 100 requests/minute
- **Contact**: developers@shoprite.co.za

### 3. Woolworths Food
- **API Documentation**: Woolworths B2B partner portal
- **Required Environment Variables**:
  ```
  WOOLWORTHS_API_URL=https://api.woolworths.co.za/v1
  WOOLWORTHS_API_KEY=your_api_key_here
  ```
- **Rate Limit**: 50 requests/minute
- **Contact**: partnerships@woolworths.co.za

### 4. SPAR
- **API Documentation**: SPAR Group API access
- **Required Environment Variables**:
  ```
  SPAR_API_URL=https://api.spar.co.za/v1
  SPAR_API_KEY=your_api_key_here
  ```
- **Rate Limit**: 80 requests/minute
- **Contact**: tech-partnerships@spar.co.za

## API Integration Process

### Step 1: Apply for API Access
1. Contact each grocery store's partnership team
2. Provide business registration documents
3. Describe integration use case (on-demand delivery platform)
4. Request API access and documentation

### Step 2: Set Up Authentication
Each store uses different authentication methods:
- **Pick n Pay**: X-API-Key header
- **Checkers**: Authorization Bearer token
- **Woolworths**: X-WW-API-Key header
- **SPAR**: X-SPAR-Key header

### Step 3: Configure Environment Variables
Add the following to your production environment:

```bash
# Pick n Pay
PICKNPAY_API_URL=https://api.picknpay.co.za/v1
PICKNPAY_API_KEY=your_picknpay_key

# Checkers
CHECKERS_API_URL=https://api.checkers.co.za/v1
CHECKERS_API_KEY=your_checkers_key

# Woolworths
WOOLWORTHS_API_URL=https://api.woolworths.co.za/v1
WOOLWORTHS_API_KEY=your_woolworths_key

# SPAR
SPAR_API_URL=https://api.spar.co.za/v1
SPAR_API_KEY=your_spar_key
```

## API Endpoints Used

### Store Locations
- `GET /stores?lat={lat}&lng={lng}&radius={radius}`
- Returns stores within delivery range

### Product Catalog
- `GET /stores/{storeId}/products?category={category}&search={search}`
- Returns available products with real-time pricing

### Categories
- `GET /stores/{storeId}/categories`
- Returns product categories for store

### Availability Check
- `POST /stores/{storeId}/products/availability`
- Checks real-time stock levels

### Basket Calculation
- `POST /stores/{storeId}/basket/calculate`
- Calculates total with taxes, fees, and discounts

### Order Creation
- `POST /stores/{storeId}/orders`
- Creates order and initiates fulfillment

### Delivery Estimates
- `POST /stores/{storeId}/delivery/estimate`
- Gets delivery time estimates

## Testing Setup

### Sandbox Environment
Most stores provide sandbox environments for testing:

```bash
# Development/Testing URLs
PICKNPAY_API_URL=https://sandbox-api.picknpay.co.za/v1
CHECKERS_API_URL=https://sandbox-api.checkers.co.za/v1
WOOLWORTHS_API_URL=https://sandbox-api.woolworths.co.za/v1
SPAR_API_URL=https://sandbox-api.spar.co.za/v1
```

### Testing Process
1. Use sandbox API keys for development
2. Test all CRUD operations
3. Verify rate limiting works correctly
4. Test error handling scenarios
5. Validate real-time inventory updates

## Error Handling

The grocery API service includes comprehensive error handling:

- **Rate Limiting**: Automatically managed per store
- **API Failures**: Graceful degradation when one API is down
- **Authentication**: Clear error messages for invalid keys
- **Network Issues**: Retry logic with exponential backoff

## Monitoring and Logging

### Key Metrics to Track
- API response times per store
- Error rates and types
- Rate limit usage
- Order success rates
- Inventory accuracy

### Logging
All API calls are logged with:
- Timestamp
- Store ID
- Endpoint called
- Response time
- Success/error status

## Security Considerations

### API Key Management
- Store API keys as environment variables
- Never commit keys to version control
- Rotate keys regularly (quarterly recommended)
- Use different keys for development/production

### Data Privacy
- Comply with POPIA (Protection of Personal Information Act)
- Encrypt sensitive customer data
- Log only necessary information
- Implement data retention policies

## Fallback Strategy

When APIs are unavailable, the system:
1. Returns cached product data (if available)
2. Displays "temporarily unavailable" message
3. Allows users to browse other stores
4. Sends notifications when service is restored

## Cost Optimization

### API Usage Optimization
- Cache frequently requested data
- Batch product availability checks
- Use efficient query parameters
- Implement smart refresh intervals

### Rate Limit Management
- Distribute requests across time
- Prioritize high-value operations
- Queue non-urgent requests
- Monitor usage patterns

## Production Deployment Checklist

- [ ] API keys configured in production environment
- [ ] Rate limiting tested and working
- [ ] Error handling verified
- [ ] Monitoring/alerting set up
- [ ] Backup/fallback systems tested
- [ ] Security audit completed
- [ ] POPIA compliance verified
- [ ] Performance benchmarking done

## Support and Troubleshooting

### Common Issues
1. **Authentication Failures**: Check API key format and headers
2. **Rate Limiting**: Implement backoff strategies
3. **Timeout Errors**: Increase timeout values or optimize queries
4. **Data Inconsistencies**: Implement data validation and reconciliation

### Getting Help
- Store-specific technical support contacts
- API documentation portals
- Developer community forums
- AfriRide technical team escalation

## Future Enhancements

### Planned Integrations
- Dis-Chem (pharmacy products)
- Makro (bulk orders)
- Food Lovers Market (premium produce)
- Local independent stores

### Advanced Features
- Real-time inventory webhooks
- Dynamic pricing based on demand
- AI-powered product recommendations
- Bulk order optimization
- Cross-store price comparison

---

For technical support with grocery API integration, contact the AfriRide development team or refer to individual store API documentation.
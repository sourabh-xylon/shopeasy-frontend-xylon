# API Updates Summary

## Updated API Structure

### Base URL
- **Base URL**: `https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws`

### API Endpoints with Tenant ID Support

#### 1. Brand Info Upload
- **Endpoint**: `/onboard/upload_brand_info`
- **Method**: POST
- **Payload**: Complete brand information including all onboarding data
- **Response**: `{ message: string, tenant_id: string }`
- **Tenant ID**: Returned in response, stored globally in Redux + localStorage

#### 2. Product Catalog Upload
- **Endpoint**: `/onboard/upload_product_catalog?tenant_id=${tenantId}`
- **Method**: POST
- **Payload**: FormData with file
- **Tenant ID**: Required as query parameter

#### 3. Knowledge Base Upload
- **Endpoint**: `/knowledge/upload?tenant_id=${tenantId}`
- **Method**: POST
- **Payload**: FormData with files
- **Tenant ID**: Required as query parameter

#### 4. Quiz Generation
- **Endpoint**: `/quiz/create`
- **Method**: POST
- **Payload**: Quiz configuration + tenant_id in body
- **Tenant ID**: Required in request body

## Complete Brand Info Payload Structure

Based on the Astro implementation, the complete payload sent to `/onboard/upload_brand_info`:

```typescript
{
  name: string,                    // User name or company name
  brand_name: string,             // Business name
  website: string,                // Website URL
  business_email: string,         // Business email
  contact_no: string,            // Contact phone
  industry: string,              // Business type (from step 1)
  goals: {
    primary_goals: string[]      // Business goals (from step 3)
  },
  approximate_traffic_volume: string, // Monthly visitors (from step 2)
  colour_code: string,           // Brand color        // Logo URL
  catalog_platform: string,      // Platform choice (from step 4)
  store_location: string,        // Store location
  tone: string,                  // AI personality
  bot_name: string,             // Bot name (from step 5)
  country: string,              // Country
  greeting_message: string      // Bot greeting (from step 5)
}
```

## Global Tenant ID Management

### Storage
- **Redux Store**: `state.onboarding.tenant_id`
- **localStorage**: `shoptimism_tenant_id`
- **Auto-persistence**: Automatically saved to localStorage when set
- **Auto-restore**: Automatically loaded from localStorage on app start

### Usage
- **React Components**: Use `useTenantId()` hook
- **Outside Components**: Use `getTenantIdFromStorage()` utility
- **API Calls**: Automatically included in all relevant API calls

### Flow
1. User completes onboarding steps 1-4
2. Step 5 (Brand Customization) sends complete payload to `/onboard/upload_brand_info`
3. API returns `tenant_id` in response
4. `tenant_id` is stored in Redux + localStorage
5. Subsequent API calls (steps 6-8) automatically include `tenant_id`
6. `tenant_id` persists across page refreshes

## Error Handling
- All API calls include proper error handling with user-friendly messages
- Loading states for all async operations
- Validation for required fields before API submission
- Tenant ID validation before upload operations

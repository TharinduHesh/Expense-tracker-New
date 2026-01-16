# backend/test_api.ps1 - PowerShell examples to test the PHP API

$base = 'http://localhost/backend/api/index.php' # Adjust if your server serves backend at a different path

# Create a user
Invoke-RestMethod -Method Post -Uri "$base/users" -Body (@{name='Tester'; email='tester@example.com'; password='secret123'} | ConvertTo-Json) -ContentType 'application/json'

# Get list of users
Invoke-RestMethod -Method Get -Uri "$base/users?limit=10&offset=0"

# Create category
Invoke-RestMethod -Method Post -Uri "$base/categories" -Body (@{name='Food'; type='expense'; userId=1} | ConvertTo-Json) -ContentType 'application/json'

# Create account
Invoke-RestMethod -Method Post -Uri "$base/accounts" -Body (@{name='Cash'; type='cash'; userId=1} | ConvertTo-Json) -ContentType 'application/json'

# Create transaction
Invoke-RestMethod -Method Post -Uri "$base/transactions" -Body (@{userId=1; type='expense'; amount=12.5; categoryId=1; accountId=1; description='Lunch'} | ConvertTo-Json) -ContentType 'application/json'

# Get transactions for user
Invoke-RestMethod -Method Get -Uri "$base/transactions?userId=1&limit=20"

# Update a transaction (id=1)
Invoke-RestMethod -Method Put -Uri "$base/transactions/1" -Body (@{amount=15.0; description='Lunch updated'} | ConvertTo-Json) -ContentType 'application/json'

# Delete a transaction (id=1)
Invoke-RestMethod -Method Delete -Uri "$base/transactions/1"

Write-Host 'Test requests sent. Inspect responses.'

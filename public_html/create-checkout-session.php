<?php

declare(strict_types=1);

header('Content-Type: application/json');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'error' => 'Method not allowed.'
    ]);
    exit;
}

/*
|--------------------------------------------------------------------------
| Load Stripe configuration
|--------------------------------------------------------------------------
| Expected file location:
|
| /home/YOUR_CPANEL_USERNAME/stripe-config.php
| /home/YOUR_CPANEL_USERNAME/public_html/create-checkout-session.php
|
*/

$configPath = __DIR__ . '/../stripe-config.php';

if (!file_exists($configPath)) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Stripe configuration file is missing.'
    ]);
    exit;
}

require_once $configPath;

if (!defined('STRIPE_SECRET_KEY') || !defined('SITE_URL')) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Stripe configuration is incomplete.'
    ]);
    exit;
}

function respond_with_error(string $message, int $statusCode = 400): void
{
    http_response_code($statusCode);
    echo json_encode([
        'error' => $message
    ]);
    exit;
}

function clean_text(string $value, int $maxLength = 120): string
{
    $value = trim($value);
    $value = strip_tags($value);
    $collapsed = preg_replace('/\s+/', ' ', $value);

    if ($collapsed === null || $collapsed === false) {
        return '';
    }

    return substr($collapsed, 0, $maxLength);
}

$rawInput = file_get_contents('php://input');
$input = json_decode($rawInput, true);

if (!is_array($input)) {
    respond_with_error('Invalid request data.');
}

$selectedPackage = clean_text((string)($input['package'] ?? ''), 40);
$customAmount = $input['custom_amount'] ?? '';
$clientName = clean_text((string)($input['client_name'] ?? ''), 120);
$clientEmailRaw = trim((string)($input['client_email'] ?? ''));
$clientEmail = filter_var($clientEmailRaw, FILTER_VALIDATE_EMAIL);

if ($clientName === '') {
    respond_with_error('Client name is required.');
}

if ($clientEmail === false) {
    respond_with_error('A valid email address is required.');
}

/*
|--------------------------------------------------------------------------
| Fixed package prices
|--------------------------------------------------------------------------
| Stripe amounts are in cents:
|
| $399  = 39900
| $899  = 89900
| $1299 = 129900
|
*/

$packages = [
    'starter' => [
        'name' => 'Starter Consultation',
        'amount' => 39900
    ],
    'manuscript' => [
        'name' => 'Manuscript Development',
        'amount' => 89900
    ],
    'launch' => [
        'name' => 'Publishing & Launch',
        'amount' => 129900
    ]
];

$productName = '';
$amountInCents = 0;

if ($selectedPackage === 'custom') {
    $dollars = filter_var($customAmount, FILTER_VALIDATE_FLOAT);

    if ($dollars === false || $dollars < 100 || $dollars > 10000) {
        respond_with_error('Custom amount must be between $100 and $10,000.');
    }

    $productName = 'Prime Reach Publishers Custom Quote';
    $amountInCents = (int) round($dollars * 100);
} elseif (isset($packages[$selectedPackage])) {
    $productName = $packages[$selectedPackage]['name'];
    $amountInCents = $packages[$selectedPackage]['amount'];
} else {
    respond_with_error('Invalid package selected.');
}

$siteUrl = rtrim((string) SITE_URL, '/');

$metadata = [
    'client_name' => $clientName,
    'client_email' => $clientEmail,
    'package' => $selectedPackage,
    'custom_amount' => $selectedPackage === 'custom' ? (string)$customAmount : ''
];

/*
|--------------------------------------------------------------------------
| Create Stripe Checkout Session using cURL
|--------------------------------------------------------------------------
| No Composer or Stripe PHP SDK required.
|
*/

$params = [
    'mode' => 'payment',
    'customer_email' => $clientEmail,
    'client_reference_id' => $clientEmail,

    'line_items' => [
        [
            'price_data' => [
                'currency' => 'usd',
                'product_data' => [
                    'name' => $productName,
                    'metadata' => $metadata
                ],
                'unit_amount' => $amountInCents
            ],
            'quantity' => 1
        ]
    ],

    'metadata' => $metadata,

    'payment_intent_data' => [
        'description' => $productName . ' - ' . $clientName,
        'metadata' => $metadata
    ],

    'success_url' => $siteUrl . '/payment-success.html?session_id={CHECKOUT_SESSION_ID}',
    'cancel_url' => $siteUrl . '/payment-cancelled.html'
];

$ch = curl_init('https://api.stripe.com/v1/checkout/sessions');

curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_USERPWD => STRIPE_SECRET_KEY . ':',
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/x-www-form-urlencoded'
    ],
    CURLOPT_POSTFIELDS => http_build_query($params),
    CURLOPT_TIMEOUT => 30
]);

$response = curl_exec($ch);
$curlError = curl_error($ch);
$httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);

curl_close($ch);

if ($response === false) {
    error_log('Stripe cURL error: ' . $curlError);

    respond_with_error('Payment session could not be created.', 500);
}

$responseData = json_decode($response, true);

if ($httpCode < 200 || $httpCode >= 300) {
    error_log('Stripe API error: ' . $response);

    $message = 'Payment session could not be created.';

    if (isset($responseData['error']['message'])) {
        $message = $responseData['error']['message'];
    }

    respond_with_error($message, 500);
}

if (!isset($responseData['url'])) {
    error_log('Stripe response missing checkout URL: ' . $response);

    respond_with_error('Stripe checkout URL was not returned.', 500);
}

echo json_encode([
    'url' => $responseData['url']
]);

exit;
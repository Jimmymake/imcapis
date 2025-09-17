<?php
// Configuration
$COLLECTION_ACCOUNT = '0x1f56039e150bbDa48A3cFde28e9d39B1986b6FA2';
$CELO_RATE = 44.65; // 1 CELO = 44.65 KES
$IMC_TOKEN_ADDRESS = '0x0e202bE061f31466B5cE905102Fa8bb79de66EF7';
$API_BASE = 'http://localhost:3000/api';

// Handle form submission
$message = '';
$messageType = '';
$airtimeResponse = null;
$transactionStatus = null;

if ($_POST) {
    $phoneNumber = $_POST['phoneNumber'] ?? '';
    $transactionId = $_POST['transactionId'] ?? '';
    $paymentMethod = $_POST['paymentMethod'] ?? 'celo';
    
    if ($phoneNumber && $transactionId) {
        // First, check transaction status
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $API_BASE . '/transaction/' . $transactionId . '/status');
        curl_setopt($ch, CURLOPT_HTTPGET, true);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        
        $statusResponse = curl_exec($ch);
        $statusHttpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        if ($statusHttpCode === 200) {
            $transactionStatus = json_decode($statusResponse, true);
            
            // Check if transaction involves collection account
            if ($transactionStatus['involvesCollectionAccount']) {
                $collectionImpact = $transactionStatus['collectionImpact'];
                
                if ($collectionImpact === 'incoming') {
                    // Transaction is incoming to collection account - proceed with airtime
                    $amount = 0;
                    
                    // Calculate amount based on payment method
                    if ($paymentMethod === 'celo') {
                        // Convert from wei to CELO, then to KES
                        $celoAmount = floatval($transactionStatus['value']) / 1e18;
                        $amount = $celoAmount * $CELO_RATE;
                        
                        // Additional debug info
                        error_log("CELO Calculation: {$transactionStatus['value']} wei / 1e18 = {$celoAmount} CELO");
                        error_log("KES Calculation: {$celoAmount} CELO * {$CELO_RATE} = {$amount} KES");
                    } else {
                        // For IMC, we need to check if it's a token transfer
                        if (!empty($transactionStatus['tokenTransfers'])) {
                            foreach ($transactionStatus['tokenTransfers'] as $transfer) {
                                if (strtolower($transfer['tokenAddress']) === strtolower($IMC_TOKEN_ADDRESS)) {
                                    $amount = floatval($transfer['amount']) / pow(10, 18); // Convert from wei
                                    error_log("IMC Calculation: {$transfer['amount']} wei / 1e18 = {$amount} IMC");
                                    break;
                                }
                            }
                        } else {
                            error_log("No token transfers found for IMC calculation");
                        }
                    }
                    
                    // Debug logging
                    error_log("Payment Method: " . $paymentMethod);
                    error_log("Transaction Value (wei): " . $transactionStatus['value']);
                    error_log("Calculated Amount: " . $amount);
                    
                    // Force amount calculation for CELO if it's 0
                    if ($amount == 0 && $paymentMethod === 'celo') {
                        $celoAmount = floatval($transactionStatus['value']) / 1e18;
                        $amount = $celoAmount * $CELO_RATE;
                        error_log("Forced recalculation: {$amount} KES");
                    }
                    
                    if ($amount > 0) {
                        // Check KikiiPay minimum requirement (5 KES)
                        $kikiiPayMin = 5;
                        $originalAmount = $amount;
                        
                        if ($amount < $kikiiPayMin) {
                            $amount = $kikiiPayMin; // Round up to minimum
                            $message = "Amount adjusted from {$originalAmount} KES to {$amount} KES (KikiiPay minimum requirement)";
                            $messageType = 'info';
                        }
                        
                        // Convert to integer for KikiiPay API (no decimals allowed)
                        $amount = intval($amount);
                        
                        // Call airtime API
                        $ch = curl_init();
                        $requestData = [
                            'phoneNumber' => $phoneNumber,
                            'amount' => $amount
                        ];
                        
                        curl_setopt($ch, CURLOPT_URL, $API_BASE . '/airtime/send');
                        curl_setopt($ch, CURLOPT_POST, true);
                        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($requestData));
                        curl_setopt($ch, CURLOPT_HTTPHEADER, [
                            'Content-Type: application/json'
                        ]);
                        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                        
                        // Log the request being sent
                        error_log("Sending airtime request: " . json_encode($requestData));
                        error_log("Request URL: " . $API_BASE . '/airtime/send');
                        
                        $response = curl_exec($ch);
                        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
                        $curlError = curl_error($ch);
                        curl_close($ch);
                        
                        // Log the response
                        error_log("Airtime API Response Code: " . $httpCode);
                        error_log("Airtime API Response: " . $response);
                        if ($curlError) {
                            error_log("Curl Error: " . $curlError);
                        }
                        
                        if ($httpCode === 200) {
                            $airtimeResponse = json_decode($response, true);
                            if ($airtimeResponse['success']) {
                                $finalMessage = "Airtime sent successfully! {$amount} KES airtime sent to {$phoneNumber}";
                                if ($originalAmount < $kikiiPayMin) {
                                    $finalMessage .= " (adjusted from {$originalAmount} KES to meet minimum requirement)";
                                }
                                $message = $finalMessage;
                                $messageType = 'success';
                            } else {
                                $message = "Airtime request failed: " . ($airtimeResponse['message'] ?? 'Unknown error');
                                $messageType = 'danger';
                            }
                        } else {
                            $responseData = json_decode($response, true);
                            $errorMessage = "Airtime API request failed with status code: {$httpCode}";
                            if ($responseData && isset($responseData['message'])) {
                                $errorMessage .= " - " . $responseData['message'];
                            }
                            if ($responseData && isset($responseData['error'])) {
                                $errorMessage .= " - " . $responseData['error'];
                            }
                            $message = $errorMessage;
                            $messageType = 'danger';
                        }
                    } else {
                        $message = "Could not determine amount from transaction. Please check transaction details.";
                        $messageType = 'warning';
                    }
                } else {
                    $message = "Transaction is not incoming to collection account. Cannot process airtime.";
                    $messageType = 'warning';
                }
            } else {
                $message = "Transaction does not involve collection account. Cannot process airtime.";
                $messageType = 'warning';
            }
        } else {
            $message = "Transaction status check failed with status code: {$statusHttpCode}";
            $messageType = 'danger';
        }
    } else {
        $message = "Please fill in all required fields";
        $messageType = 'warning';
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Buy Airtime with CELO/IMC - ImpalaPay</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <style>
        body {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        .main-card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        }
        .payment-method-card {
            border: 2px solid #e9ecef;
            border-radius: 15px;
            transition: all 0.3s ease;
            cursor: pointer;
        }
        .payment-method-card:hover {
            border-color: #667eea;
            transform: translateY(-2px);
        }
        .payment-method-card.selected {
            border-color: #667eea;
            background-color: #f8f9ff;
        }
        .celo-gradient {
            background: linear-gradient(45deg, #35D07F, #2ECC71);
        }
        .imc-gradient {
            background: linear-gradient(45deg, #FF6B6B, #FF8E53);
        }
        .collection-account {
            background: linear-gradient(45deg, #667eea, #764ba2);
            color: white;
            border-radius: 15px;
            padding: 20px;
        }
        .form-control:focus {
            border-color: #667eea;
            box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
        }
        .btn-primary {
            background: linear-gradient(45deg, #667eea, #764ba2);
            border: none;
            border-radius: 25px;
            padding: 12px 30px;
            font-weight: 600;
        }
        .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
        }
        .rate-display {
            background: rgba(102, 126, 234, 0.1);
            border-radius: 10px;
            padding: 15px;
            margin: 20px 0;
        }
        .transaction-status {
            background: rgba(102, 126, 234, 0.05);
            border-radius: 10px;
            padding: 15px;
            margin: 15px 0;
        }
    </style>
</head>
<body>
    <div class="container py-5">
        <div class="row justify-content-center">
            <div class="col-lg-8">
                <!-- Header -->
                <div class="text-center mb-5">
                    <h1 class="display-4 text-white mb-3">
                        <i class="fas fa-mobile-alt"></i> Impala   Airtime
                    </h1>
                    <p class="lead text-white-50">Buy airtime using CELO or IMC tokens instantly!</p>
                </div>

                <!-- Main Card -->
                <div class="main-card p-5">
                    <!-- Exchange Rates -->
                    <div class="rate-display">
                        <h5 class="mb-3"><i class="fas fa-chart-line"></i> Current Exchange Rates</h5>
                        <div class="row">
                            <div class="col-md-6">
                                <div class="d-flex align-items-center">
                                    <div class="celo-gradient rounded-circle d-flex align-items-center justify-content-center me-3" style="width: 40px; height: 40px;">
                                        <i class="fas fa-coins text-white"></i>
                                    </div>
                                    <div>
                                        <strong>1 CELO = <?php echo $CELO_RATE; ?> KES</strong>
                                        <br><small class="text-muted">Send 1 CELO, get <?php echo $CELO_RATE; ?> KES airtime</small>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="d-flex align-items-center">
                                    <div class="imc-gradient rounded-circle d-flex align-items-center justify-content-center me-3" style="width: 40px; height: 40px;">
                                        <i class="fas fa-token text-white"></i>
                                    </div>
                                    <div>
                                        <strong>1 IMC = 1 KES</strong>
                                        <br><small class="text-muted">Send 1 IMC, get 1 KES airtime</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Airtime Form -->
                    <form method="POST" id="airtimeForm">
                        <div class="mb-4">
                            <label for="phoneNumber" class="form-label fw-bold">
                                <i class="fas fa-phone"></i> Phone Number
                            </label>
                            <input type="tel" class="form-control form-control-lg" id="phoneNumber" name="phoneNumber" 
                                   placeholder="+254700000000" required>
                            <div class="form-text">Enter phone number with country code (+254)</div>
                        </div>

                        <div class="mb-4">
                            <label for="transactionId" class="form-label fw-bold">
                                <i class="fas fa-receipt"></i> Transaction ID
                            </label>
                            <input type="text" class="form-control form-control-lg" id="transactionId" name="transactionId" 
                                   placeholder="0x2741427ca0827dd429b1a64d468304a28e5d498c2a3aac02833ff9fa1a517644" required>
                            <div class="form-text">Enter the transaction hash of your payment</div>
                        </div>

                        <!-- Payment Method Selection -->
                        <div class="mb-4">
                            <label class="form-label fw-bold">
                                <i class="fas fa-credit-card"></i> Payment Method
                            </label>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <div class="payment-method-card p-3 text-center" data-method="celo">
                                        <div class="celo-gradient rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style="width: 60px; height: 60px;">
                                            <i class="fas fa-coins text-white fa-2x"></i>
                                        </div>
                                        <h6 class="mb-2">Paid with CELO</h6>
                                        <small class="text-muted">1 CELO = <?php echo $CELO_RATE; ?> KES</small>
                                    </div>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <div class="payment-method-card p-3 text-center" data-method="imc">
                                        <div class="imc-gradient rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style="width: 60px; height: 60px;">
                                            <i class="fas fa-token text-white fa-2x"></i>
                                        </div>
                                        <h6 class="h6 mb-2">Paid with IMC</h6>
                                        <small class="text-muted">1 IMC = 1 KES</small>
                                    </div>
                                </div>
                            </div>
                            <input type="hidden" name="paymentMethod" id="paymentMethod" value="celo">
                            <div class="form-text">
                                <strong>Selected:</strong> <span id="selectedMethod">CELO</span> 
                                (This transaction appears to be a CELO transfer)
                            </div>
                        </div>

                        <div class="d-grid">
                            <button type="submit" class="btn btn-primary btn-lg">
                                <i class="fas fa-paper-plane"></i> Verify Transaction & Send Airtime
                            </button>
                        </div>
                    </form>

                    <!-- Message Display -->
                    <?php if ($message): ?>
                        <div class="alert alert-<?php echo $messageType; ?> mt-4" role="alert">
                            <i class="fas fa-info-circle"></i> <?php echo $message; ?>
                        </div>
                    <?php endif; ?>

                    <!-- API Debug Information -->
                   

                    <!-- Transaction Status Display -->
                    <?php if ($transactionStatus): ?>
                        <div class="transaction-status">
                            <h6><i class="fas fa-info-circle"></i> Transaction Details</h6>
                            <div class="row">
                                <div class="col-md-6">
                                    <strong>Hash:</strong> <?php echo $transactionStatus['transactionHash']; ?><br>
                                    <strong>Status:</strong> 
                                    <span class="badge bg-<?php echo $transactionStatus['status'] === 'confirmed' ? 'success' : 'warning'; ?>">
                                        <?php echo $transactionStatus['status']; ?>
                                    </span><br>
                                    <strong>From:</strong> <?php echo $transactionStatus['from']; ?><br>
                                    <strong>To:</strong> <?php echo $transactionStatus['to']; ?>
                                </div>
                                <div class="col-md-6">
                                    <strong>Value:</strong> <?php echo $transactionStatus['value']; ?> wei<br>
                                    <strong>Collection Impact:</strong> 
                                    <span class="badge bg-info"><?php echo $transactionStatus['collectionImpact']; ?></span><br>
                                    <strong>Involves Collection:</strong> 
                                    <span class="badge bg-<?php echo $transactionStatus['involvesCollectionAccount'] ? 'success' : 'secondary'; ?>">
                                        <?php echo $transactionStatus['involvesCollectionAccount'] ? 'Yes' : 'No'; ?>
                                    </span>
                                </div>
                            </div>
                            
                            <!-- Debug Information -->
                            <div class="mt-3 p-3 bg-light rounded">
                                <h6 class="text-muted"><i class="fas fa-bug"></i> Debug Information</h6>
                                <div class="row">
                                    <div class="col-md-6">
                                        <strong>Payment Method:</strong> <?php echo strtoupper($paymentMethod); ?><br>
                                        <strong>Transaction Value (wei):</strong> <?php echo $transactionStatus['value']; ?><br>
                                        <strong>Transaction Value (CELO):</strong> <?php echo number_format(floatval($transactionStatus['value']) / 1e18, 6); ?>
                                    </div>
                                    <div class="col-md-6">
                                        <strong>CELO Rate:</strong> <?php echo $CELO_RATE; ?> KES<br>
                                        <strong>Expected Airime (CELO):</strong> <?php echo number_format((floatval($transactionStatus['value']) / 1e18) * $CELO_RATE, 2); ?> KES<br>
                                        <strong>IMC Token Address:</strong> <small><?php echo $IMC_TOKEN_ADDRESS; ?></small>
                                    </div>
                                </div>
                                
                                <!-- KikiiPay Limits -->
                                <div class="mt-3 p-3 bg-warning bg-opacity-10 rounded">
                                    <h6 class="text-warning"><i class="fas fa-exclamation-triangle"></i> KikiiPay Limits</h6>
                                    <div class="row">
                                        <div class="col-md-6">
                                            <strong>Minimum Amount:</strong> <span class="badge bg-warning">5 KES</span><br>
                                            <strong>Maximum Amount:</strong> <span class="badge bg-info">2000 KES</span>
                                        </div>
                                        <div class="col-md-6">
                                            <strong>Your Transaction:</strong> <?php echo number_format((floatval($transactionStatus['value']) / 1e18) * $CELO_RATE, 2); ?> KES<br>
                                            <strong>Final Amount:</strong> 
                                            <?php 
                                            $txAmount = (floatval($transactionStatus['value']) / 1e18) * $CELO_RATE;
                                            $finalAmount = $txAmount < 5 ? 5 : intval($txAmount);
                                            echo '<span class="badge bg-primary">' . $finalAmount . ' KES</span>';
                                            ?><br>
                                            <strong>Status:</strong> 
                                            <?php 
                                            if ($txAmount < 5) {
                                                echo '<span class="badge bg-danger">Below Minimum</span>';
                                            } elseif ($txAmount > 2000) {
                                                echo '<span class="badge bg-danger">Above Maximum</span>';
                                            } else {
                                                echo '<span class="badge bg-success">Within Range</span>';
                                            }
                                            ?>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    <?php endif; ?>

                    <!-- Airtime Response -->
                    <?php if ($airtimeResponse && $airtimeResponse['success']): ?>
                        <div class="alert alert-success mt-4" role="alert">
                            <h5><i class="fas fa-check-circle"></i> Airtime Sent Successfully!</h5>
                            <hr>
                            <div class="row">
                                <div class="col-md-6">
                                    <strong>Phone:</strong> <?php echo $airtimeResponse['phoneNumber']; ?><br>
                                    <strong>Amount:</strong> <?php echo $airtimeResponse['amount']; ?> KES<br>
                                    <strong>Balance:</strong> <?php echo $airtimeResponse['balance']; ?> KES
                                </div>
                                <div class="col-md-6">
                                    <strong>Transaction ID:</strong> <?php echo $airtimeResponse['transactionId'] ?: 'Processing'; ?><br>
                                    <strong>Status:</strong> <span class="badge bg-success">Success</span><br>
                                    <strong>Time:</strong> <?php echo date('H:i:s', strtotime($airtimeResponse['timestamp'])); ?>
                                </div>
                            </div>
                        </div>
                    <?php endif; ?>
                </div>

                <!-- Collection Account Info -->
                <div class="collection-account mt-4">
                    <h5 class="mb-3"><i class="fas fa-wallet"></i> Collection Account Address</h5>
                    <div class="row align-items-center">
                        <div class="col-md-8">
                            <div class="input-group">
                                <input type="text" class="form-control" value="<?php echo $COLLECTION_ACCOUNT; ?>" readonly>
                                <button class="btn btn-outline-light" type="button" onclick="copyToClipboard()">
                                    <i class="fas fa-copy"></i> Copy
                                </button>
                            </div>
                            <small class="text-white-50">Send your payment to this address first, then use the transaction ID above</small>
                        </div>
                        <div class="col-md-4 text-end">
                            <div class="qr-code-placeholder bg-white rounded p-3 d-inline-block">
                                <i class="fas fa-qrcode fa-3x text-muted"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Instructions -->
                <div class="card mt-4">
                    <div class="card-body">
                        <h6><i class="fas fa-info-circle"></i> How It Works</h6>
                        <ol class="mb-0">
                            <li>Send payment (CELO/IMC) to the collection address</li>
                            <li>Copy the transaction hash from your wallet</li>
                            <li>Enter phone number and transaction ID above</li>
                            <li>Select payment method (CELO or IMC)</li>
                            <li>Click "Verify Transaction & Send Airtime"</li>
                            <li>Airtime will be sent automatically after verification</li>
                        </ol>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        // Payment method selection
        document.querySelectorAll('.payment-method-card').forEach(card => {
            card.addEventListener('click', function() {
                // Remove selected class from all cards
                document.querySelectorAll('.payment-method-card').forEach(c => c.classList.remove('selected'));
                // Add selected class to clicked card
                this.classList.add('selected');
                
                const method = this.dataset.method;
                document.getElementById('paymentMethod').value = method;
                document.getElementById('selectedMethod').textContent = method.charAt(0).toUpperCase() + method.slice(1);
            });
        });

        // Copy to clipboard function
        function copyToClipboard() {
            const input = document.querySelector('input[readonly]');
            input.select();
            input.setSelectionRange(0, 99999);
            document.execCommand('copy');
            
            // Show feedback
            const button = event.target;
            const originalText = button.innerHTML;
            button.innerHTML = '<i class="fas fa-check"></i> Copied!';
            button.classList.add('btn-success');
            button.classList.remove('btn-outline-light');
            
            setTimeout(() => {
                button.innerHTML = originalText;
                button.classList.remove('btn-success');
                button.classList.add('btn-outline-light');
            }, 2000);
        }

        // Initialize
        document.addEventListener('DOMContentLoaded', function() {
            // Select CELO by default
            document.querySelector('[data-method="celo"]').classList.add('selected');
            document.getElementById('selectedMethod').textContent = 'CELO';
        });
    </script>
</body>
</html>

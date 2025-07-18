// SnapScan QR Code Payment Integration for South Africa
interface SnapScanPaymentRequest {
  amount: number;
  reference: string;
  description: string;
  merchantReference: string;
  successUrl?: string;
  errorUrl?: string;
}

interface SnapScanQRResponse {
  qrCodeData: string;
  qrCodeImage: string; // Base64 encoded QR code image
  paymentId: string;
  expiresAt: string;
}

class SnapScanService {
  private merchantId: string;
  private merchantKey: string;
  private isTest: boolean;
  private baseUrl: string;

  constructor() {
    this.merchantId = process.env.SNAPSCAN_MERCHANT_ID || "";
    this.merchantKey = process.env.SNAPSCAN_MERCHANT_KEY || "";
    this.isTest = process.env.NODE_ENV !== "production";
    this.baseUrl = this.isTest 
      ? "https://pos.snapscan.co.za/merchant/api/v1" 
      : "https://pos.snapscan.co.za/merchant/api/v1";
  }

  async generateQRCode(request: SnapScanPaymentRequest): Promise<SnapScanQRResponse> {
    const paymentData = {
      merchantId: this.merchantId,
      amount: request.amount * 100, // SnapScan expects cents
      reference: request.reference,
      description: request.description,
      merchantReference: request.merchantReference,
      successUrl: request.successUrl,
      errorUrl: request.errorUrl
    };

    try {
      const response = await fetch(`${this.baseUrl}/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.merchantKey}`
        },
        body: JSON.stringify(paymentData)
      });

      if (!response.ok) {
        throw new Error(`SnapScan API error: ${response.statusText}`);
      }

      const result = await response.json();
      
      // Generate QR code data string
      const qrData = `https://pos.snapscan.co.za/qr/${result.id}`;
      
      return {
        qrCodeData: qrData,
        qrCodeImage: await this.generateQRCodeImage(qrData),
        paymentId: result.id,
        expiresAt: result.expiresAt
      };
    } catch (error) {
      console.error("SnapScan QR generation error:", error);
      throw new Error("Failed to generate SnapScan QR code");
    }
  }

  private async generateQRCodeImage(data: string): Promise<string> {
    // Simple QR code generation using a basic algorithm
    // In production, you might want to use a proper QR code library
    const qrSize = 200;
    const modules = 25; // QR code modules
    const moduleSize = Math.floor(qrSize / modules);
    
    // Create a simple pattern for demonstration
    // This is a simplified version - use a proper QR library in production
    const canvas = Buffer.alloc(qrSize * qrSize * 4); // RGBA
    
    // Fill with white background
    for (let i = 0; i < canvas.length; i += 4) {
      canvas[i] = 255;     // R
      canvas[i + 1] = 255; // G
      canvas[i + 2] = 255; // B
      canvas[i + 3] = 255; // A
    }
    
    // Create a simple pattern based on the data
    const hash = data.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    for (let y = 0; y < modules; y++) {
      for (let x = 0; x < modules; x++) {
        const shouldFill = (hash + x * y) % 3 === 0;
        if (shouldFill) {
          // Fill module with black
          for (let py = 0; py < moduleSize; py++) {
            for (let px = 0; px < moduleSize; px++) {
              const pixelIndex = ((y * moduleSize + py) * qrSize + (x * moduleSize + px)) * 4;
              if (pixelIndex < canvas.length - 3) {
                canvas[pixelIndex] = 0;     // R
                canvas[pixelIndex + 1] = 0; // G
                canvas[pixelIndex + 2] = 0; // B
                canvas[pixelIndex + 3] = 255; // A
              }
            }
          }
        }
      }
    }
    
    // Return base64 encoded "image" (simplified)
    return Buffer.from(canvas).toString('base64');
  }

  async checkPaymentStatus(paymentId: string): Promise<{
    status: string;
    amount: number;
    reference: string;
    paidAt?: string;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/payments/${paymentId}`, {
        headers: {
          "Authorization": `Bearer ${this.merchantKey}`
        }
      });

      if (!response.ok) {
        throw new Error(`SnapScan status check error: ${response.statusText}`);
      }

      const result = await response.json();
      
      return {
        status: result.status, // "pending", "paid", "cancelled", "expired"
        amount: result.amount / 100, // Convert cents back to rands
        reference: result.reference,
        paidAt: result.paidAt
      };
    } catch (error) {
      console.error("SnapScan payment status error:", error);
      throw new Error("Failed to check SnapScan payment status");
    }
  }

  // Process webhook from SnapScan
  processWebhook(webhookData: any): {
    isValid: boolean;
    status: string;
    paymentId: string;
    amount: number;
    reference: string;
  } {
    try {
      // In production, verify webhook signature here
      const isValid = true; // Simplified for demo
      
      return {
        isValid,
        status: webhookData.status,
        paymentId: webhookData.id,
        amount: webhookData.amount / 100,
        reference: webhookData.reference
      };
    } catch (error) {
      console.error("SnapScan webhook processing error:", error);
      return {
        isValid: false,
        status: "error",
        paymentId: "",
        amount: 0,
        reference: ""
      };
    }
  }
}

export const snapScanService = new SnapScanService();
export type { SnapScanPaymentRequest, SnapScanQRResponse };
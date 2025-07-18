import crypto from "crypto";

// Ozow Instant EFT Payment Integration for South Africa
interface OzowPaymentRequest {
  amount: string;
  transactionReference: string;
  bankReference: string;
  returnUrl: string;
  cancelUrl: string;
  notifyUrl: string;
  isTest: boolean;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    mobile: string;
  };
}

interface OzowPaymentResponse {
  redirectUrl: string;
  transactionId: string;
  status: string;
}

class OzowService {
  private siteCode: string;
  private privateKey: string;
  private apiKey: string;
  private isTest: boolean;
  private baseUrl: string;

  constructor() {
    this.siteCode = process.env.OZOW_SITE_CODE || "";
    this.privateKey = process.env.OZOW_PRIVATE_KEY || "";
    this.apiKey = process.env.OZOW_API_KEY || "";
    this.isTest = process.env.NODE_ENV !== "production";
    this.baseUrl = this.isTest 
      ? "https://api.ozow.com/sandbox" 
      : "https://api.ozow.com";
  }

  private generateHash(data: Record<string, any>): string {
    // Sort parameters alphabetically and create hash string
    const sortedKeys = Object.keys(data).sort();
    const hashString = sortedKeys
      .map(key => `${key}=${data[key]}`)
      .join("&") + `&privateKey=${this.privateKey}`;
    
    return crypto.createHash("sha512").update(hashString.toLowerCase()).digest("hex");
  }

  async initiatePayment(request: OzowPaymentRequest): Promise<OzowPaymentResponse> {
    const paymentData = {
      SiteCode: this.siteCode,
      CountryCode: "ZA",
      CurrencyCode: "ZAR",
      Amount: request.amount,
      TransactionReference: request.transactionReference,
      BankReference: request.bankReference,
      ReturnUrl: request.returnUrl,
      CancelUrl: request.cancelUrl,
      NotifyUrl: request.notifyUrl,
      IsTest: request.isTest,
      Customer: {
        FirstName: request.customer.firstName,
        LastName: request.customer.lastName,
        Email: request.customer.email,
        Mobile: request.customer.mobile
      }
    };

    const hashCheck = this.generateHash(paymentData);
    paymentData.HashCheck = hashCheck;

    try {
      const response = await fetch(`${this.baseUrl}/payment/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ApiKey": this.apiKey
        },
        body: JSON.stringify(paymentData)
      });

      if (!response.ok) {
        throw new Error(`Ozow API error: ${response.statusText}`);
      }

      const result = await response.json();
      
      return {
        redirectUrl: result.redirectUrl,
        transactionId: result.transactionId,
        status: "pending"
      };
    } catch (error) {
      console.error("Ozow payment initiation error:", error);
      throw new Error("Failed to initiate Ozow payment");
    }
  }

  async verifyPayment(transactionId: string): Promise<{
    status: string;
    amount: string;
    reference: string;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/payment/status/${transactionId}`, {
        headers: {
          "ApiKey": this.apiKey
        }
      });

      if (!response.ok) {
        throw new Error(`Ozow verification error: ${response.statusText}`);
      }

      const result = await response.json();
      
      return {
        status: result.status, // "Complete", "Pending", "Cancelled", "Error"
        amount: result.amount,
        reference: result.transactionReference
      };
    } catch (error) {
      console.error("Ozow payment verification error:", error);
      throw new Error("Failed to verify Ozow payment");
    }
  }

  // Handle webhook notification from Ozow
  processWebhook(webhookData: any): {
    isValid: boolean;
    status: string;
    transactionReference: string;
    amount: string;
  } {
    try {
      // Verify webhook hash
      const { HashCheck, ...dataToHash } = webhookData;
      const expectedHash = this.generateHash(dataToHash);
      
      const isValid = expectedHash === HashCheck;
      
      return {
        isValid,
        status: webhookData.Status,
        transactionReference: webhookData.TransactionReference,
        amount: webhookData.Amount
      };
    } catch (error) {
      console.error("Ozow webhook processing error:", error);
      return {
        isValid: false,
        status: "error",
        transactionReference: "",
        amount: "0"
      };
    }
  }
}

export const ozowService = new OzowService();
export type { OzowPaymentRequest, OzowPaymentResponse };
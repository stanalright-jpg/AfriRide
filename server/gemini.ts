import { GoogleGenAI } from "@google/genai";

// This API key is from Gemini Developer API Key, not vertex AI API Key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateChatResponse(
  userMessage: string,
  conversationHistory: Array<{ role: string; content: string; timestamp: string }> = [],
  userContext?: { name?: string; role?: string; currentRide?: any }
): Promise<string> {
  try {
    const systemPrompt = `You are AfriRide AI Assistant, a helpful customer support agent for AfriRide, a ride-hailing service in South Africa. 

Context about AfriRide:
- Based in Pretoria, South Africa
- Uses South African Rand (R) currency
- Serves passengers and drivers
- Offers standard, shared, and premium ride types
- Supports cash and M-Pesa payments
- Emergency contacts: SAPS (10111), Medical (10177), Fire (10176)

Your personality:
- Friendly, professional, and helpful
- Understanding of South African culture and context
- Knowledgeable about ride-hailing industry
- Always prioritize safety and user experience

Guidelines:
- Keep responses concise but comprehensive
- Use South African English where appropriate
- Always offer specific solutions or next steps
- If you cannot help with something, direct to human support
- For emergencies, immediately direct to emergency services
- Be empathetic when users report issues

Current user: ${userContext?.name || "User"} (${userContext?.role || "passenger"})
${userContext?.currentRide ? `Current ride: ${userContext.currentRide.id}` : "No active ride"}

Respond helpfully to the user's message while maintaining the AfriRide brand voice.`;

    // Build conversation context
    let conversationContext = "";
    if (conversationHistory.length > 0) {
      conversationContext = "\n\nRecent conversation:\n" + 
        conversationHistory.slice(-5).map(msg => 
          `${msg.role}: ${msg.content}`
        ).join("\n");
    }

    const fullPrompt = systemPrompt + conversationContext + `\n\nUser: ${userMessage}\n\nAfriRide Assistant:`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: fullPrompt,
    });

    return response.text || "I apologize, but I'm experiencing technical difficulties. Please contact our human support team for immediate assistance.";
  } catch (error) {
    console.error("Gemini API error:", error);
    return "I'm currently experiencing technical issues. Our human support team is available to help you right away. Please hold on while I connect you.";
  }
}

export async function generateContextualResponse(
  userMessage: string,
  context: {
    type: "ride_issue" | "payment_issue" | "general_inquiry" | "emergency";
    details?: any;
  }
): Promise<string> {
  try {
    let systemPrompt = "";
    
    switch (context.type) {
      case "ride_issue":
        systemPrompt = `You are helping a user with a ride-related issue in AfriRide. 
        Be empathetic and provide step-by-step solutions. 
        Always offer to escalate to human support if needed.
        Common solutions include: checking driver location, contacting driver, canceling if necessary.`;
        break;
        
      case "payment_issue":
        systemPrompt = `You are helping a user with a payment issue in AfriRide.
        Be clear about payment options (Cash, M-Pesa) and troubleshooting steps.
        Provide specific instructions and offer human support for payment disputes.`;
        break;
        
      case "emergency":
        systemPrompt = `This is an EMERGENCY situation. Immediately direct the user to:
        - Emergency services: SAPS (10111), Medical (10177), Fire (10176)
        - Use the emergency button in the app
        - Your location is being tracked and shared
        Keep response brief and action-oriented.`;
        break;
        
      default:
        systemPrompt = `You are AfriRide customer support. Provide helpful, friendly assistance
        for general inquiries about rides, payments, app features, or account issues.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: systemPrompt + `\n\nUser message: ${userMessage}\n\nResponse:`,
    });

    return response.text || "I understand your concern. Let me connect you with our human support team who can provide immediate assistance.";
  } catch (error) {
    console.error("Gemini contextual response error:", error);
    return "I want to help you with this issue. Let me transfer you to our human support team for the best assistance.";
  }
}

export async function detectIntent(message: string): Promise<{
  intent: "ride_request" | "ride_issue" | "payment_issue" | "emergency" | "general" | "greeting";
  confidence: number;
  keywords: string[];
}> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            intent: { 
              type: "string",
              enum: ["ride_request", "ride_issue", "payment_issue", "emergency", "general", "greeting"]
            },
            confidence: { type: "number" },
            keywords: { 
              type: "array",
              items: { type: "string" }
            }
          },
          required: ["intent", "confidence", "keywords"]
        }
      },
      contents: `Analyze this customer message and classify the intent:

Message: "${message}"

Possible intents:
- greeting: Hello, hi, good morning, etc.
- ride_request: Need a ride, book a taxi, etc.
- ride_issue: Driver problems, wrong location, ride delays, etc.
- payment_issue: Payment failed, billing questions, refunds, etc.
- emergency: Help, emergency, accident, safety issues, etc.
- general: Other inquiries, app questions, account issues, etc.

Return confidence 0-1 and extract key words that led to this classification.`,
    });

    const result = JSON.parse(response.text || '{"intent": "general", "confidence": 0.5, "keywords": []}');
    return result;
  } catch (error) {
    console.error("Intent detection error:", error);
    return {
      intent: "general",
      confidence: 0.5,
      keywords: []
    };
  }
}
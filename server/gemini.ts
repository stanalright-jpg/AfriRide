import { GoogleGenAI, Modality } from "@google/genai";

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

// Advanced AI Features for AfriRide Super App

export async function generateGroceryRecommendations(
  userHistory: any[],
  preferences: any,
  budget?: number
): Promise<{
  recommendations: any[];
  reasoning: string;
  healthScore: number;
  budgetEfficiency: number;
}> {
  try {
    const systemPrompt = `You are an AI nutritionist and shopping assistant for AfriRide's grocery delivery service in South Africa. 
    
Analyze the user's purchase history and preferences to recommend healthy, budget-friendly groceries that suit South African tastes and local availability.

Consider:
- Seasonal produce availability in South Africa
- Local brands (Clover, Sasko, Tastic, etc.)
- Traditional South African foods
- Nutritional balance
- Budget optimization
- Family size and dietary restrictions

User purchase history: ${JSON.stringify(userHistory)}
User preferences: ${JSON.stringify(preferences)}
Budget: R${budget || 'not specified'}

Provide personalized recommendations with reasoning, health score (1-10), and budget efficiency score (1-10).
Format as JSON with: {recommendations: [{name, price, reason, healthBenefit}], reasoning, healthScore, budgetEfficiency}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  price: { type: "string" },
                  reason: { type: "string" },
                  healthBenefit: { type: "string" }
                }
              }
            },
            reasoning: { type: "string" },
            healthScore: { type: "number" },
            budgetEfficiency: { type: "number" }
          }
        }
      },
      contents: systemPrompt,
    });

    return JSON.parse(response.text || '{"recommendations": [], "reasoning": "Unable to generate recommendations", "healthScore": 5, "budgetEfficiency": 5}');
  } catch (error) {
    console.error("Grocery recommendations error:", error);
    return {
      recommendations: [],
      reasoning: "Unable to generate recommendations at this time",
      healthScore: 5,
      budgetEfficiency: 5
    };
  }
}

export async function processVoiceOrder(
  audioTranscript: string,
  userContext: any
): Promise<{
  items: any[];
  confidence: number;
  clarificationNeeded: string[];
  estimatedTotal: number;
}> {
  try {
    const systemPrompt = `You are a voice shopping assistant for AfriRide grocery delivery in South Africa.

Parse the voice command to extract grocery items with quantities and preferences.

Voice command: "${audioTranscript}"
User context: ${JSON.stringify(userContext)}

Consider:
- South African grocery brands and products
- Common local pronunciation and slang
- Quantities (kg, liters, packets, etc.)
- Brand preferences
- Price estimates based on current South African grocery prices

Extract items with confidence scoring and flag any unclear requests.
Format as JSON: {items: [{name, quantity, unit, estimatedPrice, confidence}], confidence, clarificationNeeded, estimatedTotal}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            items: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  quantity: { type: "number" },
                  unit: { type: "string" },
                  estimatedPrice: { type: "string" },
                  confidence: { type: "number" }
                }
              }
            },
            confidence: { type: "number" },
            clarificationNeeded: { type: "array", items: { type: "string" } },
            estimatedTotal: { type: "number" }
          }
        }
      },
      contents: systemPrompt,
    });

    return JSON.parse(response.text || '{"items": [], "confidence": 0, "clarificationNeeded": ["Unable to process voice command"], "estimatedTotal": 0}');
  } catch (error) {
    console.error("Voice order processing error:", error);
    return {
      items: [],
      confidence: 0,
      clarificationNeeded: ["Unable to process voice command"],
      estimatedTotal: 0
    };
  }
}

export async function generateSmartShoppingList(
  householdSize: number,
  dietaryPreferences: string[],
  weeklyBudget: number,
  previousOrders: any[]
): Promise<{
  weeklyList: any[];
  mealPlan: any[];
  savings: number;
  nutritionScore: number;
}> {
  try {
    const systemPrompt = `Create a smart weekly shopping list for a South African household.

Household details:
- Size: ${householdSize} people
- Dietary preferences: ${dietaryPreferences.join(', ')}
- Weekly budget: R${weeklyBudget}
- Previous orders: ${JSON.stringify(previousOrders.slice(-5))}

Generate:
1. Weekly grocery list optimized for budget and nutrition
2. Simple meal plan using purchased items
3. Estimated savings vs. regular shopping
4. Nutrition score (1-10)

Consider South African staples: pap, boerewors, biltong, rusk, local vegetables, etc.
Include local brands and seasonal pricing.

Format as JSON: {weeklyList: [{item, quantity, price, category}], mealPlan: [{day, meals}], savings, nutritionScore}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            weeklyList: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  item: { type: "string" },
                  quantity: { type: "string" },
                  price: { type: "string" },
                  category: { type: "string" }
                }
              }
            },
            mealPlan: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  day: { type: "string" },
                  meals: { type: "array", items: { type: "string" } }
                }
              }
            },
            savings: { type: "number" },
            nutritionScore: { type: "number" }
          }
        }
      },
      contents: systemPrompt,
    });

    return JSON.parse(response.text || '{"weeklyList": [], "mealPlan": [], "savings": 0, "nutritionScore": 5}');
  } catch (error) {
    console.error("Smart shopping list error:", error);
    return {
      weeklyList: [],
      mealPlan: [],
      savings: 0,
      nutritionScore: 5
    };
  }
}

export async function predictDeliveryOptimization(
  rideRequests: any[],
  driverLocations: any[],
  trafficData: any
): Promise<{
  optimizedRoutes: any[];
  estimatedDeliveryTimes: any[];
  fuelSavings: number;
  efficiency: number;
}> {
  try {
    const systemPrompt = `Optimize delivery routes for AfriRide's multi-service platform in Pretoria, South Africa.

Current data:
- Active ride requests: ${JSON.stringify(rideRequests)}
- Driver locations: ${JSON.stringify(driverLocations)}
- Traffic conditions: ${JSON.stringify(trafficData)}

Consider:
- Pretoria traffic patterns and road conditions
- Multi-service deliveries (rides, food, groceries, parcels)
- Fuel efficiency and vehicle capacity
- Customer satisfaction (delivery time)
- Driver workload balance

Generate optimized routing suggestions with fuel savings estimates.
Format as JSON: {optimizedRoutes: [{driverId, stops, estimatedDuration}], estimatedDeliveryTimes: [{requestId, estimatedTime}], fuelSavings, efficiency}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            optimizedRoutes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  driverId: { type: "number" },
                  stops: { type: "array", items: { type: "string" } },
                  estimatedDuration: { type: "number" }
                }
              }
            },
            estimatedDeliveryTimes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  requestId: { type: "number" },
                  estimatedTime: { type: "number" }
                }
              }
            },
            fuelSavings: { type: "number" },
            efficiency: { type: "number" }
          }
        }
      },
      contents: systemPrompt,
    });

    return JSON.parse(response.text || '{"optimizedRoutes": [], "estimatedDeliveryTimes": [], "fuelSavings": 0, "efficiency": 50}');
  } catch (error) {
    console.error("Delivery optimization error:", error);
    return {
      optimizedRoutes: [],
      estimatedDeliveryTimes: [],
      fuelSavings: 0,
      efficiency: 50
    };
  }
}

export async function analyzeProduceQuality(
  imageBase64: string,
  productType: string
): Promise<{
  qualityScore: number;
  freshness: string;
  issues: string[];
  recommendations: string[];
}> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            qualityScore: { type: "number" },
            freshness: { type: "string" },
            issues: { type: "array", items: { type: "string" } },
            recommendations: { type: "array", items: { type: "string" } }
          }
        }
      },
      contents: [
        {
          inlineData: {
            data: imageBase64,
            mimeType: "image/jpeg"
          }
        },
        `Analyze this ${productType} for quality and freshness. 
        
        Assess:
        - Visual quality (color, texture, shape)
        - Freshness indicators
        - Any visible defects or issues
        - Recommendations for customer
        
        Provide quality score (1-10), freshness level, issues found, and recommendations.
        Format as JSON: {qualityScore, freshness, issues, recommendations}`
      ]
    });

    return JSON.parse(response.text || '{"qualityScore": 5, "freshness": "Unknown", "issues": [], "recommendations": []}');
  } catch (error) {
    console.error("Produce quality analysis error:", error);
    return {
      qualityScore: 5,
      freshness: "Unknown",
      issues: ["Unable to analyze image"],
      recommendations: ["Manual quality check recommended"]
    };
  }
}
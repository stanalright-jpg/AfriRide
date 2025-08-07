import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  MapPin,
  Car,
  Package,
  Utensils,
  ShoppingCart,
  TrendingUp,
  Users,
  Clock,
} from "lucide-react";
import { useLocation } from "wouter";
import { ContextualHelp, HELP_STEPS } from "@/components/contextual-help";

export default function ServiceSelector() {
  console.log('ServiceSelector rendering...');
  const [, setLocation] = useLocation();

  const services = [
    {
      id: "city-heat-map",
      title: "City Heat Map",
      description: "View real-time demand across African cities",
      icon: MapPin,
      route: "/city-heat-map",
      color: "bg-blue-500 hover:bg-blue-600",
      helpId: "city-heat-map"
    },
    {
      id: "passenger",
      title: "Book a Ride",
      description: "Request rides from trusted drivers",
      icon: Car,
      route: "/passenger",
      color: "bg-green-500 hover:bg-green-600",
      helpId: "book-ride"
    },
    {
      id: "food-delivery",
      title: "Food Delivery",
      description: "Order from local restaurants",
      icon: Utensils,
      route: "/food-delivery",
      color: "bg-orange-500 hover:bg-orange-600",
      helpId: "food-delivery"
    },
    {
      id: "grocery-delivery",
      title: "Grocery Delivery",
      description: "Shop groceries from supermarkets",
      icon: ShoppingCart,
      route: "/grocery-delivery",
      color: "bg-purple-500 hover:bg-purple-600",
      helpId: "grocery-delivery"
    },
    {
      id: "parcel-delivery",
      title: "Parcel Delivery",
      description: "Send packages across the city",
      icon: Package,
      route: "/parcel-delivery",
      color: "bg-red-500 hover:bg-red-600",
      helpId: "parcel-delivery"
    },
    {
      id: "ai-features",
      title: "AI Features",
      description: "Smart routing and assistance",
      icon: TrendingUp,
      route: "/ai-features",
      color: "bg-indigo-500 hover:bg-indigo-600",
      helpId: "ai-features"
    },
    {
      id: "driver",
      title: "Drive & Earn",
      description: "Join as a driver and start earning",
      icon: Clock,
      route: "/driver",
      color: "bg-amber-600 hover:bg-amber-700",
      helpId: "drive-earn"
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 via-orange-400 to-red-500 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header with Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-white/20 backdrop-blur-sm p-3 rounded-full mr-3">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-white afriride-logo">AfriRide</h1>
          </div>
          <p className="text-white/90 text-xl">Africa's Super App</p>
          <p className="text-white/80 text-sm mt-2">Choose Your Service</p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <Card
              key={service.id}
              className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/20 transition-all duration-300 cursor-pointer"
              onClick={() => setLocation(service.route)}
              data-help={service.helpId}
            >
              <CardContent className="p-6 text-center">
                <div
                  className={`w-16 h-16 ${service.color} rounded-full flex items-center justify-center mx-auto mb-4 transition-transform hover:scale-110`}
                >
                  <service.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  {service.title}
                </h3>
                <p className="text-white/80 text-sm">{service.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-3 gap-4 mt-12 max-w-md mx-auto">
          <div className="text-center">
            <div className="text-3xl font-bold text-white drop-shadow-lg">10+</div>
            <div className="text-white font-semibold text-sm drop-shadow-md">African Cities</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white drop-shadow-lg">50K+</div>
            <div className="text-white font-semibold text-sm drop-shadow-md">Active Users</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white drop-shadow-lg">5%</div>
            <div className="text-white font-semibold text-sm drop-shadow-md">Below Market</div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="text-center mt-8">
          <Button
            onClick={() => setLocation("/auth")}
            className="bg-white/20 hover:bg-white/30 text-white border-white/30"
            size="lg"
          >
            <Users className="mr-2 w-5 h-5" />
            Sign In / Sign Up
          </Button>
        </div>
      </div>

      {/* Contextual Help */}
      <ContextualHelp
        steps={HELP_STEPS.landing}
        page="landing"
      />
    </div>
  );
}
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, FileText, Camera, Shield, CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import logoImage from "@assets/ChatGPT_Image_Jul_17__2025__08_01_10_PM-removebg-preview_1752775501510.png";

interface DocumentUpload {
  type: string;
  label: string;
  description: string;
  required: boolean;
  acceptedTypes: string;
}

const DOCUMENT_TYPES: DocumentUpload[] = [
  {
    type: "national_id",
    label: "National ID / Passport",
    description: "Clear photo of your national ID or passport",
    required: true,
    acceptedTypes: ".jpg,.jpeg,.png,.pdf"
  },
  {
    type: "drivers_license", 
    label: "Driver's License",
    description: "Valid driver's license (front & back)",
    required: true,
    acceptedTypes: ".jpg,.jpeg,.png,.pdf"
  },
  {
    type: "pdp",
    label: "Professional Driver Permit (PDP)",
    description: "Required for passenger transport",
    required: true,
    acceptedTypes: ".jpg,.jpeg,.png,.pdf"
  },
  {
    type: "police_clearance",
    label: "Police Clearance Certificate",
    description: "SAPS or local law enforcement clearance",
    required: true,
    acceptedTypes: ".jpg,.jpeg,.png,.pdf"
  }
];

const VEHICLE_DOCUMENTS: DocumentUpload[] = [
  {
    type: "registration",
    label: "Vehicle Registration (Logbook)",
    description: "Valid vehicle registration certificate",
    required: true,
    acceptedTypes: ".jpg,.jpeg,.png,.pdf"
  },
  {
    type: "roadworthy",
    label: "Roadworthy Certificate",
    description: "Current roadworthy certificate",
    required: true,
    acceptedTypes: ".jpg,.jpeg,.png,.pdf"
  },
  {
    type: "insurance",
    label: "Motor Insurance",
    description: "Proof of comprehensive or third-party insurance",
    required: true,
    acceptedTypes: ".jpg,.jpeg,.png,.pdf"
  }
];

const VEHICLE_PHOTOS = [
  { type: "front", label: "Front View" },
  { type: "back", label: "Back View" },
  { type: "left_side", label: "Left Side" },
  { type: "right_side", label: "Right Side" },
  { type: "interior", label: "Interior" }
];

export default function DriverVerification() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("documents");

  // Fetch verification status
  const { data: verificationStatus } = useQuery({
    queryKey: ['/api/driver/verification-status'],
    enabled: !!user?.id
  });

  // Upload document mutation
  const uploadDocumentMutation = useMutation({
    mutationFn: async ({ file, documentType, vehicleId }: { file: File; documentType: string; vehicleId?: number }) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('documentType', documentType);
      if (vehicleId) formData.append('vehicleId', vehicleId.toString());
      
      return apiRequest('/api/driver/upload-document', {
        method: 'POST',
        body: formData
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/driver/verification-status'] });
      toast({
        title: "Document uploaded",
        description: "Your document has been submitted for review."
      });
    },
    onError: () => {
      toast({
        title: "Upload failed",
        description: "Failed to upload document. Please try again.",
        variant: "destructive"
      });
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'pending': return <Clock className="w-5 h-5 text-yellow-500" />;
      default: return <AlertTriangle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800", 
      pending: "bg-yellow-100 text-yellow-800",
      missing: "bg-gray-100 text-gray-800"
    };
    
    return (
      <Badge className={variants[status as keyof typeof variants] || variants.missing}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const calculateProgress = () => {
    if (!verificationStatus) return 0;
    const totalDocs = DOCUMENT_TYPES.length + VEHICLE_DOCUMENTS.length + VEHICLE_PHOTOS.length;
    const approvedDocs = Object.values(verificationStatus).filter((status: any) => status === 'approved').length;
    return Math.round((approvedDocs / totalDocs) * 100);
  };

  const handleFileUpload = async (file: File, documentType: string, vehicleId?: number) => {
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      toast({
        title: "File too large",
        description: "Please select a file smaller than 10MB.",
        variant: "destructive"
      });
      return;
    }

    uploadDocumentMutation.mutate({ file, documentType, vehicleId });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-amber-50 p-4">
      {/* Header with prominent logo */}
      <div className="text-center mb-8">
        <div className="w-24 h-24 mx-auto mb-4">
          <img 
            src={logoImage} 
            alt="AfriRide Logo" 
            className="w-full h-full object-contain drop-shadow-lg"
          />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Driver Verification</h1>
        <p className="text-gray-600">Complete your verification to start driving with AfriRide</p>
      </div>

      {/* Progress Bar */}
      <div className="max-w-2xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Verification Progress</span>
          <span className="text-sm font-medium text-gray-900">{calculateProgress()}%</span>
        </div>
        <Progress value={calculateProgress()} className="h-3" />
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="flex space-x-1 bg-white rounded-lg p-1 shadow-sm">
          {[
            { id: "documents", label: "Driver Documents", icon: FileText },
            { id: "vehicle", label: "Vehicle Documents", icon: Shield },
            { id: "photos", label: "Vehicle Photos", icon: Camera }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center py-3 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "bg-orange-500 text-white"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <tab.icon className="w-4 h-4 mr-2" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Sections */}
      <div className="max-w-4xl mx-auto">
        {activeTab === "documents" && (
          <div className="grid gap-6 md:grid-cols-2">
            {DOCUMENT_TYPES.map((doc) => (
              <Card key={doc.type} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{doc.label}</CardTitle>
                    {getStatusIcon(verificationStatus?.[doc.type] || 'missing')}
                  </div>
                  <CardDescription>{doc.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor={`file-${doc.type}`} className="text-sm font-medium">
                        Upload Document
                      </Label>
                      {getStatusBadge(verificationStatus?.[doc.type] || 'missing')}
                    </div>
                    
                    <Input
                      id={`file-${doc.type}`}
                      type="file"
                      accept={doc.acceptedTypes}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, doc.type);
                      }}
                      disabled={uploadDocumentMutation.isPending}
                    />
                    
                    {verificationStatus?.[doc.type] === 'rejected' && (
                      <p className="text-sm text-red-600">
                        Document rejected. Please upload a clear, valid document.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {activeTab === "vehicle" && (
          <div className="grid gap-6 md:grid-cols-2">
            {VEHICLE_DOCUMENTS.map((doc) => (
              <Card key={doc.type} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{doc.label}</CardTitle>
                    {getStatusIcon(verificationStatus?.[`vehicle_${doc.type}`] || 'missing')}
                  </div>
                  <CardDescription>{doc.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor={`vehicle-file-${doc.type}`} className="text-sm font-medium">
                        Upload Document
                      </Label>
                      {getStatusBadge(verificationStatus?.[`vehicle_${doc.type}`] || 'missing')}
                    </div>
                    
                    <Input
                      id={`vehicle-file-${doc.type}`}
                      type="file"
                      accept={doc.acceptedTypes}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, `vehicle_${doc.type}`, user?.driver?.vehicleId);
                      }}
                      disabled={uploadDocumentMutation.isPending}
                    />
                    
                    {verificationStatus?.[`vehicle_${doc.type}`] === 'rejected' && (
                      <p className="text-sm text-red-600">
                        Document rejected. Please upload a clear, valid document.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {activeTab === "photos" && (
          <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
            {VEHICLE_PHOTOS.map((photo) => (
              <Card key={photo.type} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">{photo.label}</CardTitle>
                    {getStatusIcon(verificationStatus?.[`photo_${photo.type}`] || 'missing')}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                      <Camera className="w-8 h-8 text-gray-400" />
                    </div>
                    
                    <Input
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, `photo_${photo.type}`, user?.driver?.vehicleId);
                      }}
                      disabled={uploadDocumentMutation.isPending}
                      className="text-xs"
                    />
                    
                    {getStatusBadge(verificationStatus?.[`photo_${photo.type}`] || 'missing')}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="max-w-2xl mx-auto mt-12 text-center">
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-center">
                <Shield className="w-8 h-8 text-orange-500 mr-3" />
                <div>
                  <h3 className="font-semibold text-gray-900">Verification Status</h3>
                  <p className="text-sm text-gray-600">
                    Complete all document uploads for review
                  </p>
                </div>
              </div>
              
              {calculateProgress() === 100 ? (
                <Badge className="bg-green-100 text-green-800 text-lg px-6 py-2">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  All Documents Submitted
                </Badge>
              ) : (
                <p className="text-sm text-gray-600">
                  {DOCUMENT_TYPES.length + VEHICLE_DOCUMENTS.length + VEHICLE_PHOTOS.length - Math.round(calculateProgress() / 100 * (DOCUMENT_TYPES.length + VEHICLE_DOCUMENTS.length + VEHICLE_PHOTOS.length))} documents remaining
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Upload, CheckCircle, Clock, XCircle, FileText, Shield, 
  User, CreditCard, Car, AlertTriangle, RefreshCw, Eye
} from "lucide-react";
import { useAuth } from "@/contexts/simple-context";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const DOCUMENT_TYPES = [
  { key: "id_document", label: "National ID", icon: User, required: true, description: "South African ID or passport" },
  { key: "drivers_license", label: "Driver's License", icon: CreditCard, required: true, description: "Valid SA driver's license" },
  { key: "vehicle_registration", label: "Vehicle Registration", icon: Car, required: true, description: "Vehicle registration papers" },
  { key: "vehicle_insurance", label: "Vehicle Insurance", icon: Shield, required: true, description: "Current insurance certificate" },
  { key: "pdp_permit", label: "Professional Driving Permit", icon: FileText, required: true, description: "PrDP from RTMC" },
  { key: "police_clearance", label: "Police Clearance", icon: Shield, required: false, description: "Criminal background check" }
];

const BACKGROUND_CHECK_TYPES = [
  { key: "criminal", label: "Criminal Background", description: "Check for criminal records" },
  { key: "driving_record", label: "Driving Record", description: "Verify driving history and violations" },
  { key: "identity", label: "Identity Verification", description: "Confirm identity and personal details" }
];

interface VerificationStep {
  id: number;
  stepName: string;
  stepStatus: string;
  stepOrder: number;
  requirements: string;
  completedAt?: string;
  notes?: string;
}

interface DriverDocument {
  id: number;
  documentType: string;
  documentUrl: string;
  documentNumber?: string;
  expiryDate?: string;
  verificationStatus: string;
  verificationNotes?: string;
  uploadedAt: string;
}

interface BackgroundCheck {
  id: number;
  checkType: string;
  status: string;
  result?: string;
  score?: number;
  details?: any;
  requestedAt: string;
  completedAt?: string;
}

interface VerificationData {
  driver: any;
  verificationSteps: VerificationStep[];
  documents: DriverDocument[];
  backgroundChecks: BackgroundCheck[];
}

export default function DriverVerification() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedFiles, setSelectedFiles] = useState<Record<string, File>>({});
  const [documentNumbers, setDocumentNumbers] = useState<Record<string, string>>({});
  const [expiryDates, setExpiryDates] = useState<Record<string, string>>({});

  // Fetch verification data
  const { data: verificationData, isLoading } = useQuery<VerificationData>({
    queryKey: ['/api/driver/verification', user?.driver?.id],
    queryFn: () => apiRequest(`/api/driver/verification/${user?.driver?.id}`),
    enabled: !!user?.driver?.id
  });

  // Initialize verification workflow on first load
  useEffect(() => {
    if (user?.driver?.id && verificationData?.verificationSteps?.length === 0) {
      initializeVerificationMutation.mutate();
    }
  }, [user?.driver?.id, verificationData]);

  // Initialize verification workflow
  const initializeVerificationMutation = useMutation({
    mutationFn: async () => {
      return apiRequest(`/api/driver/verification/${user?.driver?.id}/initialize`, {
        method: 'POST',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/driver/verification'] });
    },
  });

  // Upload document mutation
  const uploadDocumentMutation = useMutation({
    mutationFn: async (data: {
      driverId: number;
      documentType: string;
      documentUrl: string;
      documentNumber?: string;
      expiryDate?: string;
    }) => {
      return apiRequest("/api/driver/documents", {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "Document uploaded successfully",
        description: "Your document is now under review.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/driver/verification'] });
      setSelectedFiles({});
      setDocumentNumbers({});
      setExpiryDates({});
    },
    onError: (error: any) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload document",
        variant: "destructive",
      });
    },
  });

  // Start background check mutation
  const startBackgroundCheckMutation = useMutation({
    mutationFn: async (checkType: string) => {
      return apiRequest("/api/driver/background-check", {
        method: 'POST',
        body: JSON.stringify({
          driverId: user?.driver?.id,
          checkType,
        }),
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Background check initiated",
        description: data.message || "Your background check is being processed.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/driver/verification'] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to start background check",
        description: error.message || "Please try again later",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (documentType: string, file: File) => {
    setSelectedFiles(prev => ({ ...prev, [documentType]: file }));
  };

  const handleDocumentUpload = async (documentType: string) => {
    const file = selectedFiles[documentType];
    if (!file || !user?.driver?.id) return;

    // In a real app, you'd upload to cloud storage (Firebase, AWS S3, etc.)
    // For demo purposes, we'll use a placeholder URL
    const documentUrl = `https://demo-storage.afriride.com/documents/${user.driver.id}/${documentType}/${file.name}`;

    uploadDocumentMutation.mutate({
      driverId: user.driver.id,
      documentType,
      documentUrl,
      documentNumber: documentNumbers[documentType],
      expiryDate: expiryDates[documentType] || undefined,
    });
  };

  const getStepStatus = (stepName: string) => {
    const step = verificationData?.verificationSteps?.find(s => s.stepName === stepName);
    return step?.stepStatus || 'pending';
  };

  const getStepIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'in_progress': return <RefreshCw className="h-5 w-5 text-blue-500 animate-spin" />;
      case 'failed': return <XCircle className="h-5 w-5 text-red-500" />;
      default: return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "secondary" as const, label: "Pending" },
      in_progress: { variant: "default" as const, label: "In Progress" },
      completed: { variant: "default" as const, label: "Completed", className: "bg-green-500" },
      failed: { variant: "destructive" as const, label: "Failed" },
      approved: { variant: "default" as const, label: "Approved", className: "bg-green-500" },
      rejected: { variant: "destructive" as const, label: "Rejected" },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return (
      <Badge 
        variant={config.variant} 
        className={config.className}
      >
        {config.label}
      </Badge>
    );
  };

  const calculateProgress = () => {
    if (!verificationData?.verificationSteps) return 0;
    const completedSteps = verificationData.verificationSteps.filter(step => step.stepStatus === 'completed').length;
    return (completedSteps / verificationData.verificationSteps.length) * 100;
  };

  const getDocumentForType = (documentType: string) => {
    return verificationData?.documents?.find(doc => doc.documentType === documentType);
  };

  const getBackgroundCheckForType = (checkType: string) => {
    return verificationData?.backgroundChecks?.find(check => check.checkType === checkType);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center">
              <RefreshCw className="h-6 w-6 animate-spin mr-2" />
              Loading verification data...
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user?.driver) {
    return (
      <div className="container mx-auto p-4">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            You need to be registered as a driver to access verification.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Driver Verification</h1>
        <p className="text-gray-600">Complete your verification to start accepting rides</p>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Verification Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Overall Progress</span>
                <span>{Math.round(calculateProgress())}%</span>
              </div>
              <Progress value={calculateProgress()} className="h-2" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {verificationData?.verificationSteps?.map((step) => (
                <div key={step.id} className="flex items-center gap-2 p-3 border rounded-lg">
                  {getStepIcon(step.stepStatus)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {step.stepName.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </p>
                    {getStatusBadge(step.stepStatus)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Document Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Document Upload
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DOCUMENT_TYPES.map((docType) => {
              const Icon = docType.icon;
              const existingDoc = getDocumentForType(docType.key);
              const selectedFile = selectedFiles[docType.key];
              
              return (
                <div key={docType.key} className="border rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Icon className="h-5 w-5 mt-1 text-blue-500" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">{docType.label}</h3>
                        {docType.required && (
                          <Badge variant="outline" className="text-xs">Required</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{docType.description}</p>
                      
                      {existingDoc ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Status:</span>
                            {getStatusBadge(existingDoc.verificationStatus)}
                          </div>
                          {existingDoc.documentNumber && (
                            <div className="text-sm">
                              <span className="font-medium">Number:</span> {existingDoc.documentNumber}
                            </div>
                          )}
                          {existingDoc.expiryDate && (
                            <div className="text-sm">
                              <span className="font-medium">Expires:</span> {new Date(existingDoc.expiryDate).toLocaleDateString()}
                            </div>
                          )}
                          {existingDoc.verificationNotes && (
                            <Alert>
                              <AlertDescription className="text-sm">
                                {existingDoc.verificationNotes}
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div>
                            <Label htmlFor={`file-${docType.key}`} className="text-sm font-medium">
                              Upload Document
                            </Label>
                            <Input
                              id={`file-${docType.key}`}
                              type="file"
                              accept="image/*,application/pdf"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleFileSelect(docType.key, file);
                              }}
                              className="mt-1"
                            />
                          </div>
                          
                          {(docType.key === 'drivers_license' || docType.key === 'id_document') && (
                            <div>
                              <Label htmlFor={`number-${docType.key}`} className="text-sm font-medium">
                                Document Number
                              </Label>
                              <Input
                                id={`number-${docType.key}`}
                                placeholder="Enter document number"
                                value={documentNumbers[docType.key] || ''}
                                onChange={(e) => setDocumentNumbers(prev => ({
                                  ...prev,
                                  [docType.key]: e.target.value
                                }))}
                                className="mt-1"
                              />
                            </div>
                          )}
                          
                          {docType.key !== 'id_document' && (
                            <div>
                              <Label htmlFor={`expiry-${docType.key}`} className="text-sm font-medium">
                                Expiry Date (Optional)
                              </Label>
                              <Input
                                id={`expiry-${docType.key}`}
                                type="date"
                                value={expiryDates[docType.key] || ''}
                                onChange={(e) => setExpiryDates(prev => ({
                                  ...prev,
                                  [docType.key]: e.target.value
                                }))}
                                className="mt-1"
                              />
                            </div>
                          )}
                          
                          <Button
                            onClick={() => handleDocumentUpload(docType.key)}
                            disabled={!selectedFile || uploadDocumentMutation.isPending}
                            className="w-full"
                          >
                            {uploadDocumentMutation.isPending ? (
                              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <Upload className="h-4 w-4 mr-2" />
                            )}
                            Upload {docType.label}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Background Checks Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Background Checks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BACKGROUND_CHECK_TYPES.map((checkType) => {
              const existingCheck = getBackgroundCheckForType(checkType.key);
              
              return (
                <div key={checkType.key} className="border rounded-lg p-4">
                  <h3 className="font-medium mb-2">{checkType.label}</h3>
                  <p className="text-sm text-gray-600 mb-4">{checkType.description}</p>
                  
                  {existingCheck ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Status:</span>
                        {getStatusBadge(existingCheck.status)}
                      </div>
                      {existingCheck.result && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Result:</span>
                          {getStatusBadge(existingCheck.result)}
                        </div>
                      )}
                      {existingCheck.score && (
                        <div className="text-sm">
                          <span className="font-medium">Score:</span> {existingCheck.score}/100
                        </div>
                      )}
                      {existingCheck.completedAt && (
                        <div className="text-sm text-gray-500">
                          Completed: {new Date(existingCheck.completedAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Button
                      onClick={() => startBackgroundCheckMutation.mutate(checkType.key)}
                      disabled={startBackgroundCheckMutation.isPending}
                      className="w-full"
                    >
                      {startBackgroundCheckMutation.isPending ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Eye className="h-4 w-4 mr-2" />
                      )}
                      Start Check
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Current Status */}
      {verificationData?.driver && (
        <Card>
          <CardHeader>
            <CardTitle>Verification Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Overall Status:</span>
                {getStatusBadge(verificationData.driver.verificationStatus || 'pending')}
              </div>
              
              {verificationData.driver.verificationScore && (
                <div className="flex items-center justify-between">
                  <span className="font-medium">Verification Score:</span>
                  <span className="text-lg font-bold">{verificationData.driver.verificationScore}/100</span>
                </div>
              )}
              
              {verificationData.driver.riskLevel && (
                <div className="flex items-center justify-between">
                  <span className="font-medium">Risk Level:</span>
                  {getStatusBadge(verificationData.driver.riskLevel)}
                </div>
              )}
              
              {verificationData.driver.verificationNotes && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    {verificationData.driver.verificationNotes}
                  </AlertDescription>
                </Alert>
              )}
              
              {verificationData.driver.verificationStatus === 'approved' && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription className="text-green-700">
                    Congratulations! Your verification is complete. You can now start accepting rides.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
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
  User, CreditCard, Car, AlertTriangle, RefreshCw
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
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
  details?: string;
  requestedAt: string;
  completedAt?: string;
}

export default function DriverVerification() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedFiles, setSelectedFiles] = useState<Record<string, File>>({});
  const [documentNumbers, setDocumentNumbers] = useState<Record<string, string>>({});
  const [expiryDates, setExpiryDates] = useState<Record<string, string>>({});

  // Fetch verification data
  const { data: verificationData, isLoading } = useQuery({
    queryKey: ['/api/driver/verification', user?.driver?.id],
    enabled: !!user?.driver?.id,
  });

  // Fetch documents
  const { data: documents = [] } = useQuery({
    queryKey: ['/api/driver/documents', user?.driver?.id],
    enabled: !!user?.driver?.id,
  });

  // Fetch background checks
  const { data: backgroundChecks = [] } = useQuery({
    queryKey: ['/api/driver/background-checks', user?.driver?.id],
    enabled: !!user?.driver?.id,
  });

  // Initialize verification workflow on first load
  useEffect(() => {
    if (user?.driver?.id && verificationData?.verificationSteps?.length === 0) {
      initializeVerificationMutation.mutate({ driverId: user.driver.id });
    }
  }, [user?.driver?.id, verificationData]);

  // Initialize verification workflow
  const initializeVerificationMutation = useMutation({
    mutationFn: async (data: { driverId: number }) => {
      const response = await apiRequest("POST", "/api/driver/verification/initialize", data);
      return response.json();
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
      const response = await apiRequest("POST", "/api/driver/documents/upload", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Document uploaded successfully",
        description: "Your document is now under review.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/driver/documents'] });
      queryClient.invalidateQueries({ queryKey: ['/api/driver/verification'] });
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
      const response = await apiRequest("POST", "/api/driver/background-check", {
        driverId: user?.driver?.id,
        checkType,
        provider: 'internal'
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Background check initiated",
        description: "Your background check is now in progress.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/driver/background-checks'] });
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
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      toast({
        title: "File too large",
        description: "Please select a file smaller than 10MB",
        variant: "destructive",
      });
      return;
    }

    setSelectedFiles(prev => ({ ...prev, [documentType]: file }));
  };

  const handleUploadDocument = async (documentType: string) => {
    const file = selectedFiles[documentType];
    if (!file || !user?.driver?.id) return;

    // For demo purposes, we'll use a simulated upload URL
    const documentUrl = `https://afriride.online/uploads/${documentType}_${user.driver.id}_${Date.now()}.${file.name.split('.').pop()}`;

    const uploadData = {
      driverId: user.driver.id,
      documentType,
      documentUrl,
      documentNumber: documentNumbers[documentType] || undefined,
      expiryDate: expiryDates[documentType] || undefined,
    };

    await uploadDocumentMutation.mutateAsync(uploadData);
    
    // Clear the selected file after upload
    setSelectedFiles(prev => {
      const updated = { ...prev };
      delete updated[documentType];
      return updated;
    });
  };

  const getDocumentStatus = (documentType: string) => {
    const doc = documents?.find((d: DriverDocument) => d.documentType === documentType);
    return doc?.verificationStatus || 'not_uploaded';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'pending': return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <Upload className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      approved: "default",
      pending: "secondary", 
      rejected: "destructive",
      not_uploaded: "outline"
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "outline"}>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const calculateProgress = () => {
    if (!verificationData?.verificationSteps) return 0;
    const completedSteps = verificationData.verificationSteps.filter((step: VerificationStep) => 
      step.stepStatus === 'completed'
    ).length;
    return (completedSteps / verificationData.verificationSteps.length) * 100;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading verification status...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Driver Verification</h1>
          <p className="text-gray-600">Complete your verification to start earning with AfriRide</p>
        </div>

        {/* Progress Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Verification Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Overall Progress</span>
                  <span>{Math.round(calculateProgress())}%</span>
                </div>
                <Progress value={calculateProgress()} className="h-2" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {verificationData?.verificationSteps?.map((step: VerificationStep) => (
                  <div key={step.id} className="text-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 ${
                      step.stepStatus === 'completed' ? 'bg-green-100 text-green-600' :
                      step.stepStatus === 'in_progress' ? 'bg-blue-100 text-blue-600' :
                      'bg-gray-100 text-gray-400'
                    }`}>
                      {getStatusIcon(step.stepStatus)}
                    </div>
                    <p className="text-xs font-medium text-gray-900">
                      {step.stepName.replace('_', ' ').toUpperCase()}
                    </p>
                    <p className="text-xs text-gray-500">{step.stepStatus}</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Document Upload Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Document Upload
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {DOCUMENT_TYPES.map((docType) => {
                const Icon = docType.icon;
                const status = getDocumentStatus(docType.key);
                const selectedFile = selectedFiles[docType.key];
                
                return (
                  <div key={docType.key} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Icon className="w-5 h-5 text-gray-600" />
                        <span className="font-medium">{docType.label}</span>
                        {docType.required && <span className="text-red-500">*</span>}
                      </div>
                      {getStatusBadge(status)}
                    </div>

                    <p className="text-sm text-gray-600 mb-3">{docType.description}</p>

                    {status === 'not_uploaded' && (
                      <div className="space-y-3">
                        <div>
                          <Label htmlFor={`file-${docType.key}`} className="text-sm font-medium">
                            Upload Document
                          </Label>
                          <Input
                            id={`file-${docType.key}`}
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleFileSelect(docType.key, file);
                            }}
                            className="mt-1"
                          />
                          {selectedFile && (
                            <p className="text-sm text-green-600 mt-1">
                              Selected: {selectedFile.name}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor={`number-${docType.key}`} className="text-sm font-medium">
                            Document Number (Optional)
                          </Label>
                          <Input
                            id={`number-${docType.key}`}
                            value={documentNumbers[docType.key] || ''}
                            onChange={(e) => setDocumentNumbers(prev => ({
                              ...prev,
                              [docType.key]: e.target.value
                            }))}
                            placeholder="Enter document number"
                            className="mt-1"
                          />
                        </div>

                        {(docType.key === 'drivers_license' || docType.key === 'vehicle_insurance') && (
                          <div>
                            <Label htmlFor={`expiry-${docType.key}`} className="text-sm font-medium">
                              Expiry Date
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
                          onClick={() => handleUploadDocument(docType.key)}
                          disabled={!selectedFile || uploadDocumentMutation.isPending}
                          className="w-full"
                        >
                          {uploadDocumentMutation.isPending ? (
                            <>
                              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Upload className="w-4 h-4 mr-2" />
                              Upload Document
                            </>
                          )}
                        </Button>
                      </div>
                    )}

                    {status === 'pending' && (
                      <Alert>
                        <Clock className="h-4 w-4" />
                        <AlertDescription>
                          Your document is being reviewed. You'll be notified once it's approved.
                        </AlertDescription>
                      </Alert>
                    )}

                    {status === 'approved' && (
                      <Alert className="border-green-200 bg-green-50">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">
                          Document verified successfully!
                        </AlertDescription>
                      </Alert>
                    )}

                    {status === 'rejected' && (
                      <Alert variant="destructive">
                        <XCircle className="h-4 w-4" />
                        <AlertDescription>
                          Document was rejected. Please upload a new document.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Background Checks Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Background Checks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {BACKGROUND_CHECK_TYPES.map((checkType) => {
                const existingCheck = backgroundChecks.find((check: BackgroundCheck) => 
                  check.checkType === checkType.key
                );
                
                return (
                  <div key={checkType.key} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-medium">{checkType.label}</h3>
                      {existingCheck ? (
                        <Badge variant={
                          existingCheck.status === 'completed' ? 'default' :
                          existingCheck.status === 'pending' ? 'secondary' : 'outline'
                        }>
                          {existingCheck.status.toUpperCase()}
                        </Badge>
                      ) : (
                        <Badge variant="outline">NOT STARTED</Badge>
                      )}
                    </div>

                    <p className="text-sm text-gray-600 mb-4">{checkType.description}</p>

                    {!existingCheck && (
                      <Button
                        onClick={() => startBackgroundCheckMutation.mutate(checkType.key)}
                        disabled={startBackgroundCheckMutation.isPending}
                        variant="outline"
                        className="w-full"
                      >
                        {startBackgroundCheckMutation.isPending ? (
                          <>
                            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                            Starting...
                          </>
                        ) : (
                          "Start Check"
                        )}
                      </Button>
                    )}

                    {existingCheck?.status === 'pending' && (
                      <Alert>
                        <Clock className="h-4 w-4" />
                        <AlertDescription>
                          Background check in progress...
                        </AlertDescription>
                      </Alert>
                    )}

                    {existingCheck?.status === 'completed' && (
                      <Alert className="border-green-200 bg-green-50">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">
                          Check completed successfully
                          {existingCheck.score && (
                            <span className="ml-2 font-medium">Score: {existingCheck.score}/100</span>
                          )}
                        </AlertDescription>
                      </Alert>
                    )}

                    {existingCheck?.result === 'flagged' && (
                      <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          This check requires additional review. Please contact support.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Verification Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Verification Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-lg">Overall Status</h3>
                  <p className="text-gray-600">Current verification status</p>
                </div>
                <Badge variant={
                  verificationData?.driver?.verificationStatus === 'approved' ? 'default' :
                  verificationData?.driver?.verificationStatus === 'pending' ? 'secondary' :
                  verificationData?.driver?.verificationStatus === 'in_review' ? 'secondary' :
                  'outline'
                } className="text-lg px-4 py-2">
                  {verificationData?.driver?.verificationStatus?.toUpperCase() || 'NOT STARTED'}
                </Badge>
              </div>

              {verificationData?.driver?.verificationNotes && (
                <Alert>
                  <AlertDescription>
                    <strong>Admin Notes:</strong> {verificationData.driver.verificationNotes}
                  </AlertDescription>
                </Alert>
              )}

              {verificationData?.driver?.verificationStatus === 'approved' && (
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    Congratulations! Your driver verification is complete. You can now start accepting rides.
                  </AlertDescription>
                </Alert>
              )}

              {verificationData?.driver?.verificationStatus === 'pending' && (
                <Alert>
                  <Clock className="h-4 w-4" />
                  <AlertDescription>
                    Your verification is being reviewed by our team. This usually takes 24-48 hours.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
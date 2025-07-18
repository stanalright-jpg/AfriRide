import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Shield, Clock, CheckCircle, XCircle, Eye, User, FileText, 
  AlertTriangle, RefreshCw, Phone, Mail, Car
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface Driver {
  id: number;
  userId: number;
  vehicleRegistration: string;
  vehicleModel: string;
  vehicleColor: string;
  verificationStatus: string;
  verificationScore?: number;
  backgroundCheckStatus: string;
  riskLevel: string;
  verificationNotes?: string;
  user: {
    id: number;
    name: string;
    email: string;
    phone: string;
    rating: string;
    totalRatings: number;
  };
}

interface VerificationDetail {
  driver: Driver;
  verificationSteps: any[];
  documents: any[];
  backgroundChecks: any[];
}

export default function AdminVerificationQueue() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewStatus, setReviewStatus] = useState("");
  const [riskLevel, setRiskLevel] = useState("");

  // Fetch pending verifications
  const { data: pendingDrivers = [], isLoading } = useQuery({
    queryKey: ['/api/admin/verification-queue'],
    queryFn: () => apiRequest('/api/admin/verification-queue'),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch detailed verification info for selected driver
  const { data: verificationDetails } = useQuery<VerificationDetail>({
    queryKey: ['/api/driver/verification', selectedDriver?.id],
    queryFn: () => apiRequest(`/api/driver/verification/${selectedDriver?.id}`),
    enabled: !!selectedDriver?.id && detailsOpen,
  });

  // Update verification status
  const updateVerificationMutation = useMutation({
    mutationFn: async (data: {
      driverId: number;
      verificationStatus: string;
      verificationNotes: string;
      verificationScore?: number;
      riskLevel: string;
    }) => {
      return apiRequest(`/api/driver/verification/${data.driverId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "Verification updated",
        description: "Driver verification status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/verification-queue'] });
      setReviewOpen(false);
      setSelectedDriver(null);
    },
    onError: (error: any) => {
      toast({
        title: "Update failed",
        description: error.message || "Failed to update verification status",
        variant: "destructive",
      });
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'rejected': return <XCircle className="h-5 w-5 text-red-500" />;
      case 'in_review': return <RefreshCw className="h-5 w-5 text-blue-500" />;
      case 'suspended': return <AlertTriangle className="h-5 w-5 text-orange-500" />;
      default: return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "secondary" as const, label: "Pending Review" },
      in_review: { variant: "default" as const, label: "Under Review" },
      approved: { variant: "default" as const, label: "Approved", className: "bg-green-500" },
      rejected: { variant: "destructive" as const, label: "Rejected" },
      suspended: { variant: "destructive" as const, label: "Suspended" },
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

  const getRiskBadge = (riskLevel: string) => {
    const riskConfig = {
      low: { variant: "default" as const, label: "Low Risk", className: "bg-green-500" },
      medium: { variant: "secondary" as const, label: "Medium Risk" },
      high: { variant: "destructive" as const, label: "High Risk" },
      unknown: { variant: "outline" as const, label: "Unknown" },
    };

    const config = riskConfig[riskLevel as keyof typeof riskConfig] || riskConfig.unknown;
    return (
      <Badge 
        variant={config.variant} 
        className={config.className}
      >
        {config.label}
      </Badge>
    );
  };

  const handleViewDetails = (driver: Driver) => {
    setSelectedDriver(driver);
    setDetailsOpen(true);
  };

  const handleStartReview = (driver: Driver) => {
    setSelectedDriver(driver);
    setReviewNotes(driver.verificationNotes || "");
    setReviewStatus(driver.verificationStatus);
    setRiskLevel(driver.riskLevel || "unknown");
    setReviewOpen(true);
  };

  const handleSubmitReview = () => {
    if (!selectedDriver) return;

    const verificationScore = calculateVerificationScore(verificationDetails);

    updateVerificationMutation.mutate({
      driverId: selectedDriver.id,
      verificationStatus: reviewStatus,
      verificationNotes: reviewNotes,
      verificationScore,
      riskLevel,
    });
  };

  const calculateVerificationScore = (details?: VerificationDetail): number => {
    if (!details) return 0;

    let score = 0;
    const maxScore = 100;

    // Document completeness (40 points)
    const requiredDocs = ['id_document', 'drivers_license', 'vehicle_registration', 'vehicle_insurance', 'pdp_permit'];
    const uploadedDocs = details.documents?.filter(doc => doc.verificationStatus === 'approved') || [];
    score += (uploadedDocs.length / requiredDocs.length) * 40;

    // Background checks (40 points)
    const backgroundChecks = details.backgroundChecks || [];
    const clearChecks = backgroundChecks.filter(check => check.result === 'clear');
    if (backgroundChecks.length > 0) {
      score += (clearChecks.length / backgroundChecks.length) * 40;
    }

    // User rating (20 points)
    const userRating = parseFloat(details.driver.user.rating || '0');
    score += (userRating / 5) * 20;

    return Math.round(score);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="h-6 w-6 animate-spin mr-2" />
          Loading verification queue...
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Driver Verification Queue</h1>
          <p className="text-gray-600">Review and approve driver verification requests</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <RefreshCw className="h-4 w-4" />
          Auto-refresh every 30s
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-sm text-gray-600">Pending Review</p>
                <p className="text-2xl font-bold">
                  {pendingDrivers.filter((d: Driver) => d.verificationStatus === 'pending').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-gray-600">Under Review</p>
                <p className="text-2xl font-bold">
                  {pendingDrivers.filter((d: Driver) => d.verificationStatus === 'in_review').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-sm text-gray-600">High Risk</p>
                <p className="text-2xl font-bold">
                  {pendingDrivers.filter((d: Driver) => d.riskLevel === 'high').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-gray-600">Background Checks</p>
                <p className="text-2xl font-bold">
                  {pendingDrivers.filter((d: Driver) => d.backgroundCheckStatus === 'clear').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Drivers List */}
      <Card>
        <CardHeader>
          <CardTitle>Drivers Awaiting Verification</CardTitle>
        </CardHeader>
        <CardContent>
          {pendingDrivers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No drivers awaiting verification</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingDrivers.map((driver: Driver) => (
                <div key={driver.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="p-2 border rounded-lg">
                        <User className="h-6 w-6 text-blue-500" />
                      </div>
                      
                      <div className="space-y-2">
                        <div>
                          <h3 className="font-semibold text-lg">{driver.user.name}</h3>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Mail className="h-4 w-4" />
                              {driver.user.email}
                            </div>
                            <div className="flex items-center gap-1">
                              <Phone className="h-4 w-4" />
                              {driver.user.phone}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Car className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">
                            {driver.vehicleModel} ({driver.vehicleColor}) - {driver.vehicleRegistration}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(driver.verificationStatus)}
                            {getStatusBadge(driver.verificationStatus)}
                          </div>
                          {getRiskBadge(driver.riskLevel)}
                          <Badge variant="outline">
                            Score: {driver.verificationScore || 0}/100
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(driver)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View Details
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleStartReview(driver)}
                        disabled={driver.verificationStatus === 'approved'}
                      >
                        <Shield className="h-4 w-4 mr-1" />
                        Review
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Verification Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Verification Details - {selectedDriver?.user.name}</DialogTitle>
          </DialogHeader>
          
          {verificationDetails && (
            <div className="space-y-6">
              {/* Driver Info */}
              <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium mb-2">Driver Information</h4>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-medium">Rating:</span> {verificationDetails.driver.user.rating}★ ({verificationDetails.driver.user.totalRatings} reviews)</p>
                    <p><span className="font-medium">Vehicle:</span> {verificationDetails.driver.vehicleModel}</p>
                    <p><span className="font-medium">Registration:</span> {verificationDetails.driver.vehicleRegistration}</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Verification Status</h4>
                  <div className="space-y-2">
                    {getStatusBadge(verificationDetails.driver.verificationStatus)}
                    {getRiskBadge(verificationDetails.driver.riskLevel)}
                    <p className="text-sm">Score: {verificationDetails.driver.verificationScore || 0}/100</p>
                  </div>
                </div>
              </div>

              {/* Verification Steps */}
              <div>
                <h4 className="font-medium mb-2">Verification Steps</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {verificationDetails.verificationSteps?.map((step) => (
                    <div key={step.id} className="flex items-center gap-2 p-2 border rounded">
                      {getStatusIcon(step.stepStatus)}
                      <span className="text-sm">{step.stepName.replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Documents */}
              <div>
                <h4 className="font-medium mb-2">Uploaded Documents</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {verificationDetails.documents?.map((doc) => (
                    <div key={doc.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{doc.documentType.replace('_', ' ')}</span>
                        {getStatusBadge(doc.verificationStatus)}
                      </div>
                      {doc.documentNumber && (
                        <p className="text-xs text-gray-600">Number: {doc.documentNumber}</p>
                      )}
                      <p className="text-xs text-gray-600">
                        Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Background Checks */}
              <div>
                <h4 className="font-medium mb-2">Background Checks</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {verificationDetails.backgroundChecks?.map((check) => (
                    <div key={check.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{check.checkType}</span>
                        {getStatusBadge(check.status)}
                      </div>
                      {check.result && (
                        <p className="text-sm">Result: {getStatusBadge(check.result)}</p>
                      )}
                      {check.score && (
                        <p className="text-sm">Score: {check.score}/100</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Driver Verification - {selectedDriver?.user.name}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="status">Verification Status</Label>
              <Select value={reviewStatus} onValueChange={setReviewStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_review">Under Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="risk">Risk Level</Label>
              <Select value={riskLevel} onValueChange={setRiskLevel}>
                <SelectTrigger>
                  <SelectValue placeholder="Select risk level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low Risk</SelectItem>
                  <SelectItem value="medium">Medium Risk</SelectItem>
                  <SelectItem value="high">High Risk</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="notes">Review Notes</Label>
              <Textarea
                id="notes"
                placeholder="Add notes about this verification decision..."
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                rows={4}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReviewOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmitReview}
                disabled={updateVerificationMutation.isPending}
              >
                {updateVerificationMutation.isPending ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="h-4 w-4 mr-2" />
                )}
                Submit Review
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield,
  FileCheck,
  Users,
  Car,
  DollarSign,
  TrendingUp,
  Eye,
  Check,
  X,
  AlertTriangle,
  Download
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface PendingDocument {
  id: number;
  driverName: string;
  documentType: string;
  documentUrl: string;
  uploadedAt: string;
  status: string;
}

interface DriverEarning {
  id: number;
  driverName: string;
  totalEarnings: number;
  weeklyEarnings: number;
  rideCount: number;
  subscriptionType: string;
  rating: number;
}

export default function AdminPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("documents");

  // Fetch pending documents
  const { data: pendingDocs = [], isLoading: docsLoading } = useQuery<PendingDocument[]>({
    queryKey: ['/api/admin/documents/pending'],
  });

  // Fetch driver earnings
  const { data: driverEarnings = [], isLoading: earningsLoading } = useQuery<DriverEarning[]>({
    queryKey: ['/api/admin/driver-earnings'],
  });

  // Fetch active rides
  const { data: activeRides = [], isLoading: ridesLoading } = useQuery({
    queryKey: ['/api/admin/active-rides'],
    refetchInterval: 5000,
  });

  // Document approval mutation
  const approveDocMutation = useMutation({
    mutationFn: async ({ docId, action }: { docId: number; action: 'approve' | 'reject' }) => {
      return apiRequest('/api/admin/documents/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: docId, action })
      });
    },
    onSuccess: (data, variables) => {
      toast({
        title: variables.action === 'approve' ? "Document Approved" : "Document Rejected",
        description: `Document has been ${variables.action}d successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/documents/pending'] });
    },
    onError: () => {
      toast({
        title: "Action Failed",
        description: "Failed to process document. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleDocumentAction = (docId: number, action: 'approve' | 'reject') => {
    approveDocMutation.mutate({ docId, action });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getDocumentTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      'national_id': 'National ID',
      'drivers_license': "Driver's License",
      'pdp': 'Professional Driver Permit',
      'police_clearance': 'Police Clearance',
      'registration': 'Vehicle Registration',
      'roadworthy': 'Roadworthy Certificate',
      'insurance': 'Motor Insurance'
    };
    return labels[type] || type;
  };

  if (docsLoading || earningsLoading || ridesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-orange-500 text-white px-6 py-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold">AfriRide Admin Panel</h1>
          <p className="text-orange-100">Manage drivers, documents, and monitor operations</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <FileCheck className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Pending Reviews</p>
                  <p className="text-2xl font-bold">{pendingDocs.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Active Drivers</p>
                  <p className="text-2xl font-bold">{driverEarnings.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <Car className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Active Rides</p>
                  <p className="text-2xl font-bold">{activeRides.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Platform Earnings</p>
                  <p className="text-2xl font-bold">
                    R{driverEarnings.reduce((sum, driver) => sum + driver.totalEarnings, 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="documents">Document Reviews</TabsTrigger>
            <TabsTrigger value="earnings">Driver Earnings</TabsTrigger>
            <TabsTrigger value="rides">Active Rides</TabsTrigger>
          </TabsList>

          <TabsContent value="documents" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-blue-600" />
                  Pending Document Reviews
                </CardTitle>
                <CardDescription>
                  Review and approve/reject driver documents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingDocs.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileCheck className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No pending documents to review</p>
                    </div>
                  ) : (
                    pendingDocs.map((doc) => (
                      <div key={doc.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h4 className="font-medium text-gray-900">{doc.driverName}</h4>
                              {getStatusBadge(doc.status)}
                            </div>
                            <p className="text-sm text-gray-600 mb-1">
                              <strong>Document:</strong> {getDocumentTypeLabel(doc.documentType)}
                            </p>
                            <p className="text-sm text-gray-500">
                              Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}
                            </p>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.open(doc.documentUrl, '_blank')}
                              className="flex items-center"
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleDocumentAction(doc.id, 'approve')}
                              className="bg-green-600 hover:bg-green-700 text-white"
                              disabled={approveDocMutation.isPending}
                            >
                              <Check className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDocumentAction(doc.id, 'reject')}
                              disabled={approveDocMutation.isPending}
                            >
                              <X className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="earnings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                  Driver Earnings Overview
                </CardTitle>
                <CardDescription>
                  Monitor driver performance and earnings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {driverEarnings.map((driver) => (
                    <div key={driver.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 mb-1">{driver.driverName}</h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <p className="text-gray-500">Total Earnings</p>
                              <p className="font-semibold text-green-600">R{driver.totalEarnings.toFixed(2)}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">This Week</p>
                              <p className="font-semibold">R{driver.weeklyEarnings.toFixed(2)}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Total Rides</p>
                              <p className="font-semibold">{driver.rideCount}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Rating</p>
                              <p className="font-semibold">{driver.rating.toFixed(1)} ⭐</p>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className={
                            driver.subscriptionType === 'premium' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                          }>
                            {driver.subscriptionType}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rides" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Car className="w-5 h-5 mr-2 text-purple-600" />
                  Active Rides Monitor
                </CardTitle>
                <CardDescription>
                  Real-time monitoring of ongoing rides
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activeRides.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Car className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No active rides at the moment</p>
                    </div>
                  ) : (
                    activeRides.map((ride: any) => (
                      <div key={ride.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 mb-2">
                              Ride #{ride.id}
                            </h4>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <p className="text-gray-500">Driver</p>
                                <p className="font-semibold">{ride.driverName}</p>
                              </div>
                              <div>
                                <p className="text-gray-500">Passenger</p>
                                <p className="font-semibold">{ride.passengerName}</p>
                              </div>
                              <div>
                                <p className="text-gray-500">Status</p>
                                <Badge className={
                                  ride.status === 'in_progress' ? 'bg-blue-100 text-blue-800' : 
                                  ride.status === 'pickup' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-green-100 text-green-800'
                                }>
                                  {ride.status}
                                </Badge>
                              </div>
                              <div>
                                <p className="text-gray-500">Fare</p>
                                <p className="font-semibold">R{ride.fare}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
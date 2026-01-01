import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Plus, Phone, Mail, MapPin, DollarSign, Loader2, Search, Pencil, User, Trash2, Calendar, History } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MasjidOutreach, OutreachContact, OutreachVisit } from "@shared/schema";
import { format } from "date-fns";

const IDENTITY_TYPES = [
  { value: "primary", label: "Primary Contact" },
  { value: "secondary", label: "Secondary Contact" },
  { value: "imam", label: "Imam" },
  { value: "president", label: "President" },
  { value: "treasurer", label: "Treasurer" },
  { value: "secretary", label: "Secretary" },
  { value: "board_member", label: "Board Member" },
  { value: "volunteer", label: "Volunteer" },
  { value: "owner", label: "Owner" },
  { value: "manager", label: "Manager" },
  { value: "other", label: "Other" },
];

interface OrganizationModalProps {
  organization: MasjidOutreach;
  isOpen: boolean;
  onClose: () => void;
  region: string;
}

function OrganizationModal({ organization, isOpen, onClose, region }: OrganizationModalProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("details");
  const [editData, setEditData] = useState({
    name: organization.name,
    street1: organization.street1 || "",
    street2: organization.street2 || "",
    city: organization.city || "",
    state: organization.state || "",
    postalCode: organization.postalCode || "",
    country: organization.country || "USA",
    phone: organization.phone || "",
    email: organization.email || "",
    donationAmount: organization.donationAmount || 0,
    organizationType: organization.organizationType || "masjid",
    notes: organization.notes || "",
  });

  const [newContact, setNewContact] = useState({
    contactName: "",
    identityType: "primary",
    email: "",
    phone: "",
    title: "",
  });

  const [newVisit, setNewVisit] = useState({
    visitDate: format(new Date(), "yyyy-MM-dd"),
    collectedAmount: 0,
    visitedBy: "",
    notes: "",
  });

  const { data: contacts = [], isLoading: contactsLoading } = useQuery<OutreachContact[]>({
    queryKey: ["/api/outreach-contacts/organization", organization.id],
  });

  const { data: visits = [], isLoading: visitsLoading } = useQuery<OutreachVisit[]>({
    queryKey: ["/api/outreach-visits/organization", organization.id],
  });

  const updateMutation = useMutation({
    mutationFn: async (data: typeof editData) => {
      return apiRequest("PATCH", `/api/masjid-outreach/${organization.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/masjid-outreach/region", region] });
      toast({ title: "Organization updated" });
    },
    onError: () => {
      toast({ title: "Failed to update", variant: "destructive" });
    },
  });

  const createContactMutation = useMutation({
    mutationFn: async (data: typeof newContact) => {
      return apiRequest("POST", "/api/outreach-contacts", {
        ...data,
        organizationId: organization.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outreach-contacts/organization", organization.id] });
      setNewContact({ contactName: "", identityType: "primary", email: "", phone: "", title: "" });
      toast({ title: "Contact added" });
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (contactId: string) => {
      return apiRequest("DELETE", `/api/outreach-contacts/${contactId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outreach-contacts/organization", organization.id] });
      toast({ title: "Contact removed" });
    },
  });

  const createVisitMutation = useMutation({
    mutationFn: async (data: typeof newVisit) => {
      return apiRequest("POST", "/api/outreach-visits", {
        ...data,
        organizationId: organization.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outreach-visits/organization", organization.id] });
      setNewVisit({ visitDate: format(new Date(), "yyyy-MM-dd"), collectedAmount: 0, visitedBy: "", notes: "" });
      toast({ title: "Visit recorded" });
    },
  });

  const deleteVisitMutation = useMutation({
    mutationFn: async (visitId: string) => {
      return apiRequest("DELETE", `/api/outreach-visits/${visitId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outreach-visits/organization", organization.id] });
      toast({ title: "Visit removed" });
    },
  });

  const handleSaveDetails = () => {
    updateMutation.mutate(editData);
  };

  const handleAddContact = () => {
    if (!newContact.contactName.trim()) {
      toast({ title: "Contact name is required", variant: "destructive" });
      return;
    }
    createContactMutation.mutate(newContact);
  };

  const handleAddVisit = () => {
    if (!newVisit.visitDate) {
      toast({ title: "Visit date is required", variant: "destructive" });
      return;
    }
    createVisitMutation.mutate(newVisit);
  };

  const formatCurrency = (amount: number | null) => {
    if (!amount) return "$0";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const totalCollected = visits.reduce((sum, v) => sum + (v.collectedAmount || 0), 0);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            {organization.name}
          </DialogTitle>
          <DialogDescription>
            Manage organization details, contacts, and visit history
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details" data-testid="tab-details">
              <Building2 className="h-4 w-4 mr-2" />
              Details
            </TabsTrigger>
            <TabsTrigger value="contacts" data-testid="tab-contacts">
              <User className="h-4 w-4 mr-2" />
              Contacts ({contacts.length})
            </TabsTrigger>
            <TabsTrigger value="visits" data-testid="tab-visits">
              <History className="h-4 w-4 mr-2" />
              Visits ({visits.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-4 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Organization Name *</Label>
                <Input
                  id="edit-name"
                  value={editData.name}
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  data-testid="input-edit-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-type">Organization Type</Label>
                <Select
                  value={editData.organizationType}
                  onValueChange={(value) => setEditData({ ...editData, organizationType: value })}
                >
                  <SelectTrigger data-testid="select-edit-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="masjid">Masjid</SelectItem>
                    <SelectItem value="nonprofit">Non-Profit</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-street1">Street Address</Label>
              <Input
                id="edit-street1"
                value={editData.street1}
                onChange={(e) => setEditData({ ...editData, street1: e.target.value })}
                placeholder="Street address"
                data-testid="input-edit-street1"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-street2">Street Address 2</Label>
              <Input
                id="edit-street2"
                value={editData.street2}
                onChange={(e) => setEditData({ ...editData, street2: e.target.value })}
                placeholder="Suite, Unit, etc."
                data-testid="input-edit-street2"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-city">City</Label>
                <Input
                  id="edit-city"
                  value={editData.city}
                  onChange={(e) => setEditData({ ...editData, city: e.target.value })}
                  data-testid="input-edit-city"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-state">State</Label>
                <Input
                  id="edit-state"
                  value={editData.state}
                  onChange={(e) => setEditData({ ...editData, state: e.target.value })}
                  data-testid="input-edit-state"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-postal">Postal Code</Label>
                <Input
                  id="edit-postal"
                  value={editData.postalCode}
                  onChange={(e) => setEditData({ ...editData, postalCode: e.target.value })}
                  data-testid="input-edit-postal"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-country">Country</Label>
                <Input
                  id="edit-country"
                  value={editData.country}
                  onChange={(e) => setEditData({ ...editData, country: e.target.value })}
                  data-testid="input-edit-country"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={editData.phone}
                  onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                  data-testid="input-edit-phone"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editData.email}
                  onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                  data-testid="input-edit-email"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-donation">Total Donation Amount</Label>
              <Input
                id="edit-donation"
                type="number"
                value={editData.donationAmount}
                onChange={(e) => setEditData({ ...editData, donationAmount: parseFloat(e.target.value) || 0 })}
                data-testid="input-edit-donation"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={editData.notes}
                onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                data-testid="input-edit-notes"
              />
            </div>

            <div className="flex justify-end pt-4">
              <Button onClick={handleSaveDetails} disabled={updateMutation.isPending} data-testid="button-save-details">
                {updateMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                Save Changes
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="contacts" className="space-y-4 mt-4">
            {contactsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                {contacts.length > 0 && (
                  <div className="space-y-2">
                    {contacts.map((contact) => (
                      <div key={contact.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-md" data-testid={`contact-${contact.id}`}>
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-2">
                          <div>
                            <span className="font-medium">{contact.contactName}</span>
                            {contact.title && <span className="text-sm text-muted-foreground ml-2">({contact.title})</span>}
                          </div>
                          <Badge variant="outline" className="w-fit capitalize">
                            {IDENTITY_TYPES.find(t => t.value === contact.identityType)?.label || contact.identityType}
                          </Badge>
                          <div className="text-sm">
                            {contact.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {contact.phone}</span>}
                          </div>
                          <div className="text-sm">
                            {contact.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {contact.email}</span>}
                          </div>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => deleteContactMutation.mutate(contact.id)}
                          disabled={deleteContactMutation.isPending}
                          data-testid={`button-delete-contact-${contact.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Add New Contact</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Input
                        placeholder="Contact Name *"
                        value={newContact.contactName}
                        onChange={(e) => setNewContact({ ...newContact, contactName: e.target.value })}
                        data-testid="input-new-contact-name"
                      />
                      <Select
                        value={newContact.identityType}
                        onValueChange={(value) => setNewContact({ ...newContact, identityType: value })}
                      >
                        <SelectTrigger data-testid="select-new-contact-type">
                          <SelectValue placeholder="Identity Type" />
                        </SelectTrigger>
                        <SelectContent>
                          {IDENTITY_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <Input
                        placeholder="Title"
                        value={newContact.title}
                        onChange={(e) => setNewContact({ ...newContact, title: e.target.value })}
                        data-testid="input-new-contact-title"
                      />
                      <Input
                        placeholder="Phone"
                        value={newContact.phone}
                        onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                        data-testid="input-new-contact-phone"
                      />
                      <Input
                        placeholder="Email"
                        value={newContact.email}
                        onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                        data-testid="input-new-contact-email"
                      />
                    </div>
                    <div className="flex justify-end">
                      <Button onClick={handleAddContact} disabled={createContactMutation.isPending} data-testid="button-add-contact">
                        {createContactMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                        Add Contact
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          <TabsContent value="visits" className="space-y-4 mt-4">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm text-muted-foreground">
                Total Collected from Visits: <span className="font-semibold text-green-600">{formatCurrency(totalCollected)}</span>
              </div>
            </div>

            {visitsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                {visits.length > 0 && (
                  <div className="space-y-2">
                    {visits.map((visit) => (
                      <div key={visit.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-md" data-testid={`visit-${visit.id}`}>
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{format(new Date(visit.visitDate), "MMM d, yyyy")}</span>
                          </div>
                          <div className="flex items-center gap-1 text-green-600">
                            <DollarSign className="h-4 w-4" />
                            <span className="font-medium">{formatCurrency(visit.collectedAmount)}</span>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {visit.visitedBy && <span>By: {visit.visitedBy}</span>}
                          </div>
                          <div className="text-sm text-muted-foreground truncate">
                            {visit.notes}
                          </div>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => deleteVisitMutation.mutate(visit.id)}
                          disabled={deleteVisitMutation.isPending}
                          data-testid={`button-delete-visit-${visit.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Record New Visit</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="space-y-2">
                        <Label>Visit Date *</Label>
                        <Input
                          type="date"
                          value={newVisit.visitDate}
                          onChange={(e) => setNewVisit({ ...newVisit, visitDate: e.target.value })}
                          data-testid="input-new-visit-date"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Collected Amount</Label>
                        <Input
                          type="number"
                          placeholder="0"
                          value={newVisit.collectedAmount || ""}
                          onChange={(e) => setNewVisit({ ...newVisit, collectedAmount: parseFloat(e.target.value) || 0 })}
                          data-testid="input-new-visit-amount"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Visited By</Label>
                        <Input
                          placeholder="Employee name"
                          value={newVisit.visitedBy}
                          onChange={(e) => setNewVisit({ ...newVisit, visitedBy: e.target.value })}
                          data-testid="input-new-visit-by"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Notes</Label>
                      <Textarea
                        placeholder="Visit notes..."
                        value={newVisit.notes}
                        onChange={(e) => setNewVisit({ ...newVisit, notes: e.target.value })}
                        data-testid="input-new-visit-notes"
                      />
                    </div>
                    <div className="flex justify-end">
                      <Button onClick={handleAddVisit} disabled={createVisitMutation.isPending} data-testid="button-add-visit">
                        {createVisitMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                        Record Visit
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

export default function OrganizationContactsPage() {
  const selectedRegion = "West";
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedOrganization, setSelectedOrganization] = useState<MasjidOutreach | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [addDialogTab, setAddDialogTab] = useState("details");
  const [createdOrg, setCreatedOrg] = useState<MasjidOutreach | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    street1: "",
    street2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "USA",
    email: "",
    phone: "",
    donationAmount: 0,
    region: "West",
    organizationType: "masjid",
    notes: "",
  });

  const [addContact, setAddContact] = useState({
    contactName: "",
    identityType: "primary",
    title: "",
    phone: "",
    email: "",
  });

  const [addVisit, setAddVisit] = useState({
    visitDate: format(new Date(), "yyyy-MM-dd"),
    collectedAmount: 0,
    visitedBy: "",
    notes: "",
  });

  const { data: entries = [], isLoading } = useQuery<MasjidOutreach[]>({
    queryKey: ["/api/masjid-outreach/region", selectedRegion],
  });

  const { data: addDialogContacts = [], isLoading: addContactsLoading } = useQuery<OutreachContact[]>({
    queryKey: ["/api/outreach-contacts/organization", createdOrg?.id],
    enabled: !!createdOrg?.id,
  });

  const { data: addDialogVisits = [], isLoading: addVisitsLoading } = useQuery<OutreachVisit[]>({
    queryKey: ["/api/organization-visits/organization", createdOrg?.id],
    enabled: !!createdOrg?.id,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest("POST", "/api/masjid-outreach", data);
      const newOrg = await response.json();
      return newOrg;
    },
    onSuccess: (newOrg) => {
      queryClient.invalidateQueries({ queryKey: ["/api/masjid-outreach/region", selectedRegion] });
      setCreatedOrg(newOrg);
      setFormData({
        ...formData,
        ...newOrg,
      });
      toast({
        title: "Success",
        description: "Organization created! You can now add contacts and visits.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add organization. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateCreatedOrgMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (!createdOrg?.id) return;
      return apiRequest("PATCH", `/api/masjid-outreach/${createdOrg.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/masjid-outreach/region", selectedRegion] });
      toast({ title: "Details saved" });
    },
  });

  const addContactMutation = useMutation({
    mutationFn: async (data: typeof addContact) => {
      if (!createdOrg?.id) return;
      return apiRequest("POST", "/api/outreach-contacts", {
        organizationId: createdOrg.id,
        ...data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outreach-contacts/organization", createdOrg?.id] });
      setAddContact({ contactName: "", identityType: "primary", title: "", phone: "", email: "" });
      toast({ title: "Contact added" });
    },
  });

  const deleteAddContactMutation = useMutation({
    mutationFn: async (id: number | string) => apiRequest("DELETE", `/api/outreach-contacts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outreach-contacts/organization", createdOrg?.id] });
      toast({ title: "Contact removed" });
    },
  });

  const addVisitMutation = useMutation({
    mutationFn: async (data: typeof addVisit) => {
      if (!createdOrg?.id) return;
      return apiRequest("POST", "/api/organization-visits", {
        organizationId: createdOrg.id,
        ...data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organization-visits/organization", createdOrg?.id] });
      setAddVisit({ visitDate: format(new Date(), "yyyy-MM-dd"), collectedAmount: 0, visitedBy: "", notes: "" });
      toast({ title: "Visit recorded" });
    },
  });

  const deleteAddVisitMutation = useMutation({
    mutationFn: async (id: number | string) => apiRequest("DELETE", `/api/organization-visits/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organization-visits/organization", createdOrg?.id] });
      toast({ title: "Visit removed" });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      street1: "",
      street2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "USA",
      email: "",
      phone: "",
      donationAmount: 0,
      region: "West",
      organizationType: "masjid",
      notes: "",
    });
    setAddContact({ contactName: "", identityType: "primary", title: "", phone: "", email: "" });
    setAddVisit({ visitDate: format(new Date(), "yyyy-MM-dd"), collectedAmount: 0, visitedBy: "", notes: "" });
    setCreatedOrg(null);
    setAddDialogTab("details");
  };

  const handleCloseAddDialog = () => {
    setIsAddDialogOpen(false);
    resetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Organization name is required.",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate(formData);
  };

  const formatCurrency = (amount: number | null) => {
    if (!amount) return "-";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const filteredEntries = entries.filter(
    (entry) =>
      entry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.state?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-primary" data-testid="text-page-title">
            Organization Contacts
          </h1>
          <p className="text-muted-foreground">
            Manage outreach to mosques, non-profits, and businesses in West Region
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={(open) => open ? setIsAddDialogOpen(true) : handleCloseAddDialog()}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-organization">
              <Plus className="h-4 w-4 mr-2" />
              Add New Organization
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                {createdOrg ? createdOrg.name : "Add New Organization"}
              </DialogTitle>
              <DialogDescription>
                {createdOrg ? "Manage organization details, contacts, and visits" : "Enter the organization details to get started"}
              </DialogDescription>
            </DialogHeader>

            <Tabs value={addDialogTab} onValueChange={setAddDialogTab} className="mt-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="details" data-testid="add-tab-details">
                  <Building2 className="h-4 w-4 mr-2" />
                  Details
                </TabsTrigger>
                <TabsTrigger value="contacts" disabled={!createdOrg} data-testid="add-tab-contacts">
                  <User className="h-4 w-4 mr-2" />
                  Contacts ({addDialogContacts.length})
                </TabsTrigger>
                <TabsTrigger value="visits" disabled={!createdOrg} data-testid="add-tab-visits">
                  <History className="h-4 w-4 mr-2" />
                  Visits ({addDialogVisits.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="space-y-4 mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Organization Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter organization name"
                      data-testid="input-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="organizationType">Organization Type</Label>
                    <Select
                      value={formData.organizationType}
                      onValueChange={(value) => setFormData({ ...formData, organizationType: value })}
                    >
                      <SelectTrigger data-testid="select-org-type">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="masjid">Masjid</SelectItem>
                        <SelectItem value="nonprofit">Non-Profit Center</SelectItem>
                        <SelectItem value="business">Business</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="street1">Street Address</Label>
                  <Input
                    id="street1"
                    value={formData.street1}
                    onChange={(e) => setFormData({ ...formData, street1: e.target.value })}
                    placeholder="Street address"
                    data-testid="input-street1"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="street2">Street Address 2</Label>
                  <Input
                    id="street2"
                    value={formData.street2}
                    onChange={(e) => setFormData({ ...formData, street2: e.target.value })}
                    placeholder="Suite, Unit, etc."
                    data-testid="input-street2"
                  />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      data-testid="input-city"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      data-testid="input-state"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input
                      id="postalCode"
                      value={formData.postalCode}
                      onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                      data-testid="input-postal"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input
                      id="country"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      data-testid="input-country"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      data-testid="input-phone"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      data-testid="input-email"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="donationAmount">Total Donation Amount</Label>
                  <Input
                    id="donationAmount"
                    type="number"
                    value={formData.donationAmount}
                    onChange={(e) => setFormData({ ...formData, donationAmount: parseFloat(e.target.value) || 0 })}
                    data-testid="input-donation"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    data-testid="input-notes"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={handleCloseAddDialog} data-testid="button-cancel">
                    {createdOrg ? "Done" : "Cancel"}
                  </Button>
                  {!createdOrg ? (
                    <Button onClick={handleSubmit} disabled={createMutation.isPending} data-testid="button-create">
                      {createMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                      Create Organization
                    </Button>
                  ) : (
                    <Button onClick={() => updateCreatedOrgMutation.mutate(formData)} disabled={updateCreatedOrgMutation.isPending} data-testid="button-save">
                      {updateCreatedOrgMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                      Save Changes
                    </Button>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="contacts" className="space-y-4 mt-4">
                {!createdOrg ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Create the organization first to add contacts
                  </div>
                ) : addContactsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    {addDialogContacts.length > 0 && (
                      <div className="space-y-2">
                        {addDialogContacts.map((contact) => (
                          <div key={contact.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
                            <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-2">
                              <div>
                                <span className="font-medium">{contact.contactName}</span>
                                {contact.title && <span className="text-sm text-muted-foreground ml-2">({contact.title})</span>}
                              </div>
                              <Badge variant="outline" className="w-fit capitalize">
                                {IDENTITY_TYPES.find(t => t.value === contact.identityType)?.label || contact.identityType}
                              </Badge>
                              <div className="text-sm">
                                {contact.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {contact.phone}</span>}
                              </div>
                              <div className="text-sm">
                                {contact.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {contact.email}</span>}
                              </div>
                            </div>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => deleteAddContactMutation.mutate(contact.id)}
                              disabled={deleteAddContactMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Add New Contact</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Input
                            placeholder="Contact Name *"
                            value={addContact.contactName}
                            onChange={(e) => setAddContact({ ...addContact, contactName: e.target.value })}
                            data-testid="input-add-contact-name"
                          />
                          <Select
                            value={addContact.identityType}
                            onValueChange={(value) => setAddContact({ ...addContact, identityType: value })}
                          >
                            <SelectTrigger data-testid="select-add-contact-type">
                              <SelectValue placeholder="Identity Type" />
                            </SelectTrigger>
                            <SelectContent>
                              {IDENTITY_TYPES.map((type) => (
                                <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <Input
                            placeholder="Title"
                            value={addContact.title}
                            onChange={(e) => setAddContact({ ...addContact, title: e.target.value })}
                            data-testid="input-add-contact-title"
                          />
                          <Input
                            placeholder="Phone"
                            value={addContact.phone}
                            onChange={(e) => setAddContact({ ...addContact, phone: e.target.value })}
                            data-testid="input-add-contact-phone"
                          />
                          <Input
                            placeholder="Email"
                            value={addContact.email}
                            onChange={(e) => setAddContact({ ...addContact, email: e.target.value })}
                            data-testid="input-add-contact-email"
                          />
                        </div>
                        <div className="flex justify-end">
                          <Button 
                            onClick={() => {
                              if (!addContact.contactName.trim()) {
                                toast({ title: "Contact name is required", variant: "destructive" });
                                return;
                              }
                              addContactMutation.mutate(addContact);
                            }} 
                            disabled={addContactMutation.isPending} 
                            data-testid="button-add-contact"
                          >
                            {addContactMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                            Add Contact
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </>
                )}
              </TabsContent>

              <TabsContent value="visits" className="space-y-4 mt-4">
                {!createdOrg ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Create the organization first to record visits
                  </div>
                ) : addVisitsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-sm text-muted-foreground">
                        Total Collected from Visits: <span className="font-semibold text-green-600">{formatCurrency(addDialogVisits.reduce((sum, v) => sum + (v.collectedAmount || 0), 0))}</span>
                      </div>
                    </div>

                    {addDialogVisits.length > 0 && (
                      <div className="space-y-2">
                        {addDialogVisits.map((visit) => (
                          <div key={visit.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
                            <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">{format(new Date(visit.visitDate), "MMM d, yyyy")}</span>
                              </div>
                              <div className="flex items-center gap-1 text-green-600">
                                <DollarSign className="h-4 w-4" />
                                <span className="font-medium">{formatCurrency(visit.collectedAmount)}</span>
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {visit.visitedBy && <span>By: {visit.visitedBy}</span>}
                              </div>
                              <div className="text-sm text-muted-foreground truncate">
                                {visit.notes}
                              </div>
                            </div>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => deleteAddVisitMutation.mutate(visit.id)}
                              disabled={deleteAddVisitMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Record New Visit</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label>Visit Date *</Label>
                            <Input
                              type="date"
                              value={addVisit.visitDate}
                              onChange={(e) => setAddVisit({ ...addVisit, visitDate: e.target.value })}
                              data-testid="input-add-visit-date"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Amount Collected</Label>
                            <Input
                              type="number"
                              value={addVisit.collectedAmount}
                              onChange={(e) => setAddVisit({ ...addVisit, collectedAmount: parseFloat(e.target.value) || 0 })}
                              data-testid="input-add-visit-amount"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Visited By</Label>
                          <Input
                            value={addVisit.visitedBy}
                            onChange={(e) => setAddVisit({ ...addVisit, visitedBy: e.target.value })}
                            placeholder="Name of visitor"
                            data-testid="input-add-visit-by"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Notes</Label>
                          <Textarea
                            placeholder="Visit notes..."
                            value={addVisit.notes}
                            onChange={(e) => setAddVisit({ ...addVisit, notes: e.target.value })}
                            data-testid="input-add-visit-notes"
                          />
                        </div>
                        <div className="flex justify-end">
                          <Button 
                            onClick={() => {
                              if (!addVisit.visitDate) {
                                toast({ title: "Visit date is required", variant: "destructive" });
                                return;
                              }
                              addVisitMutation.mutate(addVisit);
                            }} 
                            disabled={addVisitMutation.isPending} 
                            data-testid="button-add-visit"
                          >
                            {addVisitMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                            Record Visit
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </>
                )}
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Organizations
          </CardTitle>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search organizations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
              data-testid="input-search"
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm ? "No organizations match your search." : "No organizations found. Add your first organization to get started."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead className="text-right">Donation</TableHead>
                    <TableHead className="w-20">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEntries.map((entry) => (
                    <TableRow key={entry.id} data-testid={`row-organization-${entry.id}`}>
                      <TableCell className="font-medium" data-testid={`text-name-${entry.id}`}>
                        {entry.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {entry.organizationType || "masjid"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-start gap-1">
                          <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                          <span className="text-sm">
                            {[entry.city, entry.state].filter(Boolean).join(", ") || "-"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {entry.phone && (
                            <div className="flex items-center gap-1 text-sm">
                              <Phone className="h-3 w-3 text-muted-foreground" />
                              {entry.phone}
                            </div>
                          )}
                          {entry.email && (
                            <div className="flex items-center gap-1 text-sm">
                              <Mail className="h-3 w-3 text-muted-foreground" />
                              {entry.email}
                            </div>
                          )}
                          {!entry.phone && !entry.email && "-"}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <DollarSign className="h-4 w-4 text-green-600" />
                          <span className="font-medium">{formatCurrency(entry.donationAmount)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setSelectedOrganization(entry)}
                          data-testid={`button-edit-${entry.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {filteredEntries.length > 0 && (
            <div className="mt-4 text-sm text-muted-foreground">
              Showing {filteredEntries.length} of {entries.length} organizations
            </div>
          )}
        </CardContent>
      </Card>

      {selectedOrganization && (
        <OrganizationModal
          organization={selectedOrganization}
          isOpen={!!selectedOrganization}
          onClose={() => setSelectedOrganization(null)}
          region={selectedRegion}
        />
      )}
    </div>
  );
}

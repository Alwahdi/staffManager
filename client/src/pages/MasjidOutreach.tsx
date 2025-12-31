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
import { Building2, Plus, Phone, Mail, MapPin, DollarSign, Loader2, Search, ChevronDown, ChevronRight, Pencil, Check, X, User, Trash2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MasjidOutreach, OutreachContact } from "@shared/schema";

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

interface EditableRowProps {
  entry: MasjidOutreach;
  onSave: (id: string, data: Partial<MasjidOutreach>) => void;
  isPending: boolean;
}

function EditableRow({ entry, onSave, isPending }: EditableRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [editData, setEditData] = useState({
    name: entry.name,
    city: entry.city || "",
    state: entry.state || "",
    phone: entry.phone || "",
    email: entry.email || "",
    donationAmount: entry.donationAmount || 0,
    organizationType: entry.organizationType || "masjid",
  });
  const { toast } = useToast();

  const { data: contacts = [], isLoading: contactsLoading } = useQuery<OutreachContact[]>({
    queryKey: ["/api/outreach-contacts/organization", entry.id],
    enabled: isExpanded,
  });

  const [newContact, setNewContact] = useState({
    contactName: "",
    identityType: "primary",
    email: "",
    phone: "",
    title: "",
  });

  const createContactMutation = useMutation({
    mutationFn: async (data: typeof newContact) => {
      return apiRequest("POST", "/api/outreach-contacts", {
        ...data,
        organizationId: entry.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outreach-contacts/organization", entry.id] });
      setNewContact({ contactName: "", identityType: "primary", email: "", phone: "", title: "" });
      toast({ title: "Contact added" });
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (contactId: string) => {
      return apiRequest("DELETE", `/api/outreach-contacts/${contactId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outreach-contacts/organization", entry.id] });
      toast({ title: "Contact removed" });
    },
  });

  const handleSave = () => {
    onSave(entry.id, editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      name: entry.name,
      city: entry.city || "",
      state: entry.state || "",
      phone: entry.phone || "",
      email: entry.email || "",
      donationAmount: entry.donationAmount || 0,
      organizationType: entry.organizationType || "masjid",
    });
    setIsEditing(false);
  };

  const formatCurrency = (amount: number | null) => {
    if (!amount) return "-";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <>
      <TableRow data-testid={`row-organization-${entry.id}`}>
        <TableCell className="w-8">
          <Button size="icon" variant="ghost" onClick={() => setIsExpanded(!isExpanded)} data-testid={`button-expand-${entry.id}`}>
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </TableCell>
        <TableCell className="font-medium" data-testid={`text-name-${entry.id}`}>
          {isEditing ? (
            <Input
              value={editData.name}
              onChange={(e) => setEditData({ ...editData, name: e.target.value })}
              className="h-8"
              data-testid={`input-edit-name-${entry.id}`}
            />
          ) : (
            entry.name
          )}
        </TableCell>
        <TableCell>
          {isEditing ? (
            <Select
              value={editData.organizationType}
              onValueChange={(value) => setEditData({ ...editData, organizationType: value })}
            >
              <SelectTrigger className="h-8" data-testid={`select-edit-type-${entry.id}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="masjid">Masjid</SelectItem>
                <SelectItem value="nonprofit">Non-Profit</SelectItem>
                <SelectItem value="business">Business</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          ) : (
            <Badge variant="secondary" className="capitalize">
              {entry.organizationType || "masjid"}
            </Badge>
          )}
        </TableCell>
        <TableCell>
          {isEditing ? (
            <div className="flex gap-1">
              <Input
                value={editData.city}
                onChange={(e) => setEditData({ ...editData, city: e.target.value })}
                placeholder="City"
                className="h-8 w-24"
                data-testid={`input-edit-city-${entry.id}`}
              />
              <Input
                value={editData.state}
                onChange={(e) => setEditData({ ...editData, state: e.target.value })}
                placeholder="State"
                className="h-8 w-16"
                data-testid={`input-edit-state-${entry.id}`}
              />
            </div>
          ) : (
            <div className="flex items-start gap-1">
              <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
              <span className="text-sm">
                {[entry.city, entry.state].filter(Boolean).join(", ") || "-"}
              </span>
            </div>
          )}
        </TableCell>
        <TableCell>
          {isEditing ? (
            <div className="space-y-1">
              <Input
                value={editData.phone}
                onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                placeholder="Phone"
                className="h-8"
                data-testid={`input-edit-phone-${entry.id}`}
              />
              <Input
                value={editData.email}
                onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                placeholder="Email"
                className="h-8"
                data-testid={`input-edit-email-${entry.id}`}
              />
            </div>
          ) : (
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
          )}
        </TableCell>
        <TableCell className="text-right">
          {isEditing ? (
            <Input
              type="number"
              value={editData.donationAmount}
              onChange={(e) => setEditData({ ...editData, donationAmount: parseFloat(e.target.value) || 0 })}
              className="h-8 w-24 text-right"
              data-testid={`input-edit-donation-${entry.id}`}
            />
          ) : (
            <div className="flex items-center justify-end gap-1">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="font-medium">{formatCurrency(entry.donationAmount)}</span>
            </div>
          )}
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-1">
            {isEditing ? (
              <>
                <Button size="icon" variant="ghost" onClick={handleSave} disabled={isPending} data-testid={`button-save-${entry.id}`}>
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 text-green-600" />}
                </Button>
                <Button size="icon" variant="ghost" onClick={handleCancel} data-testid={`button-cancel-${entry.id}`}>
                  <X className="h-4 w-4 text-destructive" />
                </Button>
              </>
            ) : (
              <Button size="icon" variant="ghost" onClick={() => setIsEditing(true)} data-testid={`button-edit-${entry.id}`}>
                <Pencil className="h-4 w-4" />
              </Button>
            )}
          </div>
        </TableCell>
      </TableRow>
      {isExpanded && (
        <TableRow>
          <TableCell colSpan={7} className="bg-muted/30 p-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span className="font-medium">Contacts</span>
                <Badge variant="outline" className="ml-2">{contacts.length}</Badge>
              </div>
              
              {contactsLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <>
                  {contacts.length > 0 && (
                    <div className="space-y-2">
                      {contacts.map((contact) => (
                        <div key={contact.id} className="flex items-center justify-between p-3 bg-background rounded-md border" data-testid={`contact-${contact.id}`}>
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

                  <div className="p-3 border rounded-md bg-background">
                    <div className="text-sm font-medium mb-3">Add New Contact</div>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
                      <Input
                        placeholder="Contact Name *"
                        value={newContact.contactName}
                        onChange={(e) => setNewContact({ ...newContact, contactName: e.target.value })}
                        data-testid={`input-new-contact-name-${entry.id}`}
                      />
                      <Select
                        value={newContact.identityType}
                        onValueChange={(value) => setNewContact({ ...newContact, identityType: value })}
                      >
                        <SelectTrigger data-testid={`select-new-contact-type-${entry.id}`}>
                          <SelectValue placeholder="Identity Type" />
                        </SelectTrigger>
                        <SelectContent>
                          {IDENTITY_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="Title"
                        value={newContact.title}
                        onChange={(e) => setNewContact({ ...newContact, title: e.target.value })}
                        data-testid={`input-new-contact-title-${entry.id}`}
                      />
                      <Input
                        placeholder="Phone"
                        value={newContact.phone}
                        onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                        data-testid={`input-new-contact-phone-${entry.id}`}
                      />
                      <div className="flex gap-2">
                        <Input
                          placeholder="Email"
                          value={newContact.email}
                          onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                          className="flex-1"
                          data-testid={`input-new-contact-email-${entry.id}`}
                        />
                        <Button
                          size="icon"
                          onClick={() => {
                            if (!newContact.contactName.trim()) {
                              toast({ title: "Contact name is required", variant: "destructive" });
                              return;
                            }
                            createContactMutation.mutate(newContact);
                          }}
                          disabled={createContactMutation.isPending}
                          data-testid={`button-add-contact-${entry.id}`}
                        >
                          {createContactMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

export default function MasjidOutreachPage() {
  const [selectedRegion] = useState("West");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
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

  const { data: entries = [], isLoading } = useQuery<MasjidOutreach[]>({
    queryKey: ["/api/masjid-outreach/region", selectedRegion],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest("POST", "/api/masjid-outreach", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/masjid-outreach/region", selectedRegion] });
      setIsDialogOpen(false);
      resetForm();
      toast({
        title: "Success",
        description: "New organization added successfully.",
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

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<MasjidOutreach> }) => {
      return apiRequest("PATCH", `/api/masjid-outreach/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/masjid-outreach/region", selectedRegion] });
      toast({ title: "Organization updated" });
    },
    onError: () => {
      toast({ title: "Failed to update", variant: "destructive" });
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

  const handleUpdate = (id: string, data: Partial<MasjidOutreach>) => {
    updateMutation.mutate({ id, data });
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
            Masjid Outreach
          </h1>
          <p className="text-muted-foreground">
            {selectedRegion} Region - Manage outreach to mosques and non-profit centers
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-organization">
              <Plus className="h-4 w-4 mr-2" />
              Add New Organization
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Masjid or Non-Profit Center</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Organization Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter organization name"
                  required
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="street1">Street Address 1</Label>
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
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="City"
                    data-testid="input-city"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="State"
                    data-testid="input-state"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Postal Code</Label>
                  <Input
                    id="postalCode"
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    placeholder="Zip"
                    data-testid="input-postal-code"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="Country"
                    data-testid="input-country"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@example.com"
                    data-testid="input-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(555) 123-4567"
                    data-testid="input-phone"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="donationAmount">Donation Amount</Label>
                <Input
                  id="donationAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.donationAmount}
                  onChange={(e) => setFormData({ ...formData, donationAmount: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                  data-testid="input-donation-amount"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any additional notes..."
                  data-testid="input-notes"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} data-testid="button-cancel">
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit">
                  {createMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  {createMutation.isPending ? "Adding..." : "Add Organization"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            West Region Organizations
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
                    <TableHead className="w-8"></TableHead>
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
                    <EditableRow
                      key={entry.id}
                      entry={entry}
                      onSave={handleUpdate}
                      isPending={updateMutation.isPending}
                    />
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
    </div>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { 
  Building2, Plus, Loader2, Search, Edit2, Trash2, 
  Phone, Mail, MapPin, DollarSign, User
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MasjidOutreach, OutreachContact } from "@shared/schema";

const REGIONS = ["West", "Northeast", "Southwest", "Southeast", "Midwest"];

const businessSchema = z.object({
  name: z.string().min(1, "Business name is required"),
  street1: z.string().optional(),
  street2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  donationAmount: z.number().min(0).default(0),
  region: z.string().default("West"),
  notes: z.string().optional(),
});

const contactSchema = z.object({
  contactName: z.string().min(1, "Contact name is required"),
  identityType: z.string().default("primary"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  title: z.string().optional(),
  notes: z.string().optional(),
});

type BusinessFormData = z.infer<typeof businessSchema>;
type ContactFormData = z.infer<typeof contactSchema>;

export default function Businesses() {
  const [searchTerm, setSearchTerm] = useState("");
  const [regionFilter, setRegionFilter] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState<MasjidOutreach | null>(null);
  const [contactDialogBusiness, setContactDialogBusiness] = useState<MasjidOutreach | null>(null);
  const [isAddContactOpen, setIsAddContactOpen] = useState(false);
  const { toast } = useToast();

  const { data: allOrganizations = [], isLoading } = useQuery<MasjidOutreach[]>({
    queryKey: ["/api/masjid-outreach"],
  });

  const { data: allContacts = [] } = useQuery<OutreachContact[]>({
    queryKey: ["/api/outreach-contacts"],
  });

  const businesses = allOrganizations.filter(org => org.organizationType === "business");

  const filteredBusinesses = businesses.filter(business => {
    const matchesSearch = business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      business.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      business.state?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = regionFilter === "all" || business.region === regionFilter;
    return matchesSearch && matchesRegion;
  });

  const form = useForm<BusinessFormData>({
    resolver: zodResolver(businessSchema),
    defaultValues: {
      name: "",
      street1: "",
      street2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
      email: "",
      phone: "",
      donationAmount: 0,
      region: "West",
      notes: "",
    },
  });

  const contactForm = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      contactName: "",
      identityType: "primary",
      email: "",
      phone: "",
      title: "",
      notes: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: BusinessFormData) => {
      return apiRequest("POST", "/api/masjid-outreach", {
        ...data,
        organizationType: "business",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/masjid-outreach"] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({ title: "Business added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add business", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<BusinessFormData> }) => {
      return apiRequest("PATCH", `/api/masjid-outreach/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/masjid-outreach"] });
      setEditingBusiness(null);
      toast({ title: "Business updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update business", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/masjid-outreach/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/masjid-outreach"] });
      toast({ title: "Business deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete business", variant: "destructive" });
    },
  });

  const createContactMutation = useMutation({
    mutationFn: async (data: ContactFormData & { organizationId: string }) => {
      return apiRequest("POST", "/api/outreach-contacts", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outreach-contacts"] });
      setIsAddContactOpen(false);
      contactForm.reset();
      toast({ title: "Contact added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add contact", variant: "destructive" });
    },
  });

  const handleSubmit = (data: BusinessFormData) => {
    if (editingBusiness) {
      updateMutation.mutate({ id: editingBusiness.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleContactSubmit = (data: ContactFormData) => {
    if (contactDialogBusiness) {
      createContactMutation.mutate({
        ...data,
        organizationId: contactDialogBusiness.id,
      });
    }
  };

  const openEditDialog = (business: MasjidOutreach) => {
    setEditingBusiness(business);
    form.reset({
      name: business.name,
      street1: business.street1 || "",
      street2: business.street2 || "",
      city: business.city || "",
      state: business.state || "",
      postalCode: business.postalCode || "",
      country: business.country || "",
      email: business.email || "",
      phone: business.phone || "",
      donationAmount: business.donationAmount || 0,
      region: business.region,
      notes: business.notes || "",
    });
  };

  const getBusinessContacts = (businessId: string) => {
    return allContacts.filter(c => c.organizationId === businessId);
  };

  const totalDonations = filteredBusinesses.reduce((sum, b) => sum + (b.donationAmount || 0), 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Building2 className="h-6 w-6 text-primary" />
            Business Contacts
          </h1>
          <p className="text-muted-foreground">
            Manage your business relationships and contacts
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-business">
              <Plus className="h-4 w-4 mr-2" />
              Add Business
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Business</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Name</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-business-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="street1"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Street 1</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-street1" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="street2"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Street 2</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-street2" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-city" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-state" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="postalCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Postal Code</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-postal" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" {...field} data-testid="input-email" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-phone" />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="region"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Region</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-region">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {REGIONS.map(region => (
                              <SelectItem key={region} value={region}>{region}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="donationAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Donation Amount ($)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={e => field.onChange(Number(e.target.value))}
                            data-testid="input-donation"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea {...field} data-testid="input-notes" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit">
                    {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Add Business
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search businesses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>
        <Select value={regionFilter} onValueChange={setRegionFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-region-filter">
            <SelectValue placeholder="Filter by region" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Regions</SelectItem>
            {REGIONS.map(region => (
              <SelectItem key={region} value={region}>{region}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-total-businesses">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-md">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{filteredBusinesses.length}</p>
                <p className="text-sm text-muted-foreground">Total Businesses</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-total-donations">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-md">
                <DollarSign className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">${totalDonations.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Total Donations</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-with-contacts">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-md">
                <User className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {filteredBusinesses.filter(b => getBusinessContacts(b.id).length > 0).length}
                </p>
                <p className="text-sm text-muted-foreground">With Contacts</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Business Directory</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[500px]">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Name</TableHead>
                  <TableHead className="font-semibold">Location</TableHead>
                  <TableHead className="font-semibold">Contact</TableHead>
                  <TableHead className="font-semibold">Region</TableHead>
                  <TableHead className="text-right font-semibold">Donation</TableHead>
                  <TableHead className="font-semibold">Contacts</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBusinesses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No businesses found. Click "Add Business" to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBusinesses.map(business => {
                    const contacts = getBusinessContacts(business.id);
                    return (
                      <TableRow key={business.id} data-testid={`row-business-${business.id}`}>
                        <TableCell className="font-medium">{business.name}</TableCell>
                        <TableCell>
                          <div className="flex items-start gap-1 text-sm">
                            <MapPin className="h-3 w-3 mt-0.5 text-muted-foreground flex-shrink-0" />
                            <span>
                              {[business.city, business.state].filter(Boolean).join(", ") || "-"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1 text-sm">
                            {business.email && (
                              <div className="flex items-center gap-1">
                                <Mail className="h-3 w-3 text-muted-foreground" />
                                <span className="truncate max-w-[150px]">{business.email}</span>
                              </div>
                            )}
                            {business.phone && (
                              <div className="flex items-center gap-1">
                                <Phone className="h-3 w-3 text-muted-foreground" />
                                <span>{business.phone}</span>
                              </div>
                            )}
                            {!business.email && !business.phone && "-"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{business.region}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          ${(business.donationAmount || 0).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => setContactDialogBusiness(business)}
                                data-testid={`button-contacts-${business.id}`}
                              >
                                <User className="h-4 w-4 mr-1" />
                                {contacts.length}
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Contacts - {business.name}</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                {contacts.length === 0 ? (
                                  <p className="text-muted-foreground text-center py-4">No contacts added yet</p>
                                ) : (
                                  contacts.map(contact => (
                                    <div key={contact.id} className="border rounded-md p-3 space-y-1">
                                      <div className="flex items-center justify-between">
                                        <span className="font-medium">{contact.contactName}</span>
                                        <Badge variant="secondary" className="text-xs">
                                          {contact.identityType}
                                        </Badge>
                                      </div>
                                      {contact.title && (
                                        <p className="text-sm text-muted-foreground">{contact.title}</p>
                                      )}
                                      <div className="flex gap-4 text-sm">
                                        {contact.email && (
                                          <span className="flex items-center gap-1">
                                            <Mail className="h-3 w-3" /> {contact.email}
                                          </span>
                                        )}
                                        {contact.phone && (
                                          <span className="flex items-center gap-1">
                                            <Phone className="h-3 w-3" /> {contact.phone}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  ))
                                )}
                                <Dialog open={isAddContactOpen} onOpenChange={setIsAddContactOpen}>
                                  <DialogTrigger asChild>
                                    <Button variant="outline" className="w-full" data-testid="button-add-contact">
                                      <Plus className="h-4 w-4 mr-2" />
                                      Add Contact
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>Add Contact</DialogTitle>
                                    </DialogHeader>
                                    <Form {...contactForm}>
                                      <form onSubmit={contactForm.handleSubmit(handleContactSubmit)} className="space-y-4">
                                        <FormField
                                          control={contactForm.control}
                                          name="contactName"
                                          render={({ field }) => (
                                            <FormItem>
                                              <FormLabel>Contact Name</FormLabel>
                                              <FormControl>
                                                <Input {...field} data-testid="input-contact-name" />
                                              </FormControl>
                                              <FormMessage />
                                            </FormItem>
                                          )}
                                        />
                                        <div className="grid grid-cols-2 gap-4">
                                          <FormField
                                            control={contactForm.control}
                                            name="identityType"
                                            render={({ field }) => (
                                              <FormItem>
                                                <FormLabel>Type</FormLabel>
                                                <Select onValueChange={field.onChange} value={field.value}>
                                                  <FormControl>
                                                    <SelectTrigger>
                                                      <SelectValue />
                                                    </SelectTrigger>
                                                  </FormControl>
                                                  <SelectContent>
                                                    <SelectItem value="primary">Primary</SelectItem>
                                                    <SelectItem value="secondary">Secondary</SelectItem>
                                                    <SelectItem value="other">Other</SelectItem>
                                                  </SelectContent>
                                                </Select>
                                              </FormItem>
                                            )}
                                          />
                                          <FormField
                                            control={contactForm.control}
                                            name="title"
                                            render={({ field }) => (
                                              <FormItem>
                                                <FormLabel>Title</FormLabel>
                                                <FormControl>
                                                  <Input {...field} placeholder="e.g. Owner, Manager" />
                                                </FormControl>
                                              </FormItem>
                                            )}
                                          />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                          <FormField
                                            control={contactForm.control}
                                            name="email"
                                            render={({ field }) => (
                                              <FormItem>
                                                <FormLabel>Email</FormLabel>
                                                <FormControl>
                                                  <Input type="email" {...field} />
                                                </FormControl>
                                              </FormItem>
                                            )}
                                          />
                                          <FormField
                                            control={contactForm.control}
                                            name="phone"
                                            render={({ field }) => (
                                              <FormItem>
                                                <FormLabel>Phone</FormLabel>
                                                <FormControl>
                                                  <Input {...field} />
                                                </FormControl>
                                              </FormItem>
                                            )}
                                          />
                                        </div>
                                        <div className="flex justify-end gap-2">
                                          <Button type="button" variant="outline" onClick={() => setIsAddContactOpen(false)}>
                                            Cancel
                                          </Button>
                                          <Button type="submit" disabled={createContactMutation.isPending}>
                                            {createContactMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                            Add Contact
                                          </Button>
                                        </div>
                                      </form>
                                    </Form>
                                  </DialogContent>
                                </Dialog>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Dialog open={editingBusiness?.id === business.id} onOpenChange={(open) => !open && setEditingBusiness(null)}>
                              <DialogTrigger asChild>
                                <Button 
                                  size="icon" 
                                  variant="ghost"
                                  onClick={() => openEditDialog(business)}
                                  data-testid={`button-edit-${business.id}`}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>Edit Business</DialogTitle>
                                </DialogHeader>
                                <Form {...form}>
                                  <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                                    <FormField
                                      control={form.control}
                                      name="name"
                                      render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>Business Name</FormLabel>
                                          <FormControl>
                                            <Input {...field} />
                                          </FormControl>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                    <div className="grid grid-cols-2 gap-4">
                                      <FormField
                                        control={form.control}
                                        name="street1"
                                        render={({ field }) => (
                                          <FormItem>
                                            <FormLabel>Street 1</FormLabel>
                                            <FormControl>
                                              <Input {...field} />
                                            </FormControl>
                                          </FormItem>
                                        )}
                                      />
                                      <FormField
                                        control={form.control}
                                        name="street2"
                                        render={({ field }) => (
                                          <FormItem>
                                            <FormLabel>Street 2</FormLabel>
                                            <FormControl>
                                              <Input {...field} />
                                            </FormControl>
                                          </FormItem>
                                        )}
                                      />
                                    </div>
                                    <div className="grid grid-cols-3 gap-4">
                                      <FormField
                                        control={form.control}
                                        name="city"
                                        render={({ field }) => (
                                          <FormItem>
                                            <FormLabel>City</FormLabel>
                                            <FormControl>
                                              <Input {...field} />
                                            </FormControl>
                                          </FormItem>
                                        )}
                                      />
                                      <FormField
                                        control={form.control}
                                        name="state"
                                        render={({ field }) => (
                                          <FormItem>
                                            <FormLabel>State</FormLabel>
                                            <FormControl>
                                              <Input {...field} />
                                            </FormControl>
                                          </FormItem>
                                        )}
                                      />
                                      <FormField
                                        control={form.control}
                                        name="postalCode"
                                        render={({ field }) => (
                                          <FormItem>
                                            <FormLabel>Postal Code</FormLabel>
                                            <FormControl>
                                              <Input {...field} />
                                            </FormControl>
                                          </FormItem>
                                        )}
                                      />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <FormField
                                        control={form.control}
                                        name="email"
                                        render={({ field }) => (
                                          <FormItem>
                                            <FormLabel>Email</FormLabel>
                                            <FormControl>
                                              <Input type="email" {...field} />
                                            </FormControl>
                                          </FormItem>
                                        )}
                                      />
                                      <FormField
                                        control={form.control}
                                        name="phone"
                                        render={({ field }) => (
                                          <FormItem>
                                            <FormLabel>Phone</FormLabel>
                                            <FormControl>
                                              <Input {...field} />
                                            </FormControl>
                                          </FormItem>
                                        )}
                                      />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <FormField
                                        control={form.control}
                                        name="region"
                                        render={({ field }) => (
                                          <FormItem>
                                            <FormLabel>Region</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                              <FormControl>
                                                <SelectTrigger>
                                                  <SelectValue />
                                                </SelectTrigger>
                                              </FormControl>
                                              <SelectContent>
                                                {REGIONS.map(region => (
                                                  <SelectItem key={region} value={region}>{region}</SelectItem>
                                                ))}
                                              </SelectContent>
                                            </Select>
                                          </FormItem>
                                        )}
                                      />
                                      <FormField
                                        control={form.control}
                                        name="donationAmount"
                                        render={({ field }) => (
                                          <FormItem>
                                            <FormLabel>Donation Amount ($)</FormLabel>
                                            <FormControl>
                                              <Input 
                                                type="number" 
                                                {...field} 
                                                onChange={e => field.onChange(Number(e.target.value))}
                                              />
                                            </FormControl>
                                          </FormItem>
                                        )}
                                      />
                                    </div>
                                    <FormField
                                      control={form.control}
                                      name="notes"
                                      render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>Notes</FormLabel>
                                          <FormControl>
                                            <Textarea {...field} />
                                          </FormControl>
                                        </FormItem>
                                      )}
                                    />
                                    <div className="flex justify-end gap-2 pt-4">
                                      <Button type="button" variant="outline" onClick={() => setEditingBusiness(null)}>
                                        Cancel
                                      </Button>
                                      <Button type="submit" disabled={updateMutation.isPending}>
                                        {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                        Save Changes
                                      </Button>
                                    </div>
                                  </form>
                                </Form>
                              </DialogContent>
                            </Dialog>
                            <Button 
                              size="icon" 
                              variant="ghost"
                              onClick={() => deleteMutation.mutate(business.id)}
                              disabled={deleteMutation.isPending}
                              data-testid={`button-delete-${business.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

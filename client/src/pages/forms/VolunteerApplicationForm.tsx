import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Send, CheckCircle, FileText, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useOrgSlug } from "@/contexts/OrgSlugContext";

export default function VolunteerApplicationForm() {
  const { buildPath } = useOrgSlug();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [volunteerName, setVolunteerName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [employer, setEmployer] = useState("");
  const [position, setPosition] = useState("");
  const [talents, setTalents] = useState("");
  const [otherInterests, setOtherInterests] = useState("");
  const [timeFrom, setTimeFrom] = useState("");
  const [timeTo, setTimeTo] = useState("");
  const [physicalLimitations, setPhysicalLimitations] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [applicantSignature, setApplicantSignature] = useState("");
  const [applicantDate, setApplicantDate] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [availableDays, setAvailableDays] = useState<string[]>([]);
  const { toast } = useToast();

  const handleInterestChange = (interest: string, checked: boolean) => {
    if (checked) {
      setInterests([...interests, interest]);
    } else {
      setInterests(interests.filter(i => i !== interest));
    }
  };

  const handleDayChange = (day: string, checked: boolean) => {
    if (checked) {
      setAvailableDays([...availableDays, day]);
    } else {
      setAvailableDays(availableDays.filter(d => d !== day));
    }
  };

  const submitMutation = useMutation({
    mutationFn: async (formData: Record<string, unknown>) => {
      return apiRequest('POST', '/api/form-submissions', {
        formType: 'volunteer_application',
        employeeName: volunteerName,
        formData,
        status: 'pending',
      });
    },
    onSuccess: () => {
      setIsSubmitted(true);
    },
    onError: (error) => {
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = {
      volunteerName,
      address,
      city,
      state,
      zip,
      phone,
      email,
      employer,
      position,
      talents,
      interests,
      otherInterests: interests.includes("Others") ? otherInterests : "",
      availableDays,
      timeFrom,
      timeTo,
      physicalLimitations,
      emergencyContact,
      applicantSignature,
      applicantDate,
    };
    submitMutation.mutate(formData);
  };

  if (isSubmitted) {
    return (
      <div className="flex items-center justify-center min-h-[80vh] p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center space-y-6">
            <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">Application Submitted Successfully</h2>
              <p className="text-muted-foreground">
                Your volunteer application has been submitted. We will contact you soon.
              </p>
            </div>
            <div className="flex flex-col gap-3 pt-4">
              <Link href={buildPath("/documents")}>
                <Button className="w-full" data-testid="button-return-documents">
                  <FileText className="h-4 w-4 mr-2" />
                  Return to Documents
                </Button>
              </Link>
              <Button variant="outline" onClick={() => setIsSubmitted(false)} data-testid="button-submit-another">
                Submit Another Application
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const interestAreas = ["Administration", "Events", "Program", "Fundraising", "Communication"];
  const daysOfWeek = ["Mon", "Tues", "Wed", "Thur", "Fri", "Sat"];

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center gap-4">
        <Link href={buildPath("/documents")}>
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Volunteer Application</h1>
          <p className="text-muted-foreground">Pure Hands Organization</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="bg-muted p-4 rounded-md mb-6">
            <p className="text-sm">
              Our organization encourages the participation of volunteers who support our mission. 
              If you agree with our mission and are willing to be interviewed and trained in our 
              procedures, we encourage you to complete this application. The information on this 
              form will be kept confidential and will help us find the most satisfying and 
              appropriate volunteer opportunity for you.
            </p>
          </div>

          <p className="text-sm mb-6">Thank you for your interest in our organization.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input 
                id="name" 
                placeholder="Enter your full name" 
                required 
                value={volunteerName}
                onChange={(e) => setVolunteerName(e.target.value)}
                data-testid="input-name" 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input 
                id="address" 
                placeholder="Enter your street address" 
                required 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                data-testid="input-address" 
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input 
                  id="city" 
                  placeholder="City" 
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  data-testid="input-city" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input 
                  id="state" 
                  placeholder="State" 
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  data-testid="input-state" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="zip">Zip</Label>
                <Input 
                  id="zip" 
                  placeholder="Zip code" 
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  data-testid="input-zip" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input 
                  id="phone" 
                  type="tel" 
                  placeholder="Your phone number" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  data-testid="input-phone" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="Your email address" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="input-email" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="employer">Employer</Label>
                <Input 
                  id="employer" 
                  placeholder="Current employer" 
                  value={employer}
                  onChange={(e) => setEmployer(e.target.value)}
                  data-testid="input-employer" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="position">Position</Label>
                <Input 
                  id="position" 
                  placeholder="Your position" 
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  data-testid="input-position" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="talents">Any special talents or skills you have that you feel would benefit our organization?</Label>
              <Textarea 
                id="talents" 
                placeholder="Describe your skills and talents..."
                className="min-h-20"
                value={talents}
                onChange={(e) => setTalents(e.target.value)}
                data-testid="input-talents"
              />
            </div>

            <div className="space-y-3">
              <Label className="font-semibold">Interests: Please tell us in which areas you are interested in volunteering</Label>
              <div className="space-y-2">
                {interestAreas.map((area) => (
                  <div key={area} className="flex items-center space-x-2">
                    <Checkbox 
                      id={area.toLowerCase()} 
                      checked={interests.includes(area)}
                      onCheckedChange={(checked) => handleInterestChange(area, checked as boolean)}
                      data-testid={`checkbox-${area.toLowerCase()}`}
                    />
                    <Label htmlFor={area.toLowerCase()} className="font-normal">{area}</Label>
                  </div>
                ))}
                <div className="flex items-center gap-2">
                  <Checkbox 
                    id="others" 
                    checked={interests.includes("Others")}
                    onCheckedChange={(checked) => handleInterestChange("Others", checked as boolean)}
                    data-testid="checkbox-others"
                  />
                  <Label htmlFor="others" className="font-normal">Others:</Label>
                  <Input 
                    placeholder="Specify other interests"
                    className="flex-1"
                    disabled={!interests.includes("Others")}
                    value={otherInterests}
                    onChange={(e) => setOtherInterests(e.target.value)}
                    data-testid="input-other-interests"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="font-semibold">Please indicate days available</Label>
              <div className="flex flex-wrap gap-3">
                {daysOfWeek.map((day) => (
                  <div key={day} className="flex items-center space-x-2">
                    <Checkbox 
                      id={day.toLowerCase()} 
                      checked={availableDays.includes(day)}
                      onCheckedChange={(checked) => handleDayChange(day, checked as boolean)}
                      data-testid={`checkbox-${day.toLowerCase()}`}
                    />
                    <Label htmlFor={day.toLowerCase()} className="font-normal">{day}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="timeFrom">Times available: From</Label>
                <Input 
                  id="timeFrom" 
                  type="time" 
                  value={timeFrom}
                  onChange={(e) => setTimeFrom(e.target.value)}
                  data-testid="input-time-from" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeTo">To</Label>
                <Input 
                  id="timeTo" 
                  type="time" 
                  value={timeTo}
                  onChange={(e) => setTimeTo(e.target.value)}
                  data-testid="input-time-to" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="physicalLimitations">Any physical limitations?</Label>
              <Input 
                id="physicalLimitations" 
                placeholder="Describe any limitations, or leave blank if none" 
                value={physicalLimitations}
                onChange={(e) => setPhysicalLimitations(e.target.value)}
                data-testid="input-limitations" 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emergencyContact">In case of emergency contact</Label>
              <Input 
                id="emergencyContact" 
                placeholder="Name and phone number" 
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                data-testid="input-emergency" 
              />
            </div>

            <div className="bg-muted p-4 rounded-md text-sm italic">
              <p>
                As a volunteer of our organization I agree to abide by the policies and procedures. 
                I understand that I will be volunteering at my own risk and that the organization, 
                its employees and affiliates, cannot assume any responsibility for any liability for 
                any accident, injury or health problem which may arise from any volunteer work I 
                perform for the organization. I agree that all the work I do is on a volunteer basis 
                and I am not eligible to receive any monetary payment or reward.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="applicantSignature">Signature (Applicant)</Label>
                <Input 
                  id="applicantSignature" 
                  placeholder="Type your name as signature" 
                  required 
                  value={applicantSignature}
                  onChange={(e) => setApplicantSignature(e.target.value)}
                  data-testid="input-applicant-signature" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="applicantDate">Date</Label>
                <Input 
                  id="applicantDate" 
                  type="date" 
                  required 
                  value={applicantDate}
                  onChange={(e) => setApplicantDate(e.target.value)}
                  data-testid="input-applicant-date" 
                />
              </div>
            </div>

            <div className="border-t pt-4 mt-4">
              <h3 className="font-semibold mb-4">For Office Use Only</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/50 p-4 rounded-md">
                <div className="space-y-2">
                  <Label htmlFor="approverSignature">Signature (Approved by)</Label>
                  <Input id="approverSignature" disabled className="bg-background" data-testid="input-approver-signature" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="approvalDate">Date</Label>
                  <Input id="approvalDate" disabled className="bg-background" data-testid="input-approval-date" />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Link href={buildPath("/documents")}>
                <Button variant="outline" type="button" data-testid="button-cancel">Cancel</Button>
              </Link>
              <Button type="submit" disabled={submitMutation.isPending} data-testid="button-submit">
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Application
                  </>
                )}
              </Button>
            </div>
          </form>

          <div className="text-center text-xs text-muted-foreground mt-8 pt-4 border-t space-y-1">
            <p>P.O. Box: 941112 Plano, TX 75094 | Head Office: 7340 HWY 78, Suite # 270 Sachse, TX 75040</p>
            <p>Phone: 1-800-425-1647 | Fax: 972-372-0325 | New York Office: 108 Avenue S, Brooklyn, NY 11223</p>
            <p>Phone: 718-339-7700 | Email: info@purehands.org | Website: www.purehands.org</p>
            <p className="mt-2">Pure Hands Inc is a 501(c)(3) tax-exempt non-profit charitable organization with Tax ID# 454810098</p>
            <p>Form VOL-002</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, Send, ExternalLink, CheckCircle, FileText } from "lucide-react";
import { Link } from "wouter";

export default function PublicAssistanceForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [maritalStatus, setMaritalStatus] = useState("");
  const [workStatus, setWorkStatus] = useState("");
  const [incomeSource, setIncomeSource] = useState<string[]>([]);

  const handleIncomeChange = (source: string, checked: boolean) => {
    if (checked) {
      setIncomeSource([...incomeSource, source]);
    } else {
      setIncomeSource(incomeSource.filter(s => s !== source));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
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
                Your application for public assistance has been submitted for review.
              </p>
            </div>
            <div className="flex flex-col gap-3 pt-4">
              <Link href="/documents">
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

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center gap-4">
        <Link href="/documents">
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Application for Public Assistance</h1>
          <p className="text-muted-foreground">Pure Hands Organization</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" placeholder="Enter your full name" required data-testid="input-name" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" placeholder="Enter your full address" required data-testid="input-address" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" type="tel" placeholder="Your phone number" data-testid="input-phone" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="Your email address" data-testid="input-email" />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="font-semibold">Marital Status</Label>
              <RadioGroup value={maritalStatus} onValueChange={setMaritalStatus} className="flex flex-wrap gap-4">
                {["Married", "Widow", "Single"].map((status) => (
                  <div key={status} className="flex items-center space-x-2">
                    <RadioGroupItem value={status.toLowerCase()} id={status.toLowerCase()} data-testid={`radio-${status.toLowerCase()}`} />
                    <Label htmlFor={status.toLowerCase()} className="font-normal">{status}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="children">Number of Children</Label>
              <Input id="children" type="number" min="0" placeholder="0" data-testid="input-children" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="occupation">Occupation</Label>
              <Input id="occupation" placeholder="Your occupation" data-testid="input-occupation" />
            </div>

            <div className="space-y-3">
              <Label className="font-semibold">Work Status</Label>
              <RadioGroup value={workStatus} onValueChange={setWorkStatus} className="flex gap-6">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="employed" id="employed" data-testid="radio-employed" />
                  <Label htmlFor="employed" className="font-normal">Employed</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="unemployed" id="unemployed" data-testid="radio-unemployed" />
                  <Label htmlFor="unemployed" className="font-normal">Unemployed</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label className="font-semibold">Source of Income</Label>
              <div className="flex flex-wrap gap-4">
                {["Employment", "Social Security", "Food Stamp"].map((source) => (
                  <div key={source} className="flex items-center space-x-2">
                    <Checkbox 
                      id={source.toLowerCase().replace(/\s+/g, '-')} 
                      checked={incomeSource.includes(source)}
                      onCheckedChange={(checked) => handleIncomeChange(source, checked as boolean)}
                      data-testid={`checkbox-${source.toLowerCase().replace(/\s+/g, '-')}`}
                    />
                    <Label htmlFor={source.toLowerCase().replace(/\s+/g, '-')} className="font-normal">{source}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="affordableHousing">Affordable Housing</Label>
                <Input id="affordableHousing" placeholder="Housing information" data-testid="input-housing" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="otherIncome">Other Sources of Income</Label>
                <Input id="otherIncome" placeholder="Other income sources" data-testid="input-other-income" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="referenceName">Reference: Name</Label>
                <Input id="referenceName" placeholder="Reference name" data-testid="input-reference-name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="referencePhone">Phone</Label>
                <Input id="referencePhone" type="tel" placeholder="Reference phone" data-testid="input-reference-phone" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="needDescription">Describe in details your need for assistance</Label>
              <Textarea 
                id="needDescription" 
                placeholder="Please describe your situation and need for assistance in detail..."
                className="min-h-32"
                required
                data-testid="input-need-description"
              />
            </div>

            <div className="bg-muted p-4 rounded-md space-y-3">
              <p className="text-sm">
                *Please note this assistance is one time assistant and is based on the supporting 
                documents provided that proves the urgency of your situation.(e.g. eviction notice, etc.)
              </p>
              <p className="text-sm font-medium">
                **Attach a copy of your Driver's License or ID card, 3 months Bank Statement, 
                Utility Bill, if employed Pay Stub. Failure to produce these records, or submitting 
                false documents, may slow approval or disqualify you from receiving benefits altogether.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">For more assistance:</p>
              <div className="flex flex-col gap-1">
                <a 
                  href="https://www.acf.hhs.gov/ofa/map/about/help-families" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline flex items-center gap-1"
                >
                  https://www.acf.hhs.gov/ofa/map/about/help-families
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a 
                  href="https://www.fns.usda.gov/snap/state-directory" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline flex items-center gap-1"
                >
                  https://www.fns.usda.gov/snap/state-directory
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="applicantSignature">Signature of Applicant</Label>
                <Input id="applicantSignature" placeholder="Type your name as signature" required data-testid="input-applicant-signature" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="applicantDate">Date</Label>
                <Input id="applicantDate" type="date" required data-testid="input-applicant-date" />
              </div>
            </div>

            <div className="border-t pt-4 mt-4">
              <h3 className="font-semibold mb-4">For Office Use Only</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/50 p-4 rounded-md">
                <div className="space-y-2">
                  <Label htmlFor="approvedBy">Approved by</Label>
                  <Input id="approvedBy" disabled value="Mohamed Alhajaji, President" className="bg-background" data-testid="input-approved-by" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="approvalDate">Date</Label>
                  <Input id="approvalDate" disabled className="bg-background" data-testid="input-approval-date" />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Link href="/documents">
                <Button variant="outline" type="button" data-testid="button-cancel">Cancel</Button>
              </Link>
              <Button type="submit" data-testid="button-submit">
                <Send className="h-4 w-4 mr-2" />
                Submit Application
              </Button>
            </div>
          </form>

          <div className="text-center text-xs text-muted-foreground mt-8 pt-4 border-t space-y-1">
            <p>Address: 2320 Los Rios Blvd., Suite 102, Plano, TX 75074 - P.O. Box 941112, Plano, TX 75094</p>
            <p>Telephone: 1-800-425-1647 - FAX:972-372-0325</p>
            <p>www.purehands.org | Email: j.alsharafi@purehands.org</p>
            <p className="mt-2">Form PH-004 | Pure Hands is non-profit charitable organization with Tax ID 45-4810098</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

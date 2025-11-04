import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, PlusCircle } from "lucide-react";
import CoverLetterGenerator from "../_components/cover-letter-generator";

const CreateCoverLetterPage = async () => {
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Link href="/ai-cover-letter" className="text-sm text-muted-foreground flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Cover Letters
          </Link>
          <h1 className="text-6xl font-bold gradient-title">Create Cover Letter</h1>
          <p className="text-muted-foreground">
            Generate a tailored cover letter for your job application
          </p>
        </div>
        <div>
          <Button variant="outline" className="hidden md:flex" disabled>
            <PlusCircle className="h-4 w-4 mr-2" /> New Cover Letter
          </Button>
        </div>
      </div>

      <CoverLetterGenerator />
    </div>
  );
};

export default CreateCoverLetterPage;
import { getCoverLetter } from "@/actions/cover-letter";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import CoverLetterPreview from "../_components/cover-letter-preview";

const CoverLetterPage = async ({ params }) => {
  const id = params.id;
  const coverLetter = await getCoverLetter(id);

  if (!coverLetter) {
    return (
      <div className="container mx-auto py-6">
        <div className="space-y-4">
          <Link href="/ai-cover-letter" className="text-sm text-muted-foreground flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Cover Letters
          </Link>
          <p className="text-muted-foreground">Cover letter not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <Link href="/ai-cover-letter" className="text-sm text-muted-foreground flex items-center gap-2">
        <ArrowLeft className="h-4 w-4" /> Back to Cover Letters
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="text-5xl md:text-6xl font-bold gradient-title">
          {coverLetter.jobTitle} at {coverLetter.companyName}
        </h1>
      </div>

      <CoverLetterPreview content={coverLetter.content} />
    </div>
  );
};

export default CoverLetterPage;
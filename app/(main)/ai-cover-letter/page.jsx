import { getCoverLetters } from "@/actions/cover-letter";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import CoverLetterList from "./_components/cover-letter-list";

const AICoverLettersPage = async () => {
  const coverLetters = await getCoverLetters();

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-6xl font-bold gradient-title">My Cover Letters</h1>
          <p className="text-muted-foreground mt-2">
            Generate tailored cover letters for specific roles
          </p>
        </div>
        <Link href="/ai-cover-letter/create">
          <Button>
            <PlusCircle className="h-4 w-4 mr-2" />
            Create New
          </Button>
        </Link>
      </div>

      <CoverLetterList coverLetters={coverLetters} />
    </div>
  );
};

export default AICoverLettersPage;
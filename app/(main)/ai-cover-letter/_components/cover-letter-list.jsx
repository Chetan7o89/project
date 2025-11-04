"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Trash2, Eye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteCoverLetter } from "@/actions/cover-letter";
import useFetch from "@/hooks/use-fetch";

export default function CoverLetterList({ coverLetters = [] }) {
  const router = useRouter();
  const [deleteId, setDeleteId] = useState(null);
  
  const {
    loading: deleting,
    fn: deleteLetter,
    error: deleteError,
  } = useFetch(deleteCoverLetter);

  const handleDelete = async () => {
    if (!deleteId) return;
    
    try {
      await deleteLetter(deleteId);
      toast.success("Cover letter deleted successfully");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Failed to delete cover letter");
    } finally {
      setDeleteId(null);
    }
  };

  const handleView = (id) => {
    router.push(`/ai-cover-letter/${id}`);
  };

  if (coverLetters.length === 0) {
    return (
      <Card className="mt-6">
        <CardContent className="pt-6">
          <div className="text-center py-10">
            <p className="text-muted-foreground">No cover letters found</p>
            <Button 
              className="mt-4" 
              onClick={() => router.push("/ai-cover-letter/create")}
            >
              Create your first cover letter
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {coverLetters.map((letter) => (
          <Card key={letter.id} className="overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{letter.jobTitle}</CardTitle>
              <CardDescription>
                {letter.companyName} • {format(new Date(letter.createdAt), "MMM d, yyyy")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-end space-x-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleView(letter.id)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeleteId(letter.id)}
                  disabled={deleting}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your cover letter.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}